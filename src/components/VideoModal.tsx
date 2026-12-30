import { useEffect, useState } from 'react';
import { X, Play, Pause, RotateCcw, ArrowLeft, Info } from 'lucide-react';
import type { PreviewVideo, Subject, Lesson } from '../types';
import { getYouTubeEmbedUrl, getYouTubeThumbnailUrl } from '../utils/youtube';
import { SafeImage } from './Brand';

interface VideoModalProps {
  video: PreviewVideo | null;
  subject?: Subject;
  lesson?: Lesson;
  onClose: () => void;
  onRequestFullLesson: (subjectId: string, lessonTitle: string, grade: string) => void;
}

export function VideoModal({
  video,
  subject,
  lesson,
  onClose,
  onRequestFullLesson,
}: VideoModalProps) {
  const [isPlayingDemo, setIsPlayingDemo] = useState(true);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    setProgress(0);
    setIsPlayingDemo(true);
  }, [video?.id]);

  useEffect(() => {
    if (!video) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [video, onClose]);

  const embedUrl = video ? getYouTubeEmbedUrl(video.youtubeUrl) : null;

  useEffect(() => {
    if (!video || embedUrl || !isPlayingDemo) return;
    const timer = window.setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          setIsPlayingDemo(false);
          return 100;
        }
        return prev + 2;
      });
    }, 300);
    return () => window.clearInterval(timer);
  }, [video, embedUrl, isPlayingDemo]);

  if (!video) return null;

  const points = lesson?.keyPoints?.length
    ? lesson.keyPoints
    : [
        'تقديم المفهوم الأساسي بأسلوب مبسط وواضح',
        'مثال تطبيقي مباشر يربط الفكرة بالاختبار',
        'خلاصة سريعة تمهد لطلب الدرس الكامل',
      ];

  const activePointIndex = Math.min(
    points.length - 1,
    Math.floor((progress / 100) * points.length)
  );

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#06101E]/85 backdrop-blur-sm p-3 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="preview-modal-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-3xl bg-[#0B192C] border border-[#C89B3C]/30 rounded-2xl overflow-hidden shadow-2xl animate-soft-fade max-h-[92vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Bar */}
        <div className="flex items-center justify-between gap-4 px-5 py-4 border-b border-white/10">
          <div className="min-w-0">
            <h3
              id="preview-modal-title"
              className="font-display text-lg font-bold text-white truncate"
            >
              {video.title}
            </h3>
            <p className="text-xs text-slate-300 mt-0.5">
              {subject?.name ?? 'مادة دراسية'} · {video.grade}
              {video.teacherName ? ` · ${video.teacherName}` : ''} · المدة{' '}
              <span className="tabular-nums">{video.durationLabel}</span>
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-10 h-10 shrink-0 rounded-lg text-slate-300 hover:text-white hover:bg-white/10 flex items-center justify-center transition-colors cursor-pointer"
            aria-label="إغلاق المعاينة"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Player Area */}
        <div className="relative aspect-video bg-[#06101E]">
          {embedUrl ? (
            <iframe
              src={embedUrl}
              title={video.title}
              className="w-full h-full border-0"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
              referrerPolicy="strict-origin-when-cross-origin"
              allowFullScreen
            />
          ) : (
            <div className="w-full h-full relative overflow-hidden">
              <SafeImage
                src={video.thumbnail || getYouTubeThumbnailUrl(video.youtubeUrl) || subject?.image}
                alt={video.title}
                fallbackIcon={subject?.icon ?? 'book'}
                fallbackLabel={subject?.name}
                className="w-full h-full object-cover opacity-35"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#06101E] via-[#0B192C]/75 to-[#06101E]/60 flex flex-col justify-between p-5 sm:p-8">
                <div className="flex items-start justify-between gap-3">
                  <span className="text-xs text-[#DBB55F] font-medium flex items-center gap-1.5">
                    <Info className="w-3.5 h-3.5 shrink-0" />
                    عرض معاينة تمهيدي — أضف رابط YouTube من لوحة الإدارة لتشغيل الفيديو المباشر
                  </span>
                </div>

                <div className="my-auto text-center max-w-xl mx-auto">
                  <p className="text-xs text-slate-300 mb-2">
                    محور {activePointIndex + 1} من {points.length}
                  </p>
                  <p className="font-display text-xl sm:text-2xl font-bold text-white leading-snug text-balance">
                    {points[activePointIndex]}
                  </p>
                  {lesson?.summary && (
                    <p className="text-sm text-slate-300 mt-3 leading-relaxed">
                      {lesson.summary}
                    </p>
                  )}
                </div>

                <div className="space-y-3">
                  <div className="w-full h-1.5 bg-white/15 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-[#C89B3C] transition-[width] duration-300"
                      style={{ width: `${progress}%` }}
                    />
                  </div>
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          if (progress >= 100) {
                            setProgress(0);
                            setIsPlayingDemo(true);
                          } else {
                            setIsPlayingDemo((p) => !p);
                          }
                        }}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#C89B3C] text-[#0B192C] text-xs font-semibold hover:bg-[#DBB55F] transition-colors cursor-pointer"
                      >
                        {isPlayingDemo ? (
                          <>
                            <Pause className="w-3.5 h-3.5" />
                            إيقاف مؤقت
                          </>
                        ) : (
                          <>
                            <Play className="w-3.5 h-3.5" />
                            تشغيل العرض
                          </>
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setProgress(0);
                          setIsPlayingDemo(true);
                        }}
                        className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-white/20 text-slate-200 hover:bg-white/10 text-xs transition-colors cursor-pointer"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                        إعادة
                      </button>
                    </div>
                    <span className="text-xs text-slate-300 tabular-nums">
                      {Math.round(progress)}%
                    </span>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer CTA */}
        <div className="px-5 py-4 bg-[#081322] border-t border-white/10 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
          <p className="text-xs text-slate-300">
            أعجبك أسلوب الشرح؟ يمكنك طلب هذا الدرس كاملاً بشكل منفصل دون أي اشتراك شهري.
          </p>
          <button
            type="button"
            onClick={() => {
              onClose();
              onRequestFullLesson(video.subjectId, lesson?.title ?? video.title, video.grade);
            }}
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 min-h-[44px] rounded-lg bg-[#C89B3C] hover:bg-[#DBB55F] text-[#0B192C] text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            اطلب الدرس الكامل
            <ArrowLeft className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
