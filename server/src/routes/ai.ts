import { Router, Response, NextFunction } from 'express';
import { z } from 'zod';
import {
  AIInteraction,
  AIUsageLog,
  Conversation,
  Message,
  SymptomAssessment,
  MedicineIdentification,
} from '../models';
import { optionalAuth, AuthRequest } from '../middleware/auth';
import { aiLimiter } from '../middleware/rateLimiter';
import { validateBody } from '../middleware/validate';
import { medicineImageUpload } from '../middleware/upload';
import {
  analyzeSymptoms,
  chatWithSaathi,
  generateDietPlan,
  identifyMedicine,
  SupportedLanguage,
} from '../services/geminiService';
import { uploadMedicineImage } from '../services/storageService';
import { AppError } from '../utils/errors';

const router = Router();
router.use(aiLimiter);

const symptomSchema = z.object({
  symptoms: z.array(z.string().min(1).max(80)).min(1, 'Please select or enter at least one symptom').max(15),
  duration: z.string().min(1).max(80),
  severity: z.enum(['mild', 'moderate', 'severe']),
  description: z.string().max(1500).optional().default(''),
  language: z.enum(['en', 'te', 'hi']).optional().default('en'),
  ageGroup: z.string().max(30).optional().default(''),
});

const dietSchema = z.object({
  ageGroup: z.string().min(1).max(40).default('26-35'),
  dietaryPreference: z.string().min(1).max(50).default('Vegetarian'),
  allergies: z.array(z.string().max(50)).max(15).optional().default([]),
  activityLevel: z.string().min(1).max(50).default('Moderate'),
  goal: z.string().min(1).max(100).default('Balanced everyday wellness'),
  regionalPreference: z.string().max(80).optional().default('South Indian'),
  healthContext: z.string().max(600).optional().default(''),
  language: z.enum(['en', 'te', 'hi']).optional().default('en'),
});

const chatSchema = z.object({
  message: z.string().min(1, 'Please enter a message').max(2000),
  conversationId: z.string().optional(),
  language: z.enum(['en', 'te', 'hi']).optional().default('en'),
});

const wellnessSchema = z.object({
  topic: z.string().min(2).max(200),
  language: z.enum(['en', 'te', 'hi']).optional().default('en'),
});

async function logUsage(
  userId: string | null,
  feature: 'chat' | 'symptom' | 'medicine' | 'diet' | 'wellness',
  language: string,
  source: 'gemini' | 'fallback',
  success: boolean,
  latencyMs: number,
  errorCode = ''
) {
  await AIUsageLog.create({
    userId: userId || undefined,
    feature,
    language,
    source,
    success,
    latencyMs,
    errorCode,
  }).catch(() => {});
}

router.post(
  '/symptom-assessment',
  optionalAuth,
  validateBody(symptomSchema),
  async (req: AuthRequest, res: Response, next: NextFunction) => {
    const start = Date.now();
    try {
      const result = await analyzeSymptoms(req.body);
      const userId = req.user?.userId || null;
      await logUsage(userId, 'symptom', req.body.language, result.source, true, Date.now() - start);

      let interactionId: string | undefined;
      if (userId) {
        const [, interaction] = await Promise.all([
          SymptomAssessment.create({
            userId,
            symptoms: req.body.symptoms,
            duration: req.body.duration,
            severity: req.body.severity,
            description: req.body.description,
            language: req.body.language,
            result,
            source: result.source,
            isDemoMode: result.isDemoMode,
          }),
          AIInteraction.create({
            userId,
            type: 'symptom',
            title: `Symptom check: ${req.body.symptoms.slice(0, 3).join(', ')}`,
            summary: result.summary.slice(0, 180),
            language: req.body.language,
            payload: { input: req.body, result },
            source: result.source,
            isDemoMode: result.isDemoMode,
          }),
        ]);
        interactionId = String(interaction._id);
      }

      return res.json({ success: true, data: { result, interactionId } });
    } catch (err) {
      await logUsage(req.user?.userId || null, 'symptom', req.body.language, 'fallback', false, Date.now() - start, 'ERROR');
      return next(err);
    }
  }
);

router.post(
  '/medicine-identification',
  optionalAuth,
  medicineImageUpload.single('image'),
  async (req: AuthRequest, res: Response, next: NextFunction) => {
    const start = Date.now();
    const language = (['en', 'te', 'hi'].includes(req.body?.language) ? req.body.language : 'en') as SupportedLanguage;
    try {
      const queryName = typeof req.body?.medicineName === 'string' ? req.body.medicineName.trim() : '';
      if (!req.file && !queryName) {
        return next(AppError.badRequest('Please upload a medicine image or enter a medicine name.'));
      }

      const storedImage = req.file
        ? await uploadMedicineImage(req.file.buffer, req.file.mimetype)
        : { provider: 'none' as const, url: '', publicId: '' };

      const result = await identifyMedicine({
        queryName: queryName || undefined,
        image: req.file ? { buffer: req.file.buffer, mimeType: req.file.mimetype } : undefined,
        language,
      });

      const userId = req.user?.userId || null;
      await logUsage(userId, 'medicine', language, result.source, true, Date.now() - start);

      let interactionId: string | undefined;
      if (userId) {
        const [, interaction] = await Promise.all([
          MedicineIdentification.create({
            userId,
            inputMode: req.file ? 'image' : 'text',
            queryName,
            imageMimeType: req.file?.mimetype || '',
            imageUrl: storedImage.url,
            imageProvider: storedImage.provider,
            language,
            result,
            source: result.source,
            isDemoMode: result.isDemoMode,
          }),
          AIInteraction.create({
            userId,
            type: 'medicine',
            title: `Medicine check: ${result.medicineName.slice(0, 60)}`,
            summary: result.uncertaintyNote || result.generalInfo.slice(0, 180),
            language,
            payload: { queryName, imageProvider: storedImage.provider, result },
            source: result.source,
            isDemoMode: result.isDemoMode,
          }),
        ]);
        interactionId = String(interaction._id);
      }

      return res.json({
        success: true,
        data: { result, interactionId, imageStorage: { provider: storedImage.provider } },
      });
    } catch (err) {
      await logUsage(req.user?.userId || null, 'medicine', language, 'fallback', false, Date.now() - start, 'ERROR');
      return next(err);
    }
  }
);

router.post(
  '/diet-plan',
  optionalAuth,
  validateBody(dietSchema),
  async (req: AuthRequest, res: Response, next: NextFunction) => {
    const start = Date.now();
    try {
      const result = await generateDietPlan(req.body);
      const userId = req.user?.userId || null;
      await logUsage(userId, 'diet', req.body.language, result.source, true, Date.now() - start);

      let interactionId: string | undefined;
      if (userId) {
        const interaction = await AIInteraction.create({
          userId,
          type: 'diet',
          title: result.title,
          summary: result.overview.slice(0, 180),
          language: req.body.language,
          payload: { preferences: req.body, plan: result },
          source: result.source,
          isDemoMode: result.isDemoMode,
        });
        interactionId = String(interaction._id);
      }

      return res.json({ success: true, data: { plan: result, interactionId } });
    } catch (err) {
      await logUsage(req.user?.userId || null, 'diet', req.body.language, 'fallback', false, Date.now() - start, 'ERROR');
      return next(err);
    }
  }
);

router.post(
  '/chat',
  optionalAuth,
  validateBody(chatSchema),
  async (req: AuthRequest, res: Response, next: NextFunction) => {
    const start = Date.now();
    try {
      const userId = req.user?.userId || null;
      const { message, language, conversationId } = req.body;

      let conversation =
        userId && conversationId
          ? await Conversation.findOne({ _id: conversationId, userId }).catch(() => null)
          : null;

      const historyDocs = conversation
        ? await Message.find({ conversationId: conversation._id }).sort({ createdAt: -1 }).limit(6).lean()
        : [];
      const history = historyDocs
        .reverse()
        .map((m) => ({ role: m.role as 'user' | 'assistant', content: m.content }));

      const aiRes = await chatWithSaathi({ message, history, language });
      await logUsage(userId, 'chat', language, aiRes.source, true, Date.now() - start);

      if (userId) {
        if (!conversation) {
          conversation = await Conversation.create({
            userId,
            title: message.slice(0, 56),
            language,
            lastMessageAt: new Date(),
          });
        } else {
          conversation.lastMessageAt = new Date();
          await conversation.save();
        }

        await Message.insertMany([
          { conversationId: conversation._id, userId, role: 'user', content: message, language },
          {
            conversationId: conversation._id,
            userId,
            role: 'assistant',
            content: aiRes.reply,
            language,
            metadata: {
              isEmergency: aiRes.isEmergency,
              source: aiRes.source,
              isDemoMode: aiRes.isDemoMode,
            },
          },
        ]);
      }

      return res.json({
        success: true,
        data: {
          reply: aiRes.reply,
          isEmergency: aiRes.isEmergency,
          source: aiRes.source,
          isDemoMode: aiRes.isDemoMode,
          conversationId: conversation ? String(conversation._id) : null,
        },
      });
    } catch (err) {
      await logUsage(req.user?.userId || null, 'chat', req.body.language, 'fallback', false, Date.now() - start, 'ERROR');
      return next(err);
    }
  }
);

router.post(
  '/wellness-guidance',
  optionalAuth,
  validateBody(wellnessSchema),
  async (req: AuthRequest, res: Response, next: NextFunction) => {
    const start = Date.now();
    try {
      const reply = await chatWithSaathi({
        message: `Provide balanced educational Ayurvedic wellness perspective (clearly distinguishing traditional claims from scientific evidence, with precautions) about: ${req.body.topic}`,
        history: [],
        language: req.body.language,
      });
      await logUsage(req.user?.userId || null, 'wellness', req.body.language, reply.source, true, Date.now() - start);
      return res.json({
        success: true,
        data: {
          topic: req.body.topic,
          guidance: reply.reply,
          source: reply.source,
          isDemoMode: reply.isDemoMode,
        },
      });
    } catch (err) {
      await logUsage(req.user?.userId || null, 'wellness', req.body.language, 'fallback', false, Date.now() - start, 'ERROR');
      return next(err);
    }
  }
);

export default router;
