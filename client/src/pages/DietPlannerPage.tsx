import { useState } from 'react';
import { motion } from 'framer-motion';
import { Bookmark, Droplets, Printer, ShoppingBasket, Utensils } from 'lucide-react';
import { AppLayout } from '../components/layout/AppLayout';
import { SaathiAIProcessing } from '../components/brand/SaathiAIProcessing';
import { Alert, Badge, Button, Card, Input, Select } from '../components/ui/primitives';
import { api, getErrorMessage } from '../lib/api';
import { useLanguage } from '../context/LanguageContext';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

interface DietPlanResult {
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

export function DietPlannerPage() {
  const { language } = useLanguage();
  const { user } = useAuth();
  const { notify } = useToast();

  const [ageGroup, setAgeGroup] = useState('26-35');
  const [dietaryPreference, setDietaryPreference] = useState('Vegetarian');
  const [regionalPreference, setRegionalPreference] = useState('South Indian');
  const [activityLevel, setActivityLevel] = useState('Moderate');
  const [goal, setGoal] = useState('Balanced everyday energy & wellness');
  const [allergiesText, setAllergiesText] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [plan, setPlan] = useState<DietPlanResult | null>(null);

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    setPlan(null);
    try {
      const allergies = allergiesText.split(',').map((s) => s.trim()).filter(Boolean);
      const { data } = await api.post('/ai/diet-plan', {
        ageGroup,
        dietaryPreference,
        regionalPreference,
        activityLevel,
        goal,
        allergies,
        language,
      });
      setPlan(data.data.plan);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    if (!user) {
      notify('Please sign in to save your diet plan.', 'info');
      return;
    }
    if (!plan) return;
    try {
      await api.post('/diet-plans', {
        title: plan.title,
        preferences: { ageGroup, dietaryPreference, regionalPreference, activityLevel, goal },
        plan,
        language,
        source: plan.source,
        isDemoMode: plan.isDemoMode,
      });
      notify('Diet plan saved to your dashboard!', 'success');
    } catch (err) {
      notify(getErrorMessage(err), 'error');
    }
  };

  return (
    <AppLayout
      title="AI Diet Planner"
      subtitle="Balanced regional Indian wellness meal guidance and weekly grocery lists"
    >
      <div className="space-y-6">
        <Card className="p-6 sm:p-8">
          <form onSubmit={handleGenerate} className="space-y-5">
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-bold text-navy mb-1.5">Age Group</label>
                <Select value={ageGroup} onChange={(e) => setAgeGroup(e.target.value)}>
                  <option value="18-25">18–25 years</option>
                  <option value="26-35">26–35 years</option>
                  <option value="36-50">36–50 years</option>
                  <option value="51+">51+ years</option>
                </Select>
              </div>
              <div>
                <label className="block text-xs font-bold text-navy mb-1.5">Dietary Preference</label>
                <Select value={dietaryPreference} onChange={(e) => setDietaryPreference(e.target.value)}>
                  <option value="Vegetarian">Vegetarian</option>
                  <option value="Non-Vegetarian">Non-Vegetarian</option>
                  <option value="Eggetarian">Eggetarian</option>
                  <option value="Vegan">Vegan</option>
                </Select>
              </div>
              <div>
                <label className="block text-xs font-bold text-navy mb-1.5">Regional Cuisine Style</label>
                <Select value={regionalPreference} onChange={(e) => setRegionalPreference(e.target.value)}>
                  <option value="South Indian">South Indian</option>
                  <option value="North Indian">North Indian</option>
                  <option value="West Indian">West Indian</option>
                  <option value="East Indian">East Indian</option>
                  <option value="Balanced Mixed Indian">Balanced Mixed Indian</option>
                </Select>
              </div>
              <div>
                <label className="block text-xs font-bold text-navy mb-1.5">Activity Level</label>
                <Select value={activityLevel} onChange={(e) => setActivityLevel(e.target.value)}>
                  <option value="Light">Light (desk work)</option>
                  <option value="Moderate">Moderate (regular walking)</option>
                  <option value="Active">Active (daily exercise)</option>
                </Select>
              </div>
              <div>
                <label className="block text-xs font-bold text-navy mb-1.5">Wellness Goal</label>
                <Input value={goal} onChange={(e) => setGoal(e.target.value)} />
              </div>
              <div>
                <label className="block text-xs font-bold text-navy mb-1.5">Allergies (comma separated)</label>
                <Input
                  placeholder="e.g., peanuts, lactose"
                  value={allergiesText}
                  onChange={(e) => setAllergiesText(e.target.value)}
                />
              </div>
            </div>

            {error && <Alert variant="danger">{error}</Alert>}

            <Button type="submit" variant="gradient" size="lg" disabled={loading}>
              {loading ? (
                <SaathiAIProcessing isLoading variant="button" message="Creating plan" />
              ) : (
                <Utensils className="w-5 h-5" />
              )}
              {loading ? 'Generating Plan...' : 'Generate Wellness Meal Plan'}
            </Button>
          </form>
        </Card>

        <SaathiAIProcessing
          isLoading={loading}
          variant="inline"
          message="Saathi is creating your personalized diet plan..."
          subMessage="Balancing regional home-style foods, hydration, and fiber"
        />

        {plan && !loading && (
          <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
            <Card className="p-6 sm:p-8 space-y-6">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <Badge variant={plan.isDemoMode ? 'amber' : 'teal'}>
                    {plan.isDemoMode ? 'Demo / Safe Fallback' : 'Live Gemini AI'}
                  </Badge>
                  <h2 className="font-display font-extrabold text-2xl text-navy mt-2">{plan.title}</h2>
                  <p className="text-sm text-neutralgray mt-1 max-w-2xl">{plan.overview}</p>
                </div>
                <div className="flex gap-2">
                  <Button variant="secondary" size="sm" onClick={handleSave}>
                    <Bookmark className="w-4 h-4" /> Save Plan
                  </Button>
                  <Button variant="outline" size="sm" onClick={() => window.print()}>
                    <Printer className="w-4 h-4" /> Print
                  </Button>
                </div>
              </div>

              <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {(['breakfast', 'lunch', 'snacks', 'dinner'] as const).map((slot) => (
                  <div key={slot} className="rounded-2xl bg-softwhite border border-slate-100 p-4 space-y-2">
                    <p className="text-xs font-extrabold uppercase tracking-wider text-teal-700">{slot}</p>
                    {plan.meals[slot].map((item, i) => (
                      <div key={i} className="space-y-1">
                        <p className="font-display font-bold text-sm text-navy">{item.dish}</p>
                        <p className="text-xs text-slate-600">{item.notes}</p>
                        <p className="text-[11px] font-semibold text-teal-700">{item.portionTip}</p>
                      </div>
                    ))}
                  </div>
                ))}
              </div>

              <div className="rounded-2xl bg-skysoft/70 p-5 flex items-start gap-3">
                <Droplets className="w-5 h-5 text-accentblue shrink-0 mt-0.5" />
                <div>
                  <h3 className="font-display font-bold text-sm text-navy">Hydration Guidance</h3>
                  <p className="text-sm text-slate-700 mt-1">{plan.hydrationGuidance}</p>
                </div>
              </div>

              <div className="grid md:grid-cols-2 gap-5">
                <div className="rounded-2xl bg-mint/35 p-5 space-y-2">
                  <h3 className="font-display font-bold text-navy text-sm flex items-center gap-2">
                    <ShoppingBasket className="w-4 h-4 text-teal-700" /> Weekly Grocery Essentials
                  </h3>
                  <ul className="list-disc list-inside text-sm text-slate-700 space-y-1">
                    {plan.groceryList.map((g, i) => <li key={i}>{g}</li>)}
                  </ul>
                </div>

                <div className="rounded-2xl bg-slate-50 p-5 border border-slate-100 space-y-2">
                  <h3 className="font-display font-bold text-navy text-sm">7-Day Wellness Rhythm</h3>
                  <div className="grid grid-cols-1 gap-1.5 text-xs">
                    {plan.weeklyHighlights.map((d) => (
                      <div key={d.day} className="flex gap-3">
                        <span className="font-bold text-teal-700 w-10">{d.day}</span>
                        <span className="text-slate-700">{d.focus}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <p className="text-xs text-neutralgray border-t border-slate-100 pt-4">{plan.disclaimer}</p>
            </Card>
          </motion.div>
        )}
      </div>
    </AppLayout>
  );
}
