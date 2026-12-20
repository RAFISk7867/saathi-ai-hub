import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Bookmark, ExternalLink, Hospital, MapPin, Navigation, Search, ShieldCheck } from 'lucide-react';
import { AppLayout } from '../components/layout/AppLayout';
import { SaathiAIProcessing } from '../components/brand/SaathiAIProcessing';
import { Alert, Badge, Button, Card, Input, Select } from '../components/ui/primitives';
import { api, getErrorMessage } from '../lib/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

interface Facility {
  _id: string;
  name: string;
  resourceType: string;
  description: string;
  state: string;
  district: string;
  city: string;
  address: string;
  services: string[];
  specialties: string[];
  eligibility: string;
  contactPhone: string;
  officialWebsite: string;
  source: string;
  verificationStatus: string;
  verifiedAt?: string;
  isSampleData: boolean;
}

interface Program {
  _id: string;
  name: string;
  shortName: string;
  category: string;
  description: string;
  coverage: string;
  eligibility: string;
  state: string;
  officialWebsite: string;
  source: string;
  isSampleData: boolean;
}

export function TreatmentFinderPage() {
  const { user } = useAuth();
  const { notify } = useToast();
  const [q, setQ] = useState('');
  const [stateFilter, setStateFilter] = useState('All');
  const [typeFilter, setTypeFilter] = useState('All');
  const [tab, setTab] = useState<'facilities' | 'programs'>('facilities');

  const facilitiesQuery = useQuery({
    queryKey: ['facilities', q, stateFilter, typeFilter],
    queryFn: async () => {
      const { data } = await api.get('/healthcare/resources', {
        params: {
          ...(q ? { q } : {}),
          ...(stateFilter !== 'All' ? { state: stateFilter } : {}),
          ...(typeFilter !== 'All' ? { type: typeFilter } : {}),
        },
      });
      return data.data as { resources: Facility[]; states: string[]; hasSampleData: boolean };
    },
  });

  const programsQuery = useQuery({
    queryKey: ['programs'],
    queryFn: async () => {
      const { data } = await api.get('/healthcare/programs');
      return data.data as { programs: Program[]; hasSampleData: boolean };
    },
  });

  const saveResource = async (item: { id: string; title: string; subtitle: string; type: 'facility' | 'program' }) => {
    if (!user) {
      notify('Sign in to bookmark healthcare resources.', 'info');
      return;
    }
    try {
      await api.post('/saved-resources', {
        resourceType: item.type,
        resourceId: item.id,
        title: item.title,
        subtitle: item.subtitle,
      });
      notify('Saved to your healthcare bookmarks!', 'success');
    } catch (err) {
      notify(getErrorMessage(err), 'error');
    }
  };

  return (
    <AppLayout
      title="Free Treatment Finder"
      subtitle="Discover government hospitals, PHCs, CHCs & public health assistance programs"
    >
      <div className="space-y-6">
        <Alert variant="info" title="Transparent Sample Directory Notice">
          Sample entries below are clearly marked as <strong>Sample Demo Data</strong>. Always verify current timings, phone numbers, and eligibility on the official government portal before visiting.
        </Alert>

        <div className="flex flex-wrap gap-2">
          <Button variant={tab === 'facilities' ? 'primary' : 'outline'} onClick={() => setTab('facilities')}>
            <Hospital className="w-4 h-4" /> Public Facilities ({facilitiesQuery.data?.resources.length ?? 0})
          </Button>
          <Button variant={tab === 'programs' ? 'primary' : 'outline'} onClick={() => setTab('programs')}>
            <ShieldCheck className="w-4 h-4" /> Government Schemes ({programsQuery.data?.programs.length ?? 0})
          </Button>
        </div>

        {tab === 'facilities' && (
          <>
            <Card className="p-4 sm:p-5 grid sm:grid-cols-3 gap-3">
              <div className="relative">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
                <Input
                  className="pl-10"
                  placeholder="Search hospital, city, service..."
                  value={q}
                  onChange={(e) => setQ(e.target.value)}
                />
              </div>
              <Select value={stateFilter} onChange={(e) => setStateFilter(e.target.value)}>
                <option value="All">All States</option>
                {(facilitiesQuery.data?.states || []).map((st) => (
                  <option key={st} value={st}>{st}</option>
                ))}
              </Select>
              <Select value={typeFilter} onChange={(e) => setTypeFilter(e.target.value)}>
                <option value="All">All Facility Types</option>
                <option value="Government Hospital">Government Hospital</option>
                <option value="Primary Health Center">Primary Health Center</option>
                <option value="Community Health Center">Community Health Center</option>
                <option value="Public Health Program">Public Health Program</option>
              </Select>
            </Card>

            {facilitiesQuery.isLoading ? (
              <SaathiAIProcessing isLoading variant="inline" message="Saathi is finding healthcare resources..." />
            ) : (
              <div className="grid md:grid-cols-2 gap-5">
                {(facilitiesQuery.data?.resources || []).map((fac) => (
                  <Card key={fac._id} className="p-6 flex flex-col gap-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <Badge variant="navy">{fac.resourceType}</Badge>
                      {fac.verificationStatus === 'verified' ? (
                        <Badge variant="teal">Verified Record</Badge>
                      ) : fac.isSampleData ? (
                        <Badge variant="amber">Sample Demo Entry</Badge>
                      ) : (
                        <Badge variant="slate">Pending Verification</Badge>
                      )}
                    </div>
                    <h3 className="font-display font-bold text-lg text-navy">{fac.name}</h3>
                    <p className="text-xs text-teal-700 font-semibold inline-flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5" /> {fac.city}, {fac.district}, {fac.state}
                    </p>
                    <p className="text-sm text-slate-600 leading-relaxed">{fac.description}</p>
                    <div className="flex flex-wrap gap-1.5">
                      {fac.services.map((s) => (
                        <span key={s} className="px-2.5 py-0.5 rounded-full bg-mint/50 text-teal-900 text-[11px] font-semibold">
                          {s}
                        </span>
                      ))}
                    </div>
                    <p className="text-xs text-neutralgray"><strong>Eligibility:</strong> {fac.eligibility}</p>
                    <p className="text-[11px] text-slate-500">
                      <strong>Source:</strong> {fac.source}
                      {fac.verifiedAt ? ` • Verified: ${new Date(fac.verifiedAt).toLocaleDateString('en-IN')}` : ''}
                    </p>
                    <div className="mt-auto pt-3 border-t border-slate-100 flex flex-wrap gap-2">
                      <Button
                        variant="secondary"
                        size="sm"
                        onClick={() =>
                          saveResource({
                            id: fac._id,
                            title: fac.name,
                            subtitle: `${fac.city}, ${fac.state}`,
                            type: 'facility',
                          })
                        }
                      >
                        <Bookmark className="w-3.5 h-3.5" /> Save
                      </Button>
                      <a
                        href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(fac.name.replace('(Sample Entry)', '') + ' ' + fac.city)}`}
                        target="_blank"
                        rel="noreferrer"
                      >
                        <Button variant="outline" size="sm">
                          <Navigation className="w-3.5 h-3.5" /> Directions
                        </Button>
                      </a>
                      {fac.officialWebsite && (
                        <a href={fac.officialWebsite} target="_blank" rel="noreferrer">
                          <Button variant="ghost" size="sm">
                            Official Portal <ExternalLink className="w-3.5 h-3.5" />
                          </Button>
                        </a>
                      )}
                    </div>
                  </Card>
                ))}
                {facilitiesQuery.data?.resources.length === 0 && (
                  <Card className="p-8 text-center md:col-span-2 text-neutralgray">
                    No matching healthcare facilities found. Try broadening your filters.
                  </Card>
                )}
              </div>
            )}
          </>
        )}

        {tab === 'programs' && (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
            {(programsQuery.data?.programs || []).map((prog) => (
              <Card key={prog._id} className="p-6 flex flex-col gap-3">
                <div className="flex items-center justify-between gap-2">
                  <Badge variant="blue">{prog.category}</Badge>
                  {prog.isSampleData && <Badge variant="amber">Reference Demo</Badge>}
                </div>
                <h3 className="font-display font-bold text-lg text-navy">{prog.name}</h3>
                <p className="text-sm text-slate-600">{prog.description}</p>
                <p className="text-xs text-neutralgray"><strong>Eligibility:</strong> {prog.eligibility}</p>
                <div className="mt-auto pt-3 border-t border-slate-100 flex gap-2">
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() =>
                      saveResource({ id: prog._id, title: prog.name, subtitle: prog.category, type: 'program' })
                    }
                  >
                    <Bookmark className="w-3.5 h-3.5" /> Save
                  </Button>
                  {prog.officialWebsite && (
                    <a href={prog.officialWebsite} target="_blank" rel="noreferrer">
                      <Button variant="outline" size="sm">
                        Official Site <ExternalLink className="w-3.5 h-3.5" />
                      </Button>
                    </a>
                  )}
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>
    </AppLayout>
  );
}
