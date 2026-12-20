import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  AlertTriangle,
  Bookmark,
  CheckCircle2,
  Download,
  Plus,
  Printer,
  RotateCcw,
  ShieldAlert,
  Stethoscope,
  X,
} from 'lucide-react';
import { AppLayout } from '../components/layout/AppLayout';
import { SaathiAIProcessing } from '../components/brand/SaathiAIProcessing';
import { Alert, Badge, Button, Card, Input, Select, Textarea } from '../components/ui/primitives';
import { api, getErrorMessage } from '../lib/api';
import { useLanguage } from '../context/LanguageContext';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { downloadJson } from '../lib/utils';

const COMMON_SYMPTOMS = [
  'Fever', 'Headache', 'Cough', 'Fatigue', 'Sore throat',
  'Nausea', 'Stomach discomfort', 'Body ache', 'Dizziness', 'Skin rash',
];

interface SymptomResult {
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

export function SymptomFinderPage() {
  const { language } = useLanguage();
  const { user } = useAuth();
  const { notify } = useToast();

  const [selectedSymptoms, setSelectedSymptoms] = useState<string[]>([]);
  const [customSymptom, setCustomSymptom] = useState('');
  const [duration, setDuration] = useState('1-2 days');
  const [severity, setSeverity] = useState<'mild' | 'moderate' | 'severe'>('mild');
  const [description, setDescription] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState<SymptomResult | null>(null);

  const toggleSymptom = (sym: string) => {
    setSelectedSymptoms((prev) =>
      prev.includes(sym) ? prev.filter((s) => s !== sym) : [...prev, sym]
    );
  };

  const addCustom = () => {
    const trimmed = customSymptom.trim();
    if (!trimmed) return;
    if (!selectedSymptoms.includes(trimmed)) {
      setSelectedSymptoms((prev) => [...prev, trimmed]);
    }
    setCustomSymptom('');
  };

  const handleAnalyze = async (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedSymptoms.length === 0) {
      setError('Please select or enter at least one symptom.');
      return;
    }
    setError('');
    setLoading(true);
    setResult(null);
    try {
      const { data } = await api.post('/ai/symptom-assessment', {
        symptoms: selectedSymptoms,
        duration,
        severity,
        description,
        language,
        ageGroup: user?.ageGroup || '',
      });
      setResult(data.data.result);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    if (!user) {
      notify('Please sign in to save this assessment.', 'info');
      return;
    }
    if (!result) return;
    try {
      await api.post('/saved-resources', {
        resourceType: 'symptom',
        resourceId: `sym-${Date.now()}`,
        title: `Symptom Check: ${selectedSymptoms.slice(0, 3).join(', ')}`,
        subtitle: `${duration} • ${severity} severity`,
        metadata: result,
      });
      notify('Assessment saved to your account.', 'success');
    } catch (err) {
      notify(getErrorMessage(err), 'error');
    }
  };

  const urgencyColors: Record<string, 'teal' | 'amber' | 'rose'> = {
    low: 'teal',
    moderate: 'amber',
    urgent: 'rose',
    emergency: 'rose',
  };

  return (
    <AppLayout
      title="AI Symptom Finder"
      subtitle="Educational symptom guidance with urgency cues and safety warnings"
    >
      <div className="space-y-6">
        <Alert variant="warning" title="Medical Safety Reminder">
          Saathi AI does not diagnose diseases. For chest pain, difficulty breathing, severe bleeding, or sudden weakness, call <strong>108 / 112</strong> (India) or local emergency services immediately.
        </Alert>

        <Card className="p-6 sm:p-8">
          <form onSubmit={handleAnalyze} className="space-y-6">
            <div>
              <label className="block text-sm font-bold text-navy mb-2">
                1. Select or add your symptoms
              </label>
              <div className="flex flex-wrap gap-2 mb-3">
                {COMMON_SYMPTOMS.map((sym) => {
                  const active = selectedSymptoms.includes(sym);
                  return (
                    <button
                      type="button"
                      key={sym}
                      onClick={() => toggleSymptom(sym)}
                      className={`px-3.5 py-1.5 rounded-full text-xs font-semibold border transition ${
                        active
                          ? 'bg-navy text-white border-navy'
                          : 'bg-white text-navy border-slate-200 hover:border-teal-400'
                      }`}
                    >
                      {sym}
                    </button>
                  );
                })}
              </div>
              <div className="flex gap-2 max-w-md">
                <Input
                  placeholder="Add another symptom (e.g., joint pain)"
                  value={customSymptom}
                  onChange={(e) => setCustomSymptom(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      addCustom();
                    }
                  }}
                />
                <Button type="button" variant="secondary" onClick={addCustom}>
                  <Plus className="w-4 h-4" /> Add
                </Button>
              </div>
              {selectedSymptoms.length > 0 && (
                <div className="flex flex-wrap gap-2 mt-3">
                  {selectedSymptoms.map((s) => (
                    <span
                      key={s}
                      className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-mint text-teal-900 text-xs font-bold"
                    >
                      {s}
                      <button type="button" onClick={() => toggleSymptom(s)} aria-label={`Remove ${s}`}>
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </span>
                  ))}
                </div>
              )}
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-bold text-navy mb-2">2. How long have you felt this?</label>
                <Select value={duration} onChange={(e) => setDuration(e.target.value)}>
                  <option value="Less than 24 hours">Less than 24 hours</option>
                  <option value="1-2 days">1–2 days</option>
                  <option value="3-7 days">3–7 days</option>
                  <option value="1-2 weeks">1–2 weeks</option>
                  <option value="More than 2 weeks">More than 2 weeks</option>
                </Select>
              </div>
              <div>
                <label className="block text-sm font-bold text-navy mb-2">3. How severe does it feel?</label>
                <div className="grid grid-cols-3 gap-2">
                  {(['mild', 'moderate', 'severe'] as const).map((lvl) => (
                    <button
                      type="button"
                      key={lvl}
                      onClick={() => setSeverity(lvl)}
                      className={`h-11 rounded-2xl text-sm font-semibold capitalize border transition ${
                        severity === lvl
                          ? lvl === 'severe'
                            ? 'bg-rose-600 text-white border-rose-600'
                            : 'bg-teal-600 text-white border-teal-600'
                          : 'bg-white text-navy border-slate-200 hover:bg-slate-50'
                      }`}
                    >
                      {lvl}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div>
              <label className="block text-sm font-bold text-navy mb-2">4. Additional context (optional)</label>
              <Textarea
                rows={3}
                placeholder="Any other details like temperature, recent travel, or what eases symptoms..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />
            </div>

            {error && <Alert variant="danger">{error}</Alert>}

            <div className="flex flex-wrap gap-3">
              <Button type="submit" variant="gradient" size="lg" disabled={loading}>
                {loading ? (
                  <SaathiAIProcessing isLoading variant="button" message="Analyzing" />
                ) : (
                  <Stethoscope className="w-5 h-5" />
                )}
                {loading ? 'Analyzing...' : 'Analyze Symptoms'}
              </Button>
              <Button
                type="button"
                variant="outline"
                size="lg"
                onClick={() => {
                  setSelectedSymptoms([]);
                  setDescription('');
                  setResult(null);
                  setError('');
                }}
              >
                <RotateCcw className="w-4 h-4" /> Start New
              </Button>
            </div>
          </form>
        </Card>

        {/* Signature Rotating Saathi Logo */}
        <SaathiAIProcessing
          isLoading={loading}
          variant="inline"
          message="Saathi is analyzing your symptoms..."
          subMessage="Checking urgency signals and preparing plain-language guidance"
        />

        {result && !loading && (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-5"
          >
            {result.isEmergency && (
              <Alert variant="danger" title="Immediate Emergency Action Recommended">
                Your reported symptoms may signal an urgent medical emergency. Do not rely on AI — please call <strong>108 / 112</strong> or go to the nearest emergency hospital right now.
              </Alert>
            )}

            <Card className="p-6 sm:p-8 space-y-6">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge variant={urgencyColors[result.urgencyLevel] || 'teal'}>
                      Urgency: {result.urgencyLevel.toUpperCase()}
                    </Badge>
                    <Badge variant={result.isDemoMode ? 'amber' : 'blue'}>
                      {result.isDemoMode ? 'Demo / Safe Fallback Mode' : 'Live Gemini AI'}
                    </Badge>
                  </div>
                  <h2 className="font-display font-bold text-2xl text-navy">Your Guidance Summary</h2>
                </div>
                <div className="flex flex-wrap gap-2">
                  <Button variant="secondary" size="sm" onClick={handleSave}>
                    <Bookmark className="w-4 h-4" /> Save
                  </Button>
                  <Button variant="outline" size="sm" onClick={() => window.print()}>
                    <Printer className="w-4 h-4" /> Print
                  </Button>
                  <Button variant="outline" size="sm" onClick={() => downloadJson(result, 'saathi-symptom-summary.json')}>
                    <Download className="w-4 h-4" /> Download
                  </Button>
                </div>
              </div>

              <p className="text-sm sm:text-base text-slate-700 leading-relaxed">{result.summary}</p>

              <div className="grid md:grid-cols-2 gap-5">
                <div className="rounded-2xl bg-skysoft/60 p-5 space-y-3">
                  <h3 className="font-display font-bold text-navy flex items-center gap-2">
                    <Stethoscope className="w-4 h-4 text-accentblue" /> Possible Explanations (Educational)
                  </h3>
                  {result.possibleExplanations.map((exp, i) => (
                    <div key={i} className="rounded-xl bg-white p-3.5 border border-blue-100">
                      <p className="font-semibold text-sm text-navy">{exp.title}</p>
                      <p className="text-xs text-slate-600 mt-1">{exp.explanation}</p>
                      <p className="text-[11px] text-accentblue font-medium mt-1">{exp.likelihoodNote}</p>
                    </div>
                  ))}
                </div>

                <div className="rounded-2xl bg-rose-50 p-5 space-y-3 border border-rose-100">
                  <h3 className="font-display font-bold text-rose-900 flex items-center gap-2">
                    <ShieldAlert className="w-4 h-4 text-rose-600" /> Warning Signs to Watch For
                  </h3>
                  <ul className="space-y-2 text-sm text-rose-900/90">
                    {result.warningSigns.map((w, i) => (
                      <li key={i} className="flex items-start gap-2">
                        <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                        <span>{w}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="grid md:grid-cols-2 gap-5">
                <div className="rounded-2xl bg-mint/45 p-5 space-y-2.5">
                  <h3 className="font-display font-bold text-navy">General Self-Care</h3>
                  <ul className="space-y-2 text-sm text-slate-700">
                    {result.selfCareGuidance.map((item, i) => (
                      <li key={i} className="flex items-start gap-2">
                        <CheckCircle2 className="w-4 h-4 text-teal-600 shrink-0 mt-0.5" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="rounded-2xl bg-slate-50 p-5 space-y-2.5 border border-slate-100">
                  <h3 className="font-display font-bold text-navy">Recommended Next Steps</h3>
                  <ul className="space-y-2 text-sm text-slate-700">
                    {result.nextSteps.map((step, i) => (
                      <li key={i} className="flex items-start gap-2">
                        <span className="font-bold text-teal-600">{i + 1}.</span>
                        <span>{step}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              {result.followUpQuestions.length > 0 && (
                <div className="rounded-2xl border border-slate-200 p-5">
                  <h3 className="font-display font-bold text-navy text-sm mb-2">Helpful Questions to Ask Your Doctor</h3>
                  <ul className="list-disc list-inside text-sm text-slate-600 space-y-1">
                    {result.followUpQuestions.map((q, i) => (
                      <li key={i}>{q}</li>
                    ))}
                  </ul>
                </div>
              )}

              <p className="text-xs text-neutralgray border-t border-slate-100 pt-4">{result.disclaimer}</p>
            </Card>
          </motion.div>
        )}
      </div>
    </AppLayout>
  );
}
