import { useEffect, useState } from 'react';
import { X, CheckCircle2, MessageCircle, AlertCircle } from 'lucide-react';
import type { LessonRequest, Subject } from '../types';
import { GRADE_OPTIONS } from '../data/seedData';
import { buildWhatsAppUrl, generateId, isValidContact } from '../utils/youtube';

interface LessonRequestModalProps {
  open: boolean;
  subjects: Subject[];
  whatsappNumber: string;
  initialSubjectId?: string;
  initialLessonTitle?: string;
  initialGrade?: string;
  defaultStudentName?: string;
  defaultContact?: string;
  onClose: () => void;
  onSubmit: (request: LessonRequest) => { ok: boolean; error?: string };
}

export function LessonRequestModal({
  open,
  subjects,
  whatsappNumber,
  initialSubjectId = '',
  initialLessonTitle = '',
  initialGrade = '',
  defaultStudentName = '',
  defaultContact = '',
  onClose,
  onSubmit,
}: LessonRequestModalProps) {
  const [studentName, setStudentName] = useState(defaultStudentName);
  const [contact, setContact] = useState(defaultContact);
  const [grade, setGrade] = useState(initialGrade || GRADE_OPTIONS[3]);
  const [subjectId, setSubjectId] = useState(initialSubjectId || subjects[0]?.id || '');
  const [lessonTitle, setLessonTitle] = useState(initialLessonTitle);
  const [notes, setNotes] = useState('');
  const [error, setError] = useState('');
  const [submittedRequest, setSubmittedRequest] = useState<LessonRequest | null>(null);

  useEffect(() => {
    if (open) {
      setStudentName(defaultStudentName);
      setContact(defaultContact);
      setSubjectId(initialSubjectId || subjects[0]?.id || '');
      setLessonTitle(initialLessonTitle);
      setGrade(initialGrade || GRADE_OPTIONS[3]);
      setNotes('');
      setError('');
      setSubmittedRequest(null);
    }
  }, [open, initialSubjectId, initialLessonTitle, initialGrade, defaultStudentName, defaultContact, subjects]);

  useEffect(() => {
    if (!open) return;
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [open, onClose]);

  if (!open) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (studentName.trim().length < 2) {
      setError('يرجى إدخال اسم الطالب بشكل صحيح.');
      return;
    }
    if (!isValidContact(contact)) {
      setError('يرجى إدخال رقم هاتف صحيح أو بريد إلكتروني صالح.');
      return;
    }
    if (!subjectId) {
      setError('يرجى اختيار المادة الدراسية.');
      return;
    }
    if (lessonTitle.trim().length < 3) {
      setError('يرجى كتابة اسم أو موضوع الدرس المطلوب.');
      return;
    }

    const subject = subjects.find((s) => s.id === subjectId);
    const request: LessonRequest = {
      id: generateId('req'),
      studentName: studentName.trim(),
      contact: contact.trim(),
      grade: grade.trim(),
      subjectId,
      subjectName: subject?.name ?? 'مادة دراسية',
      lessonTitle: lessonTitle.trim(),
      notes: notes.trim(),
      status: 'new',
      createdAt: new Date().toISOString(),
    };

    const result = onSubmit(request);
    if (!result.ok) {
      setError(result.error ?? 'تعذر حفظ الطلب حالياً. يرجى المحاولة مرة أخرى.');
      return;
    }
    setSubmittedRequest(request);
  };

  const whatsappUrl = submittedRequest
    ? buildWhatsAppUrl(
        whatsappNumber,
        `السلام عليكم، أرغب في تأكيد طلب درس عبر فضاء المعرفة:\n- الطالب: ${submittedRequest.studentName}\n- المادة: ${submittedRequest.subjectName}\n- الصف: ${submittedRequest.grade}\n- الدرس: ${submittedRequest.lessonTitle}\n- وسيلة التواصل: ${submittedRequest.contact}${
          submittedRequest.notes ? `\n- ملاحظات: ${submittedRequest.notes}` : ''
        }`
      )
    : null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#06101E]/80 backdrop-blur-sm p-3 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="lesson-request-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-xl bg-white rounded-2xl border border-[#0B192C]/12 shadow-2xl max-h-[92vh] overflow-y-auto animate-soft-fade"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-4 px-6 py-4 bg-[#0B192C] text-white">
          <div>
            <h2 id="lesson-request-title" className="font-display text-xl font-bold">
              طلب درس منفصل حسب الطلب
            </h2>
            <p className="text-xs text-slate-300 mt-0.5">
              دون اشتراك شهري — اطلب الدرس الذي تحتاجه فقط
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-10 h-10 rounded-lg text-slate-300 hover:text-white hover:bg-white/10 flex items-center justify-center cursor-pointer"
            aria-label="إغلاق النموذج"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6">
          {submittedRequest ? (
            <div className="text-center py-4 space-y-4">
              <div className="w-14 h-14 rounded-full bg-emerald-50 text-emerald-700 flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-8 h-8" />
              </div>
              <h3 className="font-display text-2xl font-bold text-[#0B192C]">
                تم تسجيل طلبك في المتصفح بنجاح
              </h3>
              <p className="text-sm text-[#4A5A6F] leading-relaxed max-w-md mx-auto">
                رقم المرجع: <span className="font-semibold text-[#0B192C] tabular-nums">{submittedRequest.id}</span>
                <br />
                المادة: {submittedRequest.subjectName} — {submittedRequest.lessonTitle}
              </p>
              <p className="text-xs text-[#4A5A6F] bg-[#F7F8FA] border border-[#0B192C]/10 rounded-lg p-3 leading-relaxed">
                ملاحظة شفافة: الطلب محفوظ محلياً داخل هذا الجهاز (يظهر فوراً في لوحة الإدارة). عند ربط قاعدة بيانات سحابية أو رقم واتساب للإدارة ستصل الطلبات مباشرة من أجهزة الطلاب الأخرى.
              </p>

              <div className="flex flex-col sm:flex-row gap-3 justify-center pt-2">
                {whatsappUrl && (
                  <a
                    href={whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-2 px-5 min-h-[46px] rounded-lg bg-[#0B192C] hover:bg-[#1A3558] text-white text-sm font-semibold transition-colors"
                  >
                    <MessageCircle className="w-4 h-4 text-[#DBB55F]" />
                    إرسال نسخة عبر واتساب
                  </a>
                )}
                <button
                  type="button"
                  onClick={onClose}
                  className="px-6 min-h-[46px] rounded-lg border border-[#0B192C]/15 text-[#0B192C] hover:bg-[#F7F8FA] text-sm font-semibold transition-colors cursor-pointer"
                >
                  إغلاق والعودة
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4" noValidate>
              {error && (
                <div className="flex items-start gap-2 p-3 rounded-lg bg-red-50 border border-red-200 text-red-800 text-sm">
                  <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-[#0B192C] mb-1.5">
                    اسم الطالب <span className="text-red-600">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={120}
                    value={studentName}
                    onChange={(e) => setStudentName(e.target.value)}
                    placeholder="الاسم الثلاثي أو الكامل"
                    className="w-full min-h-[44px] px-3.5 rounded-lg border border-[#0B192C]/18 text-sm focus:border-[#C89B3C] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-[#0B192C] mb-1.5">
                    وسيلة التواصل (هاتف أو بريد) <span className="text-red-600">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={160}
                    value={contact}
                    onChange={(e) => setContact(e.target.value)}
                    placeholder="مثال: 05XXXXXXXX أو email@example.com"
                    className="w-full min-h-[44px] px-3.5 rounded-lg border border-[#0B192C]/18 text-sm focus:border-[#C89B3C] focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-[#0B192C] mb-1.5">
                    الصف الدراسي <span className="text-red-600">*</span>
                  </label>
                  <select
                    value={grade}
                    onChange={(e) => setGrade(e.target.value)}
                    className="w-full min-h-[44px] px-3.5 rounded-lg border border-[#0B192C]/18 bg-white text-sm focus:border-[#C89B3C] focus:outline-none"
                  >
                    {GRADE_OPTIONS.map((g) => (
                      <option key={g} value={g}>
                        {g}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-[#0B192C] mb-1.5">
                    المادة الدراسية <span className="text-red-600">*</span>
                  </label>
                  <select
                    value={subjectId}
                    onChange={(e) => setSubjectId(e.target.value)}
                    className="w-full min-h-[44px] px-3.5 rounded-lg border border-[#0B192C]/18 bg-white text-sm focus:border-[#C89B3C] focus:outline-none"
                  >
                    {subjects.map((sub) => (
                      <option key={sub.id} value={sub.id}>
                        {sub.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-[#0B192C] mb-1.5">
                  اسم الدرس المطلوب <span className="text-red-600">*</span>
                </label>
                <input
                  type="text"
                  required
                  maxLength={200}
                  value={lessonTitle}
                  onChange={(e) => setLessonTitle(e.target.value)}
                  placeholder="مثال: موازنة المعادلات الكيميائية أو التفاضل"
                  className="w-full min-h-[44px] px-3.5 rounded-lg border border-[#0B192C]/18 text-sm focus:border-[#C89B3C] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-[#0B192C] mb-1.5">
                  ملاحظات إضافية (اختياري)
                </label>
                <textarea
                  rows={3}
                  maxLength={800}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="الأوقات المفضلة، أو نقاط معينة ترغب في التركيز عليها..."
                  className="w-full px-3.5 py-2.5 rounded-lg border border-[#0B192C]/18 text-sm focus:border-[#C89B3C] focus:outline-none resize-none"
                />
              </div>

              <div className="pt-2 flex flex-col-reverse sm:flex-row gap-3 justify-end">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-5 min-h-[46px] rounded-lg border border-[#0B192C]/15 text-[#0B192C] text-sm font-medium hover:bg-[#F7F8FA] cursor-pointer"
                >
                  إلغاء
                </button>
                <button
                  type="submit"
                  className="px-7 min-h-[46px] rounded-lg bg-[#C89B3C] hover:bg-[#DBB55F] text-[#0B192C] text-sm font-semibold transition-colors cursor-pointer"
                >
                  إرسال طلب الدرس
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
