import { Navbar } from '../components/layout/Navbar';
import { Footer } from '../components/layout/Footer';
import { Card } from '../components/ui/primitives';

export function LegalPage({ type }: { type: 'privacy' | 'terms' | 'disclaimer' }) {
  const content = {
    privacy: {
      title: 'Privacy Policy',
      paragraphs: [
        'Saathi AI Hub collects only the minimum information required to provide personalized healthcare education, account security, and saved resources.',
        'Passwords are stored using strong cryptographic hashing (bcrypt). Authentication uses JWT access tokens and rotated refresh tokens.',
        'Health-related preferences such as age group and dietary choices are optional. You may export or permanently delete your account and saved items at any time from your Profile & Settings page.',
        'This application is not certified as HIPAA-compliant or a regulated medical device; please consult applicable local privacy regulations (such as India’s DPDP Act) before commercial deployment.',
      ],
    },
    terms: {
      title: 'Terms of Service',
      paragraphs: [
        'By using Saathi AI Hub, you agree to use the platform strictly for informational and educational wellness purposes.',
        'You must not rely on AI-generated outputs to delay seeking professional medical evaluation, alter prescribed medication regimens, or manage medical emergencies.',
        'Sample directory entries and fallback AI responses are clearly marked and should be independently verified with official healthcare sources.',
      ],
    },
    disclaimer: {
      title: 'Medical & AI Healthcare Disclaimer',
      paragraphs: [
        'Saathi AI Hub is an educational AI healthcare companion. It does NOT provide medical diagnosis, prescribe medicines, or replace qualified doctors, pharmacists, or emergency responders.',
        'If you experience chest pain, difficulty breathing, sudden weakness, severe bleeding, suicidal thoughts, or any life-threatening emergency, immediately call 108 / 112 (India) or your local emergency services.',
        'Traditional Ayurvedic wellness information is presented for general educational awareness and clearly separates traditional claims from established clinical evidence.',
      ],
    },
  }[type];

  return (
    <div className="min-h-screen flex flex-col bg-softwhite">
      <Navbar />
      <main className="flex-1 max-w-3xl mx-auto px-4 sm:px-6 py-14 w-full">
        <Card className="p-8 sm:p-10 space-y-5">
          <h1 className="font-display font-extrabold text-3xl text-navy">{content.title}</h1>
          {content.paragraphs.map((p, idx) => (
            <p key={idx} className="text-sm sm:text-base text-slate-600 leading-relaxed">{p}</p>
          ))}
        </Card>
      </main>
      <Footer />
    </div>
  );
}
