import { useState } from 'react';
import { Menu, X, LogOut, User, ShieldCheck } from 'lucide-react';
import type { AppView } from '../types';
import type { ActiveUserSession } from '../services/storage';
import { KnowledgeCrest } from './Brand';

interface NavbarProps {
  currentView: AppView;
  platformName: string;
  userSession: ActiveUserSession | null;
  onNavigate: (view: AppView) => void;
  onOpenAuth: (mode: 'login' | 'register', role?: 'student' | 'teacher') => void;
  onLogout: () => void;
}

const NAV_ITEMS: { label: string; view: AppView; matchPages: AppView['page'][] }[] = [
  { label: 'الرئيسية', view: { page: 'home' }, matchPages: ['home'] },
  { label: 'المواد', view: { page: 'subjects' }, matchPages: ['subjects', 'subject'] },
  { label: 'المعلمون', view: { page: 'teachers' }, matchPages: ['teachers'] },
  { label: 'المعاينات', view: { page: 'videos' }, matchPages: ['videos'] },
  { label: 'عن المنصة', view: { page: 'about' }, matchPages: ['about'] },
];

export function Navbar({
  currentView,
  platformName,
  userSession,
  onNavigate,
  onOpenAuth,
  onLogout,
}: NavbarProps) {
  const [drawerOpen, setDrawerOpen] = useState(false);

  const handleNav = (view: AppView) => {
    setDrawerOpen(false);
    onNavigate(view);
  };

  return (
    <header className="sticky top-0 z-40 h-16 bg-[#0B192C]/96 backdrop-blur-md border-b border-[#C89B3C]/20">
      <div className="max-w-7xl mx-auto h-full px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-6">
        {/* Zone 1: Brand mark & single-line wordmark */}
        <button
          type="button"
          onClick={() => handleNav({ page: 'home' })}
          className="flex items-center gap-2.5 text-white hover:opacity-90 transition-opacity whitespace-nowrap shrink-0 cursor-pointer"
          aria-label={platformName}
        >
          <KnowledgeCrest className="w-8 h-8 shrink-0" />
          <span className="font-display text-lg font-bold tracking-tight text-white whitespace-nowrap shrink-0">
            {platformName}
          </span>
        </button>

        {/* Zone 2: Clean single-line navigation links */}
        <nav
          className="hidden md:flex items-center gap-7 text-sm font-medium"
          aria-label="التنقل الرئيسي"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = item.matchPages.includes(currentView.page);
            return (
              <button
                key={item.label}
                type="button"
                onClick={() => handleNav(item.view)}
                className={`relative py-1 whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  isActive ? 'text-[#DBB55F]' : 'text-slate-200 hover:text-white'
                }`}
              >
                {item.label}
                {isActive && (
                  <span
                    className="absolute inset-x-0 -bottom-0.5 h-[1.5px] bg-[#C89B3C]"
                    aria-hidden="true"
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Single primary action (plus mobile menu toggle) */}
        <div className="flex items-center gap-2 shrink-0">
          {userSession ? (
            <div className="hidden md:flex items-center gap-3">
              <span className="text-xs text-slate-200 whitespace-nowrap max-w-[140px] truncate flex items-center gap-1.5">
                <User className="w-3.5 h-3.5 text-[#DBB55F] shrink-0" />
                {userSession.name}
              </span>
              <button
                type="button"
                onClick={onLogout}
                className="px-3 py-2 text-xs font-medium text-slate-200 hover:text-white border border-white/15 hover:border-white/30 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer flex items-center gap-1.5"
              >
                <LogOut className="w-3.5 h-3.5" />
                خروج
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => onOpenAuth('login')}
              className="hidden md:inline-flex items-center justify-center px-4 py-2 text-sm font-semibold text-[#0B192C] bg-[#C89B3C] hover:bg-[#DBB55F] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              دخول / تسجيل
            </button>
          )}

          <button
            type="button"
            onClick={() => setDrawerOpen((prev) => !prev)}
            className="md:hidden inline-flex items-center justify-center w-11 h-11 rounded-lg text-white hover:bg-white/10 transition-colors cursor-pointer"
            aria-label={drawerOpen ? 'إغلاق القائمة' : 'فتح القائمة'}
            aria-expanded={drawerOpen}
          >
            {drawerOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {drawerOpen && (
        <div className="md:hidden fixed inset-x-0 top-16 bottom-0 z-50 bg-[#0B192C] border-t border-white/10 overflow-y-auto animate-soft-fade">
          <nav className="px-5 py-6 flex flex-col gap-1" aria-label="قائمة الجوال">
            {NAV_ITEMS.map((item) => {
              const isActive = item.matchPages.includes(currentView.page);
              return (
                <button
                  key={item.label}
                  type="button"
                  onClick={() => handleNav(item.view)}
                  className={`w-full text-right px-4 min-h-[48px] rounded-lg text-base font-medium transition-colors flex items-center justify-between cursor-pointer ${
                    isActive
                      ? 'bg-[#C89B3C]/15 text-[#DBB55F]'
                      : 'text-slate-100 hover:bg-white/5'
                  }`}
                >
                  <span>{item.label}</span>
                  {isActive && <span className="text-xs text-[#DBB55F]">الحالية</span>}
                </button>
              );
            })}

            <div className="my-4 border-t border-white/10" />

            {userSession ? (
              <div className="flex flex-col gap-3">
                <div className="px-4 py-3 rounded-lg bg-white/5 text-sm text-slate-200 flex items-center justify-between">
                  <span className="font-medium">{userSession.name}</span>
                  <span className="text-xs text-[#DBB55F]">
                    {userSession.role === 'teacher' ? 'حساب معلم' : 'حساب طالب'}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setDrawerOpen(false);
                    onLogout();
                  }}
                  className="w-full min-h-[48px] rounded-lg border border-white/20 text-slate-100 hover:bg-white/5 text-sm font-medium flex items-center justify-center gap-2 cursor-pointer"
                >
                  <LogOut className="w-4 h-4" />
                  تسجيل الخروج
                </button>
              </div>
            ) : (
              <div className="flex flex-col gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    setDrawerOpen(false);
                    onOpenAuth('login');
                  }}
                  className="w-full min-h-[48px] rounded-lg bg-[#C89B3C] hover:bg-[#DBB55F] text-[#0B192C] font-semibold text-sm transition-colors cursor-pointer"
                >
                  تسجيل الدخول
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setDrawerOpen(false);
                    onOpenAuth('register', 'student');
                  }}
                  className="w-full min-h-[48px] rounded-lg border border-[#C89B3C]/40 text-[#F4E3B2] hover:bg-white/5 font-medium text-sm transition-colors cursor-pointer"
                >
                  إنشاء حساب طالب جديد
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setDrawerOpen(false);
                    onOpenAuth('register', 'teacher');
                  }}
                  className="w-full min-h-[48px] rounded-lg text-slate-200 hover:bg-white/5 font-medium text-sm transition-colors cursor-pointer"
                >
                  التقديم للانضمام معلماً
                </button>
              </div>
            )}

            <div className="mt-6 pt-4 border-t border-white/10">
              <button
                type="button"
                onClick={() => handleNav({ page: 'admin' })}
                className="w-full min-h-[44px] px-4 rounded-lg text-xs text-slate-400 hover:text-[#DBB55F] flex items-center gap-2 transition-colors cursor-pointer"
              >
                <ShieldCheck className="w-4 h-4" />
                بوابة الإدارة المحمية
              </button>
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
