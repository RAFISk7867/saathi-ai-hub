import { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, useScroll, useSpring } from 'framer-motion';
import {
  Stethoscope,
  Pill,
  Hospital,
  CalendarHeart,
  Utensils,
  Leaf,
  MessageCircleHeart,
  ArrowRight,
  ShieldCheck,
  Sparkles,
  Globe,
  HeartPulse,
  ChevronDown,
  CheckCircle2,
  Send,
} from 'lucide-react';
import { Navbar } from '../components/layout/Navbar';
import { Footer } from '../components/layout/Footer';
import { SaathiLogoMark } from '../components/brand/SaathiLogo';
import { Button, Card, Badge, Input, Textarea } from '../components/ui/primitives';
import { useLanguage } from '../context/LanguageContext';
import { useAuth } from '../context/AuthContext';
import { api, getErrorMessage } from '../lib/api';
import { useToast } from '../context/ToastContext';

const FEATURES = [
  {
    title: 'AI Symptom Finder',
    description: 'Understand reported symptoms in plain language with urgency cues, self-care notes, and emergency warnings.',
    highlights: ['Multi-symptom & severity input', 'Emergency 108 / 112 red-flag detection', 'Save, print & download summaries'],
    icon: Stethoscope,
    to: '/symptoms',
    color: 'from-teal-500 to-emerald-500',
    bg: 'bg-mint/45',
  },
  {
    title: 'AI Medicine Identifier',
    description: 'Upload packaging photos or search by name for clear, safety-first medicine information and precautions.',
    highlights: ['Photo upload & mobile camera support', 'Side effects, storage & precautions', 'Pharmacist verification warnings'],
    icon: Pill,
    to: '/medicine',
    color: 'from-blue-500 to-indigo-500',
    bg: 'bg-skysoft',
  },
  {
    title: 'Free Treatment Finder',
    description: 'Discover government hospitals, PHCs, CHCs, and public health assurance programs by state and specialty.',
    highlights: ['Filter by state, district & facility type', 'Official portal links & directions', 'Source & verification date tracking'],
    icon: Hospital,
    to: '/treatments',
    color: 'from-navy to-teal-700',
    bg: 'bg-navy-50',
  },
  {
    title: 'Medical Campaign Finder',
    description: 'Explore community health camps, screening drives, immunization outreach, and preventive events.',
    highlights: ['Filter by event type, date & city', 'Organizer & eligibility details', 'Bookmark & share upcoming events'],
    icon: CalendarHeart,
    to: '/campaigns',
    color: 'from-rose-500 to-orange-400',
    bg: 'bg-rose-50',
  },
  {
    title: 'AI Diet Planner',
    description: 'Generate balanced daily wellness meals with Indian regional foods, weekly highlights, and grocery lists.',
    highlights: ['South, North, East & West Indian styles', 'Allergy-aware meal substitutions', '7-day rhythm & printable grocery list'],
    icon: Utensils,
    to: '/diet',
    color: 'from-amber-500 to-teal-500',
    bg: 'bg-amber-50',
  },
  {
    title: 'Ayurvedic Wellness',
    description: 'Educational traditional practices distinguishing historical claims from modern clinical evidence.',
    highlights: ['Traditional claim vs evidence notes', 'Safety precautions on herbs & spices', 'Interactive educational AI Q&A'],
    icon: Leaf,
    to: '/ayurveda',
    color: 'from-emerald-600 to-teal-500',
    bg: 'bg-emerald-50',
  },
  {
    title: 'Multilingual AI Assistant',
    description: 'Chat naturally in English, Telugu (తెలుగు), or Hindi (हिन्दी) with voice input and clear safety guardrails.',
    highlights: ['Voice input & text-to-speech playback', 'Saved conversation history in MongoDB', 'Emergency-aware compassionate replies'],
    icon: MessageCircleHeart,
    to: '/assistant',
    color: 'from-teal-500 to-accentblue',
    bg: 'bg-teal-50',
  },
];

const FAQS = [
  {
    q: 'Does Saathi AI Hub diagnose medical conditions?',
    a: 'No. Saathi AI Hub provides accessible educational healthcare information and guidance only. It never replaces a qualified physician, pharmacist, or emergency medical team.',
  },
  {
    q: 'Which languages does the AI assistant support?',
    a: 'Saathi AI currently supports English, Telugu (తెలుగు), and Hindi (हिन्दी), built on an extensible architecture ready for additional regional languages.',
  },
  {
    q: 'How is the Healthcare Facility and Campaign data verified?',
    a: 'Any sample entries used during demonstration are explicitly labeled as Sample Demo Data. Administrators can manage, update, and mark verified entries from real public sources.',
  },
  {
    q: 'Is my personal information protected?',
    a: 'Yes. Passwords are hashed securely, authentication uses JWT with refresh token rotation, and you can export or permanently delete your account data anytime.',
  },
];

export function LandingPage() {
  const { t } = useLanguage();
  const { user } = useAuth();
  const { notify } = useToast();
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [feedbackMsg, setFeedbackMsg] = useState('');
  const [rating, setRating] = useState(5);
  const [submittingFb, setSubmittingFb] = useState(false);
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 180, damping: 28, restDelta: 0.001 });

  const handleFeedback = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!feedbackMsg.trim()) return;
    setSubmittingFb(true);
    try {
      await api.post('/feedback', { category: 'general', rating, message: feedbackMsg.trim(), feature: 'landing-contact' });
      notify('Thank you! Your feedback has been submitted.', 'success');
      setFeedbackMsg('');
    } catch (err) {
      notify(getErrorMessage(err), 'error');
    } finally {
      setSubmittingFb(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-softwhite">
      <motion.div
        style={{ scaleX }}
        className="fixed top-0 left-0 right-0 h-1 gradient-teal origin-left z-50"
        aria-hidden="true"
      />
      <Navbar />

      {/* HERO SECTION */}
      <section className="relative overflow-hidden bg-hero-mesh pt-14 pb-20 lg:pt-20 lg:pb-28">
        {/* Drifting aurora background orbs */}
        <div
          className="pointer-events-none absolute -top-24 -left-24 w-96 h-96 rounded-full bg-teal-400/20 blur-3xl animate-aurora-drift"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute top-10 -right-28 w-[28rem] h-[28rem] rounded-full bg-accentblue/20 blur-3xl animate-aurora-drift-slow"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute -bottom-24 left-1/3 w-80 h-80 rounded-full bg-aurora/15 blur-3xl animate-aurora-drift"
          aria-hidden="true"
        />
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid lg:grid-cols-12 gap-12 items-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="lg:col-span-7 space-y-6"
          >
            <div className="inline-flex items-center gap-2 rounded-full bg-white/90 border border-teal-200 px-3.5 py-1.5 shadow-soft">
              <Sparkles className="w-4 h-4 text-teal-600" />
              <span className="text-xs font-bold text-navy tracking-wide">
                Your AI Healthcare Companion. Anytime. Anywhere.
              </span>
            </div>

            <h1 className="font-display font-extrabold text-4xl sm:text-5xl lg:text-[3.5rem] leading-[1.1] tracking-tight text-navy">
              {t('hero.headline')}
            </h1>

            <p className="text-base sm:text-lg text-neutralgray max-w-2xl leading-relaxed">
              {t('hero.sub')}
            </p>

            <div className="flex flex-wrap gap-3.5 pt-2">
              <Link to={user ? '/dashboard' : '/register'}>
                <Button variant="gradient" size="lg">
                  {user ? 'Open Dashboard' : t('hero.ctaPrimary')}
                  <ArrowRight className="w-4 h-4" />
                </Button>
              </Link>
              <Link to={user ? '/assistant' : '/login'}>
                <Button variant="outline" size="lg">
                  {user ? t('hero.ctaSecondary') : 'Login to Your Account'}
                </Button>
              </Link>
            </div>

            <div className="flex flex-wrap items-center gap-6 pt-4 text-xs font-semibold text-navy/75">
              <span className="inline-flex items-center gap-1.5"><ShieldCheck className="w-4 h-4 text-teal-600" /> Safety-First Guidance</span>
              <span className="inline-flex items-center gap-1.5"><Globe className="w-4 h-4 text-accentblue" /> English • తెలుగు • हिन्दी</span>
              <span className="inline-flex items-center gap-1.5"><HeartPulse className="w-4 h-4 text-rose-500" /> Built for Accessible Care</span>
            </div>
          </motion.div>

          {/* Animated Hero Visual Preview */}
          <motion.div
            initial={{ opacity: 0, scale: 0.94 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.7, delay: 0.1 }}
            className="lg:col-span-5 relative flex items-center justify-center"
          >
            <div className="relative w-full max-w-md aspect-square flex items-center justify-center">
              {/* Outer glow */}
              <div className="absolute inset-6 rounded-full bg-gradient-to-tr from-teal-300/35 to-accentblue/25 blur-3xl" />

              {/* Orbital animated Saathi core */}
              <motion.div
                className="absolute inset-8 rounded-full border border-dashed border-teal-400/50"
                animate={{ rotate: 360 }}
                transition={{ duration: 24, repeat: Infinity, ease: 'linear' }}
              />
              <motion.div
                className="relative z-10 p-6 rounded-[2rem] glass-card flex flex-col items-center text-center shadow-2xl w-64"
                animate={{ y: [0, -8, 0] }}
                transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}
              >
                <motion.div
                  animate={{ rotate: 360 }}
                  transition={{ duration: 12, repeat: Infinity, ease: 'linear' }}
                  className="saathi-motion-spin"
                >
                  <SaathiLogoMark size={64} />
                </motion.div>
                <p className="mt-4 font-display font-bold text-navy text-base">Saathi AI Assistant</p>
                <p className="mt-1 text-xs text-neutralgray">Simple, calm, multilingual healthcare guidance</p>
                <div className="mt-4 w-full rounded-xl bg-mint/60 px-3 py-2 text-[11px] font-medium text-teal-900">
                  “Ready to explain symptoms, labels & nutrition.”
                </div>
              </motion.div>

              {/* Floating healthcare cards */}
              <div className="hidden sm:flex items-center gap-2.5 absolute -top-1 left-0 glass-card rounded-2xl px-3.5 py-2.5 animate-float-slow">
                <div className="w-8 h-8 rounded-xl bg-skysoft flex items-center justify-center text-accentblue">
                  <Pill className="w-4 h-4" />
                </div>
                <div>
                  <p className="text-xs font-bold text-navy">Medicine Check</p>
                  <p className="text-[10px] text-neutralgray">Label & safety info</p>
                </div>
              </div>

              <div className="hidden sm:flex items-center gap-2.5 absolute bottom-4 -right-2 glass-card rounded-2xl px-3.5 py-2.5 animate-float-delayed">
                <div className="w-8 h-8 rounded-xl bg-mint flex items-center justify-center text-teal-700">
                  <Utensils className="w-4 h-4" />
                </div>
                <div>
                  <p className="text-xs font-bold text-navy">Indian Diet Plan</p>
                  <p className="text-[10px] text-neutralgray">Regional wellness meals</p>
                </div>
              </div>

              <div className="hidden sm:flex items-center gap-2 absolute bottom-8 -left-4 glass-card rounded-2xl px-3 py-2 animate-float-slow">
                <Stethoscope className="w-4 h-4 text-teal-600" />
                <span className="text-[11px] font-bold text-navy">Urgency Cues</span>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* FEATURES SECTION */}
      <section id="features" className="py-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-14">
          <Badge variant="teal">Complete Healthcare Ecosystem</Badge>
          <h2 className="mt-4 font-display font-extrabold text-3xl sm:text-4xl text-navy">
            Seven Modules Built for Everyday Health
          </h2>
          <p className="mt-3 text-neutralgray">
            Every tool connects seamlessly to our backend APIs, safety-checked Gemini AI integration, and your personal dashboard.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {FEATURES.map((feat, idx) => {
            const Icon = feat.icon;
            return (
              <motion.div
                key={feat.title}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.4, delay: idx * 0.05 }}
              >
                <Card className="p-6 h-full flex flex-col card-glow-hover group">
                  <div className={`w-12 h-12 rounded-2xl ${feat.bg} flex items-center justify-center mb-4`}>
                    <Icon className="w-6 h-6 text-navy group-hover:scale-110 transition-transform duration-300" />
                  </div>
                  <h3 className="font-display font-bold text-lg text-navy">{feat.title}</h3>
                  <p className="mt-2 text-sm text-neutralgray leading-relaxed">{feat.description}</p>
                  <ul className="mt-4 space-y-1.5 flex-1">
                    {feat.highlights.map((item) => (
                      <li key={item} className="flex items-start gap-2 text-xs text-navy/80">
                        <CheckCircle2 className="w-3.5 h-3.5 text-teal-600 shrink-0 mt-0.5" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                  {user ? (
                    <Link
                      to={feat.to}
                      className="mt-5 inline-flex items-center gap-1.5 text-sm font-bold text-teal-600 hover:text-navy transition-colors"
                    >
                      Open Feature
                      <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                    </Link>
                  ) : (
                    <div className="mt-5 pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-neutralgray">
                      <span>Available after login</span>
                      <Link to="/login" className="font-bold text-teal-600 hover:text-navy">
                        Login →
                      </Link>
                    </div>
                  )}
                </Card>
              </motion.div>
            );
          })}
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section className="py-20 bg-white border-y border-slate-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-14">
            <Badge variant="blue">Simple 3-Step Flow</Badge>
            <h2 className="mt-4 font-display font-extrabold text-3xl sm:text-4xl text-navy">
              How Saathi AI Hub Works
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              {
                step: '01',
                title: 'Tell Saathi what you need',
                desc: 'Describe symptoms, upload a medicine pack photo, search hospitals, or pick your regional meal goals.',
              },
              {
                step: '02',
                title: 'Saathi analyzes your request',
                desc: 'Our signature rotating Saathi AI core processes your request with structured prompts and safety checks.',
              },
              {
                step: '03',
                title: 'Receive clear next steps',
                desc: 'Get plain-language guidance, precautions, verified next steps, and options to save everything securely.',
              },
            ].map((item) => (
              <div key={item.step} className="relative p-7 rounded-3xl bg-softwhite border border-slate-100">
                <span className="font-display font-extrabold text-4xl text-teal-500/30">{item.step}</span>
                <h3 className="mt-2 font-display font-bold text-xl text-navy">{item.title}</h3>
                <p className="mt-2 text-sm text-neutralgray leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ABOUT & TRUST */}
      <section id="about" className="py-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="rounded-[2rem] gradient-primary p-8 sm:p-12 lg:p-16 text-white grid lg:grid-cols-2 gap-10 items-center shadow-2xl">
          <div className="space-y-5">
            <span className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold text-teal-200">
              <ShieldCheck className="w-4 h-4" />
              About Saathi AI Hub
            </span>
            <h2 className="font-display font-extrabold text-3xl sm:text-4xl leading-tight">
              Smarter Healthcare Guidance. Better Access. Healthier Communities.
            </h2>
            <p className="text-slate-200 leading-relaxed text-sm sm:text-base">
              Saathi AI Hub bridges the gap between confusing medical jargon and everyday health decisions—designed for families, students, multilingual speakers, and underserved communities seeking clear, responsible healthcare information.
            </p>
          </div>
          <div className="grid sm:grid-cols-2 gap-4">
            {[
              'Plain-language AI explanations',
              'Emergency warning detection',
              'Never claims false diagnoses',
              'Transparent demo vs live labeling',
            ].map((pt) => (
              <div key={pt} className="rounded-2xl bg-white/10 backdrop-blur border border-white/15 p-4 flex items-start gap-3">
                <CheckCircle2 className="w-5 h-5 text-teal-300 shrink-0 mt-0.5" />
                <span className="text-sm font-medium text-white">{pt}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="py-16 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
        <div className="text-center mb-10">
          <h2 className="font-display font-extrabold text-3xl text-navy">Frequently Asked Questions</h2>
        </div>
        <div className="space-y-3">
          {FAQS.map((item, idx) => (
            <div key={item.q} className="rounded-2xl bg-white border border-slate-200/80 overflow-hidden shadow-soft">
              <button
                onClick={() => setOpenFaq(openFaq === idx ? null : idx)}
                className="w-full px-6 py-4 flex items-center justify-between text-left font-display font-bold text-navy text-sm sm:text-base"
              >
                {item.q}
                <ChevronDown
                  className={`w-5 h-5 text-teal-600 transition-transform ${openFaq === idx ? 'rotate-180' : ''}`}
                />
              </button>
              {openFaq === idx && (
                <div className="px-6 pb-5 text-sm text-neutralgray leading-relaxed border-t border-slate-100 pt-3">
                  {item.a}
                </div>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* CONTACT / FEEDBACK */}
      <section id="contact" className="py-16 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
        <Card className="p-8 sm:p-10 bg-gradient-to-br from-white to-skysoft/40">
          <div className="text-center max-w-xl mx-auto mb-6">
            <h2 className="font-display font-extrabold text-2xl sm:text-3xl text-navy">Share Feedback or Contact Us</h2>
            <p className="mt-2 text-sm text-neutralgray">
              Help shape Saathi AI Hub. Your note goes directly into our admin feedback console.
            </p>
          </div>
          <form onSubmit={handleFeedback} className="space-y-4 max-w-xl mx-auto">
            <div className="flex items-center justify-between gap-4">
              <span className="text-sm font-semibold text-navy">Rate your experience</span>
              <div className="flex gap-1.5">
                {[1, 2, 3, 4, 5].map((n) => (
                  <button
                    key={n}
                    type="button"
                    onClick={() => setRating(n)}
                    className={`w-9 h-9 rounded-xl text-sm font-bold border transition ${
                      rating >= n
                        ? 'bg-teal-500 text-white border-teal-500'
                        : 'bg-white text-slate-400 border-slate-200'
                    }`}
                  >
                    {n}
                  </button>
                ))}
              </div>
            </div>
            <Textarea
              rows={3}
              placeholder="Tell us what you liked or what we should improve..."
              value={feedbackMsg}
              onChange={(e) => setFeedbackMsg(e.target.value)}
              required
            />
            <div className="flex justify-end">
              <Button type="submit" variant="gradient" disabled={submittingFb}>
                <Send className="w-4 h-4" />
                {submittingFb ? 'Sending...' : 'Send Feedback'}
              </Button>
            </div>
          </form>
        </Card>
      </section>

      <Footer />
    </div>
  );
}
