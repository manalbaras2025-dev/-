import {
  ArrowLeft,
  Play,
  ExternalLink,
  Megaphone,
  GraduationCap,
  Clock,
  CheckCircle2,
  MessageCircle,
} from 'lucide-react';
import type {
  AdItem,
  AppView,
  PlatformData,
  PreviewVideo,
} from '../types';
import { HERO_IMAGE_PATH } from '../data/seedData';
import {
  getYouTubeThumbnailUrl,
  isAdCurrentlyActive,
  isSafeHttpUrl,
} from '../utils/youtube';
import { SafeImage, SubjectIcon } from './Brand';

interface HomePageProps {
  data: PlatformData;
  onNavigate: (view: AppView) => void;
  onOpenRequestLesson: (subjectId?: string, lessonTitle?: string, grade?: string) => void;
  onOpenJoinTeacher: () => void;
  onOpenAdRequest: () => void;
  onPlayVideo: (video: PreviewVideo) => void;
}

export function HomePage({
  data,
  onNavigate,
  onOpenRequestLesson,
  onOpenJoinTeacher,
  onOpenAdRequest,
  onPlayVideo,
}: HomePageProps) {
  const { settings } = data;
  const sortedSubjects = [...data.subjects].sort((a, b) => a.order - b.order);
  const approvedTeachers = data.teachers.filter((t) => t.status === 'approved');
  const featuredVideos = data.previewVideos.slice(0, 4);
  const activeAds: AdItem[] = data.ads.filter((ad) => isAdCurrentlyActive(ad));

  return (
    <div className="bg-[#F7F8FA]">
      {/* 1. HERO SECTION */}
      <section className="relative bg-[#0B192C] text-white overflow-hidden">
        <div className="absolute inset-0">
          <img
            src={HERO_IMAGE_PATH}
            alt="صرح معرفي حديث يعبر عن فضاء المعرفة"
            referrerPolicy="no-referrer"
            fetchPriority="high"
            decoding="async"
            onError={(e) => {
              e.currentTarget.style.display = 'none';
            }}
            className="w-full h-full object-cover object-center opacity-45"
          />
          <div className="absolute inset-0 bg-gradient-to-l from-[#06101E]/95 via-[#0B192C]/82 to-[#0B192C]/65" />
        </div>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-16 pb-20 sm:pt-24 sm:pb-28">
          <div className="max-w-2xl">
            <p className="text-sm font-medium text-[#DBB55F] mb-4 tracking-wide">
              {settings.platformName} · {settings.platformEnglishName}
            </p>
            <h1 className="font-display text-3xl sm:text-5xl font-bold leading-[1.22] text-white text-balance">
              {settings.slogan}
            </h1>
            <p className="mt-5 text-base sm:text-lg text-slate-200 leading-relaxed max-w-xl">
              {settings.heroDescription}
            </p>

            <div className="mt-8 flex flex-col sm:flex-row items-stretch sm:items-center gap-3.5">
              <button
                type="button"
                onClick={() => onNavigate({ page: 'subjects' })}
                className="inline-flex items-center justify-center gap-2 px-7 min-h-[48px] rounded-lg bg-[#C89B3C] hover:bg-[#DBB55F] text-[#0B192C] font-semibold text-base transition-colors whitespace-nowrap cursor-pointer"
              >
                استكشف الدروس
                <ArrowLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={onOpenJoinTeacher}
                className="inline-flex items-center justify-center gap-2 px-7 min-h-[48px] rounded-lg border border-[#C89B3C]/50 text-[#F4E3B2] hover:bg-[#C89B3C]/10 font-medium text-base transition-colors whitespace-nowrap cursor-pointer"
              >
                انضم معلماً
              </button>
            </div>
          </div>
        </div>

        {/* Full-width academic principles strip */}
        <div className="relative border-t border-white/10 bg-[#06101E]/75 backdrop-blur-sm">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 grid grid-cols-2 lg:grid-cols-4 gap-6 text-sm">
            <div>
              <p className="font-display text-lg font-bold text-[#DBB55F] tabular-nums">
                {sortedSubjects.length} مواد
              </p>
              <p className="text-slate-300 text-xs mt-0.5">قابلة للتوسع وإضافة الجديد</p>
            </div>
            <div>
              <p className="font-display text-lg font-bold text-white tabular-nums">
                {approvedTeachers.length > 0 ? `${approvedTeachers.length} معلمون` : 'معلمون معتمدون'}
              </p>
              <p className="text-slate-300 text-xs mt-0.5">
                {approvedTeachers.length > 0
                  ? 'معتمدون بعد مراجعة الإدارة'
                  : 'تُضاف الأسماء بعد الاعتماد قريباً'}
              </p>
            </div>
            <div>
              <p className="font-display text-lg font-bold text-white">حسب الطلب</p>
              <p className="text-slate-300 text-xs mt-0.5">دون اشتراكات شهرية إجبارية</p>
            </div>
            <div>
              <p className="font-display text-lg font-bold text-white">معاينات مفتوحة</p>
              <p className="text-slate-300 text-xs mt-0.5">شاهد جودة الشرح دون تسجيل</p>
            </div>
          </div>
        </div>
      </section>

      {/* 2. SUBJECTS SECTION */}
      <section id="subjects-section" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div>
            <p className="text-xs font-medium text-[#A37A23] mb-2">المنهاج الأكاديمي</p>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#0B192C]">
              المواد الدراسية المتاحة
            </h2>
            <p className="text-sm sm:text-base text-[#4A5A6F] mt-2 max-w-xl">
              اطلب درساً في الكيمياء اليوم ودرس أحياء غداً — كل مادة لها صفحتها المستقلة ودروسها ومعلموها.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate({ page: 'subjects' })}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0B192C] hover:text-[#A37A23] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            عرض جميع المواد
            <ArrowLeft className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {sortedSubjects.map((subject) => {
            const lessonCount = data.lessons.filter((l) => l.subjectId === subject.id).length;
            const teacherCount = approvedTeachers.filter((t) =>
              t.subjectIds.includes(subject.id)
            ).length;

            return (
              <button
                key={subject.id}
                type="button"
                onClick={() => onNavigate({ page: 'subject', subjectId: subject.id })}
                className="group text-right bg-white rounded-xl border border-[#0B192C]/10 hover:border-[#C89B3C]/60 overflow-hidden transition-all duration-200 hover:-translate-y-0.5 flex flex-col cursor-pointer"
              >
                <div className="aspect-[16/9] w-full bg-[#0B192C] overflow-hidden relative">
                  <SafeImage
                    src={subject.image}
                    alt={subject.name}
                    fallbackIcon={subject.icon}
                    fallbackLabel={subject.name}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                  />
                </div>
                <div className="p-5 flex-1 flex flex-col">
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <h3 className="font-display text-xl font-bold text-[#0B192C] group-hover:text-[#A37A23] transition-colors">
                      {subject.name}
                    </h3>
                    <SubjectIcon
                      icon={subject.icon}
                      className="w-5 h-5 text-[#C89B3C] shrink-0"
                    />
                  </div>
                  <p className="text-sm text-[#4A5A6F] leading-relaxed mb-4 line-clamp-2">
                    {subject.description}
                  </p>
                  <div className="mt-auto pt-3 border-t border-[#0B192C]/8 flex items-center justify-between text-xs text-[#4A5A6F]">
                    <span className="tabular-nums">
                      {teacherCount > 0
                        ? `${lessonCount} دروس · ${teacherCount} معلمون`
                        : `${lessonCount} دروس`}
                    </span>
                    <span className="font-semibold text-[#0B192C] group-hover:text-[#A37A23] inline-flex items-center gap-1">
                      تصفح المادة
                      <ArrowLeft className="w-3.5 h-3.5" />
                    </span>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* 3. PREVIEW VIDEOS SECTION */}
      {settings.showPreviewVideosSection && featuredVideos.length > 0 && (
        <section className="bg-white border-y border-[#0B192C]/8 py-16 sm:py-20">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
              <div>
                <p className="text-xs font-medium text-[#A37A23] mb-2">شاهد قبل أن تطلب</p>
                <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#0B192C]">
                  فيديوهات معاينة الدروس القصيرة
                </h2>
                <p className="text-sm sm:text-base text-[#4A5A6F] mt-2 max-w-xl">
                  مقاطع مركزة من 30 إلى 60 ثانية متاحة للزوار دون تسجيل للتعرّف على جودة الشرح.
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate({ page: 'videos' })}
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0B192C] hover:text-[#A37A23] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                جميع المعاينات
                <ArrowLeft className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {featuredVideos.map((video) => {
                const subject = data.subjects.find((s) => s.id === video.subjectId);
                const ytThumb = getYouTubeThumbnailUrl(video.youtubeUrl);
                const thumbSrc = video.thumbnail || ytThumb || subject?.image;

                return (
                  <article
                    key={video.id}
                    className="group bg-[#F7F8FA] rounded-xl border border-[#0B192C]/10 overflow-hidden flex flex-col"
                  >
                    <button
                      type="button"
                      onClick={() => onPlayVideo(video)}
                      className="relative aspect-[4/3] w-full bg-[#0B192C] overflow-hidden cursor-pointer block"
                      aria-label={`تشغيل معاينة: ${video.title}`}
                    >
                      <SafeImage
                        src={thumbSrc}
                        alt={video.title}
                        fallbackIcon={subject?.icon ?? 'book'}
                        fallbackLabel={subject?.name}
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#06101E]/80 via-[#06101E]/25 to-transparent flex items-center justify-center">
                        <span className="w-12 h-12 rounded-full bg-[#C89B3C] text-[#0B192C] flex items-center justify-center shadow-lg transition-transform duration-200 group-hover:scale-110">
                          <Play className="w-5 h-5 fill-current mr-[-2px]" />
                        </span>
                      </div>
                      <span className="absolute bottom-2.5 left-2.5 text-xs font-medium text-white bg-[#06101E]/80 px-2 py-0.5 rounded tabular-nums">
                        {video.durationLabel}
                      </span>
                    </button>

                    <div className="p-4 flex-1 flex flex-col">
                      <p className="text-xs text-[#A37A23] mb-1">
                        {subject?.name ?? 'مادة دراسية'} · {video.grade}
                      </p>
                      <h3 className="font-display text-base font-bold text-[#0B192C] leading-snug mb-3">
                        {video.title}
                      </h3>
                      <div className="mt-auto pt-3 border-t border-[#0B192C]/8 flex items-center justify-between gap-2">
                        <button
                          type="button"
                          onClick={() => onPlayVideo(video)}
                          className="text-xs font-semibold text-[#0B192C] hover:text-[#A37A23] transition-colors cursor-pointer"
                        >
                          تشغيل المعاينة
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            onOpenRequestLesson(video.subjectId, video.title, video.grade)
                          }
                          className="text-xs font-semibold text-[#A37A23] hover:text-[#0B192C] transition-colors cursor-pointer"
                        >
                          اطلب الدرس الكامل
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* 4. TEACHERS SECTION (Approved Only) */}
      {settings.showTeachersSection && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <p className="text-xs font-medium text-[#A37A23] mb-2">الهيئة التعليمية المعتمدة</p>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#0B192C]">
                نخبة المعلمين المتخصصين
              </h2>
              <p className="text-sm sm:text-base text-[#4A5A6F] mt-2 max-w-xl">
                لا يظهر أي معلم في القائمة المعتمدة إلا بعد مراجعة مؤهلاته وخبراته واعتماده من الإدارة.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate({ page: 'teachers' })}
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0B192C] hover:text-[#A37A23] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              عرض جميع المعلمين
              <ArrowLeft className="w-4 h-4" />
            </button>
          </div>

          {approvedTeachers.length === 0 ? (
            <div className="bg-white rounded-2xl border border-[#0B192C]/10 p-8 sm:p-12 text-center">
              <div className="w-14 h-14 rounded-2xl bg-[#0B192C] text-[#DBB55F] flex items-center justify-center mx-auto mb-4">
                <GraduationCap className="w-7 h-7" />
              </div>
              <h3 className="font-display text-xl sm:text-2xl font-bold text-[#0B192C] mb-2">
                سيتم الإعلان عن أسماء المعلمين المعتمدين قريباً
              </h3>
              <p className="text-sm text-[#4A5A6F] leading-relaxed max-w-lg mx-auto mb-6">
                هذا القسم مخصص لإدراج أسماء المعلمين المتخصصين بعد مراجعة مؤهلاتهم وخبراتهم واعتمادهم من قبل إدارة المنصة.
              </p>
              <button
                type="button"
                onClick={onOpenJoinTeacher}
                className="inline-flex items-center justify-center gap-2 px-6 min-h-[46px] rounded-lg bg-[#0B192C] hover:bg-[#1A3558] text-white text-sm font-semibold transition-colors cursor-pointer"
              >
                التقديم للانضمام معلماً
                <ArrowLeft className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {approvedTeachers.slice(0, 4).map((teacher) => (
                <article
                  key={teacher.id}
                  className="bg-white rounded-xl border border-[#0B192C]/10 p-6 flex flex-col"
                >
                  <div className="flex items-center gap-3.5 mb-4">
                    <div className="w-12 h-12 rounded-xl bg-[#0B192C] text-[#DBB55F] flex items-center justify-center shrink-0">
                      <GraduationCap className="w-6 h-6" />
                    </div>
                    <div className="min-w-0">
                      <h3 className="font-display text-lg font-bold text-[#0B192C] truncate">
                        {teacher.name}
                      </h3>
                      <p className="text-xs text-[#A37A23] truncate">{teacher.specialty}</p>
                    </div>
                  </div>
                  <p className="text-xs text-[#0B192C] font-medium mb-1">
                    {teacher.qualification}
                  </p>
                  <p className="text-xs text-[#4A5A6F] mb-3 flex items-center gap-1.5 tabular-nums">
                    <Clock className="w-3.5 h-3.5 text-[#C89B3C] shrink-0" />
                    خبرة {teacher.experienceYears} سنوات
                  </p>
                  <p className="text-sm text-[#4A5A6F] leading-relaxed mb-5 line-clamp-3">
                    {teacher.bio}
                  </p>
                  <button
                    type="button"
                    onClick={() => onOpenRequestLesson(teacher.subjectIds[0])}
                    className="mt-auto text-xs font-semibold text-[#0B192C] hover:text-[#A37A23] inline-flex items-center gap-1.5 pt-3 border-t border-[#0B192C]/8 transition-colors cursor-pointer"
                  >
                    اطلب درساً في هذا التخصص
                    <ArrowLeft className="w-3.5 h-3.5" />
                  </button>
                </article>
              ))}
            </div>
          )}
        </section>
      )}

      {/* 5. HOW TO REQUEST A LESSON */}
      <section className="bg-white border-y border-[#0B192C]/8 py-16 sm:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-xl mb-12">
            <p className="text-xs font-medium text-[#A37A23] mb-2">بساطة ومرونة</p>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#0B192C]">
              كيف تطلب درسك في فضاء المعرفة؟
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="pt-5 border-t border-[#C89B3C]/60">
              <span className="font-display text-2xl font-bold text-[#C89B3C] tabular-nums">
                01
              </span>
              <h3 className="font-display text-xl font-bold text-[#0B192C] mt-3 mb-2">
                اختر المادة والدرس
              </h3>
              <p className="text-sm text-[#4A5A6F] leading-relaxed">
                تصفح المواد الدراسية وشاهد فيديوهات المعاينة القصيرة دون الحاجة لتسجيل حساب مسبق.
              </p>
            </div>
            <div className="pt-5 border-t border-[#C89B3C]/60">
              <span className="font-display text-2xl font-bold text-[#C89B3C] tabular-nums">
                02
              </span>
              <h3 className="font-display text-xl font-bold text-[#0B192C] mt-3 mb-2">
                أرسل نموذج طلب الدرس
              </h3>
              <p className="text-sm text-[#4A5A6F] leading-relaxed">
                حدد صفك الدراسي، واسم الدرس المطلوب، ووسيلة التواصل المناسبة لك خلال أقل من دقيقة.
              </p>
            </div>
            <div className="pt-5 border-t border-[#C89B3C]/60">
              <span className="font-display text-2xl font-bold text-[#C89B3C] tabular-nums">
                03
              </span>
              <h3 className="font-display text-xl font-bold text-[#0B192C] mt-3 mb-2">
                تواصل وتأكيد الموعد
              </h3>
              <p className="text-sm text-[#4A5A6F] leading-relaxed">
                تراجع الإدارة طلبك وتنسّق لك الدرس المنفصل مع المعلم المتخصص دون اشتراك شهري أو التزام إضافي.
              </p>
            </div>
          </div>

          <div className="mt-10">
            <button
              type="button"
              onClick={() => onOpenRequestLesson()}
              className="inline-flex items-center justify-center gap-2 px-7 min-h-[48px] rounded-lg bg-[#0B192C] hover:bg-[#1A3558] text-white font-semibold text-sm transition-colors cursor-pointer"
            >
              اطلب درساً الآن
              <ArrowLeft className="w-4 h-4" />
            </button>
          </div>
        </div>
      </section>

      {/* 6. ELEGANT SMALL PAID AD SLOT (HOMEPAGE ONLY) */}
      {settings.showAdsSection && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
          <div className="bg-[#0B192C] rounded-2xl border border-[#C89B3C]/30 p-6 sm:p-8 text-white">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
              <div className="max-w-xl">
                <p className="text-xs font-medium text-[#DBB55F] mb-2 inline-flex items-center gap-1.5">
                  <Megaphone className="w-3.5 h-3.5" />
                  مساحة إعلانية في الصفحة الرئيسية فقط
                </p>
                <h2 className="font-display text-xl sm:text-2xl font-bold text-white">
                  أعلن معنا
                </h2>
                <p className="text-sm text-slate-300 mt-1.5 leading-relaxed">
                  فرصة أنيقة لعرض المبادرات التعليمية والمكتبات والأكاديميات أمام جمهورنا من الطلاب وأولياء الأمور دون إزعاج أو نوافذ منبثقة.
                </p>
              </div>
              <button
                type="button"
                onClick={onOpenAdRequest}
                className="inline-flex items-center justify-center gap-2 px-6 min-h-[46px] rounded-lg bg-[#C89B3C] hover:bg-[#DBB55F] text-[#0B192C] font-semibold text-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                احجز مساحتك الإعلانية
              </button>
            </div>

            {activeAds.length > 0 && (
              <div className="mt-6 pt-6 border-t border-white/10 grid grid-cols-1 md:grid-cols-2 gap-4">
                {activeAds.map((ad) => {
                  const safeHref = isSafeHttpUrl(ad.targetUrl) ? ad.targetUrl : undefined;
                  return (
                    <div
                      key={ad.id}
                      className="rounded-xl bg-white/5 border border-white/10 p-4 flex flex-col sm:flex-row items-start sm:items-center gap-4"
                    >
                      {ad.imageUrl && isSafeHttpUrl(ad.imageUrl) && (
                        <div className="w-full sm:w-28 h-24 sm:h-20 rounded-lg overflow-hidden shrink-0 bg-[#11243E]">
                          <SafeImage
                            src={ad.imageUrl}
                            alt={ad.title}
                            fallbackIcon="globe"
                            className="w-full h-full object-cover"
                          />
                        </div>
                      )}
                      <div className="min-w-0 flex-1">
                        <p className="text-xs text-[#DBB55F] mb-0.5">{ad.advertiserName}</p>
                        <h3 className="font-display text-base font-bold text-white truncate">
                          {ad.title}
                        </h3>
                        <p className="text-xs text-slate-300 mt-1 line-clamp-2">
                          {ad.description}
                        </p>
                        {safeHref && (
                          <a
                            href={safeHref}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-xs font-semibold text-[#DBB55F] hover:text-[#F4E3B2] mt-2"
                          >
                            زيارة الرابط
                            <ExternalLink className="w-3 h-3" />
                          </a>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </section>
      )}

      {/* 7. ABOUT & MISSION SECTION */}
      <section className="bg-[#11243E] text-white py-16 sm:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          <div className="lg:col-span-5">
            <p className="text-xs font-medium text-[#DBB55F] mb-2">عن المؤسسة</p>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-white leading-snug">
              رسالة {settings.platformName}
            </h2>
            <p className="text-sm text-slate-200 leading-relaxed mt-4">
              {settings.aboutMission}
            </p>
            <div className="mt-6 flex flex-wrap items-center gap-5">
              <button
                type="button"
                onClick={() => onNavigate({ page: 'about' })}
                className="inline-flex items-center gap-2 text-sm font-semibold text-[#DBB55F] hover:text-[#F4E3B2] transition-colors cursor-pointer"
              >
                تعرّف أكثر على رؤيتنا وقيمنا
                <ArrowLeft className="w-4 h-4" />
              </button>
              {isSafeHttpUrl(settings.whatsappChannelUrl) && (
                <a
                  href={settings.whatsappChannelUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-4 min-h-[42px] rounded-lg border border-[#C89B3C]/50 text-[#F4E3B2] hover:bg-[#C89B3C]/12 text-sm font-medium transition-colors"
                >
                  <MessageCircle className="w-4 h-4 text-[#DBB55F]" />
                  تابع قناة واتساب
                </a>
              )}
            </div>
          </div>
          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-6">
            <div className="p-6 rounded-xl bg-[#0B192C]/80 border border-white/10">
              <CheckCircle2 className="w-5 h-5 text-[#C89B3C] mb-3" />
              <h3 className="font-display text-lg font-bold text-white mb-2">رؤيتنا</h3>
              <p className="text-sm text-slate-300 leading-relaxed">{settings.aboutVision}</p>
            </div>
            <div className="p-6 rounded-xl bg-[#0B192C]/80 border border-white/10">
              <CheckCircle2 className="w-5 h-5 text-[#C89B3C] mb-3" />
              <h3 className="font-display text-lg font-bold text-white mb-2">
                مصممة للنمو المستقبلي
              </h3>
              <p className="text-sm text-slate-300 leading-relaxed">
                بُنيت المنصة بهيكل مرن يسمح بإضافة الدورات المترابطة والمكتبة الرقمية والاختبارات الإلكترونية والشهادات وتطبيق الهاتف مستقبلاً دون إعادة بناء الموقع.
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
