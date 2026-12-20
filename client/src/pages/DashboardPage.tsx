import { Link } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  Stethoscope,
  Pill,
  Hospital,
  CalendarHeart,
  Utensils,
  Leaf,
  MessageCircleHeart,
  Bookmark,
  History,
  Trash2,
  ArrowRight,
  Bell,
} from 'lucide-react';
import { AppLayout } from '../components/layout/AppLayout';
import { SaathiAIProcessing } from '../components/brand/SaathiAIProcessing';
import { Badge, Button, Card } from '../components/ui/primitives';
import { useAuth } from '../context/AuthContext';
import { api, getErrorMessage } from '../lib/api';
import { formatDate } from '../lib/utils';
import { useToast } from '../context/ToastContext';

const QUICK_ACTIONS = [
  { label: 'Symptom Finder', to: '/symptoms', icon: Stethoscope, color: 'bg-mint/60 text-teal-800' },
  { label: 'Medicine ID', to: '/medicine', icon: Pill, color: 'bg-skysoft text-blue-800' },
  { label: 'Treatment Finder', to: '/treatments', icon: Hospital, color: 'bg-navy-50 text-navy' },
  { label: 'Medical Camps', to: '/campaigns', icon: CalendarHeart, color: 'bg-rose-50 text-rose-700' },
  { label: 'AI Diet Planner', to: '/diet', icon: Utensils, color: 'bg-amber-50 text-amber-800' },
  { label: 'Ayurveda', to: '/ayurveda', icon: Leaf, color: 'bg-emerald-50 text-emerald-800' },
  { label: 'AI Assistant', to: '/assistant', icon: MessageCircleHeart, color: 'bg-teal-50 text-teal-700' },
];

export function DashboardPage() {
  const { user } = useAuth();
  const { notify } = useToast();
  const queryClient = useQueryClient();

  const historyQuery = useQuery({
    queryKey: ['history'],
    enabled: Boolean(user),
    queryFn: async () => (await api.get('/history')).data.data.items as Array<{
      _id: string;
      type: string;
      title: string;
      summary: string;
      createdAt: string;
      isDemoMode: boolean;
    }>,
  });

  const savedQuery = useQuery({
    queryKey: ['saved-resources'],
    enabled: Boolean(user),
    queryFn: async () => (await api.get('/saved-resources')).data.data.items as Array<{
      _id: string;
      resourceType: string;
      title: string;
      subtitle: string;
      createdAt: string;
    }>,
  });

  const dietQuery = useQuery({
    queryKey: ['diet-plans'],
    enabled: Boolean(user),
    queryFn: async () => (await api.get('/diet-plans')).data.data.plans as Array<{
      _id: string;
      title: string;
      createdAt: string;
    }>,
  });

  const notifQuery = useQuery({
    queryKey: ['notifications'],
    enabled: Boolean(user),
    queryFn: async () => (await api.get('/users/notifications')).data.data.notifications as Array<{
      _id: string;
      title: string;
      message: string;
      read: boolean;
    }>,
  });

  const removeSaved = useMutation({
    mutationFn: (id: string) => api.delete(`/saved-resources/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['saved-resources'] });
      notify('Removed saved item.', 'success');
    },
    onError: (err) => notify(getErrorMessage(err), 'error'),
  });

  return (
    <AppLayout
      title={user ? `Welcome, ${user.name}` : 'Saathi AI Hub Dashboard'}
      subtitle="Your personalized healthcare companion workspace"
    >
      <div className="space-y-6">
        {/* Hero welcome banner */}
        <div className="rounded-3xl gradient-primary p-6 sm:p-8 text-white flex flex-col sm:flex-row sm:items-center justify-between gap-6 shadow-xl">
          <div className="space-y-2 max-w-xl">
            <Badge variant="teal" className="bg-white/15 border-white/20 text-teal-200">
              Your AI Healthcare Companion
            </Badge>
            <h2 className="font-display font-extrabold text-2xl sm:text-3xl">
              {user ? 'How can Saathi help you today?' : 'Sign in to save your health history'}
            </h2>
            <p className="text-sm text-slate-200">
              All recent activity, saved resources, and diet plans below come directly from your live backend account — never fabricated history.
            </p>
          </div>
          <Link to="/assistant">
            <Button variant="secondary" size="lg">
              <MessageCircleHeart className="w-5 h-5" /> Ask Saathi AI
            </Button>
          </Link>
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-7 gap-3">
          {QUICK_ACTIONS.map((act) => {
            const Icon = act.icon;
            return (
              <Link key={act.to} to={act.to}>
                <Card className="p-4 h-full flex flex-col items-center text-center gap-2.5 hover:-translate-y-0.5 hover:shadow-lg transition">
                  <div className={`w-10 h-10 rounded-2xl flex items-center justify-center ${act.color}`}>
                    <Icon className="w-5 h-5" />
                  </div>
                  <span className="text-xs font-bold text-navy leading-tight">{act.label}</span>
                </Card>
              </Link>
            );
          })}
        </div>

        {!user ? (
          <Card className="p-8 text-center space-y-4">
            <h3 className="font-display font-bold text-xl text-navy">Personalize Your Dashboard</h3>
            <p className="text-sm text-neutralgray max-w-md mx-auto">
              Create a free account or sign in to persist symptom assessments, medicine notes, saved government hospitals, and meal plans.
            </p>
            <div className="flex justify-center gap-3">
              <Link to="/login"><Button variant="outline">Login</Button></Link>
              <Link to="/register"><Button variant="gradient">Create Account</Button></Link>
            </div>
          </Card>
        ) : (
          <div className="grid lg:grid-cols-3 gap-6">
            {/* Recent AI Activity */}
            <Card className="p-6 lg:col-span-2 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="font-display font-bold text-navy flex items-center gap-2">
                  <History className="w-4 h-4 text-teal-600" /> Recent AI Activity
                </h3>
                <Badge variant="slate">{historyQuery.data?.length ?? 0} entries</Badge>
              </div>
              {historyQuery.isLoading ? (
                <SaathiAIProcessing isLoading variant="dashboard" message="Loading your activity..." />
              ) : (historyQuery.data?.length ?? 0) === 0 ? (
                <div className="rounded-2xl bg-softwhite border border-dashed border-slate-200 p-8 text-center text-sm text-neutralgray">
                  No AI activity yet. Try the <Link to="/symptoms" className="text-teal-600 font-semibold underline">Symptom Finder</Link> or <Link to="/medicine" className="text-teal-600 font-semibold underline">Medicine Identifier</Link>.
                </div>
              ) : (
                <div className="space-y-2.5">
                  {historyQuery.data!.slice(0, 6).map((item) => (
                    <div key={item._id} className="rounded-2xl border border-slate-100 bg-softwhite p-3.5 flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <Badge variant="teal">{item.type}</Badge>
                          <span className="text-[11px] text-neutralgray">{formatDate(item.createdAt)}</span>
                        </div>
                        <p className="font-semibold text-sm text-navy mt-1 truncate">{item.title}</p>
                        <p className="text-xs text-slate-600 line-clamp-1">{item.summary}</p>
                      </div>
                      {item.isDemoMode && <Badge variant="amber">Demo</Badge>}
                    </div>
                  ))}
                </div>
              )}
            </Card>

            {/* Notifications & Saved Diet Plans */}
            <div className="space-y-6">
              <Card className="p-6 space-y-3">
                <h3 className="font-display font-bold text-navy flex items-center gap-2">
                  <Bell className="w-4 h-4 text-accentblue" /> Notifications
                </h3>
                {(notifQuery.data?.length ?? 0) === 0 ? (
                  <p className="text-xs text-neutralgray">No notifications right now.</p>
                ) : (
                  <div className="space-y-2">
                    {notifQuery.data!.slice(0, 3).map((n) => (
                      <div key={n._id} className="rounded-xl bg-skysoft/60 p-3 text-xs">
                        <p className="font-bold text-navy">{n.title}</p>
                        <p className="text-slate-600 mt-0.5">{n.message}</p>
                      </div>
                    ))}
                  </div>
                )}
              </Card>

              <Card className="p-6 space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="font-display font-bold text-navy flex items-center gap-2">
                    <Utensils className="w-4 h-4 text-teal-600" /> Saved Diet Plans
                  </h3>
                  <Badge variant="teal">{dietQuery.data?.length ?? 0}</Badge>
                </div>
                {(dietQuery.data?.length ?? 0) === 0 ? (
                  <Link to="/diet" className="text-xs text-teal-600 font-semibold inline-flex items-center gap-1">
                    Generate your first plan <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                ) : (
                  <ul className="space-y-2">
                    {dietQuery.data!.slice(0, 3).map((dp) => (
                      <li key={dp._id} className="text-xs rounded-xl bg-mint/35 p-2.5">
                        <p className="font-bold text-navy truncate">{dp.title}</p>
                        <p className="text-neutralgray">{formatDate(dp.createdAt)}</p>
                      </li>
                    ))}
                  </ul>
                )}
              </Card>
            </div>

            {/* Saved Resources */}
            <Card className="p-6 lg:col-span-3 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="font-display font-bold text-navy flex items-center gap-2">
                  <Bookmark className="w-4 h-4 text-teal-600" /> Saved Healthcare Resources
                </h3>
                <Badge variant="slate">{savedQuery.data?.length ?? 0} saved</Badge>
              </div>
              {(savedQuery.data?.length ?? 0) === 0 ? (
                <p className="text-sm text-neutralgray">You haven&apos;t bookmarked any hospitals, camps, or assessments yet.</p>
              ) : (
                <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {savedQuery.data!.map((item) => (
                    <div key={item._id} className="rounded-2xl border border-slate-100 bg-softwhite p-4 flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <Badge variant="blue">{item.resourceType}</Badge>
                        <p className="font-semibold text-sm text-navy mt-1.5 truncate">{item.title}</p>
                        {item.subtitle && <p className="text-xs text-neutralgray truncate">{item.subtitle}</p>}
                      </div>
                      <button
                        onClick={() => removeSaved.mutate(item._id)}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50"
                        aria-label="Remove saved resource"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </Card>
          </div>
        )}
      </div>
    </AppLayout>
  );
}
