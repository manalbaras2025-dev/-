import { useState } from 'react';
import {
  ArrowRight,
  ArrowLeft,
  Clock,
  GraduationCap,
  Play,
  ChevronDown,
  ChevronUp,
  BookOpen,
} from 'lucide-react';
import type { AppView, PlatformData, PreviewVideo, Subject } from '../types';
import { getYouTubeThumbnailUrl, isSafeHttpUrl } from '../utils/youtube';
import { SafeImage, SubjectIcon } from './Brand';

interface SubjectsDirectoryProps {
  data: PlatformData;
  onNavigate: (view: AppView) => void;
  onOpenRequestLesson: (subjectId?: string) => void;
}

export function SubjectsDirectoryPage({
  data,
  onNavigate,
  onOpenRequestLesson,
}: SubjectsDirectoryProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const sorted = [...data.subjects].sort((a, b) => a.order - b.order);
  const approvedTeachers = data.teachers.filter((t) => t.status === 'approved');

  const filtered = sorted.filter((sub) => {
    const q = searchTerm.trim().toLowerCase();
    if (!q) return true;
    return (
      sub.name.toLowerCase().includes(q) ||
      sub.englishName.toLowerCase().includes(q) ||
      sub.description.toLowerCase().includes(q)
    );
  });

  return (
    <div className="bg-[#F7F8FA] min-h-[70vh]">
      <section className="bg-[#0B192C] text-white py-12 sm:py-16 border-b border-[#C89B3C]/20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div>
            <p className="text-xs font-medium text-[#DBB55F] mb-2">دليل المواد</p>
            <h1 className="font-display text-3xl sm:text-4xl font-bold text-white">
              المواد الدراسية والدروس
            </h1>
            <p className="text-sm sm:text-base text-slate-300 mt-3 max-w-2xl">
              اختر المادة التي تحتاج إليها لاستعراض الدروس المتاحة ومعاينة الشرح وطلب درسك المنفصل مباشرة.
            </p>
          </div>
          <div className="w-full md:w-72">
            <label htmlFor="subject-search" className="sr-only">
              ابحث عن مادة دراسية
            </label>
            <input
              id="subject-search"
              type="search"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="ابحث عن مادة دراسية..."
              className="w-full min-h-[44px] px-4 rounded-lg bg-white/10 border border-white/20 text-white placeholder:text-slate-400 text-sm focus:border-[#C89B3C] focus:outline-none"
            />
          </div>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
        {filtered.length === 0 ? (
          <div className="bg-white rounded-xl border border-[#0B192C]/10 p-10 text-center">
            <p className="text-base text-[#0B192C] font-medium mb-2">
              لا توجد مواد مطابقة لبحثك
            </p>
            <button
              type="button"
              onClick={() => onOpenRequestLesson()}
              className="mt-2 inline-flex items-center gap-2 text-sm font-semibold text-[#A37A23] hover:text-[#0B192C] cursor-pointer"
            >
              اطلب درساً في أي مادة غير مدرجة
              <ArrowLeft className="w-4 h-4" />
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {filtered.map((subject) => {
              const lessonCount = data.lessons.filter((l) => l.subjectId === subject.id).length;
              const teacherCount = approvedTeachers.filter((t) =>
                t.subjectIds.includes(subject.id)
              ).length;
              const videoCount = data.previewVideos.filter((v) => v.subjectId === subject.id).length;

              return (
                <button
                  key={subject.id}
                  type="button"
                  onClick={() => onNavigate({ page: 'subject', subjectId: subject.id })}
                  className="group text-right bg-white rounded-xl border border-[#0B192C]/10 hover:border-[#C89B3C]/60 overflow-hidden transition-all duration-200 hover:-translate-y-0.5 flex flex-col cursor-pointer"
                >
                  <div className="aspect-[16/9] w-full bg-[#0B192C] overflow-hidden">
                    <SafeImage
                      src={subject.image}
                      alt={subject.name}
                      fallbackIcon={subject.icon}
                      fallbackLabel={subject.name}
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                    />
                  </div>
                  <div className="p-5 flex-1 flex flex-col">
                    <div className="flex items-center justify-between gap-2 mb-1.5">
                      <h2 className="font-display text-xl font-bold text-[#0B192C] group-hover:text-[#A37A23] transition-colors">
                        {subject.name}
                      </h2>
                      <SubjectIcon icon={subject.icon} className="w-5 h-5 text-[#C89B3C] shrink-0" />
                    </div>
                    <p className="text-xs text-[#4A5A6F] mb-2" dir="ltr">
                      {subject.englishName}
                    </p>
                    <p className="text-sm text-[#4A5A6F] leading-relaxed mb-4">
                      {subject.description}
                    </p>
                    <div className="mt-auto pt-3 border-t border-[#0B192C]/8 text-xs text-[#4A5A6F] flex items-center justify-between">
                      <span className="tabular-nums">
                        {lessonCount} دروس
                        {teacherCount > 0 ? ` · ${teacherCount} معلمون` : ''}
                        {` · ${videoCount} معاينة`}
                      </span>
                      <ArrowLeft className="w-4 h-4 text-[#C89B3C]" />
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}

interface SubjectDetailPageProps {
  subject: Subject;
  data: PlatformData;
  onNavigate: (view: AppView) => void;
  onOpenRequestLesson: (subjectId: string, lessonTitle?: string, grade?: string) => void;
  onPlayVideo: (video: PreviewVideo) => void;
}

export function SubjectDetailPage({
  subject,
  data,
  onNavigate,
  onOpenRequestLesson,
  onPlayVideo,
}: SubjectDetailPageProps) {
  const [selectedGrade, setSelectedGrade] = useState<string>('all');
  const [expandedLessonId, setExpandedLessonId] = useState<string | null>(null);

  const subjectLessons = data.lessons.filter((l) => l.subjectId === subject.id);
  const filteredLessons =
    selectedGrade === 'all'
      ? subjectLessons
      : subjectLessons.filter((l) => l.grade === selectedGrade);

  const specializedTeachers = data.teachers.filter(
    (t) => t.status === 'approved' && t.subjectIds.includes(subject.id)
  );
  const subjectVideos = data.previewVideos.filter((v) => v.subjectId === subject.id);

  const availableGrades = Array.from(
    new Set([...subject.grades, ...subjectLessons.map((l) => l.grade)])
  );

  return (
    <div className="bg-[#F7F8FA] min-h-[75vh]">
      {/* Subject Header */}
      <section className="relative bg-[#0B192C] text-white overflow-hidden border-b border-[#C89B3C]/20">
        {subject.image && isSafeHttpUrl(subject.image) && (
          <div className="absolute inset-0">
            <img
              src={subject.image}
              alt={subject.name}
              referrerPolicy="no-referrer"
              decoding="async"
              onError={(e) => {
                e.currentTarget.style.display = 'none';
              }}
              className="w-full h-full object-cover opacity-22"
            />
            <div className="absolute inset-0 bg-gradient-to-l from-[#06101E]/95 via-[#0B192C]/88 to-[#0B192C]/75" />
          </div>
        )}

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
          <button
            type="button"
            onClick={() => onNavigate({ page: 'subjects' })}
            className="inline-flex items-center gap-1.5 text-xs text-[#DBB55F] hover:text-[#F4E3B2] mb-6 transition-colors cursor-pointer"
          >
            <ArrowRight className="w-3.5 h-3.5" />
            العودة إلى المواد الدراسية
          </button>

          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div className="max-w-2xl">
              <div className="flex items-center gap-3 mb-3">
                <div className="w-11 h-11 rounded-xl border border-[#C89B3C]/40 bg-[#C89B3C]/12 flex items-center justify-center text-[#DBB55F]">
                  <SubjectIcon icon={subject.icon} className="w-6 h-6" />
                </div>
                <span className="text-sm text-slate-300" dir="ltr">
                  {subject.englishName}
                </span>
              </div>
              <h1 className="font-display text-3xl sm:text-4xl font-bold text-white">
                {subject.name}
              </h1>
              <p className="mt-3 text-sm sm:text-base text-slate-200 leading-relaxed">
                {subject.description}
              </p>
              <p className="mt-4 text-xs text-slate-300">
                الصفوف المشمولة: {availableGrades.join(' · ')}
              </p>
            </div>

            <button
              type="button"
              onClick={() =>
                onOpenRequestLesson(
                  subject.id,
                  '',
                  selectedGrade === 'all' ? availableGrades[0] : selectedGrade
                )
              }
              className="inline-flex items-center justify-center gap-2 px-7 min-h-[48px] rounded-lg bg-[#C89B3C] hover:bg-[#DBB55F] text-[#0B192C] font-semibold text-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              اطلب درس {subject.name}
              <ArrowLeft className="w-4 h-4" />
            </button>
          </div>
        </div>
      </section>

      {/* Content Grid — strictly NO ADS here */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 grid grid-cols-1 lg:grid-cols-12 gap-10">
        {/* Main: Lessons & Videos */}
        <div className="lg:col-span-8 space-y-12">
          {/* Lessons */}
          <section>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
              <h2 className="font-display text-2xl font-bold text-[#0B192C]">
                عناوين الدروس المتاحة
              </h2>
              <span className="text-xs text-[#4A5A6F] tabular-nums">
                {filteredLessons.length} دروس
              </span>
            </div>

            {/* Grade Filter Segmented Controls */}
            {availableGrades.length > 0 && (
              <div className="flex flex-wrap gap-2 mb-6" role="tablist" aria-label="تصفية حسب الصف">
                <button
                  type="button"
                  role="tab"
                  aria-selected={selectedGrade === 'all'}
                  onClick={() => setSelectedGrade('all')}
                  className={`px-3.5 min-h-[38px] text-xs font-medium rounded-lg transition-colors cursor-pointer ${
                    selectedGrade === 'all'
                      ? 'bg-[#0B192C] text-white'
                      : 'bg-white border border-[#0B192C]/12 text-[#4A5A6F] hover:text-[#0B192C]'
                  }`}
                >
                  جميع الصفوف
                </button>
                {availableGrades.map((grade) => (
                  <button
                    key={grade}
                    type="button"
                    role="tab"
                    aria-selected={selectedGrade === grade}
                    onClick={() => setSelectedGrade(grade)}
                    className={`px-3.5 min-h-[38px] text-xs font-medium rounded-lg transition-colors cursor-pointer ${
                      selectedGrade === grade
                        ? 'bg-[#0B192C] text-white'
                        : 'bg-white border border-[#0B192C]/12 text-[#4A5A6F] hover:text-[#0B192C]'
                    }`}
                  >
                    {grade}
                  </button>
                ))}
              </div>
            )}

            {filteredLessons.length === 0 ? (
              <div className="bg-white rounded-xl border border-[#0B192C]/10 p-8 text-center">
                <BookOpen className="w-7 h-7 text-[#C89B3C] mx-auto mb-3" />
                <p className="text-sm font-medium text-[#0B192C] mb-1">
                  لا توجد دروس مسجلة لهذا الصف حالياً
                </p>
                <p className="text-xs text-[#4A5A6F] mb-4">
                  يمكنك طلب أي عنوان درس محدد تحتاجه في مادة {subject.name} وسنتولى تنسيقه لك.
                </p>
                <button
                  type="button"
                  onClick={() =>
                    onOpenRequestLesson(
                      subject.id,
                      '',
                      selectedGrade === 'all' ? '' : selectedGrade
                    )
                  }
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#A37A23] hover:text-[#0B192C] cursor-pointer"
                >
                  اطلب درساً مخصصاً
                  <ArrowLeft className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                {filteredLessons.map((lesson) => {
                  const teacher = data.teachers.find((t) => t.id === lesson.teacherId);
                  const isOpen = expandedLessonId === lesson.id;
                  return (
                    <article
                      key={lesson.id}
                      className="bg-white rounded-xl border border-[#0B192C]/10 overflow-hidden"
                    >
                      <div className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                        <div className="min-w-0 flex-1">
                          <p className="text-xs text-[#A37A23] mb-1">
                            {lesson.grade} · {lesson.durationMinutes} دقيقة
                            {teacher ? ` · ${teacher.name}` : ''}
                          </p>
                          <h3 className="font-display text-lg font-bold text-[#0B192C]">
                            {lesson.title}
                          </h3>
                          <p className="text-sm text-[#4A5A6F] mt-1 leading-relaxed">
                            {lesson.summary}
                          </p>
                        </div>

                        <div className="flex sm:flex-col items-center sm:items-end gap-2 shrink-0">
                          <button
                            type="button"
                            onClick={() =>
                              onOpenRequestLesson(subject.id, lesson.title, lesson.grade)
                            }
                            className="inline-flex items-center justify-center gap-1.5 px-4 min-h-[42px] rounded-lg bg-[#0B192C] hover:bg-[#1A3558] text-white text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer"
                          >
                            طلب الدرس
                            <ArrowLeft className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setExpandedLessonId(isOpen ? null : lesson.id)}
                            className="inline-flex items-center gap-1 text-xs text-[#4A5A6F] hover:text-[#0B192C] px-2 py-1.5 cursor-pointer"
                          >
                            {isOpen ? 'إخفاء المحاور' : 'عرض التفاصيل'}
                            {isOpen ? (
                              <ChevronUp className="w-3.5 h-3.5" />
                            ) : (
                              <ChevronDown className="w-3.5 h-3.5" />
                            )}
                          </button>
                        </div>
                      </div>

                      {isOpen && lesson.keyPoints.length > 0 && (
                        <div className="px-5 pb-5 pt-3 border-t border-[#0B192C]/8 bg-[#F7F8FA]/70">
                          <p className="text-xs font-semibold text-[#0B192C] mb-2">
                            أبرز محاور الدرس:
                          </p>
                          <ul className="space-y-1.5 text-sm text-[#4A5A6F]">
                            {lesson.keyPoints.map((pt, idx) => (
                              <li key={idx} className="flex items-start gap-2">
                                <span className="text-[#C89B3C] font-semibold tabular-nums">
                                  0{idx + 1}.
                                </span>
                                <span>{pt}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </article>
                  );
                })}
              </div>
            )}
          </section>

          {/* Preview Videos for this Subject */}
          {subjectVideos.length > 0 && (
            <section>
              <h2 className="font-display text-2xl font-bold text-[#0B192C] mb-6">
                فيديوهات معاينة {subject.name}
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                {subjectVideos.map((video) => {
                  const thumbSrc =
                    video.thumbnail || getYouTubeThumbnailUrl(video.youtubeUrl) || subject.image;
                  return (
                    <article
                      key={video.id}
                      className="bg-white rounded-xl border border-[#0B192C]/10 overflow-hidden flex flex-col"
                    >
                      <button
                        type="button"
                        onClick={() => onPlayVideo(video)}
                        className="relative aspect-video bg-[#0B192C] overflow-hidden group cursor-pointer"
                      >
                        <SafeImage
                          src={thumbSrc}
                          alt={video.title}
                          fallbackIcon={subject.icon}
                          fallbackLabel={subject.name}
                          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                        />
                        <div className="absolute inset-0 bg-[#06101E]/45 flex items-center justify-center">
                          <span className="w-12 h-12 rounded-full bg-[#C89B3C] text-[#0B192C] flex items-center justify-center">
                            <Play className="w-5 h-5 fill-current mr-[-2px]" />
                          </span>
                        </div>
                        <span className="absolute bottom-2 left-2 text-xs text-white bg-[#06101E]/80 px-2 py-0.5 rounded tabular-nums">
                          {video.durationLabel}
                        </span>
                      </button>
                      <div className="p-4">
                        <p className="text-xs text-[#A37A23] mb-1">
                          {video.grade}
                          {video.teacherName ? ` · ${video.teacherName}` : ''}
                        </p>
                        <h3 className="font-display text-base font-bold text-[#0B192C] mb-3">
                          {video.title}
                        </h3>
                        <button
                          type="button"
                          onClick={() =>
                            onOpenRequestLesson(subject.id, video.title, video.grade)
                          }
                          className="text-xs font-semibold text-[#0B192C] hover:text-[#A37A23] cursor-pointer"
                        >
                          اطلب الدرس الكامل
                        </button>
                      </div>
                    </article>
                  );
                })}
              </div>
            </section>
          )}
        </div>

        {/* Sidebar: Specialized Approved Teachers */}
        <aside className="lg:col-span-4 space-y-6">
          <div className="bg-white rounded-xl border border-[#0B192C]/10 p-6">
            <h2 className="font-display text-xl font-bold text-[#0B192C] mb-4">
              المعلمون المتخصصون
            </h2>
            {specializedTeachers.length === 0 ? (
              <p className="text-sm text-[#4A5A6F] leading-relaxed">
                سيتم إضافة معلمين معتمدين لهذه المادة قريباً. يمكنك إرسال طلب درس وسنسند لك المعلم المناسب.
              </p>
            ) : (
              <div className="space-y-5">
                {specializedTeachers.map((teacher) => (
                  <div
                    key={teacher.id}
                    className="pb-5 last:pb-0 border-b last:border-b-0 border-[#0B192C]/8"
                  >
                    <div className="flex items-center gap-3 mb-2">
                      <div className="w-10 h-10 rounded-lg bg-[#0B192C] text-[#DBB55F] flex items-center justify-center shrink-0">
                        <GraduationCap className="w-5 h-5" />
                      </div>
                      <div className="min-w-0">
                        <h3 className="font-display text-base font-bold text-[#0B192C] truncate">
                          {teacher.name}
                        </h3>
                        <p className="text-xs text-[#A37A23] truncate">{teacher.qualification}</p>
                      </div>
                    </div>
                    <p className="text-xs text-[#4A5A6F] flex items-center gap-1.5 mb-2 tabular-nums">
                      <Clock className="w-3.5 h-3.5 text-[#C89B3C]" />
                      خبرة {teacher.experienceYears} سنوات
                    </p>
                    <p className="text-xs text-[#4A5A6F] leading-relaxed">{teacher.bio}</p>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="bg-[#0B192C] text-white rounded-xl p-6">
            <h3 className="font-display text-lg font-bold mb-2">
              لم تجد عنوان درسك؟
            </h3>
            <p className="text-sm text-slate-300 leading-relaxed mb-5">
              اكتب عنوان أي درس تحتاجه في مادة {subject.name} وسنتواصل معك لتنفيذ الدرس حسب الطلب دون اشتراك.
            </p>
            <button
              type="button"
              onClick={() => onOpenRequestLesson(subject.id)}
              className="w-full min-h-[44px] rounded-lg bg-[#C89B3C] hover:bg-[#DBB55F] text-[#0B192C] font-semibold text-sm transition-colors cursor-pointer"
            >
              اطلب درساً مخصصاً
            </button>
          </div>
        </aside>
      </div>
    </div>
  );
}
