import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Leaf, Search, Sparkles, AlertTriangle } from 'lucide-react';
import { AppLayout } from '../components/layout/AppLayout';
import { SaathiAIProcessing } from '../components/brand/SaathiAIProcessing';
import { Alert, Badge, Button, Card, Input } from '../components/ui/primitives';
import { api, getErrorMessage } from '../lib/api';
import { useLanguage } from '../context/LanguageContext';
import { useToast } from '../context/ToastContext';

interface Article {
  _id: string;
  title: string;
  category: string;
  summary: string;
  content: string;
  traditionalClaim: string;
  evidenceNote: string;
  precautions: string;
  source: string;
  tags: string[];
}

export function AyurvedaPage() {
  const { language } = useLanguage();
  const { notify } = useToast();
  const [category, setCategory] = useState('All');
  const [q, setQ] = useState('');
  const [topic, setTopic] = useState('');
  const [aiLoading, setAiLoading] = useState(false);
  const [aiGuidance, setAiGuidance] = useState<{ topic: string; guidance: string; isDemoMode: boolean } | null>(null);

  const articlesQuery = useQuery({
    queryKey: ['wellness-articles', q, category],
    queryFn: async () => {
      const { data } = await api.get('/healthcare/wellness-articles', {
        params: { ...(q ? { q } : {}), ...(category !== 'All' ? { category } : {}) },
      });
      return data.data.articles as Article[];
    },
  });

  const handleAsk = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!topic.trim()) return;
    setAiLoading(true);
    setAiGuidance(null);
    try {
      const { data } = await api.post('/ai/wellness-guidance', { topic: topic.trim(), language });
      setAiGuidance(data.data);
    } catch (err) {
      notify(getErrorMessage(err), 'error');
    } finally {
      setAiLoading(false);
    }
  };

  const categories = ['All', 'Daily Routine', 'Herbs & Spices', 'Nutrition', 'Mindfulness'];

  return (
    <AppLayout
      title="Ayurvedic Wellness"
      subtitle="Educational traditional wellness practices paired with evidence notes"
    >
      <div className="space-y-6">
        <Alert variant="info" title="Evidence & Safety First">
          Traditional Ayurvedic concepts are presented strictly for educational wellness awareness. Never replace prescribed medicines or delay medical care for serious conditions.
        </Alert>

        {/* Ask Saathi AI about a wellness topic */}
        <Card className="p-6 bg-gradient-to-br from-white to-mint/30">
          <h2 className="font-display font-bold text-navy flex items-center gap-2 mb-3">
            <Sparkles className="w-5 h-5 text-teal-600" /> Ask Saathi About a Traditional Wellness Practice
          </h2>
          <form onSubmit={handleAsk} className="flex flex-col sm:flex-row gap-3">
            <Input
              placeholder="e.g., Warm turmeric milk, Dinacharya morning routine, ginger tea..."
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
            />
            <Button type="submit" variant="gradient" disabled={aiLoading}>
              {aiLoading ? <SaathiAIProcessing isLoading variant="button" /> : <Leaf className="w-4 h-4" />}
              Explore
            </Button>
          </form>
          <SaathiAIProcessing
            isLoading={aiLoading}
            variant="inline"
            className="mt-4"
            message="Saathi is preparing your wellness guidance..."
          />
          {aiGuidance && !aiLoading && (
            <div className="mt-4 rounded-2xl bg-white border border-teal-100 p-4 space-y-2 text-sm text-navy">
              <div className="flex items-center justify-between">
                <span className="font-bold">{aiGuidance.topic}</span>
                {aiGuidance.isDemoMode && <Badge variant="amber">Demo Fallback</Badge>}
              </div>
              <p className="whitespace-pre-wrap text-slate-700 leading-relaxed">{aiGuidance.guidance}</p>
            </div>
          )}
        </Card>

        {/* Search & Categories */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex flex-wrap gap-2">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setCategory(cat)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-semibold border transition ${
                  category === cat
                    ? 'bg-navy text-white border-navy'
                    : 'bg-white text-navy border-slate-200 hover:border-teal-400'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
          <div className="relative w-full sm:w-64">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3.5" />
            <Input className="pl-9" placeholder="Search articles..." value={q} onChange={(e) => setQ(e.target.value)} />
          </div>
        </div>

        {/* Articles */}
        <div className="grid md:grid-cols-2 gap-5">
          {(articlesQuery.data || []).map((art) => (
            <Card key={art._id} className="p-6 space-y-3">
              <Badge variant="teal">{art.category}</Badge>
              <h3 className="font-display font-bold text-lg text-navy">{art.title}</h3>
              <p className="text-sm text-slate-600">{art.summary}</p>
              <div className="rounded-2xl bg-softwhite p-3.5 text-xs space-y-2 border border-slate-100">
                <p><strong className="text-navy">Traditional claim:</strong> {art.traditionalClaim}</p>
                <p><strong className="text-teal-700">Evidence note:</strong> {art.evidenceNote}</p>
                <p className="text-amber-800 flex items-start gap-1.5">
                  <AlertTriangle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                  <span><strong>Precaution:</strong> {art.precautions}</span>
                </p>
              </div>
              <p className="text-[11px] text-neutralgray">Source: {art.source}</p>
            </Card>
          ))}
        </div>
      </div>
    </AppLayout>
  );
}
