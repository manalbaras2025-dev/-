import { useState } from 'react';
import {
  ArrowLeft,
  Clock,
  GraduationCap,
  Play,
  Compass,
  Award,
  Layers,
  MessageCircle,
  Mail,
} from 'lucide-react';
import type { AppView, PlatformData, PreviewVideo } from '../types';
import { buildWhatsAppUrl, getYouTubeThumbnailUrl, isSafeHttpUrl, isValidEmail } from '../utils/youtube';
import { SafeImage } from './Brand';

export function TeachersPage({
  data,
  onOpenRequestLesson,
  onOpenJoinTeacher,
}: {
  data: PlatformData;
  onOpenRequestLesson: (subjectId?: string) => void;
  onOpenJoinTeacher: () => void;
}) {
  const [selectedSubject, setSelectedSubject] = useState<string>('all');
  const approvedTeachers = data.teachers.filter((t) => t.status === 'approved');
  const filtered =
    selectedSubject === 'all'
      ? approvedTeachers
      : approvedTeachers.filter((t) => t.subjectIds.includes(selectedSubject));

  return (
    <div className="bg-[#F7F8FA] min-h-[70vh]">
      <section className="bg-[#0B192C] text-white py-12 sm:py-16 border-b border-[#C89B3C]/20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div>
            <p className="text-xs font-medium text-[#DBB55F] mb-2">الهيئة التعليمية</p>
            <h1 className="font-display text-3xl sm:text-4xl font-bold">
              المعلمون المعتمدون
            </h1>
            <p className="text-sm sm:text-base text-slate-300 mt-3 max-w-2xl">
              يخضع جميع المعلمين لمراجعة دقيقة للمؤهلات والخبرات قبل اعتمادهم وظهورهم للطلاب في المنصة.
            </p>
          </div>
          <button
            type="button"
            onClick={onOpenJoinTeacher}
            className="inline-flex items-center justify-center gap-2 px-6 min-h-[46px] rounded-lg bg-[#C89B3C] hover:bg-[#DBB55F] text-[#0B192C] font-semibold text-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            التقديم للانضمام معلماً
          </button>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="flex flex-wrap gap-2 mb-8">
          <button
            type="button"
            onClick={() => setSelectedSubject('all')}
            className={`px-4 min-h-[40px] rounded-lg text-xs font-medium transition-colors cursor-pointer ${
              selectedSubject === 'all'
                ? 'bg-[#0B192C] text-white'
                : 'bg-white border border-[#0B192C]/12 text-[#4A5A6F] hover:text-[#0B192C]'
            }`}
          >
            جميع التخصصات
          </button>
          {data.subjects.map((sub) => (
            <button
              key={sub.id}
              type="button"
              onClick={() => setSelectedSubject(sub.id)}
              className={`px-4 min-h-[40px] rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                selectedSubject === sub.id
                  ? 'bg-[#0B192C] text-white'
                  : 'bg-white border border-[#0B192C]/12 text-[#4A5A6F] hover:text-[#0B192C]'
              }`}
            >
              {sub.name}
            </button>
          ))}
        </div>

        {filtered.length === 0 ? (
          <div className="bg-white rounded-2xl border border-[#0B192C]/10 p-10 sm:p-14 text-center">
            <div className="w-14 h-14 rounded-2xl bg-[#0B192C] text-[#DBB55F] flex items-center justify-center mx-auto mb-4">
              <GraduationCap className="w-7 h-7" />
            </div>
            <h2 className="font-display text-xl font-bold text-[#0B192C] mb-2">
              {approvedTeachers.length === 0
                ? 'سيتم إضافة أسماء المعلمين المعتمدين قريباً'
                : 'لا يوجد معلمون معتمدون في هذا التخصص حالياً'}
            </h2>
            <p className="text-sm text-[#4A5A6F] leading-relaxed max-w-md mx-auto mb-6">
              {approvedTeachers.length === 0
                ? 'تم تخصيص هذه الصفحة لعرض أسماء المعلمين وتخصصاتهم ومؤهلاتهم فور اعتمادهم أو إضافتهم من لوحة الإدارة.'
                : 'يمكنك اختيار تخصص آخر أو التقديم للانضمام معلماً في هذه المادة.'}
            </p>
            <button
              type="button"
              onClick={onOpenJoinTeacher}
              className="inline-flex items-center justify-center gap-2 px-6 min-h-[46px] rounded-lg bg-[#C89B3C] hover:bg-[#DBB55F] text-[#0B192C] text-sm font-semibold transition-colors cursor-pointer"
            >
              التقديم للانضمام معلماً
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filtered.map((teacher) => {
              const subjectNames = teacher.subjectIds
                .map((id) => data.subjects.find((s) => s.id === id)?.name)
                .filter(Boolean);
              return (
                <article
                  key={teacher.id}
                  className="bg-white rounded-xl border border-[#0B192C]/10 p-6 flex flex-col"
                >
                  <div className="flex items-center gap-3.5 mb-4">
                    <div className="w-12 h-12 rounded-xl bg-[#0B192C] text-[#DBB55F] flex items-center justify-center shrink-0">
                      <GraduationCap className="w-6 h-6" />
                    </div>
                    <div className="min-w-0">
                      <h2 className="font-display text-xl font-bold text-[#0B192C] truncate">
                        {teacher.name}
                      </h2>
                      <p className="text-xs text-[#A37A23]">{teacher.specialty}</p>
                    </div>
                  </div>
                  <p className="text-sm font-medium text-[#0B192C] mb-1">
                    {teacher.qualification}
                  </p>
                  <p className="text-xs text-[#4A5A6F] mb-3 flex items-center gap-1.5 tabular-nums">
                    <Clock className="w-3.5 h-3.5 text-[#C89B3C]" />
                    خبرة {teacher.experienceYears} سنوات
                    {subjectNames.length > 0 && ` · ${subjectNames.join('، ')}`}
                  </p>
                  <p className="text-xs text-[#4A5A6F] mb-2 leading-relaxed">
                    {teacher.experienceSummary}
                  </p>
                  <p className="text-sm text-[#4A5A6F] leading-relaxed mb-5">{teacher.bio}</p>
                  <button
                    type="button"
                    onClick={() => onOpenRequestLesson(teacher.subjectIds[0])}
                    className="mt-auto inline-flex items-center justify-center gap-2 min-h-[44px] rounded-lg bg-[#0B192C] hover:bg-[#1A3558] text-white text-xs font-semibold transition-colors cursor-pointer"
                  >
                    اطلب درساً في تخصص المعلم
                    <ArrowLeft className="w-3.5 h-3.5" />
                  </button>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}

export function VideosPage({
  data,
  onPlayVideo,
  onOpenRequestLesson,
}: {
  data: PlatformData;
  onPlayVideo: (video: PreviewVideo) => void;
  onOpenRequestLesson: (subjectId: string, lessonTitle: string, grade: string) => void;
}) {
  const [selectedSubject, setSelectedSubject] = useState<string>('all');
  const filtered =
    selectedSubject === 'all'
      ? data.previewVideos
      : data.previewVideos.filter((v) => v.subjectId === selectedSubject);

  return (
    <div className="bg-[#F7F8FA] min-h-[70vh]">
      <section className="bg-[#0B192C] text-white py-12 sm:py-16 border-b border-[#C89B3C]/20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <p className="text-xs font-medium text-[#DBB55F] mb-2">مكتبة المعاينات المفتوحة</p>
          <h1 className="font-display text-3xl sm:text-4xl font-bold">
            فيديوهات معاينة الدروس القصيرة
          </h1>
          <p className="text-sm sm:text-base text-slate-300 mt-3 max-w-2xl">
            مقاطع تعريفية سريعة (30 إلى 60 ثانية) متاحة للزوار دون تسجيل لمعاينة أسلوب الشرح قبل طلب الدرس الكامل.
          </p>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="flex flex-wrap gap-2 mb-8">
          <button
            type="button"
            onClick={() => setSelectedSubject('all')}
            className={`px-4 min-h-[40px] rounded-lg text-xs font-medium transition-colors cursor-pointer ${
              selectedSubject === 'all'
                ? 'bg-[#0B192C] text-white'
                : 'bg-white border border-[#0B192C]/12 text-[#4A5A6F] hover:text-[#0B192C]'
            }`}
          >
            جميع المواد
          </button>
          {data.subjects.map((sub) => (
            <button
              key={sub.id}
              type="button"
              onClick={() => setSelectedSubject(sub.id)}
              className={`px-4 min-h-[40px] rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                selectedSubject === sub.id
                  ? 'bg-[#0B192C] text-white'
                  : 'bg-white border border-[#0B192C]/12 text-[#4A5A6F] hover:text-[#0B192C]'
              }`}
            >
              {sub.name}
            </button>
          ))}
        </div>

        {filtered.length === 0 ? (
          <div className="bg-white rounded-xl border border-[#0B192C]/10 p-10 text-center">
            <p className="text-sm text-[#4A5A6F]">لا توجد فيديوهات معاينة لهذه المادة حالياً.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {filtered.map((video) => {
              const subject = data.subjects.find((s) => s.id === video.subjectId);
              const thumbSrc =
                video.thumbnail || getYouTubeThumbnailUrl(video.youtubeUrl) || subject?.image;
              return (
                <article
                  key={video.id}
                  className="bg-white rounded-xl border border-[#0B192C]/10 overflow-hidden flex flex-col group"
                >
                  <button
                    type="button"
                    onClick={() => onPlayVideo(video)}
                    className="relative aspect-[4/3] bg-[#0B192C] overflow-hidden cursor-pointer"
                  >
                    <SafeImage
                      src={thumbSrc}
                      alt={video.title}
                      fallbackIcon={subject?.icon ?? 'book'}
                      fallbackLabel={subject?.name}
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-[#06101E]/45 flex items-center justify-center">
                      <span className="w-14 h-14 rounded-full bg-[#C89B3C] text-[#0B192C] flex items-center justify-center shadow-lg transition-transform duration-200 group-hover:scale-110">
                        <Play className="w-6 h-6 fill-current mr-[-2px]" />
                      </span>
                    </div>
                    <span className="absolute bottom-2.5 left-2.5 text-xs text-white bg-[#06101E]/85 px-2.5 py-0.5 rounded tabular-nums">
                      {video.durationLabel}
                    </span>
                  </button>
                  <div className="p-5 flex-1 flex flex-col">
                    <p className="text-xs text-[#A37A23] mb-1">
                      {subject?.name ?? 'مادة دراسية'} · {video.grade}
                      {video.teacherName ? ` · ${video.teacherName}` : ''}
                    </p>
                    <h2 className="font-display text-lg font-bold text-[#0B192C] leading-snug mb-4">
                      {video.title}
                    </h2>
                    <div className="mt-auto pt-3 border-t border-[#0B192C]/8 flex items-center justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => onPlayVideo(video)}
                        className="text-xs font-semibold text-[#0B192C] hover:text-[#A37A23] cursor-pointer"
                      >
                        تشغيل المعاينة
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          onOpenRequestLesson(video.subjectId, video.title, video.grade)
                        }
                        className="text-xs font-semibold text-[#A37A23] hover:text-[#0B192C] cursor-pointer"
                      >
                        اطلب الدرس الكامل
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}

export function AboutPage({
  data,
  onNavigate,
  onOpenRequestLesson,
  onOpenJoinTeacher,
}: {
  data: PlatformData;
  onNavigate: (view: AppView) => void;
  onOpenRequestLesson: () => void;
  onOpenJoinTeacher: () => void;
}) {
  const { settings } = data;
  const whatsappUrl = buildWhatsAppUrl(
    settings.whatsappNumber,
    'السلام عليكم، أرغب في التواصل مع فريق فضاء المعرفة.'
  );

  return (
    <div className="bg-[#F7F8FA]">
      <section className="bg-[#0B192C] text-white py-14 sm:py-20 border-b border-[#C89B3C]/20">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <p className="text-xs font-medium text-[#DBB55F] mb-3">
            {settings.platformName} · {settings.platformEnglishName}
          </p>
          <h1 className="font-display text-3xl sm:text-5xl font-bold leading-snug text-balance">
            {settings.slogan}
          </h1>
          <p className="mt-5 text-base sm:text-lg text-slate-300 leading-relaxed max-w-2xl mx-auto">
            {settings.aboutMission}
          </p>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-18 grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white rounded-xl border border-[#0B192C]/10 p-6">
          <Compass className="w-6 h-6 text-[#C89B3C] mb-3" />
          <h2 className="font-display text-xl font-bold text-[#0B192C] mb-2">رؤيتنا</h2>
          <p className="text-sm text-[#4A5A6F] leading-relaxed">{settings.aboutVision}</p>
        </div>
        <div className="bg-white rounded-xl border border-[#0B192C]/10 p-6">
          <Award className="w-6 h-6 text-[#C89B3C] mb-3" />
          <h2 className="font-display text-xl font-bold text-[#0B192C] mb-2">معايير الجودة</h2>
          <p className="text-sm text-[#4A5A6F] leading-relaxed">
            لا يعتمد أي معلم إلا بعد مراجعة الإدارة لمؤهلاته وخبراته، وتتاح فيديوهات معاينة قصيرة لضمان وضوح الشرح قبل طلب أي درس.
          </p>
        </div>
        <div className="bg-white rounded-xl border border-[#0B192C]/10 p-6">
          <Layers className="w-6 h-6 text-[#C89B3C] mb-3" />
          <h2 className="font-display text-xl font-bold text-[#0B192C] mb-2">
            خارطة التطوير المستقبلية
          </h2>
          <p className="text-sm text-[#4A5A6F] leading-relaxed">
            المنصة جاهزة هيكلياً للتوسع مستقبلاً إلى: الدورات المترابطة، المكتبة التعليمية، الاختبارات الإلكترونية، الشهادات، ونظام متابعة التقدم.
          </p>
        </div>
      </section>

      <section className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pb-16">
        <div className="bg-white rounded-2xl border border-[#0B192C]/10 p-8 sm:p-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div>
            <h2 className="font-display text-2xl font-bold text-[#0B192C]">
              تواصل مع إدارة المنصة
            </h2>
            <p className="text-sm text-[#4A5A6F] mt-2 leading-relaxed max-w-xl">
              سواء كنت طالباً تبحث عن درس محدد أو معلماً متميزاً يرغب في الانضمام، نسعد بتواصلك المباشر.
            </p>
            <div className="mt-4 flex flex-wrap gap-4 text-sm">
              {isSafeHttpUrl(settings.whatsappChannelUrl) && (
                <a
                  href={settings.whatsappChannelUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-[#0B192C] font-semibold hover:text-[#A37A23]"
                >
                  <MessageCircle className="w-4 h-4 text-[#C89B3C]" />
                  قناة واتساب الرسمية
                </a>
              )}
              {whatsappUrl && (
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-[#0B192C] font-medium hover:text-[#A37A23]"
                >
                  <MessageCircle className="w-4 h-4 text-[#C89B3C]" />
                  مراسلة واتساب
                </a>
              )}
              {settings.contactEmail && isValidEmail(settings.contactEmail) && (
                <a
                  href={`mailto:${settings.contactEmail.trim()}`}
                  className="inline-flex items-center gap-1.5 text-[#0B192C] font-medium hover:text-[#A37A23]"
                >
                  <Mail className="w-4 h-4 text-[#C89B3C]" />
                  <span dir="ltr">{settings.contactEmail.trim()}</span>
                </a>
              )}
            </div>
          </div>
          <div className="flex flex-col sm:flex-row gap-3 w-full md:w-auto">
            <button
              type="button"
              onClick={onOpenRequestLesson}
              className="px-6 min-h-[46px] rounded-lg bg-[#0B192C] hover:bg-[#1A3558] text-white text-sm font-semibold transition-colors whitespace-nowrap cursor-pointer"
            >
              اطلب درساً
            </button>
            <button
              type="button"
              onClick={onOpenJoinTeacher}
              className="px-6 min-h-[46px] rounded-lg border border-[#C89B3C] text-[#0B192C] hover:bg-[#F8F1DF] text-sm font-semibold transition-colors whitespace-nowrap cursor-pointer"
            >
              انضم معلماً
            </button>
            <button
              type="button"
              onClick={() => onNavigate({ page: 'subjects' })}
              className="px-4 min-h-[46px] text-sm text-[#4A5A6F] hover:text-[#0B192C] whitespace-nowrap cursor-pointer"
            >
              تصفح المواد
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
