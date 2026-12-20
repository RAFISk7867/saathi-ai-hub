import { Link } from 'react-router-dom';
import { ShieldCheck } from 'lucide-react';
import { SaathiLogo } from '../brand/SaathiLogo';

export function Footer() {
  return (
    <footer className="bg-navy-900 text-slate-300 border-t border-white/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
          <div className="space-y-4">
            <SaathiLogo inverted size={36} subtitle />
            <p className="text-sm text-slate-400 leading-relaxed">
              Your AI Healthcare Companion. Anytime. Anywhere. Smarter healthcare guidance, better access, and healthier communities.
            </p>
            <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs text-teal-300">
              <ShieldCheck className="w-3.5 h-3.5" />
              Safety-First AI Guidance
            </div>
          </div>

          <div>
            <h4 className="font-display font-bold text-white text-sm mb-4">AI Modules</h4>
            <ul className="space-y-2.5 text-sm">
              <li><Link to="/symptoms" className="hover:text-teal-300 transition">AI Symptom Finder</Link></li>
              <li><Link to="/medicine" className="hover:text-teal-300 transition">Medicine Identifier</Link></li>
              <li><Link to="/assistant" className="hover:text-teal-300 transition">Multilingual Chatbot</Link></li>
              <li><Link to="/diet" className="hover:text-teal-300 transition">AI Diet Planner</Link></li>
              <li><Link to="/ayurveda" className="hover:text-teal-300 transition">Ayurvedic Wellness</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="font-display font-bold text-white text-sm mb-4">Healthcare Access</h4>
            <ul className="space-y-2.5 text-sm">
              <li><Link to="/treatments" className="hover:text-teal-300 transition">Free Treatment Finder</Link></li>
              <li><Link to="/campaigns" className="hover:text-teal-300 transition">Medical Campaigns</Link></li>
              <li><Link to="/dashboard" className="hover:text-teal-300 transition">User Dashboard</Link></li>
              <li><Link to="/profile" className="hover:text-teal-300 transition">Account & Privacy</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="font-display font-bold text-white text-sm mb-4">Trust & Legal</h4>
            <ul className="space-y-2.5 text-sm">
              <li><Link to="/privacy" className="hover:text-teal-300 transition">Privacy Policy</Link></li>
              <li><Link to="/terms" className="hover:text-teal-300 transition">Terms of Service</Link></li>
              <li><Link to="/disclaimer" className="hover:text-teal-300 transition">Healthcare Disclaimer</Link></li>
              <li><a href="/#contact" className="hover:text-teal-300 transition">Contact & Feedback</a></li>
            </ul>
          </div>
        </div>

        <div className="mt-12 pt-8 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-400">
          <p>© {new Date().getFullYear()} Saathi AI Hub. Educational healthcare companion — not a substitute for professional medical care.</p>
          <p>In emergencies, call <span className="text-teal-300 font-semibold">108 / 112</span> (India) or local emergency services.</p>
        </div>
      </div>
    </footer>
  );
}
