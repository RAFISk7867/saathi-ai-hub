import React, { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Stethoscope,
  Pill,
  Hospital,
  CalendarHeart,
  Utensils,
  Leaf,
  MessageCircleHeart,
  User,
  ShieldAlert,
  LogOut,
  Menu,
  X,
  Globe,
} from 'lucide-react';
import { SaathiLogo } from '../brand/SaathiLogo';
import { useAuth } from '../../context/AuthContext';
import { LANGUAGE_OPTIONS, useLanguage, Language } from '../../context/LanguageContext';
import { cn } from '../../lib/utils';

const NAV_ITEMS = [
  { label: 'Dashboard', to: '/dashboard', icon: LayoutDashboard },
  { label: 'Saathi Assistant', to: '/assistant', icon: MessageCircleHeart },
  { label: 'Symptom Finder', to: '/symptoms', icon: Stethoscope },
  { label: 'Medicine Identifier', to: '/medicine', icon: Pill },
  { label: 'Free Treatment', to: '/treatments', icon: Hospital },
  { label: 'Medical Campaigns', to: '/campaigns', icon: CalendarHeart },
  { label: 'AI Diet Planner', to: '/diet', icon: Utensils },
  { label: 'Ayurvedic Wellness', to: '/ayurveda', icon: Leaf },
  { label: 'Profile & Settings', to: '/profile', icon: User },
];

export function AppLayout({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle?: string;
  children: React.ReactNode;
}) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { user, logout } = useAuth();
  const { language, setLanguage } = useLanguage();
  const navigate = useNavigate();

  const items = user?.role === 'admin'
    ? [...NAV_ITEMS, { label: 'Admin Console', to: '/admin', icon: ShieldAlert }]
    : NAV_ITEMS;

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  return (
    <div className="min-h-screen bg-softwhite flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:flex-col lg:w-64 lg:fixed lg:inset-y-0 bg-white border-r border-slate-200/80 z-30">
        <div className="px-5 py-5 border-b border-slate-100">
          <Link to="/">
            <SaathiLogo size={34} subtitle />
          </Link>
        </div>

        <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
          {items.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  cn(
                    'flex items-center gap-3 px-3.5 py-2.5 rounded-2xl text-sm font-medium transition-all',
                    isActive
                      ? 'bg-gradient-to-r from-navy to-teal-700 text-white shadow-soft'
                      : 'text-slate-600 hover:bg-mint/40 hover:text-navy'
                  )
                }
              >
                <Icon className="w-4 h-4 shrink-0" />
                {item.label}
              </NavLink>
            );
          })}
        </nav>

        <div className="p-4 border-t border-slate-100 space-y-3">
          {user ? (
            <>
              <div className="flex items-center gap-3 px-2">
                <div className="w-9 h-9 rounded-full gradient-teal text-white font-bold flex items-center justify-center text-sm shrink-0">
                  {user.name.slice(0, 1).toUpperCase()}
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-navy truncate">{user.name}</p>
                  <p className="text-xs text-neutralgray truncate">{user.role === 'admin' ? 'Administrator' : 'Member'}</p>
                </div>
              </div>
              <button
                onClick={handleLogout}
                className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-sm font-medium text-rose-600 hover:bg-rose-50 transition"
              >
                <LogOut className="w-4 h-4" />
                Sign Out
              </button>
            </>
          ) : (
            <Link
              to="/login"
              className="w-full flex items-center justify-center gap-2 px-3 py-2.5 rounded-2xl gradient-teal text-white text-sm font-semibold shadow-soft"
            >
              Sign In to Save History
            </Link>
          )}
        </div>
      </aside>

      {/* Mobile Drawer */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="fixed inset-0 bg-navy-900/50 backdrop-blur-sm" onClick={() => setSidebarOpen(false)} />
          <div className="relative w-72 max-w-[85vw] bg-white h-full flex flex-col shadow-2xl">
            <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
              <Link to="/" onClick={() => setSidebarOpen(false)}>
                <SaathiLogo size={32} />
              </Link>
              <button onClick={() => setSidebarOpen(false)} className="p-1.5 rounded-xl hover:bg-slate-100">
                <X className="w-5 h-5 text-navy" />
              </button>
            </div>
            <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
              {items.map((item) => {
                const Icon = item.icon;
                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    onClick={() => setSidebarOpen(false)}
                    className={({ isActive }) =>
                      cn(
                        'flex items-center gap-3 px-3.5 py-2.5 rounded-2xl text-sm font-medium',
                        isActive ? 'bg-navy text-white' : 'text-slate-600 hover:bg-mint/40'
                      )
                    }
                  >
                    <Icon className="w-4 h-4" />
                    {item.label}
                  </NavLink>
                );
              })}
            </nav>
          </div>
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 lg:pl-64 flex flex-col min-w-0">
        <header className="sticky top-0 z-20 bg-white/85 backdrop-blur-xl border-b border-slate-200/70 px-4 sm:px-6 lg:px-8 py-3.5 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 rounded-xl text-navy hover:bg-slate-100"
              aria-label="Open sidebar"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="min-w-0">
              <h1 className="font-display font-bold text-navy text-lg sm:text-xl truncate">{title}</h1>
              {subtitle && <p className="text-xs text-neutralgray truncate">{subtitle}</p>}
            </div>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <label className="relative inline-flex items-center">
              <Globe className="w-4 h-4 text-teal-600 absolute left-2.5 pointer-events-none" />
              <select
                value={language}
                onChange={(e) => setLanguage(e.target.value as Language)}
                aria-label="Select language"
                className="h-9 pl-8 pr-2.5 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-navy"
              >
                {LANGUAGE_OPTIONS.map((opt) => (
                  <option key={opt.code} value={opt.code}>
                    {opt.native}
                  </option>
                ))}
              </select>
            </label>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
