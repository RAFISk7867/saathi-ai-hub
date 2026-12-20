import React, { useRef, useState } from 'react';
import { motion } from 'framer-motion';
import {
  AlertTriangle,
  Bookmark,
  ExternalLink,
  Pill,
  Printer,
  RotateCcw,
  Trash2,
  Upload,
} from 'lucide-react';
import { AppLayout } from '../components/layout/AppLayout';
import { SaathiAIProcessing } from '../components/brand/SaathiAIProcessing';
import { Alert, Badge, Button, Card, Input } from '../components/ui/primitives';
import { api, getErrorMessage } from '../lib/api';
import { useLanguage } from '../context/LanguageContext';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

interface MedicineResult {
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

export function MedicineIdentifierPage() {
  const { language } = useLanguage();
  const { user } = useAuth();
  const { notify } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string>('');
  const [medicineName, setMedicineName] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState<MedicineResult | null>(null);

  const handleFileChange = (selected: File | null) => {
    if (!selected) return;
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(selected.type)) {
      setError('Please upload a JPG, PNG, or WebP image.');
      return;
    }
    if (selected.size > 5 * 1024 * 1024) {
      setError('Image must be smaller than 5 MB.');
      return;
    }
    setError('');
    setFile(selected);
    setPreviewUrl(URL.createObjectURL(selected));
  };

  const clearImage = () => {
    setFile(null);
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setPreviewUrl('');
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleIdentify = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file && !medicineName.trim()) {
      setError('Please upload a medicine image or type the medicine name printed on the label.');
      return;
    }
    setError('');
    setLoading(true);
    setResult(null);

    try {
      const formData = new FormData();
      if (file) formData.append('image', file);
      if (medicineName.trim()) formData.append('medicineName', medicineName.trim());
      formData.append('language', language);

      const { data } = await api.post('/ai/medicine-identification', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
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
      notify('Please sign in to save medicine information.', 'info');
      return;
    }
    if (!result) return;
    try {
      await api.post('/saved-resources', {
        resourceType: 'medicine',
        resourceId: `med-${Date.now()}`,
        title: result.medicineName,
        subtitle: result.activeIngredient,
        metadata: result,
      });
      notify('Medicine info saved.', 'success');
    } catch (err) {
      notify(getErrorMessage(err), 'error');
    }
  };

  return (
    <AppLayout
      title="AI Medicine Identifier"
      subtitle="Upload packaging/label photos or search by printed medicine name"
    >
      <div className="space-y-6">
        <Alert variant="warning" title="Pharmacist Verification Required">
          Never consume any medicine if you are unsure what it is. Saathi AI provides educational reference info only and never prescribes dosages.
        </Alert>

        <Card className="p-6 sm:p-8">
          <form onSubmit={handleIdentify} className="space-y-6">
            <div
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();
                handleFileChange(e.dataTransfer.files?.[0] || null);
              }}
              className="rounded-3xl border-2 border-dashed border-teal-300 bg-mint/20 p-6 sm:p-8 text-center transition hover:bg-mint/35"
            >
              {previewUrl ? (
                <div className="space-y-4 flex flex-col items-center">
                  <img
                    src={previewUrl}
                    alt="Medicine packaging preview"
                    className="max-h-56 rounded-2xl shadow-md border border-white object-contain"
                  />
                  <div className="flex flex-wrap gap-2 justify-center">
                    <Button type="button" variant="outline" size="sm" onClick={() => fileInputRef.current?.click()}>
                      Replace Image
                    </Button>
                    <Button type="button" variant="danger" size="sm" onClick={clearImage}>
                      <Trash2 className="w-4 h-4" /> Remove
                    </Button>
                  </div>
                </div>
              ) : (
                <div className="space-y-3">
                  <div className="w-14 h-14 rounded-2xl bg-white shadow-soft mx-auto flex items-center justify-center text-teal-600">
                    <Upload className="w-7 h-7" />
                  </div>
                  <p className="font-display font-bold text-navy">Drag & drop a medicine strip or label image</p>
                  <p className="text-xs text-neutralgray">Supports JPG, PNG, WebP up to 5 MB • Camera capture supported on mobile</p>
                  <Button type="button" variant="secondary" size="sm" onClick={() => fileInputRef.current?.click()}>
                    Choose Image
                  </Button>
                </div>
              )}
              <input
                ref={fileInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                capture="environment"
                className="hidden"
                onChange={(e) => handleFileChange(e.target.files?.[0] || null)}
              />
            </div>

            <div className="max-w-lg">
              <label className="block text-sm font-bold text-navy mb-2">
                Or type the printed medicine name
              </label>
              <Input
                placeholder="e.g., Paracetamol 500mg"
                value={medicineName}
                onChange={(e) => setMedicineName(e.target.value)}
              />
            </div>

            {error && <Alert variant="danger">{error}</Alert>}

            <div className="flex flex-wrap gap-3">
              <Button type="submit" variant="gradient" size="lg" disabled={loading}>
                {loading ? (
                  <SaathiAIProcessing isLoading variant="button" message="Identifying" />
                ) : (
                  <Pill className="w-5 h-5" />
                )}
                {loading ? 'Identifying...' : 'Identify Medicine'}
              </Button>
              <Button
                type="button"
                variant="outline"
                size="lg"
                onClick={() => {
                  clearImage();
                  setMedicineName('');
                  setResult(null);
                  setError('');
                }}
              >
                <RotateCcw className="w-4 h-4" /> Clear
              </Button>
            </div>
          </form>
        </Card>

        <SaathiAIProcessing
          isLoading={loading}
          variant="inline"
          message="Saathi is identifying your medicine..."
          subMessage="Checking label clarity, precautions, and safe reference notes"
        />

        {result && !loading && (
          <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
            <Card className="p-6 sm:p-8 space-y-6">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <div className="flex flex-wrap gap-2 mb-2">
                    <Badge variant={result.verificationStatus === 'uncertain-verify-pharmacist' ? 'amber' : 'teal'}>
                      {result.verificationStatus === 'uncertain-verify-pharmacist'
                        ? 'Uncertain — Verify with Pharmacist'
                        : 'General Reference Info'}
                    </Badge>
                    <Badge variant={result.isDemoMode ? 'amber' : 'blue'}>
                      {result.isDemoMode ? 'Demo / Safe Fallback' : 'Live Gemini AI'}
                    </Badge>
                  </div>
                  <h2 className="font-display font-extrabold text-2xl text-navy">{result.medicineName}</h2>
                  <p className="text-sm text-teal-700 font-semibold mt-1">{result.activeIngredient}</p>
                </div>
                <div className="flex gap-2">
                  <Button variant="secondary" size="sm" onClick={handleSave}>
                    <Bookmark className="w-4 h-4" /> Save
                  </Button>
                  <Button variant="outline" size="sm" onClick={() => window.print()}>
                    <Printer className="w-4 h-4" /> Print
                  </Button>
                </div>
              </div>

              {result.uncertaintyNote && (
                <Alert variant="warning" title="Verification Notice">
                  {result.uncertaintyNote}
                </Alert>
              )}

              <p className="text-sm text-slate-700 leading-relaxed">{result.generalInfo}</p>

              <div className="grid md:grid-cols-2 gap-5">
                <div className="rounded-2xl bg-skysoft/60 p-5 space-y-2">
                  <h3 className="font-display font-bold text-navy text-sm">Common Uses</h3>
                  <ul className="list-disc list-inside text-sm text-slate-700 space-y-1">
                    {result.commonUses.map((u, i) => <li key={i}>{u}</li>)}
                  </ul>
                </div>
                <div className="rounded-2xl bg-amber-50 p-5 space-y-2 border border-amber-100">
                  <h3 className="font-display font-bold text-amber-900 text-sm flex items-center gap-1.5">
                    <AlertTriangle className="w-4 h-4" /> Precautions
                  </h3>
                  <ul className="list-disc list-inside text-sm text-amber-900/90 space-y-1">
                    {result.precautions.map((p, i) => <li key={i}>{p}</li>)}
                  </ul>
                </div>
              </div>

              <div className="grid md:grid-cols-2 gap-5">
                <div className="rounded-2xl bg-slate-50 p-5 border border-slate-100">
                  <h3 className="font-display font-bold text-navy text-sm mb-2">Possible Side Effects</h3>
                  <ul className="list-disc list-inside text-sm text-slate-600 space-y-1">
                    {result.commonSideEffects.map((s, i) => <li key={i}>{s}</li>)}
                  </ul>
                </div>
                <div className="rounded-2xl bg-mint/40 p-5">
                  <h3 className="font-display font-bold text-navy text-sm mb-2">Storage Guidance</h3>
                  <p className="text-sm text-slate-700">{result.storageInfo}</p>
                </div>
              </div>

              <div className="flex flex-wrap gap-3 pt-2 border-t border-slate-100">
                {result.sourceLinks.map((src) => (
                  <a
                    key={src.url}
                    href={src.url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 text-xs font-bold text-accentblue hover:underline"
                  >
                    {src.label} <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                ))}
              </div>
              <p className="text-xs text-neutralgray">{result.disclaimer}</p>
            </Card>
          </motion.div>
        )}
      </div>
    </AppLayout>
  );
}
