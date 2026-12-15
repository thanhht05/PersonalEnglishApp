import type { ReactNode } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { LayoutDashboard, FolderOpen, GraduationCap, Sparkles } from 'lucide-react';

interface NavItem {
  to: string;
  label: string;
  icon: typeof LayoutDashboard;
  end?: boolean;
}

const navItems: NavItem[] = [
  { to: '/', label: 'Tổng quan', icon: LayoutDashboard, end: true },
  { to: '/folders', label: 'Thư mục', icon: FolderOpen },
  { to: '/study', label: 'Ôn tập', icon: GraduationCap },
];

export function AppShell({ children }: { children: ReactNode }) {
  const { pathname } = useLocation();
  const isStudyFocus = pathname.startsWith('/study');

  return (
    <div className="min-h-dvh bg-slate-50 text-slate-900 md:flex">
      {/* Desktop Sidebar */}
      <aside className="hidden md:flex md:w-64 md:flex-col md:fixed md:inset-y-0 border-r border-slate-200/80 bg-white">
        <div className="flex items-center gap-3 px-6 py-5 border-b border-slate-100">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-600 text-white font-extrabold text-lg shadow-sm shadow-indigo-600/25">
            Te
          </div>
          <div>
            <p className="text-base font-bold leading-tight text-slate-900">TeoEnglish</p>
            <p className="text-xs text-slate-500">Học từ vựng ngắt quãng</p>
          </div>
        </div>

        <nav className="flex-1 space-y-1.5 px-3 py-4" aria-label="Điều hướng chính">
          {navItems.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) =>
                [
                  'flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold transition-colors',
                  isActive
                    ? 'bg-indigo-50 text-indigo-700'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900',
                ].join(' ')
              }
            >
              <Icon className="h-5 w-5 shrink-0" />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="m-3 rounded-2xl bg-indigo-50/80 p-4 border border-indigo-100">
          <div className="flex items-center gap-2 text-indigo-700 font-semibold text-xs">
            <Sparkles className="h-4 w-4" />
            <span>Chế độ 3 giai đoạn</span>
          </div>
          <p className="mt-1 text-xs leading-relaxed text-indigo-900/75">
            Flashcard → Nghe → Viết lại từ kết hợp thuật toán SRS SM-2.
          </p>
        </div>
      </aside>

      {/* Mobile Top Header (hidden in focused Study mode to keep 1-screen fit) */}
      {!isStudyFocus && (
        <header className="sticky top-0 z-30 flex items-center justify-between border-b border-slate-200/80 bg-white/90 px-4 py-3 backdrop-blur-md md:hidden pt-safe">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-600 text-white font-extrabold text-base shadow-sm shadow-indigo-600/20">
              Te
            </div>
            <span className="text-base font-bold tracking-tight text-slate-900">TeoEnglish</span>
          </div>
          <span className="rounded-full bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-700">
            SRS PWA
          </span>
        </header>
      )}

      {/* Main Content */}
      <main
        className={`flex-1 md:pl-64 ${
          isStudyFocus ? 'pb-4 pt-safe pb-safe md:pb-8' : 'pb-24 md:pb-10'
        }`}
      >
        <div
          className={`mx-auto w-full max-w-5xl px-4 sm:px-6 ${
            isStudyFocus ? 'py-3 md:py-6' : 'py-5 md:py-8'
          }`}
        >
          {children}
        </div>
      </main>

      {/* Mobile Bottom Navigation (hidden in focused Study mode) */}
      {!isStudyFocus && (
        <nav
          aria-label="Điều hướng di động"
          className="fixed inset-x-0 bottom-0 z-30 border-t border-slate-200/80 bg-white/95 backdrop-blur-md md:hidden pb-safe"
        >
          <div className="grid grid-cols-3">
            {navItems.map(({ to, label, icon: Icon, end }) => (
              <NavLink
                key={to}
                to={to}
                end={end}
                className={({ isActive }) =>
                  [
                    'flex flex-col items-center justify-center gap-1 py-2.5 min-h-14 text-xs font-semibold transition-colors',
                    isActive ? 'text-indigo-600' : 'text-slate-500 hover:text-slate-900',
                  ].join(' ')
                }
              >
                <Icon className="h-5 w-5" />
                <span>{label}</span>
              </NavLink>
            ))}
          </div>
        </nav>
      )}
    </div>
  );
}
