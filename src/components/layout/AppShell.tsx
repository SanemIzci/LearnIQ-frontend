import * as React from 'react';
import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  BarChart3,
  BookOpen,
  Building2,
  ClipboardCheck,
  FileSearch,
  FileSpreadsheet,
  GraduationCap,
  Home,
  LogOut,
  Menu,
  PanelLeftClose,
  PanelLeftOpen,
  Scale,
  ShieldCheck,
  UserCheck,
  Users,
  X,
} from 'lucide-react';
import { useAppDispatch, useAppSelector } from '@/store';
import { setMobileNavOpen, dismissToast } from '@/store/uiSlice';
import { logoutSession } from '@/lib/api/client';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import type { UserRole } from '@/types/api';
import { SuperAdminExpiryBanner } from './SuperAdminExpiryBanner';
import { TenantSwitchModal } from '@/features/auth';

interface NavItem {
  label: string;
  to: string;
  icon: React.ComponentType<{ className?: string; strokeWidth?: number | string }>;
  roles: UserRole[];
}

const NAV_ITEMS: NavItem[] = [
  // SUPER_ADMIN Platform Portal
  {
    label: 'Kurumlar (Tenants)',
    to: '/platform/tenants',
    icon: Building2,
    roles: ['SUPER_ADMIN'],
  },
  {
    label: 'Platform Yöneticileri',
    to: '/platform/admins',
    icon: ShieldCheck,
    roles: ['SUPER_ADMIN'],
  },
  // Staff (ADMIN & TEACHER)
  {
    label: 'Genel Bakış & Karşılaştırma',
    to: '/staff/overview',
    icon: BarChart3,
    roles: ['ADMIN', 'TEACHER'],
  },
  {
    label: 'Sınav Yönetimi',
    to: '/staff/exams',
    icon: ClipboardCheck,
    roles: ['ADMIN', 'TEACHER'],
  },
  {
    label: 'Sınıflar & Analitik',
    to: '/staff/classrooms',
    icon: GraduationCap,
    roles: ['ADMIN', 'TEACHER'],
  },
  {
    label: 'Dersler & Konular',
    to: '/staff/subjects',
    icon: BookOpen,
    roles: ['ADMIN', 'TEACHER'],
  },
  {
    label: 'Sınav Net Kuralları',
    to: '/staff/exam-rules',
    icon: Scale,
    roles: ['ADMIN', 'TEACHER'],
  },
  {
    label: 'Kullanıcı Yönetimi',
    to: '/staff/users',
    icon: Users,
    roles: ['ADMIN'],
  },
  {
    label: 'AI Asistanı',
    to: '/staff/ai-assistant',
    icon: FileSearch,
    roles: ['ADMIN'],
  },
  // Student Portal
  {
    label: 'Öğrenci Ana Sayfa',
    to: '/student/home',
    icon: Home,
    roles: ['STUDENT'],
  },
  {
    label: 'Sınavlarım & Sonuç Girişi',
    to: '/student/exams',
    icon: FileSpreadsheet,
    roles: ['STUDENT'],
  },
  {
    label: 'Profilim & Rozetler',
    to: '/student/profile',
    icon: UserCheck,
    roles: ['STUDENT'],
  },
];

export function AppShell() {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const { user, tenantId } = useAppSelector((state) => state.auth);
  const { mobileNavOpen, toasts } = useAppSelector((state) => state.ui);
  const [tenantSwitchOpen, setTenantSwitchOpen] = React.useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = React.useState(false);
  const mainRef = React.useRef<HTMLElement | null>(null);
  const menuButtonRef = React.useRef<HTMLButtonElement | null>(null);

  // Manage `inert` attribute on main content when mobile navigation drawer is open
  React.useEffect(() => {
    const mainEl = mainRef.current;
    if (!mainEl) return;
    if (mobileNavOpen) {
      mainEl.setAttribute('inert', '');
    } else {
      mainEl.removeAttribute('inert');
    }
  }, [mobileNavOpen]);

  // Automatically close mobile drawer if viewport is resized to desktop (`lg`: 1024px)
  // so `<main inert>` never remains active when the mobile drawer becomes static sidebar (D4)
  React.useEffect(() => {
    if (!mobileNavOpen || typeof window === 'undefined') return;

    const handleResize = () => {
      if (window.innerWidth >= 1024) {
        dispatch(setMobileNavOpen(false));
      }
    };

    const mql =
      typeof window.matchMedia === 'function'
        ? window.matchMedia('(min-width: 1024px)')
        : null;

    if (mql?.matches) {
      dispatch(setMobileNavOpen(false));
      return;
    }

    const handleMediaChange = (event: MediaQueryListEvent) => {
      if (event.matches) {
        dispatch(setMobileNavOpen(false));
      }
    };

    mql?.addEventListener?.('change', handleMediaChange);
    window.addEventListener('resize', handleResize);
    return () => {
      mql?.removeEventListener?.('change', handleMediaChange);
      window.removeEventListener('resize', handleResize);
    };
  }, [mobileNavOpen, dispatch]);

  // Allow Escape key to close the mobile navigation drawer and restore focus
  React.useEffect(() => {
    if (!mobileNavOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        dispatch(setMobileNavOpen(false));
        menuButtonRef.current?.focus();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [mobileNavOpen, dispatch]);

  // Close mobile drawer on route change
  React.useEffect(() => {
    dispatch(setMobileNavOpen(false));
  }, [location.pathname, dispatch]);

  const visibleNavItems = React.useMemo(() => {
    if (!user) return [];
    return NAV_ITEMS.filter((item) => item.roles.includes(user.role));
  }, [user]);

  const handleLogout = async () => {
    const wasSuperAdmin = user?.role === 'SUPER_ADMIN';
    await logoutSession();
    navigate(wasSuperAdmin ? '/platform/login' : '/login', { replace: true });
  };

  return (
    <div className="min-h-screen flex flex-col bg-canvas text-text-primary w-full overflow-x-clip">
      <a
        href="#content"
        className="visually-hidden fixed left-4 top-4 z-50 rounded-lg bg-brand px-4 py-2 text-sm font-medium text-white shadow-floating"
      >
        Ana içeriğe atla
      </a>

      <SuperAdminExpiryBanner />

      <header className="no-print print:hidden sticky top-0 z-30 flex h-14 items-center justify-between border-b border-border-subtle bg-surface px-4 lg:px-6">
        <div className="flex items-center gap-3">
          <Button
            ref={menuButtonRef}
            variant="ghost"
            size="icon"
            className="lg:hidden"
            aria-label={mobileNavOpen ? 'Menüyü kapat' : 'Menüyü aç'}
            aria-expanded={mobileNavOpen}
            aria-controls="primary-sidebar"
            onClick={() => dispatch(setMobileNavOpen(!mobileNavOpen))}
          >
            {mobileNavOpen ? (
              <X className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />
            ) : (
              <Menu className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />
            )}
          </Button>
          <span className="text-base font-bold tracking-tight text-brand">LearnIQ</span>
          {tenantId ? (
            <div className="flex items-center gap-1.5">
              <Badge variant="secondary">Kurum: {tenantId}</Badge>
              <Button
                variant="ghost"
                size="sm"
                className="h-6 px-1.5 text-xs text-text-secondary hover:text-text-primary"
                onClick={() => setTenantSwitchOpen(true)}
                title="Farklı bir kuruma geçiş yap"
              >
                Değiştir
              </Button>
            </div>
          ) : user?.role === 'SUPER_ADMIN' ? (
            <Badge variant="default">Platform Yönetimi</Badge>
          ) : null}
        </div>

        {user ? (
          <div className="flex items-center gap-3">
            <div className="hidden text-right text-xs sm:block">
              <p className="font-medium text-text-primary">{user.username}</p>
              <p className="text-text-secondary">{user.role}</p>
            </div>
            <Button variant="outline" size="sm" onClick={() => void handleLogout()}>
              <LogOut className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
              <span>Çıkış</span>
            </Button>
          </div>
        ) : null}
      </header>

      <div className="flex flex-1 w-full min-w-0">
        <aside
          id="primary-sidebar"
          className={cn(
            'no-print print:hidden fixed inset-y-14 left-0 z-20 w-64 shrink-0 border-r border-border-subtle bg-surface transition-[width,transform] duration-150 ease-out lg:static lg:self-stretch lg:min-h-[calc(100vh-3.5rem)] lg:translate-x-0',
            sidebarCollapsed ? 'lg:w-16' : 'lg:w-64',
            mobileNavOpen ? 'block translate-x-0 shadow-floating' : 'hidden -translate-x-full lg:block'
          )}
        >
          <div
            className={cn(
              'flex h-full flex-col p-3 max-lg:overflow-y-auto lg:sticky lg:top-14 lg:h-[calc(100vh-3.5rem)]',
              sidebarCollapsed && 'lg:px-2'
            )}
          >
            <nav aria-label="Ana menü" className="flex-1">
              <ul className="space-y-1">
                {visibleNavItems.map((item) => {
                  const Icon = item.icon;
                  const isActive =
                    location.pathname === item.to ||
                    location.pathname.startsWith(`${item.to}/`);
                  return (
                    <li key={item.to} className="relative">
                      <Link
                        to={item.to}
                        aria-current={isActive ? 'page' : undefined}
                        className={cn(
                          'group relative flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm transition-colors',
                          sidebarCollapsed && 'lg:justify-center lg:px-0 lg:py-2',
                          isActive
                            ? 'bg-brand-soft text-brand font-semibold'
                            : 'font-medium text-text-secondary hover:bg-surface-subtle hover:text-text-primary'
                        )}
                      >
                        <Icon className="h-4 w-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
                        <span className={cn('truncate', sidebarCollapsed && 'lg:sr-only')}>
                          {item.label}
                        </span>
                        {sidebarCollapsed ? (
                          <span
                            aria-hidden="true"
                            className="pointer-events-none invisible absolute left-full top-1/2 z-40 ml-2.5 hidden -translate-y-1/2 whitespace-nowrap rounded-lg border border-border-subtle bg-surface px-2.5 py-1.5 text-xs font-medium text-text-primary opacity-0 shadow-floating transition-opacity duration-150 group-hover:visible group-hover:opacity-100 group-focus-visible:visible group-focus-visible:opacity-100 lg:block"
                          >
                            {item.label}
                          </span>
                        ) : null}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </nav>

            <div className="mt-auto hidden border-t border-border-subtle pt-3 lg:block">
              <button
                type="button"
                onClick={() => setSidebarCollapsed((prev) => !prev)}
                aria-label={sidebarCollapsed ? 'Kenar çubuğunu genişlet' : 'Kenar çubuğunu daralt'}
                aria-expanded={!sidebarCollapsed}
                aria-controls="primary-sidebar"
                title={sidebarCollapsed ? 'Kenar çubuğunu genişlet' : 'Kenar çubuğunu daralt'}
                className={cn(
                  'group relative flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium text-text-secondary transition-colors hover:bg-surface-subtle hover:text-text-primary',
                  sidebarCollapsed && 'lg:justify-center lg:px-0'
                )}
              >
                {sidebarCollapsed ? (
                  <PanelLeftOpen className="h-4 w-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
                ) : (
                  <PanelLeftClose className="h-4 w-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
                )}
                {!sidebarCollapsed ? (
                  <span className="truncate">Menüyü Daralt</span>
                ) : (
                  <span
                    aria-hidden="true"
                    className="pointer-events-none invisible absolute left-full top-1/2 z-40 ml-2.5 hidden -translate-y-1/2 whitespace-nowrap rounded-lg border border-border-subtle bg-surface px-2.5 py-1.5 text-xs font-medium text-text-primary opacity-0 shadow-floating transition-opacity duration-150 group-hover:visible group-hover:opacity-100 group-focus-visible:visible group-focus-visible:opacity-100 lg:block"
                  >
                    Menüyü Genişlet
                  </span>
                )}
              </button>
            </div>
          </div>
        </aside>

        <main
          ref={mainRef}
          id="content"
          tabIndex={-1}
          className="print-container flex-1 min-w-0 p-4 lg:p-6 print:p-0"
        >
          <Outlet />
        </main>
      </div>

      {/* Accessible Polite Toast Region */}
      <div
        aria-live="polite"
        aria-atomic="true"
        className="no-print print:hidden fixed bottom-4 right-4 z-50 flex flex-col gap-2 max-w-sm"
      >
        {toasts.map((toast) => (
          <div
            key={toast.id}
            className={cn(
              'flex items-start justify-between gap-3 rounded-xl border border-border-subtle bg-surface px-4 py-3 text-sm text-text-primary shadow-floating',
              toast.variant === 'destructive' &&
                'border-danger-border bg-danger-bg text-danger-text'
            )}
          >
            <div>
              <p className="font-semibold">{toast.title}</p>
              {toast.description ? (
                <p className="mt-0.5 text-xs opacity-90">{toast.description}</p>
              ) : null}
            </div>
            <button
              type="button"
              aria-label="Bildirimi kapat"
              onClick={() => dispatch(dismissToast(toast.id))}
              className="opacity-70 hover:opacity-100"
            >
              <X className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
            </button>
          </div>
        ))}
      </div>
      <TenantSwitchModal
        open={tenantSwitchOpen}
        onOpenChange={setTenantSwitchOpen}
        currentTenantId={tenantId}
      />
    </div>
  );
}
