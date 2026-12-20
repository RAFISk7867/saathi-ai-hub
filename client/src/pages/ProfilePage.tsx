import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Download, Save, Trash2, ShieldCheck } from 'lucide-react';
import { AppLayout } from '../components/layout/AppLayout';
import { Alert, Button, Card, Input, Select } from '../components/ui/primitives';
import { useAuth } from '../context/AuthContext';
import { useLanguage, Language } from '../context/LanguageContext';
import { useToast } from '../context/ToastContext';
import { api, getErrorMessage } from '../lib/api';
import { downloadJson } from '../lib/utils';

export function ProfilePage() {
  const { user, logout, refreshUser } = useAuth();
  const { setLanguage } = useLanguage();
  const { notify } = useToast();
  const navigate = useNavigate();

  const [name, setName] = useState(user?.name || '');
  const [preferredLanguage, setPreferredLanguage] = useState<Language>(user?.preferredLanguage || 'en');
  const [ageGroup, setAgeGroup] = useState(user?.ageGroup || '');
  const [state, setState] = useState('');
  const [city, setCity] = useState('');
  const [dietaryPreference, setDietaryPreference] = useState('vegetarian');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!user) return;
    api.get('/users/profile').then(({ data }) => {
      const u = data.data.user;
      const p = data.data.profile;
      setName(u.name || '');
      setPreferredLanguage(u.preferredLanguage || 'en');
      setAgeGroup(u.ageGroup || '');
      setState(p.state || '');
      setCity(p.city || '');
      setDietaryPreference(p.dietaryPreference || 'vegetarian');
    }).catch(() => {});
  }, [user]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.put('/users/profile', {
        name,
        preferredLanguage,
        ageGroup,
        state,
        city,
        dietaryPreference,
      });
      setLanguage(preferredLanguage);
      await refreshUser();
      notify('Profile and preferences saved!', 'success');
    } catch (err) {
      notify(getErrorMessage(err), 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleExport = async () => {
    try {
      const { data } = await api.get('/users/export');
      downloadJson(data.data, 'saathi-ai-my-data.json');
      notify('Your data export has downloaded.', 'success');
    } catch (err) {
      notify(getErrorMessage(err), 'error');
    }
  };

  const handleDelete = async () => {
    if (!window.confirm('Permanently delete your account and all saved data? This cannot be undone.')) return;
    try {
      await api.delete('/users/account');
      await logout();
      notify('Your account has been permanently deleted.', 'info');
      navigate('/');
    } catch (err) {
      notify(getErrorMessage(err), 'error');
    }
  };

  if (!user) {
    return (
      <AppLayout title="Profile & Settings" subtitle="Manage your preferences and privacy">
        <Card className="p-8 text-center">
          <p className="text-sm text-neutralgray mb-4">Please sign in to manage your profile and privacy settings.</p>
          <Button variant="gradient" onClick={() => navigate('/login')}>Sign In</Button>
        </Card>
      </AppLayout>
    );
  }

  return (
    <AppLayout title="Profile & Privacy Settings" subtitle="Manage personal details, language & data controls">
      <div className="space-y-6 max-w-3xl">
        <Card className="p-6 sm:p-8">
          <form onSubmit={handleSave} className="space-y-4">
            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-navy mb-1">Full Name</label>
                <Input value={name} onChange={(e) => setName(e.target.value)} required />
              </div>
              <div>
                <label className="block text-xs font-bold text-navy mb-1">Email (read-only)</label>
                <Input value={user.email} disabled className="bg-slate-50" />
              </div>
              <div>
                <label className="block text-xs font-bold text-navy mb-1">Preferred Language</label>
                <Select value={preferredLanguage} onChange={(e) => setPreferredLanguage(e.target.value as Language)}>
                  <option value="en">English</option>
                  <option value="te">తెలుగు (Telugu)</option>
                  <option value="hi">हिन्दी (Hindi)</option>
                </Select>
              </div>
              <div>
                <label className="block text-xs font-bold text-navy mb-1">Age Group (optional)</label>
                <Select value={ageGroup} onChange={(e) => setAgeGroup(e.target.value)}>
                  <option value="">Prefer not to say</option>
                  <option value="18-25">18–25</option>
                  <option value="26-35">26–35</option>
                  <option value="36-50">36–50</option>
                  <option value="51+">51+</option>
                </Select>
              </div>
              <div>
                <label className="block text-xs font-bold text-navy mb-1">State (optional)</label>
                <Input placeholder="e.g., Telangana" value={state} onChange={(e) => setState(e.target.value)} />
              </div>
              <div>
                <label className="block text-xs font-bold text-navy mb-1">City (optional)</label>
                <Input placeholder="e.g., Hyderabad" value={city} onChange={(e) => setCity(e.target.value)} />
              </div>
            </div>
            <div>
              <label className="block text-xs font-bold text-navy mb-1">Dietary Preference</label>
              <Select value={dietaryPreference} onChange={(e) => setDietaryPreference(e.target.value)}>
                <option value="vegetarian">Vegetarian</option>
                <option value="non-vegetarian">Non-Vegetarian</option>
                <option value="eggetarian">Eggetarian</option>
                <option value="vegan">Vegan</option>
              </Select>
            </div>
            <Button type="submit" variant="gradient" disabled={saving}>
              <Save className="w-4 h-4" /> {saving ? 'Saving...' : 'Save Changes'}
            </Button>
          </form>
        </Card>

        <Card className="p-6 sm:p-8 space-y-4">
          <h3 className="font-display font-bold text-navy flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-teal-600" /> Privacy & Data Controls
          </h3>
          <Alert variant="info">
            You control your data. Export a complete JSON copy of your profile and saved items, or permanently delete your account anytime.
          </Alert>
          <div className="flex flex-wrap gap-3">
            <Button variant="outline" onClick={handleExport}>
              <Download className="w-4 h-4" /> Export My Data (JSON)
            </Button>
            <Button variant="danger" onClick={handleDelete}>
              <Trash2 className="w-4 h-4" /> Delete Account
            </Button>
          </div>
        </Card>
      </div>
    </AppLayout>
  );
}
