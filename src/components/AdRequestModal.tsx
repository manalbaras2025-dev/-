import { useEffect, useState } from 'react';
import { X, CheckCircle2, AlertCircle } from 'lucide-react';
import type { AdItem } from '../types';
import { generateId, isSafeHttpUrl, isValidContact } from '../utils/youtube';

interface AdRequestModalProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (ad: AdItem) => { ok: boolean; error?: string };
}

export function AdRequestModal({ open, onClose, onSubmit }: AdRequestModalProps) {
  const [advertiserName, setAdvertiserName] = useState('');
  const [contact, setContact] = useState('');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [targetUrl, setTargetUrl] = useState('');
  const [durationDays, setDurationDays] = useState('30');
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    if (open) {
      setAdvertiserName('');
      setContact('');
      setTitle('');
      setDescription('');
      setImageUrl('');
      setTargetUrl('');
      setDurationDays('30');
      setError('');
      setSubmitted(false);
    }
  }, [open]);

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

    if (advertiserName.trim().length < 2) {
      setError('يرجى إدخال اسم المعلن أو الجهة.');
      return;
    }
    if (!isValidContact(contact)) {
      setError('يرجى إدخال رقم هاتف أو بريد إلكتروني صالح.');
      return;
    }
    if (title.trim().length < 3) {
      setError('يرجى إدخال عنوان واضح للإعلان.');
      return;
    }
    if (description.trim().length < 8) {
      setError('يرجى إدخال وصف مختصر للإعلان.');
      return;
    }
    if (targetUrl.trim() && !isSafeHttpUrl(targetUrl)) {
      setError('يرجى إدخال رابط يبدأ بـ https:// أو http://.');
      return;
    }
    if (imageUrl.trim() && !isSafeHttpUrl(imageUrl)) {
      setError('يرجى إدخال رابط صورة صالح يبدأ بـ https://.');
      return;
    }

    const days = Math.max(1, Math.min(365, Number(durationDays) || 30));
    const ad: AdItem = {
      id: generateId('ad'),
      advertiserName: advertiserName.trim(),
      contact: contact.trim(),
      title: title.trim(),
      description: description.trim(),
      imageUrl: imageUrl.trim() || undefined,
      targetUrl: targetUrl.trim(),
      requestedDurationDays: days,
      status: 'pending',
      createdAt: new Date().toISOString(),
    };

    const result = onSubmit(ad);
    if (!result.ok) {
      setError(result.error ?? 'تعذر إرسال طلب الإعلان.');
      return;
    }
    setSubmitted(true);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#06101E]/80 backdrop-blur-sm p-3 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="ad-request-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-xl bg-white rounded-2xl border border-[#0B192C]/12 shadow-2xl max-h-[92vh] overflow-y-auto animate-soft-fade"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-4 px-6 py-4 bg-[#0B192C] text-white">
          <div>
            <h2 id="ad-request-title" className="font-display text-xl font-bold">
              طلب حجز مساحة إعلانية
            </h2>
            <p className="text-xs text-slate-300 mt-0.5">
              تظهر الإعلانات في الصفحة الرئيسية فقط بعد موافقة الإدارة
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-10 h-10 rounded-lg text-slate-300 hover:text-white hover:bg-white/10 flex items-center justify-center cursor-pointer"
            aria-label="إغلاق"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6">
          {submitted ? (
            <div className="text-center py-4 space-y-4">
              <div className="w-14 h-14 rounded-full bg-emerald-50 text-emerald-700 flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-8 h-8" />
              </div>
              <h3 className="font-display text-2xl font-bold text-[#0B192C]">
                تم استلام طلب الإعلان للمراجعة
              </h3>
              <p className="text-sm text-[#4A5A6F] leading-relaxed max-w-md mx-auto">
                لن يظهر الإعلان للزوار حتى توافق عليه الإدارة وتحدد مدة عرضه من لوحة التحكم.
              </p>
              <p className="text-xs text-[#4A5A6F] bg-[#F7F8FA] border border-[#0B192C]/10 rounded-lg p-3">
                تم الحفظ محلياً في هذا المتصفح ضمن قائمة انتظار مراجعة الإعلانات في لوحة الإدارة.
              </p>
              <button
                type="button"
                onClick={onClose}
                className="px-6 min-h-[44px] rounded-lg bg-[#0B192C] text-white text-sm font-semibold cursor-pointer"
              >
                إغلاق
              </button>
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
                    اسم المعلن أو الجهة <span className="text-red-600">*</span>
                  </label>
                  <input
                    type="text"
                    maxLength={120}
                    value={advertiserName}
                    onChange={(e) => setAdvertiserName(e.target.value)}
                    placeholder="مثال: مكتبة النور العلمية"
                    className="w-full min-h-[44px] px-3.5 rounded-lg border border-[#0B192C]/18 text-sm focus:border-[#C89B3C] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-[#0B192C] mb-1.5">
                    وسيلة التواصل <span className="text-red-600">*</span>
                  </label>
                  <input
                    type="text"
                    maxLength={160}
                    value={contact}
                    onChange={(e) => setContact(e.target.value)}
                    placeholder="رقم الهاتف أو البريد الإلكتروني"
                    className="w-full min-h-[44px] px-3.5 rounded-lg border border-[#0B192C]/18 text-sm focus:border-[#C89B3C] focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-[#0B192C] mb-1.5">
                  عنوان الإعلان <span className="text-red-600">*</span>
                </label>
                <input
                  type="text"
                  maxLength={160}
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="عنوان قصير وواضح"
                  className="w-full min-h-[44px] px-3.5 rounded-lg border border-[#0B192C]/18 text-sm focus:border-[#C89B3C] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-[#0B192C] mb-1.5">
                  وصف الإعلان <span className="text-red-600">*</span>
                </label>
                <textarea
                  rows={3}
                  maxLength={500}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="نبذة مختصرة عن العرض أو المبادرة التعليمية..."
                  className="w-full px-3.5 py-2.5 rounded-lg border border-[#0B192C]/18 text-sm focus:border-[#C89B3C] focus:outline-none resize-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-[#0B192C] mb-1.5">
                    رابط صورة الإعلان (اختياري)
                  </label>
                  <input
                    type="url"
                    maxLength={500}
                    value={imageUrl}
                    onChange={(e) => setImageUrl(e.target.value)}
                    dir="ltr"
                    placeholder="https://..."
                    className="w-full min-h-[44px] px-3.5 rounded-lg border border-[#0B192C]/18 text-sm focus:border-[#C89B3C] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-[#0B192C] mb-1.5">
                    الرابط المطلوب توجيه الزائر إليه
                  </label>
                  <input
                    type="url"
                    maxLength={500}
                    value={targetUrl}
                    onChange={(e) => setTargetUrl(e.target.value)}
                    dir="ltr"
                    placeholder="https://..."
                    className="w-full min-h-[44px] px-3.5 rounded-lg border border-[#0B192C]/18 text-sm focus:border-[#C89B3C] focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-[#0B192C] mb-1.5">
                  المدة المطلوبة للإعلان (بالأيام)
                </label>
                <select
                  value={durationDays}
                  onChange={(e) => setDurationDays(e.target.value)}
                  className="w-full min-h-[44px] px-3.5 rounded-lg border border-[#0B192C]/18 bg-white text-sm focus:border-[#C89B3C] focus:outline-none"
                >
                  <option value="7">7 أيام (أسبوع واحد)</option>
                  <option value="14">14 يوماً (أسبوعان)</option>
                  <option value="30">30 يوماً (شهر)</option>
                  <option value="90">90 يوماً (3 أشهر)</option>
                </select>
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
                  إرسال طلب الإعلان
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
