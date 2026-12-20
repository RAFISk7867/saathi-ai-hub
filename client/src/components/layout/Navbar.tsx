import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Menu, X, Globe, LogOut, LayoutDashboard } from 'lucide-react';
import { SaathiLogo } from '../brand/SaathiLogo';
import { Button } from '../ui/primitives';
import { useAuth } from '../../context/AuthContext';
import { LANGUAGE_OPTIONS, useLanguage, Language } from '../../context/LanguageContext';
import { cn } from '../../lib/utils';

export function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const { user, logout } = useAuth();
  const { language, setLanguage, t } = useLanguage();
  const navigate = useNavigate();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 18);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const navLinks = user
    ? [
        { label: t('nav.home'), to: '/' },
        { label: t('nav.ai'), to: '/symptoms' },
        { label: t('nav.medicine'), to: '/medicine' },
        { label: t('nav.services'), to: '/treatments' },
        { label: t('nav.nutrition'), to: '/diet' },
      ]
    : [{ label: t('nav.home'), to: '/' }];

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  return (
    <header
      className={cn(
        'sticky top-0 z-40 transition-all duration-300',
        scrolled
          ? 'bg-white/92 backdrop-blur-xl border-b border-slate-200/70 shadow-sm'
          : 'bg-white/60 backdrop-blur-md border-b border-transparent'
      )}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-18 py-3 flex items-center justify-between gap-4">
        <Link to="/" aria-label="Saathi AI Hub Home">
          <SaathiLogo size={36} subtitle />
        </Link>

        <nav className="hidden lg:flex items-center gap-6" aria-label="Primary navigation">
          {navLinks.map((link) =>
            link.to.startsWith('/#') ? (
              <a
                key={link.label}
                href={link.to}
                className="text-sm font-medium text-navy/80 hover:text-teal-600 transition-colors"
              >
                {link.label}
              </a>
            ) : (
              <Link
                key={link.label}
                to={link.to}
                className="text-sm font-medium text-navy/80 hover:text-teal-600 transition-colors"
              >
                {link.label}
              </Link>
            )
          )}
        </nav>

        <div className="hidden md:flex items-center gap-2.5">
          <label className="relative inline-flex items-center">
            <Globe className="w-4 h-4 text-teal-600 absolute left-2.5 pointer-events-none" />
            <select
              value={language}
              onChange={(e) => setLanguage(e.target.value as Language)}
              aria-label="Select language"
              className="h-9 pl-8 pr-3 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-navy cursor-pointer focus:border-teal-500 outline-none"
            >
              {LANGUAGE_OPTIONS.map((opt) => (
                <option key={opt.code} value={opt.code}>
                  {opt.native}
                </option>
              ))}
            </select>
          </label>

          {user ? (
            <>
              <Link to="/dashboard">
                <Button variant="secondary" size="sm">
                  <LayoutDashboard className="w-4 h-4" />
                  Dashboard
                </Button>
              </Link>
              <Button variant="ghost" size="sm" onClick={handleLogout}>
                <LogOut className="w-4 h-4" />
              </Button>
            </>
          ) : (
            <>
              <Link to="/login">
                <Button variant="ghost" size="sm">
                  {t('nav.login')}
                </Button>
              </Link>
              <Link to="/register">
                <Button variant="gradient" size="sm">
                  {t('nav.getStarted')}
                </Button>
              </Link>
            </>
          )}
        </div>

        <button
          className="lg:hidden p-2 rounded-xl text-navy hover:bg-slate-100"
          onClick={() => setMobileOpen((v) => !v)}
          aria-label="Toggle navigation menu"
        >
          {mobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </div>

      {mobileOpen && (
        <div className="lg:hidden border-t border-slate-200 bg-white px-4 py-4 space-y-3 shadow-lg">
          <div className="grid grid-cols-2 gap-2">
            {navLinks.map((link) =>
              link.to.startsWith('/#') ? (
                <a
                  key={link.label}
                  href={link.to}
                  onClick={() => setMobileOpen(false)}
                  className="px-3 py-2 rounded-xl text-sm font-medium text-navy hover:bg-mint/40"
                >
                  {link.label}
                </a>
              ) : (
                <Link
                  key={link.label}
                  to={link.to}
                  onClick={() => setMobileOpen(false)}
                  className="px-3 py-2 rounded-xl text-sm font-medium text-navy hover:bg-mint/40"
                >
                  {link.label}
                </Link>
              )
            )}
          </div>
          <div className="flex items-center justify-between pt-3 border-t border-slate-100 gap-2">
            <select
              value={language}
              onChange={(e) => setLanguage(e.target.value as Language)}
              aria-label="Select language"
              className="h-9 px-3 rounded-xl border border-slate-200 text-xs font-semibold text-navy"
            >
              {LANGUAGE_OPTIONS.map((opt) => (
                <option key={opt.code} value={opt.code}>
                  {opt.native}
                </option>
              ))}
            </select>
            <div className="flex gap-2">
              {user ? (
                <Link to="/dashboard" onClick={() => setMobileOpen(false)}>
                  <Button variant="gradient" size="sm">Dashboard</Button>
                </Link>
              ) : (
                <>
                  <Link to="/login" onClick={() => setMobileOpen(false)}>
                    <Button variant="outline" size="sm">Login</Button>
                  </Link>
                  <Link to="/register" onClick={() => setMobileOpen(false)}>
                    <Button variant="gradient" size="sm">Get Started</Button>
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
