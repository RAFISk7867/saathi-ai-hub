import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Bookmark, Calendar, Clock, MapPin, Search, Share2 } from 'lucide-react';
import { AppLayout } from '../components/layout/AppLayout';
import { SaathiAIProcessing } from '../components/brand/SaathiAIProcessing';
import { Alert, Badge, Button, Card, Input, Select } from '../components/ui/primitives';
import { api, getErrorMessage } from '../lib/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

interface Campaign {
  _id: string;
  name: string;
  organizer: string;
  eventType: string;
  specialty: string;
  date: string;
  time: string;
  venue: string;
  city: string;
  state: string;
  services: string[];
  eligibility: string;
  registrationInfo: string;
  source: string;
  isSampleData: boolean;
}

export function CampaignFinderPage() {
  const { user } = useAuth();
  const { notify } = useToast();
  const [q, setQ] = useState('');
  const [eventType, setEventType] = useState('All');

  const query = useQuery({
    queryKey: ['campaigns', q, eventType],
    queryFn: async () => {
      const { data } = await api.get('/healthcare/campaigns', {
        params: {
          ...(q ? { q } : {}),
          ...(eventType !== 'All' ? { eventType } : {}),
        },
      });
      return data.data as { campaigns: Campaign[] };
    },
  });

  const handleSave = async (c: Campaign) => {
    if (!user) {
      notify('Please sign in to save events.', 'info');
      return;
    }
    try {
      await api.post('/saved-resources', {
        resourceType: 'campaign',
        resourceId: c._id,
        title: c.name,
        subtitle: `${c.date} • ${c.city}, ${c.state}`,
      });
      notify('Campaign saved to your account.', 'success');
    } catch (err) {
      notify(getErrorMessage(err), 'error');
    }
  };

  return (
    <AppLayout
      title="Free Medical Campaign Finder"
      subtitle="Community health camps, screenings, vaccination drives & awareness events"
    >
      <div className="space-y-6">
        <Alert variant="warning" title="Sample Campaign Notice">
          Listings marked <strong>Sample Event</strong> are demonstration entries and not live scheduled camps. Administrators can add verified real-world events from the Admin Console.
        </Alert>

        <Card className="p-4 sm:p-5 grid sm:grid-cols-2 gap-3">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
            <Input
              className="pl-10"
              placeholder="Search camp, city, organizer, service..."
              value={q}
              onChange={(e) => setQ(e.target.value)}
            />
          </div>
          <Select value={eventType} onChange={(e) => setEventType(e.target.value)}>
            <option value="All">All Event Types</option>
            <option value="Free Medical Camp">Free Medical Camp</option>
            <option value="Health Screening">Health Screening</option>
            <option value="Vaccination Drive">Vaccination Drive</option>
            <option value="Awareness Program">Awareness Program</option>
          </Select>
        </Card>

        {query.isLoading ? (
          <SaathiAIProcessing isLoading variant="inline" message="Saathi is finding medical campaigns..." />
        ) : (
          <div className="grid md:grid-cols-2 gap-5">
            {(query.data?.campaigns || []).map((c) => (
              <Card key={c._id} className="p-6 flex flex-col gap-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <Badge variant="teal">{c.eventType}</Badge>
                  {c.isSampleData && <Badge variant="amber">Sample Event</Badge>}
                </div>
                <h3 className="font-display font-bold text-lg text-navy">{c.name}</h3>
                <p className="text-xs font-semibold text-neutralgray">Organizer: {c.organizer}</p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-navy/85">
                  <span className="inline-flex items-center gap-1.5"><Calendar className="w-3.5 h-3.5 text-teal-600" /> {c.date}</span>
                  <span className="inline-flex items-center gap-1.5"><Clock className="w-3.5 h-3.5 text-teal-600" /> {c.time}</span>
                </div>
                <p className="text-xs text-navy/80 inline-flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-accentblue shrink-0" /> {c.venue} — {c.city}, {c.state}
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {c.services.map((s) => (
                    <span key={s} className="px-2.5 py-0.5 rounded-full bg-skysoft text-blue-900 text-[11px] font-semibold">
                      {s}
                    </span>
                  ))}
                </div>
                <p className="text-xs text-neutralgray">{c.registrationInfo}</p>
                <div className="mt-auto pt-3 border-t border-slate-100 flex gap-2">
                  <Button variant="secondary" size="sm" onClick={() => handleSave(c)}>
                    <Bookmark className="w-3.5 h-3.5" /> Save Event
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      navigator.clipboard.writeText(`${c.name} — ${c.date} (${c.city})`);
                      notify('Event summary copied for sharing!', 'success');
                    }}
                  >
                    <Share2 className="w-3.5 h-3.5" /> Share
                  </Button>
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>
    </AppLayout>
  );
}
