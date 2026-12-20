import { GoogleGenerativeAI } from '@google/generative-ai';
import { env } from '../config/env';
import { logger } from '../utils/logger';
import { AppError } from '../utils/errors';

export type SupportedLanguage = 'en' | 'te' | 'hi';

const LANGUAGE_NAMES: Record<SupportedLanguage, string> = {
  en: 'English',
  te: 'Telugu (తెలుగు)',
  hi: 'Hindi (हिन्दी)',
};

const EMERGENCY_KEYWORDS = [
  'chest pain',
  'heart attack',
  'difficulty breathing',
  'cannot breathe',
  'shortness of breath',
  'stroke',
  'slurred speech',
  'unconscious',
  'severe bleeding',
  'suicidal',
  'suicide',
  'overdose',
  'seizure',
  'anaphylaxis',
  'poison',
  'ఛాతీ నొప్పి',
  'శ్వాస తీసుకోవడం కష్టం',
  'सांस लेने में तकलीफ',
  'सीने में दर्द',
];

export function detectEmergencySignals(text: string): boolean {
  const lower = text.toLowerCase();
  return EMERGENCY_KEYWORDS.some((kw) => lower.includes(kw.toLowerCase()));
}

const genAI = env.hasGeminiKey ? new GoogleGenerativeAI(env.GEMINI_API_KEY!) : null;

function ensureDemoFallbackAllowed(reason: string): void {
  if (!env.allowDemoFallback) {
    throw new AppError(
      'AI service is currently unavailable. Please verify GEMINI_API_KEY and try again.',
      503,
      'AI_SERVICE_UNAVAILABLE',
      { reason }
    );
  }
}

async function callGeminiText(
  prompt: string,
  systemInstruction: string,
  image?: { buffer: Buffer; mimeType: string },
  timeoutMs = 25000
): Promise<string> {
  if (!genAI) {
    throw new Error('GEMINI_NOT_CONFIGURED');
  }

  const model = genAI.getGenerativeModel({
    model: env.GEMINI_MODEL,
    systemInstruction,
  });

  const parts: Array<string | { inlineData: { data: string; mimeType: string } }> = [prompt];
  if (image) {
    parts.push({
      inlineData: {
        data: image.buffer.toString('base64'),
        mimeType: image.mimeType,
      },
    });
  }

  let timer: NodeJS.Timeout | undefined;
  const timeoutPromise = new Promise<never>((_, reject) => {
    timer = setTimeout(() => reject(new Error('GEMINI_TIMEOUT')), timeoutMs);
  });

  try {
    const response = await Promise.race([model.generateContent(parts), timeoutPromise]);
    const text = response.response.text();
    if (!text) throw new Error('GEMINI_EMPTY_RESPONSE');
    return text;
  } finally {
    if (timer) clearTimeout(timer);
  }
}

function extractJson<T>(raw: string): T | null {
  try {
    const cleaned = raw
      .replace(/^```json\s*/i, '')
      .replace(/^```\s*/i, '')
      .replace(/```$/i, '')
      .trim();
    return JSON.parse(cleaned) as T;
  } catch {
    const match = raw.match(/\{[\s\S]*\}/);
    if (!match) return null;
    try {
      return JSON.parse(match[0]) as T;
    } catch {
      return null;
    }
  }
}

export interface SymptomAIResult {
  summary: string;
  possibleExplanations: Array<{ title: string; explanation: string; likelihoodNote: string }>;
  followUpQuestions: string[];
  selfCareGuidance: string[];
  warningSigns: string[];
  urgencyLevel: 'low' | 'moderate' | 'urgent' | 'emergency';
  nextSteps: string[];
  disclaimer: string;
  isEmergency: boolean;
  source: 'gemini' | 'fallback';
  isDemoMode: boolean;
}

export async function analyzeSymptoms(input: {
  symptoms: string[];
  duration: string;
  severity: 'mild' | 'moderate' | 'severe';
  description?: string;
  language: SupportedLanguage;
  ageGroup?: string;
}): Promise<SymptomAIResult> {
  const combined = `${input.symptoms.join(' ')} ${input.description || ''}`;
  const isEmergency =
    detectEmergencySignals(combined) ||
    (input.severity === 'severe' && /chest|breath|bleed|faint|stroke/i.test(combined));
  const langName = LANGUAGE_NAMES[input.language];

  const systemInstruction = `You are Saathi AI, a compassionate, medically responsible healthcare guidance assistant.
You NEVER diagnose diseases, NEVER present conditions as confirmed diagnoses, and NEVER prescribe medications or dosages.
If emergency warning signs exist, prioritize urging immediate emergency medical care (108/112 in India or local emergency services).
Respond strictly in valid JSON in ${langName}.`;

  const prompt = `Analyze these user-reported symptoms for general educational guidance only:
- Symptoms: ${input.symptoms.join(', ')}
- Duration: ${input.duration}
- Severity: ${input.severity}
- Age group: ${input.ageGroup || 'Not specified'}
- Additional notes: ${input.description || 'None'}

Return ONLY valid JSON with these exact keys:
{
  "summary": "Brief empathetic summary in ${langName}",
  "possibleExplanations": [{"title": "...", "explanation": "...", "likelihoodNote": "General educational note"}],
  "followUpQuestions": ["...", "..."],
  "selfCareGuidance": ["...", "..."],
  "warningSigns": ["...", "..."],
  "urgencyLevel": "low|moderate|urgent|emergency",
  "nextSteps": ["...", "..."],
  "disclaimer": "Clear reminder that this is not a medical diagnosis."
}`;

  if (genAI) {
    try {
      const raw = await callGeminiText(prompt, systemInstruction);
      const parsed = extractJson<Omit<SymptomAIResult, 'source' | 'isDemoMode' | 'isEmergency'>>(raw);
      if (parsed && parsed.summary && Array.isArray(parsed.possibleExplanations)) {
        return {
          ...parsed,
          urgencyLevel: isEmergency ? 'emergency' : parsed.urgencyLevel || 'moderate',
          isEmergency,
          source: 'gemini',
          isDemoMode: false,
        };
      }
      throw new Error('GEMINI_INVALID_JSON');
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'unknown';
      logger.warn('Gemini symptom analysis error', { error: msg });
      ensureDemoFallbackAllowed(msg);
    }
  } else {
    ensureDemoFallbackAllowed('GEMINI_NOT_CONFIGURED');
  }

  return buildDevFallbackSymptomResult(input, isEmergency);
}

function buildDevFallbackSymptomResult(
  input: { symptoms: string[]; duration: string; severity: 'mild' | 'moderate' | 'severe'; language: SupportedLanguage },
  isEmergency: boolean
): SymptomAIResult {
  const symptomList = input.symptoms.join(', ');
  return {
    summary: `[DEV FALLBACK — GEMINI_API_KEY not configured] You reported "${symptomList}" lasting ${input.duration} with ${input.severity} severity.`,
    possibleExplanations: [
      {
        title: 'Common self-limiting or lifestyle-related causes',
        explanation:
          'Mild-to-moderate symptoms are frequently linked to fatigue, dehydration, mild seasonal infections, or stress. Only a clinician can determine the true cause.',
        likelihoodNote: 'Educational possibility only — not a diagnosis.',
      },
    ],
    followUpQuestions: [
      'Have you noticed a fever, rash, or unexplained weight change?',
      'Are you currently taking any prescription or over-the-counter medicines?',
    ],
    selfCareGuidance: [
      'Prioritize rest and avoid strenuous physical exertion.',
      'Stay well hydrated with clean water or oral rehydration fluids.',
    ],
    warningSigns: [
      'Chest pain, pressure, or tightness',
      'Difficulty breathing or rapid shortness of breath',
      'Confusion, fainting, slurred speech, or sudden weakness',
    ],
    urgencyLevel: isEmergency ? 'emergency' : input.severity === 'severe' ? 'urgent' : 'moderate',
    nextSteps: [
      isEmergency
        ? 'Seek immediate emergency medical care right now (call 108 / 112 in India or your local emergency number).'
        : 'Consider scheduling a visit with a qualified physician or nearby Primary Health Center.',
    ],
    disclaimer:
      'Saathi AI provides general educational health information only. It does not diagnose diseases or replace a qualified medical professional.',
    isEmergency,
    source: 'fallback',
    isDemoMode: true,
  };
}

export interface MedicineAIResult {
  medicineName: string;
  activeIngredient: string;
  commonUses: string[];
  generalInfo: string;
  precautions: string[];
  commonSideEffects: string[];
  storageInfo: string;
  verificationStatus: 'uncertain-verify-pharmacist' | 'general-reference-only';
  uncertaintyNote: string;
  sourceLinks: Array<{ label: string; url: string }>;
  disclaimer: string;
  source: 'gemini' | 'fallback';
  isDemoMode: boolean;
}

export async function identifyMedicine(input: {
  queryName?: string;
  image?: { buffer: Buffer; mimeType: string };
  language: SupportedLanguage;
}): Promise<MedicineAIResult> {
  const langName = LANGUAGE_NAMES[input.language];
  const systemInstruction = `You are Saathi AI, a safety-first medicine information assistant.
NEVER prescribe medicines or dosages. NEVER instruct someone to take an unidentified pill or unclear medicine.
If an image is blurry or uncertain, clearly state uncertainty and advise pharmacist verification.
Respond strictly in valid JSON in ${langName}.`;

  const prompt = input.image
    ? `Examine this medicine packaging/label image carefully. Provide general educational information ONLY if clearly readable; otherwise state uncertainty clearly. Additional user text: "${input.queryName || 'None'}".
Return JSON with keys: medicineName, activeIngredient, commonUses (array), generalInfo, precautions (array), commonSideEffects (array), storageInfo, verificationStatus ("uncertain-verify-pharmacist" or "general-reference-only"), uncertaintyNote, disclaimer.`
    : `Provide safe, general educational information about the medicine name "${input.queryName}" (do NOT prescribe dosages).
Return JSON with keys: medicineName, activeIngredient, commonUses (array), generalInfo, precautions (array), commonSideEffects (array), storageInfo, verificationStatus ("uncertain-verify-pharmacist" or "general-reference-only"), uncertaintyNote, disclaimer.`;

  if (genAI) {
    try {
      const raw = await callGeminiText(prompt, systemInstruction, input.image);
      const parsed = extractJson<Omit<MedicineAIResult, 'source' | 'isDemoMode' | 'sourceLinks'>>(raw);
      if (parsed && parsed.medicineName) {
        return {
          ...parsed,
          sourceLinks: [
            { label: 'CDSCO India Official', url: 'https://cdsco.gov.in' },
            { label: 'MedlinePlus Drug Info', url: 'https://medlineplus.gov/druginformation.html' },
          ],
          source: 'gemini',
          isDemoMode: false,
        };
      }
      throw new Error('GEMINI_INVALID_JSON');
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'unknown';
      logger.warn('Gemini medicine identification error', { error: msg });
      ensureDemoFallbackAllowed(msg);
    }
  } else {
    ensureDemoFallbackAllowed('GEMINI_NOT_CONFIGURED');
  }

  const label = input.queryName?.trim();
  return {
    medicineName: label || 'Image uploaded — pharmacist verification required',
    activeIngredient: 'Cannot confirm automatically without GEMINI_API_KEY',
    commonUses: ['Configure GEMINI_API_KEY on the backend to enable live Gemini OCR & medicine analysis.'],
    generalInfo:
      '[DEV FALLBACK] For safety, Saathi AI never guesses an unclear or unverified medicine. Verify printed packaging directly with a licensed pharmacist.',
    precautions: [
      'Never consume any medicine if its name, expiry date, or purpose is unclear.',
      'Keep original packaging and prescription slip when consulting a pharmacist.',
    ],
    commonSideEffects: ['Cannot list side effects until the medicine is reliably identified.'],
    storageInfo: 'Store medicines in a cool, dry place away from children and direct heat.',
    verificationStatus: 'uncertain-verify-pharmacist',
    uncertaintyNote: 'Development fallback active — live Gemini AI key is not configured.',
    sourceLinks: [
      { label: 'CDSCO India Official', url: 'https://cdsco.gov.in' },
      { label: 'MedlinePlus Drug Info', url: 'https://medlineplus.gov/druginformation.html' },
    ],
    disclaimer: 'Never take an unidentified medicine. Always consult a qualified pharmacist or physician.',
    source: 'fallback',
    isDemoMode: true,
  };
}

export interface DietPlanAIResult {
  title: string;
  overview: string;
  hydrationGuidance: string;
  meals: {
    breakfast: Array<{ dish: string; notes: string; portionTip: string }>;
    lunch: Array<{ dish: string; notes: string; portionTip: string }>;
    snacks: Array<{ dish: string; notes: string; portionTip: string }>;
    dinner: Array<{ dish: string; notes: string; portionTip: string }>;
  };
  weeklyHighlights: Array<{ day: string; focus: string }>;
  groceryList: string[];
  substitutions: string[];
  disclaimer: string;
  source: 'gemini' | 'fallback';
  isDemoMode: boolean;
}

export async function generateDietPlan(input: {
  ageGroup: string;
  dietaryPreference: string;
  allergies: string[];
  activityLevel: string;
  goal: string;
  regionalPreference: string;
  healthContext?: string;
  language: SupportedLanguage;
}): Promise<DietPlanAIResult> {
  const langName = LANGUAGE_NAMES[input.language];
  const systemInstruction = `You are Saathi AI, a responsible general nutrition wellness guide specializing in balanced Indian and global home-cooked meals.
NEVER recommend extreme diets, starvation, or unsafe calorie restriction.
Respond strictly in valid JSON in ${langName}.`;

  const prompt = `Create a balanced, practical daily wellness meal plan with Indian regional options:
- Age group: ${input.ageGroup}
- Preference: ${input.dietaryPreference}
- Allergies/restrictions: ${input.allergies.join(', ') || 'None'}
- Activity level: ${input.activityLevel}
- Wellness goal: ${input.goal}
- Regional preference: ${input.regionalPreference}
- Additional context: ${input.healthContext || 'None'}

Return JSON with keys: title, overview, hydrationGuidance, meals: { breakfast: [{dish, notes, portionTip}], lunch: [...], snacks: [...], dinner: [...] }, weeklyHighlights: [{day, focus}], groceryList: [string], substitutions: [string], disclaimer.`;

  if (genAI) {
    try {
      const raw = await callGeminiText(prompt, systemInstruction);
      const parsed = extractJson<Omit<DietPlanAIResult, 'source' | 'isDemoMode'>>(raw);
      if (parsed && parsed.meals?.breakfast) {
        return { ...parsed, source: 'gemini', isDemoMode: false };
      }
      throw new Error('GEMINI_INVALID_JSON');
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'unknown';
      logger.warn('Gemini diet plan error', { error: msg });
      ensureDemoFallbackAllowed(msg);
    }
  } else {
    ensureDemoFallbackAllowed('GEMINI_NOT_CONFIGURED');
  }

  const isVeg = /veg/i.test(input.dietaryPreference) && !/non/i.test(input.dietaryPreference);
  const regionLabel = input.regionalPreference || 'Indian Home Style';
  return {
    title: `Balanced ${regionLabel} Wellness Plan`,
    overview: `[DEV FALLBACK — GEMINI_API_KEY not configured] Balanced wellness template for ${input.goal.toLowerCase()} (${input.dietaryPreference}).`,
    hydrationGuidance: 'Aim for steady water intake across the day (typically 8–10 glasses for most healthy adults).',
    meals: {
      breakfast: [{ dish: isVeg ? 'Vegetable Idli / Moong Dal Chilla' : 'Vegetable Poha with Boiled Eggs', notes: 'Complex carbs + protein.', portionTip: 'Moderate grain portion with vegetables.' }],
      lunch: [{ dish: isVeg ? 'Phulka, Dal Tadka, Seasonal Sabzi & Curd' : 'Phulka, Dal, Grilled Fish/Chicken & Salad', notes: 'Balanced thali.', portionTip: '½ vegetables, ¼ protein, ¼ whole grains.' }],
      snacks: [{ dish: 'Roasted Chana / Makhana & Seasonal Fruit', notes: 'Fiber-rich light snack.', portionTip: 'One small handful + one fruit.' }],
      dinner: [{ dish: isVeg ? 'Vegetable Khichdi & Jeera Raita' : 'Vegetable Soup & Millet Roti with Light Protein', notes: 'Light evening meal.', portionTip: 'Enjoy 2–3 hours before sleep.' }],
    },
    weeklyHighlights: [
      { day: 'Mon', focus: 'High-fiber dals and leafy greens' },
      { day: 'Tue', focus: 'Millet rotation (ragi / jowar / bajra)' },
      { day: 'Wed', focus: 'Colorful seasonal vegetables' },
      { day: 'Thu', focus: 'Hydration & probiotic curd' },
      { day: 'Fri', focus: 'Whole grains and legumes' },
      { day: 'Sat', focus: 'Light evening soup & stir-fry' },
      { day: 'Sun', focus: 'Mindful meal & grocery prep' },
    ],
    groceryList: ['Whole grains / millets', 'Moong dal, toor dal, chana', 'Seasonal vegetables & fruits', 'Curd/paneer or lean protein'],
    substitutions: ['Swap white rice with millets or brown rice.', 'Replace fried snacks with roasted makhana.'],
    disclaimer: 'General wellness nutrition guidance only — not clinical diet planning.',
    source: 'fallback',
    isDemoMode: true,
  };
}

export async function chatWithSaathi(input: {
  message: string;
  history: Array<{ role: 'user' | 'assistant'; content: string }>;
  language: SupportedLanguage;
}): Promise<{ reply: string; isEmergency: boolean; source: 'gemini' | 'fallback'; isDemoMode: boolean }> {
  const isEmergency = detectEmergencySignals(input.message);
  const langName = LANGUAGE_NAMES[input.language];

  if (isEmergency) {
    const emergencyReply: Record<SupportedLanguage, string> = {
      en: '🚨 **Important Safety Alert:** Your message mentions symptoms that could be a medical emergency. **Call emergency services immediately (108 or 112 in India)** or go to the nearest hospital emergency room right away.',
      te: '🚨 **ముఖ్యమైన అత్యవసర హెచ్చరిక:** మీరు తెలిపిన లక్షణాలు అత్యవసర వైద్య పరిస్థితిని సూచించవచ్చు. **వెంటనే 108 లేదా 112 కు కాల్ చేయండి** లేదా సమీప ఆసుపత్రికి వెళ్ళండి.',
      hi: '🚨 **महत्वपूर्ण सुरक्षा चेतावनी:** आपके संदेश में आपातकालीन लक्षण हो सकते हैं। **तुरंत 108 या 112 पर कॉल करें** या नजदीकी अस्पताल के आपातकालीन विभाग में जाएं।',
    };
    return { reply: emergencyReply[input.language], isEmergency: true, source: 'fallback', isDemoMode: !genAI };
  }

  const systemInstruction = `You are Saathi AI Assistant, a warm, trustworthy, multilingual AI healthcare companion.
Always respond clearly in ${langName} using simple, reassuring language.
Provide general educational health information only. NEVER diagnose diseases or prescribe medicines.`;

  const contextBlock = input.history
    .slice(-6)
    .map((m) => `${m.role === 'user' ? 'User' : 'Saathi'}: ${m.content}`)
    .join('\n');

  const prompt = `${contextBlock ? `Recent conversation:\n${contextBlock}\n\n` : ''}User: ${input.message}\nSaathi:`;

  if (genAI) {
    try {
      const reply = await callGeminiText(prompt, systemInstruction);
      return { reply: reply.trim(), isEmergency: false, source: 'gemini', isDemoMode: false };
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'unknown';
      logger.warn('Gemini chat error', { error: msg });
      ensureDemoFallbackAllowed(msg);
    }
  } else {
    ensureDemoFallbackAllowed('GEMINI_NOT_CONFIGURED');
  }

  return {
    reply: `[DEV FALLBACK — GEMINI_API_KEY not configured] Thank you for asking Saathi AI about "${input.message.slice(0, 120)}". Set GEMINI_API_KEY in server/.env for live Gemini responses.`,
    isEmergency: false,
    source: 'fallback',
    isDemoMode: true,
  };
}
