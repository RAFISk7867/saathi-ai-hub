import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import { ShieldAlert, Users, Activity, Hospital, CalendarHeart, Plus, Trash2 } from 'lucide-react';
import { AppLayout } from '../components/layout/AppLayout';
import { SaathiAIProcessing } from '../components/brand/SaathiAIProcessing';
import { Alert, Badge, Button, Card, Input, Select } from '../components/ui/primitives';
import { useAuth } from '../context/AuthContext';
import { api, getErrorMessage } from '../lib/api';
import { useToast } from '../context/ToastContext';

export function AdminPage() {
  const { user } = useAuth();
  const { notify } = useToast();
  const queryClient = useQueryClient();

  const [newFacName, setNewFacName] = useState('');
  const [newFacCity, setNewFacCity] = useState('');
  const [newFacState, setNewFacState] = useState('Telangana');

  const dashboardQuery = useQuery({
    queryKey: ['admin-dashboard'],
    enabled: user?.role === 'admin',
    queryFn: async () => (await api.get('/admin/dashboard')).data.data as {
      metrics: Record<string, number>;
      featureUsage: Array<{ name: string; count: number }>;
      systemStatus: {
        databaseMode: string;
        geminiConfigured: boolean;
        geminiModel: string;
        smtpConfigured: boolean;
        cloudinaryConfigured: boolean;
        allowDemoFallback: boolean;
        nodeEnv: string;
      };
      recentAuditLogs: Array<{ _id: string; action: string; entityType: string; details: string; createdAt: string }>;
    },
  });

  const usersQuery = useQuery({
    queryKey: ['admin-users'],
    enabled: user?.role === 'admin',
    queryFn: async () => (await api.get('/admin/users')).data.data.users as Array<{
      id: string; name: string; email: string; role: string; preferredLanguage: string; createdAt: string;
    }>,
  });

  const facilitiesQuery = useQuery({
    queryKey: ['admin-facilities'],
    enabled: user?.role === 'admin',
    queryFn: async () => (await api.get('/healthcare/resources')).data.data.resources as Array<{
      _id: string; name: string; city: string; state: string; verificationStatus: string;
    }>,
  });

  const createResource = useMutation({
    mutationFn: () =>
      api.post('/admin/resources', {
        name: newFacName.trim(),
        resourceType: 'Government Hospital',
        description: 'Administrator-managed public healthcare facility entry.',
        state: newFacState,
        district: newFacCity.trim(),
        city: newFacCity.trim(),
        address: `${newFacCity.trim()}, ${newFacState}`,
        services: ['General OPD', 'Emergency Care'],
        specialties: ['General Medicine'],
        eligibility: 'Open to all public health beneficiaries.',
        source: 'Admin Console Entry',
        verificationStatus: 'pending-review',
      }),
    onSuccess: () => {
      setNewFacName('');
      setNewFacCity('');
      queryClient.invalidateQueries({ queryKey: ['admin-facilities'] });
      queryClient.invalidateQueries({ queryKey: ['admin-dashboard'] });
      notify('Healthcare resource added!', 'success');
    },
    onError: (err) => notify(getErrorMessage(err), 'error'),
  });

  const deleteResource = useMutation({
    mutationFn: (id: string) => api.delete(`/admin/resources/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-facilities'] });
      queryClient.invalidateQueries({ queryKey: ['admin-dashboard'] });
      notify('Resource removed.', 'success');
    },
    onError: (err) => notify(getErrorMessage(err), 'error'),
  });

  if (user?.role !== 'admin') {
    return (
      <AppLayout title="Admin Console" subtitle="Role-protected administrative panel">
        <Alert variant="danger" title="Access Denied">
          Administrator role is required to view this console. Sign in with an admin account to continue.
        </Alert>
      </AppLayout>
    );
  }

  if (dashboardQuery.isLoading) {
    return (
      <AppLayout title="Admin Console" subtitle="Loading live system metrics...">
        <SaathiAIProcessing isLoading variant="inline" message="Loading admin analytics..." />
      </AppLayout>
    );
  }

  const m = dashboardQuery.data?.metrics || {};
  const sys = dashboardQuery.data?.systemStatus;

  return (
    <AppLayout title="Admin Console" subtitle="Real database analytics, users, healthcare resources & audit logs">
      <div className="space-y-6">
        {/* System status badges */}
        {sys && (
          <Card className="p-4 flex flex-wrap items-center gap-3 bg-gradient-to-r from-white to-skysoft/40">
            <ShieldAlert className="w-5 h-5 text-navy" />
            <span className="text-sm font-bold text-navy">Live Runtime Status:</span>
            <Badge variant={sys.databaseMode === 'live-mongodb' ? 'teal' : 'rose'}>
              DB: {sys.databaseMode}
            </Badge>
            <Badge variant={sys.geminiConfigured ? 'teal' : 'amber'}>
              Gemini AI: {sys.geminiConfigured ? `Live (${sys.geminiModel})` : 'Unconfigured'}
            </Badge>
            <Badge variant={sys.smtpConfigured ? 'teal' : 'slate'}>
              SMTP: {sys.smtpConfigured ? 'Connected' : 'Unconfigured'}
            </Badge>
            <Badge variant={sys.cloudinaryConfigured ? 'teal' : 'slate'}>
              Storage: {sys.cloudinaryConfigured ? 'Cloudinary' : 'Local Dev'}
            </Badge>
            <Badge variant="navy">ENV: {sys.nodeEnv}</Badge>
          </Card>
        )}

        {/* KPI Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { label: 'Registered Users', val: m.registeredUsers ?? 0, icon: Users, color: 'text-teal-700 bg-mint/60' },
            { label: 'AI Requests', val: m.aiRequests ?? 0, icon: Activity, color: 'text-blue-700 bg-skysoft' },
            { label: 'Facilities', val: m.healthcareResources ?? 0, icon: Hospital, color: 'text-navy bg-navy-50' },
            { label: 'Campaigns', val: m.medicalCampaigns ?? 0, icon: CalendarHeart, color: 'text-rose-700 bg-rose-50' },
          ].map((stat) => {
            const Icon = stat.icon;
            return (
              <Card key={stat.label} className="p-5 flex items-center gap-4">
                <div className={`w-11 h-11 rounded-2xl flex items-center justify-center shrink-0 ${stat.color}`}>
                  <Icon className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-2xl font-display font-extrabold text-navy">{stat.val}</p>
                  <p className="text-xs font-medium text-neutralgray">{stat.label}</p>
                </div>
              </Card>
            );
          })}
        </div>

        {/* Analytics Chart */}
        <div className="grid lg:grid-cols-2 gap-6">
          <Card className="p-6">
            <h3 className="font-display font-bold text-navy mb-4">AI Feature Usage (Live Logs)</h3>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={dashboardQuery.data?.featureUsage || []}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                  <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
                  <Tooltip />
                  <Bar dataKey="count" fill="#14B8A6" radius={[8, 8, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </Card>

          <Card className="p-6 space-y-4">
            <h3 className="font-display font-bold text-navy">Quick Add Healthcare Facility</h3>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!newFacName.trim() || !newFacCity.trim()) return;
                createResource.mutate();
              }}
              className="space-y-3"
            >
              <Input
                placeholder="Facility name"
                value={newFacName}
                onChange={(e) => setNewFacName(e.target.value)}
                required
              />
              <div className="grid grid-cols-2 gap-3">
                <Input
                  placeholder="City / District"
                  value={newFacCity}
                  onChange={(e) => setNewFacCity(e.target.value)}
                  required
                />
                <Select value={newFacState} onChange={(e) => setNewFacState(e.target.value)}>
                  <option value="Telangana">Telangana</option>
                  <option value="Andhra Pradesh">Andhra Pradesh</option>
                  <option value="Maharashtra">Maharashtra</option>
                  <option value="Karnataka">Karnataka</option>
                  <option value="Delhi">Delhi</option>
                </Select>
              </div>
              <Button type="submit" variant="gradient" disabled={createResource.isPending}>
                <Plus className="w-4 h-4" /> Add Resource
              </Button>
            </form>
            <div className="max-h-40 overflow-y-auto space-y-1.5 pt-2 border-t border-slate-100">
              {(facilitiesQuery.data || []).map((f) => (
                <div key={f._id} className="flex items-center justify-between text-xs bg-softwhite rounded-xl px-3 py-2">
                  <span className="font-medium text-navy truncate">{f.name} ({f.city})</span>
                  <button
                    onClick={() => deleteResource.mutate(f._id)}
                    className="text-slate-400 hover:text-rose-600 ml-2"
                    aria-label={`Delete ${f.name}`}
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </Card>
        </div>

        {/* Users Table */}
        <Card className="p-6 overflow-x-auto">
          <h3 className="font-display font-bold text-navy mb-4">Registered Users ({usersQuery.data?.length ?? 0})</h3>
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-xs text-neutralgray uppercase">
                <th className="py-2 pr-4">Name</th>
                <th className="py-2 pr-4">Email</th>
                <th className="py-2 pr-4">Role</th>
                <th className="py-2">Lang</th>
              </tr>
            </thead>
            <tbody>
              {(usersQuery.data || []).map((u) => (
                <tr key={u.id} className="border-b border-slate-100 last:border-0">
                  <td className="py-2.5 pr-4 font-semibold text-navy">{u.name}</td>
                  <td className="py-2.5 pr-4 text-slate-600">{u.email}</td>
                  <td className="py-2.5 pr-4">
                    <Badge variant={u.role === 'admin' ? 'navy' : 'teal'}>{u.role}</Badge>
                  </td>
                  <td className="py-2.5 uppercase text-xs font-bold text-neutralgray">{u.preferredLanguage}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      </div>
    </AppLayout>
  );
}
