import { Mail, MessageCircle, ShieldCheck } from 'lucide-react';
import type { AppView, SiteSettings } from '../types';
import { buildWhatsAppUrl, isSafeHttpUrl, isValidEmail } from '../utils/youtube';
import { KnowledgeCrest } from './Brand';

interface FooterProps {
  settings: SiteSettings;
  onNavigate: (view: AppView) => void;
  onOpenRequestLesson: () => void;
  onOpenJoinTeacher: () => void;
  onOpenAdRequest: () => void;
}

export function Footer({
  settings,
  onNavigate,
  onOpenRequestLesson,
  onOpenJoinTeacher,
  onOpenAdRequest,
}: FooterProps) {
  const whatsappUrl = buildWhatsAppUrl(
    settings.whatsappNumber,
    'السلام عليكم، أرغب في الاستفسار عن منصة فضاء المعرفة.'
  );
  const channelUrl = isSafeHttpUrl(settings.whatsappChannelUrl)
    ? settings.whatsappChannelUrl
    : null;

  return (
    <footer className="bg-[#06101E] text-slate-300 border-t border-[#C89B3C]/20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10">
          {/* Identity column */}
          <div className="md:col-span-5">
            <div className="flex items-center gap-3 mb-4">
              <KnowledgeCrest className="w-10 h-10 shrink-0" />
              <div>
                <p className="font-display text-xl font-bold text-white leading-tight">
                  {settings.platformName}
                </p>
                <p className="text-xs text-[#DBB55F] tracking-wide" dir="ltr">
                  {settings.platformEnglishName}
                </p>
              </div>
            </div>
            <p className="text-sm text-[#F4E3B2] font-medium mb-3">{settings.slogan}</p>
            <p className="text-sm text-slate-400 leading-relaxed max-w-md">
              مؤسسة تعليمية رقمية بنظام الدروس المنفصلة حسب الطلب، مصممة لتمنح الطالب مرونة كاملة في اختيار مادته ومعلمه دون التزامات شهرية.
            </p>
          </div>

          {/* Site links */}
          <div className="md:col-span-3">
            <h3 className="font-display text-base font-semibold text-white mb-4">روابط المنصة</h3>
            <ul className="space-y-2.5 text-sm">
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate({ page: 'home' })}
                  className="hover:text-[#DBB55F] transition-colors cursor-pointer"
                >
                  الصفحة الرئيسية
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate({ page: 'subjects' })}
                  className="hover:text-[#DBB55F] transition-colors cursor-pointer"
                >
                  المواد الدراسية
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate({ page: 'teachers' })}
                  className="hover:text-[#DBB55F] transition-colors cursor-pointer"
                >
                  المعلمون المعتمدون
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate({ page: 'videos' })}
                  className="hover:text-[#DBB55F] transition-colors cursor-pointer"
                >
                  فيديوهات المعاينة
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate({ page: 'about' })}
                  className="hover:text-[#DBB55F] transition-colors cursor-pointer"
                >
                  عن فضاء المعرفة
                </button>
              </li>
            </ul>
          </div>

          {/* Quick actions & contact */}
          <div className="md:col-span-4">
            <h3 className="font-display text-base font-semibold text-white mb-4">التواصل والخدمات</h3>
            <ul className="space-y-2.5 text-sm mb-5">
              <li>
                <button
                  type="button"
                  onClick={onOpenRequestLesson}
                  className="hover:text-[#DBB55F] transition-colors cursor-pointer"
                >
                  اطلب درساً منفصلاً الآن
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={onOpenJoinTeacher}
                  className="hover:text-[#DBB55F] transition-colors cursor-pointer"
                >
                  انضم إلى كادر المعلمين
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={onOpenAdRequest}
                  className="hover:text-[#DBB55F] transition-colors cursor-pointer"
                >
                  احجز مساحتك الإعلانية
                </button>
              </li>
            </ul>

            <div className="flex flex-col gap-2.5 text-sm pt-3 border-t border-white/10">
              {channelUrl && (
                <a
                  href={channelUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 text-[#DBB55F] hover:text-[#F4E3B2] font-medium transition-colors"
                >
                  <MessageCircle className="w-4 h-4 shrink-0" />
                  <span>قناة واتساب الرسمية</span>
                </a>
              )}

              {whatsappUrl ? (
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 text-slate-300 hover:text-white transition-colors"
                >
                  <MessageCircle className="w-4 h-4 shrink-0 text-[#C89B3C]" />
                  <span>مراسلة الإدارة عبر واتساب</span>
                </a>
              ) : (
                <button
                  type="button"
                  onClick={onOpenRequestLesson}
                  className="inline-flex items-center gap-2 text-slate-300 hover:text-[#DBB55F] transition-colors text-right cursor-pointer"
                >
                  <MessageCircle className="w-4 h-4 shrink-0 text-[#C89B3C]" />
                  <span>تواصل معنا عبر نموذج طلب الدرس</span>
                </button>
              )}

              {settings.contactEmail && isValidEmail(settings.contactEmail) && (
                <a
                  href={`mailto:${settings.contactEmail.trim()}`}
                  className="inline-flex items-center gap-2 text-slate-300 hover:text-white transition-colors"
                >
                  <Mail className="w-4 h-4 shrink-0 text-[#C89B3C]" />
                  <span dir="ltr">{settings.contactEmail.trim()}</span>
                </a>
              )}
            </div>
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-400">
          <p>
            © {new Date().getFullYear()} {settings.platformName} ({settings.platformEnglishName}). جميع الحقوق محفوظة.
          </p>
          <button
            type="button"
            onClick={() => onNavigate({ page: 'admin' })}
            className="inline-flex items-center gap-1.5 text-slate-400 hover:text-[#DBB55F] transition-colors cursor-pointer"
          >
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>لوحة الإدارة</span>
          </button>
        </div>
      </div>
    </footer>
  );
}
