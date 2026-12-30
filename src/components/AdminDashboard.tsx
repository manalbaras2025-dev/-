import { useEffect, useRef, useState } from 'react';
import {
  ShieldCheck,
  Lock,
  LogOut,
  Plus,
  Trash2,
  Check,
  Pause,
  Play,
  Download,
  Upload,
  RotateCcw,
  MessageCircle,
  AlertCircle,
  Info,
} from 'lucide-react';
import type {
  AdItem,
  Lesson,
  LessonRequestStatus,
  PlatformData,
  PreviewVideo,
  SiteSettings,
  Subject,
  SubjectIconKey,
  Teacher,
} from '../types';
import { GRADE_OPTIONS } from '../data/seedData';
import {
  changeAdminPasscode,
  configureAdminPasscode,
  exportPlatformBackup,
  hasAdminPasscodeConfigured,
  isAdminSessionUnlocked,
  lockAdminSession,
  parsePlatformBackup,
  verifyAdminPasscode,
} from '../services/storage';
import {
  buildWhatsAppUrl,
  extractYouTubeId,
  formatArabicDate,
  generateId,
  isAdCurrentlyActive,
  isSafeHttpUrl,
  isValidEmail,
} from '../utils/youtube';

interface AdminDashboardProps {
  data: PlatformData;
  onUpdateData: (updater: (prev: PlatformData) => PlatformData) => { ok: boolean; error?: string };
  onResetData: () => void;
  onGoHome: () => void;
}

type AdminTab =
  | 'overview'
  | 'subjects'
  | 'lessons'
  | 'teachers'
  | 'requests'
  | 'videos'
  | 'ads'
  | 'settings';

const REQUEST_STATUS_LABELS: Record<LessonRequestStatus, string> = {
  new: 'جديد',
  contacted: 'تم التواصل',
  scheduled: 'مجدول',
  completed: 'مكتمل',
  archived: 'مؤرشف',
};

const ICON_OPTIONS: { value: SubjectIconKey; label: string }[] = [
  { value: 'flask', label: 'كيمياء' },
  { value: 'dna', label: 'أحياء' },
  { value: 'atom', label: 'فيزياء' },
  { value: 'compass', label: 'رياضيات' },
  { value: 'book', label: 'كتاب / لغة' },
  { value: 'globe', label: 'لغات / عالم' },
  { value: 'cpu', label: 'تقنية / برمجة' },
  { value: 'pen', label: 'مهارات' },
];

export function AdminDashboard({
  data,
  onUpdateData,
  onResetData,
  onGoHome,
}: AdminDashboardProps) {
  const [hasPasscode, setHasPasscode] = useState(() => hasAdminPasscodeConfigured());
  const [unlocked, setUnlocked] = useState(() => isAdminSessionUnlocked());
  const [passcode, setPasscode] = useState('');
  const [confirmPasscode, setConfirmPasscode] = useState('');
  const [authError, setAuthError] = useState('');
  const [failedAttempts, setFailedAttempts] = useState(0);
  const [cooldownUntil, setCooldownUntil] = useState(0);

  const [tab, setTab] = useState<AdminTab>('overview');
  const [notice, setNotice] = useState('');
  const [noticeIsError, setNoticeIsError] = useState(false);
  const noticeTimerRef = useRef<number | null>(null);

  // Add Subject form
  const [subName, setSubName] = useState('');
  const [subEnglish, setSubEnglish] = useState('');
  const [subDesc, setSubDesc] = useState('');
  const [subIcon, setSubIcon] = useState<SubjectIconKey>('book');
  const [subImage, setSubImage] = useState('');

  // Add Lesson form
  const [lesSubjectId, setLesSubjectId] = useState(data.subjects[0]?.id ?? '');
  const [lesTitle, setLesTitle] = useState('');
  const [lesGrade, setLesGrade] = useState(GRADE_OPTIONS[3]);
  const [lesSummary, setLesSummary] = useState('');
  const [lesDuration, setLesDuration] = useState('60');
  const [lesPoints, setLesPoints] = useState('');
  const [lesTeacherId, setLesTeacherId] = useState(data.teachers[0]?.id ?? '');

  // Add Preview Video form
  const [vidSubjectId, setVidSubjectId] = useState(data.subjects[0]?.id ?? '');
  const [vidTitle, setVidTitle] = useState('');
  const [vidGrade, setVidGrade] = useState(GRADE_OPTIONS[3]);
  const [vidDuration, setVidDuration] = useState('0:45');
  const [vidYoutube, setVidYoutube] = useState('');
  const [vidTeacherName, setVidTeacherName] = useState('');

  // Add Teacher directly form
  const [tchName, setTchName] = useState('');
  const [tchContact, setTchContact] = useState('');
  const [tchSpecialty, setTchSpecialty] = useState('');
  const [tchQualification, setTchQualification] = useState('');
  const [tchYears, setTchYears] = useState('3');
  const [tchBio, setTchBio] = useState('');
  const [tchSubjectIds, setTchSubjectIds] = useState<string[]>(
    data.subjects[0] ? [data.subjects[0].id] : []
  );

  // Add Ad directly form
  const [adAdv, setAdAdv] = useState('');
  const [adTitle, setAdTitle] = useState('');
  const [adDesc, setAdDesc] = useState('');
  const [adLink, setAdLink] = useState('');
  const [adImg, setAdImg] = useState('');
  const [adDays, setAdDays] = useState('30');

  // Settings local draft
  const [settingsDraft, setSettingsDraft] = useState<SiteSettings>(data.settings);
  const [confirmReset, setConfirmReset] = useState(false);

  // Change admin passcode form
  const [currentAdminCode, setCurrentAdminCode] = useState('');
  const [newAdminCode, setNewAdminCode] = useState('');
  const [confirmNewAdminCode, setConfirmNewAdminCode] = useState('');

  useEffect(() => {
    setSettingsDraft(data.settings);
  }, [data.settings]);

  useEffect(() => {
    if (data.subjects.length > 0) {
      if (!data.subjects.some((s) => s.id === lesSubjectId)) {
        setLesSubjectId(data.subjects[0].id);
      }
      if (!data.subjects.some((s) => s.id === vidSubjectId)) {
        setVidSubjectId(data.subjects[0].id);
      }
      setTchSubjectIds((prev) => prev.filter((id) => data.subjects.some((s) => s.id === id)));
    } else {
      setLesSubjectId('');
      setVidSubjectId('');
      setTchSubjectIds([]);
    }
  }, [data.subjects, lesSubjectId, vidSubjectId]);

  useEffect(() => {
    if (lesTeacherId && !data.teachers.some((t) => t.id === lesTeacherId)) {
      setLesTeacherId('');
    }
  }, [data.teachers, lesTeacherId]);

  useEffect(() => {
    return () => {
      if (noticeTimerRef.current !== null) {
        window.clearTimeout(noticeTimerRef.current);
      }
    };
  }, []);

  const flashNotice = (msg: string, isError = false) => {
    if (noticeTimerRef.current !== null) {
      window.clearTimeout(noticeTimerRef.current);
    }
    setNotice(msg);
    setNoticeIsError(isError);
    noticeTimerRef.current = window.setTimeout(() => {
      setNotice('');
      setNoticeIsError(false);
    }, 4000);
  };

  const handleSetupPasscode = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    if (passcode.trim().length < 6) {
      setAuthError('يجب أن يتكون رمز الدخول من 6 أحرف أو أرقام على الأقل.');
      return;
    }
    if (passcode !== confirmPasscode) {
      setAuthError('تأكيد الرمز غير مطابق.');
      return;
    }
    const ok = await configureAdminPasscode(passcode);
    if (!ok) {
      setAuthError('تعذر حفظ رمز الإدارة في هذا المتصفح.');
      return;
    }
    setHasPasscode(true);
    setUnlocked(true);
    setFailedAttempts(0);
    setCooldownUntil(0);
    setPasscode('');
    setConfirmPasscode('');
  };

  const handleUnlock = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    const now = Date.now();
    if (cooldownUntil > now) {
      const waitSec = Math.ceil((cooldownUntil - now) / 1000);
      setAuthError(`تم إيقاف المحاولات مؤقتاً. يرجى الانتظار ${waitSec} ثانية ثم المحاولة مجدداً.`);
      return;
    }
    const ok = await verifyAdminPasscode(passcode);
    if (!ok) {
      const nextFails = failedAttempts + 1;
      setFailedAttempts(nextFails);
      if (nextFails >= 5) {
        setCooldownUntil(Date.now() + 30_000);
        setFailedAttempts(0);
        setAuthError('تم تجاوز عدد المحاولات المسموح به. يرجى الانتظار 30 ثانية.');
      } else {
        setAuthError('رمز الدخول غير صحيح.');
      }
      return;
    }
    setUnlocked(true);
    setFailedAttempts(0);
    setCooldownUntil(0);
    setPasscode('');
  };

  const handleLock = () => {
    lockAdminSession();
    setUnlocked(false);
  };

  if (!unlocked) {
    return (
      <div className="min-h-[75vh] bg-[#F7F8FA] flex items-center justify-center p-4 py-16">
        <div className="w-full max-w-md bg-white rounded-2xl border border-[#0B192C]/12 overflow-hidden shadow-lg">
          <div className="bg-[#0B192C] text-white p-6 text-center">
            <div className="w-12 h-12 rounded-xl bg-[#C89B3C]/15 border border-[#C89B3C]/40 text-[#DBB55F] flex items-center justify-center mx-auto mb-3">
              <Lock className="w-6 h-6" />
            </div>
            <h1 className="font-display text-2xl font-bold">بوابة الإدارة المحمية</h1>
            <p className="text-xs text-slate-300 mt-1">
              {hasPasscode
                ? 'أدخل رمز الإدارة لمتابعة التحكم في المنصة'
                : 'إعداد رمز الإدارة الخاص بك لأول مرة على هذا الجهاز'}
            </p>
          </div>

          <div className="p-6 space-y-4">
            <div className="flex items-start gap-2 p-3 rounded-lg bg-[#F8F1DF]/70 border border-[#C89B3C]/30 text-xs text-[#0B192C] leading-relaxed">
              <Info className="w-4 h-4 text-[#A37A23] shrink-0 mt-0.5" />
              <span>
                هذه الحماية تعمل محلياً باستخدام تشفير SHA-256 داخل المتصفح (بسبب عدم تفعيل Firebase). لا تظهر أي بيانات إدارية للزوار. لحماية سحابية متعددة الأجهزة قبل النشر الواسع يجب ربط Firebase Auth أو Supabase Auth.
              </span>
            </div>

            {authError && (
              <div className="flex items-start gap-2 p-3 rounded-lg bg-red-50 border border-red-200 text-red-800 text-sm">
                <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
                <span>{authError}</span>
              </div>
            )}

            <form
              onSubmit={hasPasscode ? handleUnlock : handleSetupPasscode}
              className="space-y-4"
            >
              <div>
                <label className="block text-sm font-medium text-[#0B192C] mb-1.5">
                  {hasPasscode ? 'رمز الدخول' : 'اختر رمز دخول الإدارة (6 أحرف فأكثر)'}
                </label>
                <input
                  type="password"
                  value={passcode}
                  onChange={(e) => setPasscode(e.target.value)}
                  className="w-full min-h-[44px] px-3.5 rounded-lg border border-[#0B192C]/18 text-sm focus:border-[#C89B3C] focus:outline-none"
                  autoFocus
                />
              </div>

              {!hasPasscode && (
                <div>
                  <label className="block text-sm font-medium text-[#0B192C] mb-1.5">
                    تأكيد رمز الدخول
                  </label>
                  <input
                    type="password"
                    value={confirmPasscode}
                    onChange={(e) => setConfirmPasscode(e.target.value)}
                    className="w-full min-h-[44px] px-3.5 rounded-lg border border-[#0B192C]/18 text-sm focus:border-[#C89B3C] focus:outline-none"
                  />
                </div>
              )}

              <button
                type="submit"
                className="w-full min-h-[46px] rounded-lg bg-[#C89B3C] hover:bg-[#DBB55F] text-[#0B192C] font-semibold text-sm transition-colors cursor-pointer"
              >
                {hasPasscode ? 'فتح لوحة الإدارة' : 'حفظ الرمز والدخول'}
              </button>
            </form>

            <button
              type="button"
              onClick={onGoHome}
              className="w-full py-2 text-xs text-[#4A5A6F] hover:text-[#0B192C] cursor-pointer"
            >
              العودة إلى الصفحة الرئيسية
            </button>
          </div>
        </div>
      </div>
    );
  }

  const pendingTeachersCount = data.teachers.filter((t) => t.status === 'pending').length;
  const newRequestsCount = data.lessonRequests.filter((r) => r.status === 'new').length;
  const pendingAdsCount = data.ads.filter((a) => a.status === 'pending').length;
  const activeAdsCount = data.ads.filter((a) => isAdCurrentlyActive(a)).length;

  const tabs: { id: AdminTab; label: string; badge?: number }[] = [
    { id: 'overview', label: 'نظرة عامة' },
    { id: 'subjects', label: `المواد (${data.subjects.length})` },
    { id: 'lessons', label: `الدروس (${data.lessons.length})` },
    {
      id: 'teachers',
      label: 'المعلمون',
      badge: pendingTeachersCount > 0 ? pendingTeachersCount : undefined,
    },
    {
      id: 'requests',
      label: 'طلبات الدروس',
      badge: newRequestsCount > 0 ? newRequestsCount : undefined,
    },
    { id: 'videos', label: `المعاينات (${data.previewVideos.length})` },
    {
      id: 'ads',
      label: 'الإعلانات',
      badge: pendingAdsCount > 0 ? pendingAdsCount : undefined,
    },
    { id: 'settings', label: 'الرئيسية والإعدادات' },
  ];

  const handleAddSubject = (e: React.FormEvent) => {
    e.preventDefault();
    if (!subName.trim()) return;
    if (subImage.trim() && !isSafeHttpUrl(subImage)) {
      flashNotice('رابط صورة المادة غير صالح. يرجى استخدام رابط يبدأ بـ https:// أو http://.', true);
      return;
    }
    const newSubject: Subject = {
      id: generateId('sub'),
      name: subName.trim().slice(0, 120),
      englishName: (subEnglish.trim() || subName.trim()).slice(0, 120),
      description: (subDesc.trim() || 'مادة دراسية مضافة عبر لوحة الإدارة.').slice(0, 500),
      grades: ['الأول الثانوي', 'الثاني الثانوي', 'الثالث الثانوي'],
      icon: subIcon,
      image: subImage.trim() || undefined,
      featured: true,
      order: data.subjects.length + 1,
    };
    const res = onUpdateData((prev) => ({
      ...prev,
      subjects: [...prev.subjects, newSubject],
    }));
    if (res.ok) {
      setSubName('');
      setSubEnglish('');
      setSubDesc('');
      setSubImage('');
      flashNotice('تمت إضافة المادة الدراسية بنجاح.');
    } else {
      flashNotice(res.error ?? 'تعذر حفظ المادة الدراسية.', true);
    }
  };

  const handleAddLesson = (e: React.FormEvent) => {
    e.preventDefault();
    if (!lesSubjectId || !lesTitle.trim()) {
      flashNotice('يرجى اختيار مادة دراسية وإدخال عنوان الدرس.', true);
      return;
    }
    const newLesson: Lesson = {
      id: generateId('les'),
      subjectId: lesSubjectId,
      title: lesTitle.trim().slice(0, 200),
      grade: lesGrade,
      summary: (lesSummary.trim() || 'درس منفصل حسب الطلب يغطي أهم المفاهيم والتطبيقات.').slice(0, 600),
      durationMinutes: Math.max(15, Math.min(240, Number(lesDuration) || 60)),
      teacherId: lesTeacherId,
      keyPoints: lesPoints
        .split('\n')
        .map((line) => line.trim().slice(0, 240))
        .filter(Boolean)
        .slice(0, 20),
    };
    const res = onUpdateData((prev) => ({
      ...prev,
      lessons: [newLesson, ...prev.lessons],
    }));
    if (res.ok) {
      setLesTitle('');
      setLesSummary('');
      setLesPoints('');
      flashNotice('تمت إضافة الدرس بنجاح.');
    } else {
      flashNotice(res.error ?? 'تعذر حفظ الدرس.', true);
    }
  };

  const handleAddTeacher = (e: React.FormEvent) => {
    e.preventDefault();
    if (!tchName.trim() || !tchSpecialty.trim()) return;
    const years = Math.max(0, Math.min(60, Number(tchYears) || 0));
    const newTeacher: Teacher = {
      id: generateId('tch'),
      name: tchName.trim().slice(0, 120),
      contact: (tchContact.trim() || 'admin-managed').slice(0, 160),
      specialty: tchSpecialty.trim().slice(0, 120),
      subjectIds: tchSubjectIds,
      qualification: (tchQualification.trim() || 'مؤهل أكاديمي معتمد').slice(0, 160),
      experienceYears: years,
      experienceSummary: `${years} سنوات خبرة في التدريس.`,
      bio: (tchBio.trim() || 'معلم معتمد لدى منصة فضاء المعرفة.').slice(0, 600),
      status: 'approved',
      createdAt: new Date().toISOString(),
    };
    const res = onUpdateData((prev) => ({
      ...prev,
      teachers: [newTeacher, ...prev.teachers],
    }));
    if (res.ok) {
      setTchName('');
      setTchContact('');
      setTchSpecialty('');
      setTchQualification('');
      setTchYears('3');
      setTchBio('');
      flashNotice(`تمت إضافة المعلم ${newTeacher.name} إلى قائمة المعلمين المعتمدين.`);
    } else {
      flashNotice(res.error ?? 'تعذر إضافة المعلم.', true);
    }
  };

  const handleAddVideo = (e: React.FormEvent) => {
    e.preventDefault();
    if (!vidSubjectId || !vidTitle.trim()) {
      flashNotice('يرجى اختيار المادة وإدخال عنوان الفيديو.', true);
      return;
    }
    if (vidYoutube.trim() && !extractYouTubeId(vidYoutube)) {
      flashNotice('رابط YouTube غير صالح. يرجى نسخ رابط الفيديو الصحيح.', true);
      return;
    }
    const newVideo: PreviewVideo = {
      id: generateId('vid'),
      subjectId: vidSubjectId,
      title: vidTitle.trim().slice(0, 200),
      grade: vidGrade,
      durationLabel: (vidDuration.trim() || '0:45').slice(0, 20),
      youtubeUrl: vidYoutube.trim(),
      teacherName: vidTeacherName.trim().slice(0, 120),
      featured: true,
    };
    const res = onUpdateData((prev) => ({
      ...prev,
      previewVideos: [newVideo, ...prev.previewVideos],
    }));
    if (res.ok) {
      setVidTitle('');
      setVidYoutube('');
      setVidTeacherName('');
      flashNotice('تمت إضافة فيديو المعاينة بنجاح.');
    } else {
      flashNotice(res.error ?? 'تعذر إضافة فيديو المعاينة.', true);
    }
  };

  const handleAddAd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!adAdv.trim() || !adTitle.trim()) return;
    if (adLink.trim() && !isSafeHttpUrl(adLink)) {
      flashNotice('رابط وجهة الإعلان غير صالح. يجب أن يبدأ بـ https:// أو http://.', true);
      return;
    }
    if (adImg.trim() && !isSafeHttpUrl(adImg)) {
      flashNotice('رابط صورة الإعلان غير صالح. يجب أن يبدأ بـ https:// أو http://.', true);
      return;
    }
    const days = Math.max(1, Math.min(365, Number(adDays) || 30));
    const start = new Date();
    const end = new Date(start.getTime() + days * 86_400_000);
    const newAd: AdItem = {
      id: generateId('ad'),
      advertiserName: adAdv.trim().slice(0, 120),
      contact: 'admin-added',
      title: adTitle.trim().slice(0, 160),
      description: adDesc.trim().slice(0, 500),
      targetUrl: adLink.trim(),
      imageUrl: adImg.trim() || undefined,
      requestedDurationDays: days,
      status: 'active',
      startDate: start.toISOString().slice(0, 10),
      endDate: end.toISOString().slice(0, 10),
      createdAt: start.toISOString(),
    };
    const res = onUpdateData((prev) => ({
      ...prev,
      ads: [newAd, ...prev.ads],
    }));
    if (res.ok) {
      setAdAdv('');
      setAdTitle('');
      setAdDesc('');
      setAdLink('');
      setAdImg('');
      flashNotice('تم نشر الإعلان في الصفحة الرئيسية.');
    } else {
      flashNotice(res.error ?? 'تعذر حفظ الإعلان.', true);
    }
  };

  const handleApproveAd = (ad: AdItem, days?: number) => {
    const duration = Math.max(1, Math.min(365, days ?? ad.requestedDurationDays ?? 30));
    const start = new Date();
    const end = new Date(start.getTime() + duration * 86_400_000);
    const res = onUpdateData((prev) => ({
      ...prev,
      ads: prev.ads.map((item) =>
        item.id === ad.id
          ? {
              ...item,
              status: 'active',
              requestedDurationDays: duration,
              startDate: start.toISOString().slice(0, 10),
              endDate: end.toISOString().slice(0, 10),
            }
          : item
      ),
    }));
    if (res.ok) {
      flashNotice(`تمت الموافقة على الإعلان لمدة ${duration} يوماً.`);
    } else {
      flashNotice(res.error ?? 'تعذر تحديث حالة الإعلان.', true);
    }
  };

  const handleExport = () => {
    const content = exportPlatformBackup(data);
    const blob = new Blob([content], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `knowledge-space-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    flashNotice('تم تصدير نسخة احتياطية من البيانات.');
  };

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      flashNotice('حجم ملف النسخة الاحتياطية كبير جداً (الحد الأقصى 2 ميجابايت).', true);
      e.target.value = '';
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const parsed = parsePlatformBackup(String(reader.result ?? ''));
      if (!parsed) {
        flashNotice('ملف النسخة الاحتياطية غير صالح.', true);
        return;
      }
      const res = onUpdateData(() => parsed);
      if (res.ok) {
        setSettingsDraft(parsed.settings);
        flashNotice('تم استيراد البيانات بنجاح.');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  return (
    <div className="bg-[#F7F8FA] min-h-[80vh]">
      {/* Header */}
      <div className="bg-[#0B192C] text-white border-b border-[#C89B3C]/20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-[#C89B3C]/15 border border-[#C89B3C]/40 flex items-center justify-center text-[#DBB55F]">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h1 className="font-display text-2xl font-bold">لوحة إدارة فضاء المعرفة</h1>
              <p className="text-xs text-slate-300">
                وضع التخزين المحلي الآمن على هذا الجهاز — يمكنك تصدير نسخة احتياطية في أي وقت
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleLock}
              className="inline-flex items-center gap-1.5 px-4 min-h-[42px] rounded-lg border border-white/20 text-xs text-slate-200 hover:bg-white/10 transition-colors cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
              قفل اللوحة
            </button>
          </div>
        </div>

        {/* Scrollable Tabs */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex gap-1 overflow-x-auto pb-0">
          {tabs.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={`px-4 min-h-[44px] text-xs font-semibold whitespace-nowrap shrink-0 border-b-2 transition-colors flex items-center gap-2 cursor-pointer ${
                tab === item.id
                  ? 'border-[#C89B3C] text-[#DBB55F]'
                  : 'border-transparent text-slate-300 hover:text-white'
              }`}
            >
              <span>{item.label}</span>
              {item.badge !== undefined && (
                <span className="px-1.5 py-0.5 rounded bg-[#C89B3C] text-[#0B192C] text-[10px] font-bold tabular-nums">
                  {item.badge}
                </span>
              )}
            </button>
          ))}
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {notice && (
          <div
            role={noticeIsError ? 'alert' : 'status'}
            className={`mb-6 p-3.5 rounded-lg text-sm font-medium animate-soft-fade ${
              noticeIsError
                ? 'bg-red-50 border border-red-200 text-red-800'
                : 'bg-[#0B192C] text-[#F4E3B2]'
            }`}
          >
            {notice}
          </div>
        )}

        {/* OVERVIEW TAB */}
        {tab === 'overview' && (
          <div className="space-y-6">
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              {[
                { label: 'المواد الدراسية', val: data.subjects.length },
                { label: 'الدروس المسجلة', val: data.lessons.length },
                {
                  label: 'المعلمون المعتمدون',
                  val: data.teachers.filter((t) => t.status === 'approved').length,
                },
                { label: 'طلبات معلمين بالانتظار', val: pendingTeachersCount },
                { label: 'طلبات الدروس الجديدة', val: newRequestsCount },
                { label: 'إجمالي طلبات الدروس', val: data.lessonRequests.length },
                { label: 'فيديوهات المعاينة', val: data.previewVideos.length },
                { label: 'إعلانات نشطة الآن', val: activeAdsCount },
              ].map((stat) => (
                <div
                  key={stat.label}
                  className="bg-white rounded-xl border border-[#0B192C]/10 p-5"
                >
                  <p className="text-xs text-[#4A5A6F] mb-2">{stat.label}</p>
                  <p className="font-display text-3xl font-bold text-[#0B192C] tabular-nums">
                    {stat.val}
                  </p>
                </div>
              ))}
            </div>

            <div className="bg-white rounded-xl border border-[#0B192C]/10 p-6 space-y-3">
              <h2 className="font-display text-lg font-bold text-[#0B192C]">
                حالة الربط التقني والنشر المجاني
              </h2>
              <p className="text-sm text-[#4A5A6F] leading-relaxed">
                جميع الأقسام والنماذج والتعديلات تعمل فعلياً داخل هذا المتصفح (LocalStorage) مع حفظ فوري. ولتحويل التخزين إلى سحابة مركزية تستقبل طلبات الطلاب من جميع الهواتف، يمكن ربط المشروع لاحقاً بخطة مجانية في Firebase أو Supabase من خلال تحديث ملف <span dir="ltr" className="font-mono text-xs">src/services/storage.ts</span> دون إعادة تصميم الواجهة.
              </p>
              <div className="flex items-start gap-2 p-3 rounded-lg bg-[#F8F1DF]/60 border border-[#C89B3C]/30 text-xs text-[#0B192C] leading-relaxed">
                <Info className="w-4 h-4 text-[#A37A23] shrink-0 mt-0.5" />
                <span>
                  تنبيه خصوصية: ملف النسخة الاحتياطية JSON يحتوي على بيانات التواصل والطلبات المحفوظة محلياً؛ يرجى حفظه في مكان خاص وعدم مشاركته علناً.
                </span>
              </div>
              <div className="flex flex-wrap gap-3 pt-2">
                <button
                  type="button"
                  onClick={handleExport}
                  className="inline-flex items-center gap-2 px-4 min-h-[42px] rounded-lg bg-[#0B192C] text-white text-xs font-semibold cursor-pointer"
                >
                  <Download className="w-4 h-4 text-[#DBB55F]" />
                  تصدير نسخة احتياطية JSON
                </button>
                <label className="inline-flex items-center gap-2 px-4 min-h-[42px] rounded-lg border border-[#0B192C]/18 text-[#0B192C] text-xs font-semibold cursor-pointer hover:bg-[#F7F8FA]">
                  <Upload className="w-4 h-4 text-[#C89B3C]" />
                  استيراد نسخة احتياطية
                  <input type="file" accept=".json" className="hidden" onChange={handleImport} />
                </label>
              </div>
            </div>
          </div>
        )}

        {/* SUBJECTS TAB */}
        {tab === 'subjects' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <form
              onSubmit={handleAddSubject}
              className="lg:col-span-5 bg-white rounded-xl border border-[#0B192C]/10 p-6 space-y-4 h-fit"
            >
              <h2 className="font-display text-lg font-bold text-[#0B192C] flex items-center gap-2">
                <Plus className="w-4 h-4 text-[#C89B3C]" />
                إضافة مادة جديدة
              </h2>
              <input
                type="text"
                required
                value={subName}
                onChange={(e) => setSubName(e.target.value)}
                placeholder="اسم المادة (مثال: علوم الحاسوب)"
                className="w-full min-h-[44px] px-3.5 rounded-lg border border-[#0B192C]/18 text-sm"
              />
              <input
                type="text"
                value={subEnglish}
                onChange={(e) => setSubEnglish(e.target.value)}
                dir="ltr"
                placeholder="English Name (e.g. Computer Science)"
                className="w-full min-h-[44px] px-3.5 rounded-lg border border-[#0B192C]/18 text-sm"
              />
              <textarea
                rows={2}
                value={subDesc}
                onChange={(e) => setSubDesc(e.target.value)}
                placeholder="وصف مختصر للمادة..."
                className="w-full px-3.5 py-2.5 rounded-lg border border-[#0B192C]/18 text-sm resize-none"
              />
              <div className="grid grid-cols-2 gap-3">
                <select
                  value={subIcon}
                  onChange={(e) => setSubIcon(e.target.value as SubjectIconKey)}
                  className="min-h-[44px] px-3 rounded-lg border border-[#0B192C]/18 bg-white text-sm"
                >
                  {ICON_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
                <input
                  type="url"
                  value={subImage}
                  onChange={(e) => setSubImage(e.target.value)}
                  dir="ltr"
                  placeholder="Image URL (optional)"
                  className="min-h-[44px] px-3 rounded-lg border border-[#0B192C]/18 text-sm"
                />
              </div>
              <button
                type="submit"
                className="w-full min-h-[44px] rounded-lg bg-[#C89B3C] hover:bg-[#DBB55F] text-[#0B192C] font-semibold text-sm cursor-pointer"
              >
                حفظ المادة
              </button>
            </form>

            <div className="lg:col-span-7 space-y-3">
              {data.subjects.map((sub) => (
                <div
                  key={sub.id}
                  className="bg-white rounded-xl border border-[#0B192C]/10 p-4 flex items-center justify-between gap-4"
                >
                  <div>
                    <h3 className="font-display text-base font-bold text-[#0B192C]">
                      {sub.name}{' '}
                      <span className="text-xs font-sans text-[#4A5A6F] font-normal">
                        ({sub.englishName})
                      </span>
                    </h3>
                    <p className="text-xs text-[#4A5A6F] mt-1">{sub.description}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      onUpdateData((prev) => ({
                        ...prev,
                        subjects: prev.subjects.filter((s) => s.id !== sub.id),
                      }));
                      flashNotice('تم حذف المادة.');
                    }}
                    className="p-2.5 text-red-600 hover:bg-red-50 rounded-lg cursor-pointer shrink-0"
                    aria-label={`حذف ${sub.name}`}
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* LESSONS TAB */}
        {tab === 'lessons' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <form
              onSubmit={handleAddLesson}
              className="lg:col-span-5 bg-white rounded-xl border border-[#0B192C]/10 p-6 space-y-4 h-fit"
            >
              <h2 className="font-display text-lg font-bold text-[#0B192C] flex items-center gap-2">
                <Plus className="w-4 h-4 text-[#C89B3C]" />
                إضافة درس جديد
              </h2>
              <select
                value={lesSubjectId}
                onChange={(e) => setLesSubjectId(e.target.value)}
                className="w-full min-h-[44px] px-3 rounded-lg border border-[#0B192C]/18 bg-white text-sm"
              >
                {data.subjects.map((sub) => (
                  <option key={sub.id} value={sub.id}>
                    {sub.name}
                  </option>
                ))}
              </select>
              <input
                type="text"
                required
                value={lesTitle}
                onChange={(e) => setLesTitle(e.target.value)}
                placeholder="عنوان الدرس"
                className="w-full min-h-[44px] px-3.5 rounded-lg border border-[#0B192C]/18 text-sm"
              />
              <div className="grid grid-cols-2 gap-3">
                <select
                  value={lesGrade}
                  onChange={(e) => setLesGrade(e.target.value)}
                  className="min-h-[44px] px-3 rounded-lg border border-[#0B192C]/18 bg-white text-sm"
                >
                  {GRADE_OPTIONS.map((g) => (
                    <option key={g} value={g}>
                      {g}
                    </option>
                  ))}
                </select>
                <input
                  type="number"
                  min="15"
                  max="180"
                  value={lesDuration}
                  onChange={(e) => setLesDuration(e.target.value)}
                  placeholder="المدة بالدقائق"
                  className="min-h-[44px] px-3 rounded-lg border border-[#0B192C]/18 text-sm tabular-nums"
                />
              </div>
              <select
                value={lesTeacherId}
                onChange={(e) => setLesTeacherId(e.target.value)}
                className="w-full min-h-[44px] px-3 rounded-lg border border-[#0B192C]/18 bg-white text-sm"
              >
                <option value="">غير محدد (يُضاف لاحقاً)</option>
                {data.teachers.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.name}
                  </option>
                ))}
              </select>
              <textarea
                rows={2}
                value={lesSummary}
                onChange={(e) => setLesSummary(e.target.value)}
                placeholder="ملخص الدرس..."
                className="w-full px-3.5 py-2.5 rounded-lg border border-[#0B192C]/18 text-sm resize-none"
              />
              <textarea
                rows={2}
                value={lesPoints}
                onChange={(e) => setLesPoints(e.target.value)}
                placeholder="محاور الدرس (كل محور في سطر مستقل)"
                className="w-full px-3.5 py-2.5 rounded-lg border border-[#0B192C]/18 text-sm resize-none"
              />
              <button
                type="submit"
                className="w-full min-h-[44px] rounded-lg bg-[#C89B3C] hover:bg-[#DBB55F] text-[#0B192C] font-semibold text-sm cursor-pointer"
              >
                إضافة الدرس
              </button>
            </form>

            <div className="lg:col-span-7 space-y-3">
              {data.lessons.map((les) => {
                const sub = data.subjects.find((s) => s.id === les.subjectId);
                return (
                  <div
                    key={les.id}
                    className="bg-white rounded-xl border border-[#0B192C]/10 p-4 flex items-center justify-between gap-4"
                  >
                    <div>
                      <p className="text-xs text-[#A37A23]">
                        {sub?.name ?? 'مادة'} · {les.grade} · {les.durationMinutes} دقيقة
                      </p>
                      <h3 className="font-display text-base font-bold text-[#0B192C]">
                        {les.title}
                      </h3>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        onUpdateData((prev) => ({
                          ...prev,
                          lessons: prev.lessons.filter((l) => l.id !== les.id),
                        }));
                        flashNotice('تم حذف الدرس.');
                      }}
                      className="p-2.5 text-red-600 hover:bg-red-50 rounded-lg cursor-pointer shrink-0"
                      aria-label={`حذف ${les.title}`}
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* TEACHERS TAB */}
        {tab === 'teachers' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <form
              onSubmit={handleAddTeacher}
              className="lg:col-span-5 bg-white rounded-xl border border-[#0B192C]/10 p-6 space-y-4 h-fit"
            >
              <h2 className="font-display text-lg font-bold text-[#0B192C] flex items-center gap-2">
                <Plus className="w-4 h-4 text-[#C89B3C]" />
                إضافة معلم معتمد لاحقاً
              </h2>
              <input
                type="text"
                required
                value={tchName}
                onChange={(e) => setTchName(e.target.value)}
                placeholder="اسم المعلم الكامل"
                className="w-full min-h-[44px] px-3.5 rounded-lg border border-[#0B192C]/18 text-sm"
              />
              <input
                type="text"
                required
                value={tchSpecialty}
                onChange={(e) => setTchSpecialty(e.target.value)}
                placeholder="التخصص (مثال: الكيمياء)"
                className="w-full min-h-[44px] px-3.5 rounded-lg border border-[#0B192C]/18 text-sm"
              />
              <input
                type="text"
                value={tchQualification}
                onChange={(e) => setTchQualification(e.target.value)}
                placeholder="المؤهل العلمي"
                className="w-full min-h-[44px] px-3.5 rounded-lg border border-[#0B192C]/18 text-sm"
              />
              <div className="grid grid-cols-2 gap-3">
                <input
                  type="number"
                  min="0"
                  max="60"
                  value={tchYears}
                  onChange={(e) => setTchYears(e.target.value)}
                  placeholder="سنوات الخبرة"
                  className="min-h-[44px] px-3 rounded-lg border border-[#0B192C]/18 text-sm tabular-nums"
                />
                <input
                  type="text"
                  value={tchContact}
                  onChange={(e) => setTchContact(e.target.value)}
                  placeholder="وسيلة التواصل (اختياري)"
                  className="min-h-[44px] px-3 rounded-lg border border-[#0B192C]/18 text-sm"
                />
              </div>
              <div>
                <p className="text-xs font-medium text-[#0B192C] mb-2">المواد المرتبطة</p>
                <div className="flex flex-wrap gap-1.5">
                  {data.subjects.map((sub) => {
                    const active = tchSubjectIds.includes(sub.id);
                    return (
                      <button
                        key={sub.id}
                        type="button"
                        onClick={() =>
                          setTchSubjectIds((prev) =>
                            prev.includes(sub.id)
                              ? prev.filter((id) => id !== sub.id)
                              : [...prev, sub.id]
                          )
                        }
                        className={`px-2.5 py-1 rounded-md text-xs border transition-colors cursor-pointer ${
                          active
                            ? 'bg-[#0B192C] text-white border-[#0B192C]'
                            : 'bg-white text-[#4A5A6F] border-[#0B192C]/15'
                        }`}
                      >
                        {sub.name}
                      </button>
                    );
                  })}
                </div>
              </div>
              <textarea
                rows={2}
                value={tchBio}
                onChange={(e) => setTchBio(e.target.value)}
                placeholder="نبذة تعريفية عن المعلم..."
                className="w-full px-3.5 py-2.5 rounded-lg border border-[#0B192C]/18 text-sm resize-none"
              />
              <button
                type="submit"
                className="w-full min-h-[44px] rounded-lg bg-[#C89B3C] hover:bg-[#DBB55F] text-[#0B192C] font-semibold text-sm cursor-pointer"
              >
                إضافة واعتماد المعلم
              </button>
            </form>

            <div className="lg:col-span-7 space-y-4">
              {data.teachers.length === 0 ? (
                <div className="bg-white rounded-xl border border-[#0B192C]/10 p-10 text-center text-sm text-[#4A5A6F]">
                  لا توجد أسماء معلمين مسجلة حالياً. يمكنك إضافة المعلمين المعتمدين من النموذج المجاور أو انتظار تقديم المعلمين عبر الموقع.
                </div>
              ) : (
                data.teachers.map((t: Teacher) => (
                  <div
                    key={t.id}
                    className="bg-white rounded-xl border border-[#0B192C]/10 p-5 flex flex-col md:flex-row md:items-center justify-between gap-4"
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-3 flex-wrap">
                        <h3 className="font-display text-lg font-bold text-[#0B192C]">{t.name}</h3>
                        <span className="text-xs font-semibold text-[#A37A23]">
                          {t.status === 'approved'
                            ? 'معتمد وظاهر للطلاب'
                            : t.status === 'pending'
                            ? 'بانتظار مراجعة الإدارة'
                            : 'موقوف'}
                        </span>
                      </div>
                  <p className="text-xs text-[#4A5A6F]">
                    {t.specialty} · {t.qualification} · خبرة {t.experienceYears} سنوات · تواصل:{' '}
                    {t.contact}
                  </p>
                  <p className="text-sm text-[#4A5A6F]">{t.bio}</p>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  {t.status !== 'approved' && (
                    <button
                      type="button"
                      onClick={() => {
                        onUpdateData((prev) => ({
                          ...prev,
                          teachers: prev.teachers.map((item) =>
                            item.id === t.id ? { ...item, status: 'approved' } : item
                          ),
                        }));
                        flashNotice(`تم اعتماد المعلم ${t.name}.`);
                      }}
                      className="inline-flex items-center gap-1.5 px-3.5 min-h-[40px] rounded-lg bg-[#0B192C] text-white text-xs font-semibold cursor-pointer"
                    >
                      <Check className="w-3.5 h-3.5 text-[#DBB55F]" />
                      اعتماد
                    </button>
                  )}
                  {t.status === 'approved' && (
                    <button
                      type="button"
                      onClick={() => {
                        onUpdateData((prev) => ({
                          ...prev,
                          teachers: prev.teachers.map((item) =>
                            item.id === t.id ? { ...item, status: 'suspended' } : item
                          ),
                        }));
                        flashNotice(`تم إيقاف ظهور المعلم ${t.name}.`);
                      }}
                      className="inline-flex items-center gap-1.5 px-3.5 min-h-[40px] rounded-lg border border-[#0B192C]/18 text-[#0B192C] text-xs font-medium cursor-pointer"
                    >
                      <Pause className="w-3.5 h-3.5" />
                      إيقاف
                    </button>
                  )}
                      <button
                        type="button"
                        onClick={() => {
                          onUpdateData((prev) => ({
                            ...prev,
                            teachers: prev.teachers.filter((item) => item.id !== t.id),
                          }));
                          flashNotice('تم حذف سجل المعلم.');
                        }}
                        className="p-2.5 text-red-600 hover:bg-red-50 rounded-lg cursor-pointer"
                        aria-label={`حذف ${t.name}`}
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {/* LESSON REQUESTS TAB */}
        {tab === 'requests' && (
          <div className="space-y-4">
            {data.lessonRequests.length === 0 ? (
              <div className="bg-white rounded-xl border border-[#0B192C]/10 p-10 text-center text-sm text-[#4A5A6F]">
                لا توجد طلبات دروس مسجلة حتى الآن. جرّب إرسال طلب من نموذج «اطلب درساً الآن».
              </div>
            ) : (
              data.lessonRequests.map((req) => {
                const replyWa = buildWhatsAppUrl(
                  req.contact,
                  `السلام عليكم ${req.studentName}، بخصوص طلبك في منصة فضاء المعرفة لدرس "${req.lessonTitle}" في مادة ${req.subjectName}.`
                );
                return (
                  <div
                    key={req.id}
                    className="bg-white rounded-xl border border-[#0B192C]/10 p-5 flex flex-col md:flex-row md:items-center justify-between gap-4"
                  >
                    <div className="space-y-1">
                      <p className="text-xs text-[#A37A23]">
                        {req.subjectName} · {req.grade} · {formatArabicDate(req.createdAt)}
                      </p>
                      <h3 className="font-display text-lg font-bold text-[#0B192C]">
                        {req.lessonTitle}
                      </h3>
                      <p className="text-sm text-[#0B192C]">
                        الطالب: {req.studentName} — التواصل: {req.contact}
                      </p>
                      {req.notes && (
                        <p className="text-xs text-[#4A5A6F]">ملاحظات: {req.notes}</p>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      <select
                        value={req.status}
                        onChange={(e) => {
                          const nextStatus = e.target.value as LessonRequestStatus;
                          onUpdateData((prev) => ({
                            ...prev,
                            lessonRequests: prev.lessonRequests.map((r) =>
                              r.id === req.id ? { ...r, status: nextStatus } : r
                            ),
                          }));
                        }}
                        className="min-h-[40px] px-3 rounded-lg border border-[#0B192C]/18 bg-white text-xs font-medium"
                      >
                        {(Object.keys(REQUEST_STATUS_LABELS) as LessonRequestStatus[]).map((st) => (
                          <option key={st} value={st}>
                            {REQUEST_STATUS_LABELS[st]}
                          </option>
                        ))}
                      </select>

                      {replyWa && (
                        <a
                          href={replyWa}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 px-3 min-h-[40px] rounded-lg bg-[#0B192C] text-white text-xs font-semibold"
                        >
                          <MessageCircle className="w-3.5 h-3.5 text-[#DBB55F]" />
                          رد واتساب
                        </a>
                      )}

                      <button
                        type="button"
                        onClick={() => {
                          onUpdateData((prev) => ({
                            ...prev,
                            lessonRequests: prev.lessonRequests.filter((r) => r.id !== req.id),
                          }));
                          flashNotice('تم حذف الطلب.');
                        }}
                        className="p-2.5 text-red-600 hover:bg-red-50 rounded-lg cursor-pointer"
                        aria-label="حذف الطلب"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        )}

        {/* PREVIEW VIDEOS TAB */}
        {tab === 'videos' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <form
              onSubmit={handleAddVideo}
              className="lg:col-span-5 bg-white rounded-xl border border-[#0B192C]/10 p-6 space-y-4 h-fit"
            >
              <h2 className="font-display text-lg font-bold text-[#0B192C] flex items-center gap-2">
                <Plus className="w-4 h-4 text-[#C89B3C]" />
                إضافة فيديو معاينة (YouTube)
              </h2>
              <select
                value={vidSubjectId}
                onChange={(e) => setVidSubjectId(e.target.value)}
                className="w-full min-h-[44px] px-3 rounded-lg border border-[#0B192C]/18 bg-white text-sm"
              >
                {data.subjects.map((sub) => (
                  <option key={sub.id} value={sub.id}>
                    {sub.name}
                  </option>
                ))}
              </select>
              <input
                type="text"
                required
                value={vidTitle}
                onChange={(e) => setVidTitle(e.target.value)}
                placeholder="عنوان الدرس / الفيديو"
                className="w-full min-h-[44px] px-3.5 rounded-lg border border-[#0B192C]/18 text-sm"
              />
              <div className="grid grid-cols-2 gap-3">
                <select
                  value={vidGrade}
                  onChange={(e) => setVidGrade(e.target.value)}
                  className="min-h-[44px] px-3 rounded-lg border border-[#0B192C]/18 bg-white text-sm"
                >
                  {GRADE_OPTIONS.map((g) => (
                    <option key={g} value={g}>
                      {g}
                    </option>
                  ))}
                </select>
                <input
                  type="text"
                  value={vidDuration}
                  onChange={(e) => setVidDuration(e.target.value)}
                  placeholder="المدة (0:45)"
                  className="min-h-[44px] px-3 rounded-lg border border-[#0B192C]/18 text-sm tabular-nums"
                />
              </div>
              <input
                type="text"
                value={vidTeacherName}
                onChange={(e) => setVidTeacherName(e.target.value)}
                placeholder="اسم المعلم"
                className="w-full min-h-[44px] px-3.5 rounded-lg border border-[#0B192C]/18 text-sm"
              />
              <input
                type="url"
                value={vidYoutube}
                onChange={(e) => setVidYoutube(e.target.value)}
                dir="ltr"
                placeholder="https://www.youtube.com/watch?v=..."
                className="w-full min-h-[44px] px-3.5 rounded-lg border border-[#0B192C]/18 text-sm"
              />
              <button
                type="submit"
                className="w-full min-h-[44px] rounded-lg bg-[#C89B3C] hover:bg-[#DBB55F] text-[#0B192C] font-semibold text-sm cursor-pointer"
              >
                إضافة فيديو المعاينة
              </button>
            </form>

            <div className="lg:col-span-7 space-y-3">
              {data.previewVideos.map((vid) => {
                const sub = data.subjects.find((s) => s.id === vid.subjectId);
                return (
                  <div
                    key={vid.id}
                    className="bg-white rounded-xl border border-[#0B192C]/10 p-4 space-y-3"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="text-xs text-[#A37A23]">
                          {sub?.name ?? 'مادة'} · {vid.grade} · {vid.durationLabel}
                        </p>
                        <h3 className="font-display text-base font-bold text-[#0B192C]">
                          {vid.title}
                        </h3>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          onUpdateData((prev) => ({
                            ...prev,
                            previewVideos: prev.previewVideos.filter((v) => v.id !== vid.id),
                          }));
                          flashNotice('تم حذف الفيديو.');
                        }}
                        className="p-2 text-red-600 hover:bg-red-50 rounded-lg cursor-pointer shrink-0"
                        aria-label={`حذف ${vid.title}`}
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                    <input
                      type="url"
                      dir="ltr"
                      maxLength={300}
                      value={vid.youtubeUrl}
                      onChange={(e) => {
                        const val = e.target.value;
                        onUpdateData((prev) => ({
                          ...prev,
                          previewVideos: prev.previewVideos.map((item) =>
                            item.id === vid.id ? { ...item, youtubeUrl: val } : item
                          ),
                        }));
                      }}
                      onBlur={(e) => {
                        const val = e.target.value.trim();
                        if (val && !extractYouTubeId(val)) {
                          flashNotice('رابط YouTube غير صالح. لن يتم تشغيله حتى يُصحح.', true);
                        }
                      }}
                      placeholder="الصق رابط YouTube الحقيقي هنا..."
                      className={`w-full min-h-[40px] px-3 rounded-lg border text-xs ${
                        vid.youtubeUrl.trim() && !extractYouTubeId(vid.youtubeUrl)
                          ? 'border-red-400 bg-red-50/40'
                          : 'border-[#0B192C]/15'
                      }`}
                    />
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* ADS TAB */}
        {tab === 'ads' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <form
              onSubmit={handleAddAd}
              className="lg:col-span-5 bg-white rounded-xl border border-[#0B192C]/10 p-6 space-y-4 h-fit"
            >
              <h2 className="font-display text-lg font-bold text-[#0B192C] flex items-center gap-2">
                <Plus className="w-4 h-4 text-[#C89B3C]" />
                إضافة إعلان مباشرة (الصفحة الرئيسية)
              </h2>
              <input
                type="text"
                required
                value={adAdv}
                onChange={(e) => setAdAdv(e.target.value)}
                placeholder="اسم المعلن"
                className="w-full min-h-[44px] px-3.5 rounded-lg border border-[#0B192C]/18 text-sm"
              />
              <input
                type="text"
                required
                value={adTitle}
                onChange={(e) => setAdTitle(e.target.value)}
                placeholder="عنوان الإعلان"
                className="w-full min-h-[44px] px-3.5 rounded-lg border border-[#0B192C]/18 text-sm"
              />
              <textarea
                rows={2}
                value={adDesc}
                onChange={(e) => setAdDesc(e.target.value)}
                placeholder="وصف مختصر..."
                className="w-full px-3.5 py-2.5 rounded-lg border border-[#0B192C]/18 text-sm resize-none"
              />
              <input
                type="url"
                dir="ltr"
                value={adLink}
                onChange={(e) => setAdLink(e.target.value)}
                placeholder="Target URL (https://...)"
                className="w-full min-h-[44px] px-3.5 rounded-lg border border-[#0B192C]/18 text-sm"
              />
              <div className="grid grid-cols-2 gap-3">
                <input
                  type="url"
                  dir="ltr"
                  value={adImg}
                  onChange={(e) => setAdImg(e.target.value)}
                  placeholder="Image URL (optional)"
                  className="min-h-[44px] px-3 rounded-lg border border-[#0B192C]/18 text-sm"
                />
                <input
                  type="number"
                  min="1"
                  max="365"
                  value={adDays}
                  onChange={(e) => setAdDays(e.target.value)}
                  placeholder="المدة بالأيام"
                  className="min-h-[44px] px-3 rounded-lg border border-[#0B192C]/18 text-sm tabular-nums"
                />
              </div>
              <button
                type="submit"
                className="w-full min-h-[44px] rounded-lg bg-[#C89B3C] hover:bg-[#DBB55F] text-[#0B192C] font-semibold text-sm cursor-pointer"
              >
                نشر الإعلان
              </button>
            </form>

            <div className="lg:col-span-7 space-y-4">
              {data.ads.length === 0 ? (
                <div className="bg-white rounded-xl border border-[#0B192C]/10 p-10 text-center text-sm text-[#4A5A6F]">
                  لا توجد إعلانات مضافة أو طلبات إعلانات حالياً.
                </div>
              ) : (
                data.ads.map((ad) => (
                  <div
                    key={ad.id}
                    className="bg-white rounded-xl border border-[#0B192C]/10 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  >
                    <div className="space-y-1">
                      <p className="text-xs text-[#A37A23]">
                        {ad.advertiserName} · المدة: {ad.requestedDurationDays} يوماً ·{' '}
                        {ad.status === 'active'
                          ? 'نشط في الرئيسية'
                          : ad.status === 'pending'
                          ? 'بانتظار الموافقة'
                          : 'موقوف'}
                      </p>
                      <h3 className="font-display text-base font-bold text-[#0B192C]">
                        {ad.title}
                      </h3>
                      <p className="text-xs text-[#4A5A6F]">{ad.description}</p>
                      {ad.endDate && (
                        <p className="text-[11px] text-[#4A5A6F] tabular-nums">
                          ينتهي في: {ad.endDate}
                        </p>
                      )}
                    </div>
                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      {ad.status !== 'active' ? (
                        <button
                          type="button"
                          onClick={() => handleApproveAd(ad)}
                          className="inline-flex items-center gap-1.5 px-3 min-h-[38px] rounded-lg bg-[#0B192C] text-white text-xs font-semibold cursor-pointer"
                        >
                          <Play className="w-3.5 h-3.5 text-[#DBB55F]" />
                          تفعيل ونشر
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => {
                            onUpdateData((prev) => ({
                              ...prev,
                              ads: prev.ads.map((a) =>
                                a.id === ad.id ? { ...a, status: 'paused' } : a
                              ),
                            }));
                            flashNotice('تم إيقاف الإعلان مؤقتاً.');
                          }}
                          className="inline-flex items-center gap-1.5 px-3 min-h-[38px] rounded-lg border border-[#0B192C]/18 text-[#0B192C] text-xs font-medium cursor-pointer"
                        >
                          <Pause className="w-3.5 h-3.5" />
                          إيقاف
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => {
                          onUpdateData((prev) => ({
                            ...prev,
                            ads: prev.ads.filter((a) => a.id !== ad.id),
                          }));
                          flashNotice('تم حذف الإعلان.');
                        }}
                        className="p-2 text-red-600 hover:bg-red-50 rounded-lg cursor-pointer"
                        aria-label="حذف الإعلان"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {/* SETTINGS TAB */}
        {tab === 'settings' && (
          <div className="max-w-3xl bg-white rounded-xl border border-[#0B192C]/10 p-6 sm:p-8 space-y-5">
            <h2 className="font-display text-xl font-bold text-[#0B192C]">
              التحكم في محتوى الصفحة الرئيسية وبيانات التواصل
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-[#0B192C] mb-1">اسم المنصة</label>
                <input
                  type="text"
                  value={settingsDraft.platformName}
                  onChange={(e) =>
                    setSettingsDraft((s) => ({ ...s, platformName: e.target.value }))
                  }
                  className="w-full min-h-[42px] px-3 rounded-lg border border-[#0B192C]/18 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#0B192C] mb-1">
                  رقم واتساب (بالرمز الدولي دون +)
                </label>
                <input
                  type="text"
                  dir="ltr"
                  value={settingsDraft.whatsappNumber}
                  onChange={(e) =>
                    setSettingsDraft((s) => ({ ...s, whatsappNumber: e.target.value }))
                  }
                  placeholder="9665XXXXXXXX"
                  className="w-full min-h-[42px] px-3 rounded-lg border border-[#0B192C]/18 text-sm tabular-nums"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#0B192C] mb-1">
                رابط قناة واتساب الرسمية
              </label>
              <input
                type="url"
                dir="ltr"
                value={settingsDraft.whatsappChannelUrl}
                onChange={(e) =>
                  setSettingsDraft((s) => ({ ...s, whatsappChannelUrl: e.target.value }))
                }
                placeholder="https://whatsapp.com/channel/..."
                className="w-full min-h-[42px] px-3 rounded-lg border border-[#0B192C]/18 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#0B192C] mb-1">
                البريد الإلكتروني الرسمي
              </label>
              <input
                type="email"
                dir="ltr"
                value={settingsDraft.contactEmail}
                onChange={(e) =>
                  setSettingsDraft((s) => ({ ...s, contactEmail: e.target.value }))
                }
                className="w-full min-h-[42px] px-3 rounded-lg border border-[#0B192C]/18 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#0B192C] mb-1">
                الشعار التسويقي الرئيسي
              </label>
              <input
                type="text"
                value={settingsDraft.slogan}
                onChange={(e) => setSettingsDraft((s) => ({ ...s, slogan: e.target.value }))}
                className="w-full min-h-[42px] px-3 rounded-lg border border-[#0B192C]/18 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#0B192C] mb-1">
                الوصف الترحيبي بالواجهة الرئيسية
              </label>
              <textarea
                rows={3}
                value={settingsDraft.heroDescription}
                onChange={(e) =>
                  setSettingsDraft((s) => ({ ...s, heroDescription: e.target.value }))
                }
                className="w-full px-3 py-2.5 rounded-lg border border-[#0B192C]/18 text-sm resize-none"
              />
            </div>

            <div className="space-y-2.5 pt-2 border-t border-[#0B192C]/10">
              <p className="text-sm font-semibold text-[#0B192C]">الأقسام الظاهرة في الرئيسية</p>
              <label className="flex items-center gap-2.5 text-sm cursor-pointer">
                <input
                  type="checkbox"
                  checked={settingsDraft.showPreviewVideosSection}
                  onChange={(e) =>
                    setSettingsDraft((s) => ({ ...s, showPreviewVideosSection: e.target.checked }))
                  }
                />
                إظهار قسم فيديوهات المعاينة القصيرة
              </label>
              <label className="flex items-center gap-2.5 text-sm cursor-pointer">
                <input
                  type="checkbox"
                  checked={settingsDraft.showTeachersSection}
                  onChange={(e) =>
                    setSettingsDraft((s) => ({ ...s, showTeachersSection: e.target.checked }))
                  }
                />
                إظهار قسم المعلمين المعتمدين
              </label>
              <label className="flex items-center gap-2.5 text-sm cursor-pointer">
                <input
                  type="checkbox"
                  checked={settingsDraft.showAdsSection}
                  onChange={(e) =>
                    setSettingsDraft((s) => ({ ...s, showAdsSection: e.target.checked }))
                  }
                />
                إظهار مساحة الإعلانات المدفوعة (في الصفحة الرئيسية فقط)
              </label>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-[#0B192C]/10">
              <button
                type="button"
                onClick={() => {
                  const channelUrl = settingsDraft.whatsappChannelUrl.trim();
                  if (channelUrl && !isSafeHttpUrl(channelUrl)) {
                    flashNotice('رابط قناة واتساب غير صالح. يرجى استخدام رابط يبدأ بـ https://.', true);
                    return;
                  }
                  const emailVal = settingsDraft.contactEmail.trim();
                  if (emailVal && !isValidEmail(emailVal)) {
                    flashNotice('صيغة البريد الإلكتروني غير صحيحة.', true);
                    return;
                  }
                  const cleanedSettings: SiteSettings = {
                    ...settingsDraft,
                    whatsappChannelUrl: channelUrl,
                    contactEmail: emailVal,
                    whatsappNumber: settingsDraft.whatsappNumber.replace(/[^\d+]/g, ''),
                  };
                  const res = onUpdateData((prev) => ({
                    ...prev,
                    settings: cleanedSettings,
                  }));
                  if (res.ok) {
                    setSettingsDraft(cleanedSettings);
                    flashNotice('تم حفظ إعدادات الصفحة الرئيسية والتواصل.');
                  } else {
                    flashNotice(res.error ?? 'تعذر حفظ الإعدادات.', true);
                  }
                }}
                className="px-7 min-h-[46px] rounded-lg bg-[#C89B3C] hover:bg-[#DBB55F] text-[#0B192C] text-sm font-semibold cursor-pointer"
              >
                حفظ التغييرات
              </button>

              {confirmReset ? (
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      onResetData();
                      setConfirmReset(false);
                      flashNotice('تمت استعادة البيانات الافتراضية.');
                    }}
                    className="px-4 min-h-[42px] rounded-lg bg-red-600 text-white text-xs font-semibold cursor-pointer"
                  >
                    تأكيد الاستعادة
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmReset(false)}
                    className="px-3 min-h-[42px] rounded-lg text-xs text-[#4A5A6F] hover:bg-[#F7F8FA] cursor-pointer"
                  >
                    إلغاء
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setConfirmReset(true)}
                  className="inline-flex items-center gap-1.5 px-4 min-h-[42px] rounded-lg text-xs text-red-700 hover:bg-red-50 cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  استعادة البيانات الافتراضية
                </button>
              )}
            </div>

            <form
              onSubmit={async (e) => {
                e.preventDefault();
                if (newAdminCode !== confirmNewAdminCode) {
                  flashNotice('تأكيد رمز الإدارة الجديد غير مطابق.', true);
                  return;
                }
                const res = await changeAdminPasscode(currentAdminCode, newAdminCode);
                if (!res.ok) {
                  flashNotice(res.error ?? 'تعذر تغيير رمز الإدارة.', true);
                  return;
                }
                setCurrentAdminCode('');
                setNewAdminCode('');
                setConfirmNewAdminCode('');
                flashNotice('تم تحديث رمز دخول الإدارة بنجاح.');
              }}
              className="pt-6 border-t border-[#0B192C]/10 space-y-4"
            >
              <h3 className="font-display text-lg font-bold text-[#0B192C]">
                تغيير رمز دخول الإدارة
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <input
                  type="password"
                  required
                  maxLength={128}
                  autoComplete="current-password"
                  value={currentAdminCode}
                  onChange={(e) => setCurrentAdminCode(e.target.value)}
                  placeholder="الرمز الحالي"
                  className="min-h-[42px] px-3 rounded-lg border border-[#0B192C]/18 text-sm"
                />
                <input
                  type="password"
                  required
                  maxLength={128}
                  autoComplete="new-password"
                  value={newAdminCode}
                  onChange={(e) => setNewAdminCode(e.target.value)}
                  placeholder="الرمز الجديد (6+ أحرف)"
                  className="min-h-[42px] px-3 rounded-lg border border-[#0B192C]/18 text-sm"
                />
                <input
                  type="password"
                  required
                  maxLength={128}
                  autoComplete="new-password"
                  value={confirmNewAdminCode}
                  onChange={(e) => setConfirmNewAdminCode(e.target.value)}
                  placeholder="تأكيد الرمز الجديد"
                  className="min-h-[42px] px-3 rounded-lg border border-[#0B192C]/18 text-sm"
                />
              </div>
              <button
                type="submit"
                className="px-5 min-h-[42px] rounded-lg bg-[#0B192C] hover:bg-[#1A3558] text-white text-xs font-semibold cursor-pointer"
              >
                تحديث رمز الإدارة
              </button>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}
