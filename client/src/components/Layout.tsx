import { NavLink, Outlet, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTranslation } from 'react-i18next';
import { useState, useRef } from 'react';
import NotificationBell from './NotificationBell';
import { LayoutDashboard, Clock, ShieldAlert, Scale, MessageSquare, Settings, UserCircle, LogOut, Wallet, Languages, FileText, Store, Repeat, Menu, X, Sparkles, Users, Bell } from 'lucide-react';

const tenantNavItems = [
  { to: '/', label: 'dashboard', icon: LayoutDashboard },
  { to: '/transfer-center', label: 'مركز التحويلات', icon: Repeat },
  { to: '/customers', label: 'العملاء', icon: Users },
  { to: '/shifts', label: 'shifts', icon: Clock },
  { to: '/reports', label: 'reports', icon: FileText },
  { to: '/fraud', label: 'fraud', icon: ShieldAlert },
  { to: '/reconciliation', label: 'reconciliation', icon: Scale },
  { to: '/sms', label: 'sms', icon: MessageSquare },
  { to: '/notifications', label: 'التنبيهات', icon: Bell },
  { to: '/settings', label: 'settings', icon: Settings },
  { to: '/owner', label: 'owner', icon: UserCircle },
];

const superAdminNavItems = [
  { to: '/', label: 'dashboard', icon: LayoutDashboard },
  { to: '/stores', label: 'stores', icon: Store },
  { to: '/owner', label: 'owner', icon: UserCircle },
];

function useSound() {
  const audioCtx = useRef<AudioContext | null>(null);
  return (type: 'hover' | 'click') => {
    try {
      if (!audioCtx.current) audioCtx.current = new AudioContext();
      const ctx = audioCtx.current;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);
      if (type === 'hover') {
        osc.frequency.setValueAtTime(800, ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(1200, ctx.currentTime + 0.05);
        gain.gain.setValueAtTime(0.03, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.08);
        osc.start(ctx.currentTime);
        osc.stop(ctx.currentTime + 0.08);
      } else {
        osc.frequency.setValueAtTime(600, ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(900, ctx.currentTime + 0.08);
        gain.gain.setValueAtTime(0.05, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.12);
        osc.start(ctx.currentTime);
        osc.stop(ctx.currentTime + 0.12);
      }
    } catch {}
  };
}

export default function Layout() {
  const { user, logout } = useAuth();
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const location = useLocation();
  const dir = i18n.language === 'ar' ? 'rtl' : 'ltr';
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const sound = useSound();

  const isSuperAdmin = user?.isSuperAdmin;
  const navItems = isSuperAdmin ? superAdminNavItems : tenantNavItems;

  const toggleLang = () => {
    i18n.changeLanguage(i18n.language === 'ar' ? 'en' : 'ar');
  };

  return (
    <div className="flex h-screen bg-[#f8fafc]" dir={dir}>
      {/* Mobile overlay */}
      {!sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/40 z-20 lg:hidden"
          onClick={() => setSidebarOpen(true)}
        />
      )}

      {/* Sidebar */}
      <aside className={`${sidebarOpen ? 'translate-x-0' : '-translate-x-full'} lg:translate-x-0 fixed lg:static inset-y-0 right-0 z-30 w-64 bg-[#0f172a] flex flex-col transition-transform duration-300 ease-in-out`}>
        {/* Logo */}
        <div className="p-5 border-b border-white/5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl gradient-primary flex items-center justify-center shadow-lg shadow-indigo-500/25">
                <Wallet className="h-5 w-5 text-white" />
              </div>
              <div>
                <span className="font-bold text-base text-white tracking-tight">IT-Cash</span>
                <span className="block text-[10px] text-indigo-300/60 font-medium tracking-widest uppercase">POS System</span>
              </div>
            </div>
            <button onClick={() => setSidebarOpen(false)} className="lg:hidden p-1.5 rounded-lg hover:bg-white/5 text-gray-400">
              <X className="h-4 w-4" />
            </button>
          </div>
          <div className="mt-4 flex items-center gap-2.5 px-1">
            <div className="w-8 h-8 rounded-full gradient-accent flex items-center justify-center text-xs font-bold text-white shadow-sm">
              {user?.name?.charAt(0) || '?'}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-white truncate">{user?.name}</p>
              <p className="text-[11px] text-gray-500 truncate">{isSuperAdmin ? 'Super Admin' : user?.role}</p>
            </div>
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 p-3 space-y-0.5 overflow-y-auto">
          <p className="px-3 py-2 text-[10px] font-semibold text-gray-600 uppercase tracking-widest">القائمة</p>
          {navItems.map(({ to, label, icon: Icon }) => {
            const isActive = to === '/' ? location.pathname === '/' : location.pathname.startsWith(to);
            return (
              <NavLink
                key={to}
                to={to}
                end={to === '/'}
                onMouseEnter={() => sound('hover')}
                onClick={() => { sound('click'); if (window.innerWidth < 1024) setSidebarOpen(false); }}
                className={`sidebar-link ${isActive ? 'active' : ''}`}
              >
                <div className="icon-wrapper">
                  <Icon className="h-4.5 w-4.5" />
                </div>
                <span>{t(`layout.${label}`)}</span>
                {isActive && <Sparkles className="h-3 w-3 text-indigo-400 absolute left-3" style={{ [dir === 'rtl' ? 'left' : 'right']: '12px' }} />}
              </NavLink>
            );
          })}
        </nav>

        {/* Bottom actions */}
        <div className="p-3 border-t border-white/5 space-y-0.5">
          <button
            onClick={toggleLang}
            onMouseEnter={() => sound('hover')}
            className="sidebar-link w-full text-right"
          >
            <div className="icon-wrapper">
              <Languages className="h-4.5 w-4.5" />
            </div>
            <span>{t('layout.language')}</span>
          </button>
          <button
            onClick={() => { sound('click'); logout(); navigate('/login'); }}
            onMouseEnter={() => sound('hover')}
            className="sidebar-link w-full text-right"
          >
            <div className="icon-wrapper">
              <LogOut className="h-4.5 w-4.5" />
            </div>
            <span>{t('layout.logout')}</span>
          </button>
        </div>
      </aside>

      {/* Main content */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top bar */}
        <header className="h-16 bg-white/80 backdrop-blur-lg border-b border-gray-100 flex items-center px-4 lg:px-6 gap-3 sticky top-0 z-10">
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="p-2 rounded-xl hover:bg-gray-100 text-gray-500 transition-colors"
          >
            <Menu className="h-5 w-5" />
          </button>
          <div className="flex-1" />
          <NotificationBell />
          <div className="flex items-center gap-2 text-xs text-gray-400">
            <Clock className="h-3.5 w-3.5" />
            <span suppressHydrationWarning>{new Date().toLocaleDateString(i18n.language === 'ar' ? 'ar-EG' : 'en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</span>
          </div>
        </header>

        {/* Page content */}
        <main className="flex-1 overflow-auto p-4 lg:p-6">
          <div className="page-enter max-w-7xl mx-auto">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}
