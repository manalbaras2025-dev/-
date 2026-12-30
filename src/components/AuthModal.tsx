import { useEffect, useState } from 'react';
import { X, AlertCircle, CheckCircle2, Info } from 'lucide-react';
import type { Subject, Teacher, UserAccount, UserRole } from '../types';
import { hashSecret, type ActiveUserSession } from '../services/storage';
import { generateId, isValidContact } from '../utils/youtube';

interface AuthModalProps {
  open: boolean;
  initialMode: 'login' | 'register';
  initialRole: UserRole;
  subjects: Subject[];
  existingUsers: UserAccount[];
  onClose: () => void;
  onLoginSuccess: (session: ActiveUserSession) => void;
  onRegisterStudent: (user: UserAccount) => { ok: boolean; error?: string };
  onRegisterTeacher: (
    user: UserAccount,
    teacherApplication: Teacher
  ) => { ok: boolean; error?: string };
}

export function AuthModal({
  open,
  initialMode,
  initialRole,
  subjects,
  existingUsers,
  onClose,
  onLoginSuccess,
  onRegisterStudent,
  onRegisterTeacher,
}: AuthModalProps) {
  const [mode, setMode] = useState<'login' | 'register'>(initialMode);
  const [role, setRole] = useState<UserRole>(initialRole);
  const [name, setName] = useState('');
  const [contact, setContact] = useState('');
  const [password, setPassword] = useState('');

  // Teacher fields
  const [specialty, setSpecialty] = useState('');
  const [selectedSubjectIds, setSelectedSubjectIds] = useState<string[]>([]);
  const [qualification, setQualification] = useState('');
  const [experienceYears, setExperienceYears] = useState('3');
  const [experienceSummary, setExperienceSummary] = useState('');
  const [bio, setBio] = useState('');

  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [teacherSubmitted, setTeacherSubmitted] = useState(false);

  useEffect(() => {
    if (open) {
      setMode(initialMode);
      setRole(initialRole);
      setName('');
      setContact('');
      setPassword('');
      setSpecialty('');
      setSelectedSubjectIds(subjects[0] ? [subjects[0].id] : []);
      setQualification('');
      setExperienceYears('3');
      setExperienceSummary('');
      setBio('');
      setError('');
      setTeacherSubmitted(false);
    }
  }, [open, initialMode, initialRole, subjects]);

  useEffect(() => {
    if (!open) return;
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [open, onClose]);

  if (!open) return null;

  const toggleSubject = (id: string) => {
    setSelectedSubjectIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    const trimmedContact = contact.trim().toLowerCase();
    if (!isValidContact(trimmedContact)) {
      setError('يرجى إدخال رقم هاتف أو بريد إلكتروني صحيح.');
      return;
    }
    if (password.length < 6) {
      setError('يجب أن تتكون كلمة المرور من 6 أحرف على الأقل.');
      return;
    }

    setBusy(true);
    try {
      const passwordHash = await hashSecret(password);

      if (mode === 'login') {
        const match = existingUsers.find(
          (u) => u.contact.toLowerCase() === trimmedContact && u.passwordHash === passwordHash
        );
        if (!match) {
          setError('بيانات الدخول غير صحيحة أو لم يتم إنشاء حساب بهذا الرقم/البريد على هذا الجهاز.');
          return;
        }
        onLoginSuccess({
          userId: match.id,
          name: match.name,
          contact: match.contact,
          role: match.role,
          teacherId: match.teacherId,
        });
        onClose();
        return;
      }

      // Register mode
      if (name.trim().length < 2) {
        setError('يرجى إدخال الاسم الكامل.');
        return;
      }
      if (existingUsers.some((u) => u.contact.toLowerCase() === trimmedContact)) {
        setError('هذا البريد أو رقم الهاتف مسجل مسبقاً. يرجى تسجيل الدخول.');
        return;
      }

      if (role === 'student') {
        const user: UserAccount = {
          id: generateId('usr'),
          name: name.trim(),
          contact: trimmedContact,
          role: 'student',
          passwordHash,
          createdAt: new Date().toISOString(),
        };
        const res = onRegisterStudent(user);
        if (!res.ok) {
          setError(res.error ?? 'تعذر إنشاء الحساب.');
          return;
        }
        onLoginSuccess({
          userId: user.id,
          name: user.name,
          contact: user.contact,
          role: 'student',
        });
        onClose();
        return;
      }

      // Teacher registration (pending approval)
      if (specialty.trim().length < 2) {
        setError('يرجى تحديد التخصص العلمي.');
        return;
      }
      if (qualification.trim().length < 3) {
        setError('يرجى كتابة المؤهل العلمي.');
        return;
      }
      if (bio.trim().length < 10) {
        setError('يرجى كتابة نبذة تعريفية موجزة (10 أحرف على الأقل).');
        return;
      }

      const teacherId = generateId('tch');
      const teacherApp: Teacher = {
        id: teacherId,
        name: name.trim(),
        contact: trimmedContact,
        specialty: specialty.trim(),
        subjectIds: selectedSubjectIds,
        qualification: qualification.trim(),
        experienceYears: Math.max(0, Number(experienceYears) || 0),
        experienceSummary:
          experienceSummary.trim() || `${Math.max(0, Number(experienceYears) || 0)} سنوات خبرة في التدريس.`,
        bio: bio.trim(),
        status: 'pending',
        createdAt: new Date().toISOString(),
      };
      const user: UserAccount = {
        id: generateId('usr'),
        name: name.trim(),
        contact: trimmedContact,
        role: 'teacher',
        passwordHash,
        teacherId,
        createdAt: new Date().toISOString(),
      };

      const res = onRegisterTeacher(user, teacherApp);
      if (!res.ok) {
        setError(res.error ?? 'تعذر إرسال طلب الانضمام.');
        return;
      }
      onLoginSuccess({
        userId: user.id,
        name: user.name,
        contact: user.contact,
        role: 'teacher',
        teacherId,
      });
      setTeacherSubmitted(true);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#06101E]/80 backdrop-blur-sm p-3 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="auth-modal-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-xl bg-white rounded-2xl border border-[#0B192C]/12 shadow-2xl max-h-[92vh] overflow-y-auto animate-soft-fade"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-4 px-6 py-4 bg-[#0B192C] text-white">
          <h2 id="auth-modal-title" className="font-display text-xl font-bold">
            {mode === 'login'
              ? 'تسجيل الدخول'
              : role === 'teacher'
              ? 'التقديم للانضمام معلماً'
              : 'إنشاء حساب طالب جديد'}
          </h2>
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
          {teacherSubmitted ? (
            <div className="text-center py-4 space-y-4">
              <div className="w-14 h-14 rounded-full bg-emerald-50 text-emerald-700 flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-8 h-8" />
              </div>
              <h3 className="font-display text-2xl font-bold text-[#0B192C]">
                تم إرسال طلب الانضمام للمراجعة
              </h3>
              <p className="text-sm text-[#4A5A6F] leading-relaxed max-w-md mx-auto">
                شكراً لتقديمك في فضاء المعرفة. لن يظهر اسمك ضمن قائمة المعلمين المعتمدين إلا بعد مراجعة الإدارة وموافقتها من لوحة التحكم.
              </p>
              <button
                type="button"
                onClick={onClose}
                className="px-7 min-h-[46px] rounded-lg bg-[#0B192C] text-white text-sm font-semibold cursor-pointer"
              >
                حسناً
              </button>
            </div>
          ) : (
            <>
              {/* Mode Switch */}
              <div className="grid grid-cols-2 gap-1 p-1 bg-[#F7F8FA] rounded-lg mb-5">
                <button
                  type="button"
                  onClick={() => {
                    setMode('login');
                    setError('');
                  }}
                  className={`min-h-[40px] rounded-md text-sm font-semibold transition-colors cursor-pointer ${
                    mode === 'login' ? 'bg-white text-[#0B192C] shadow-sm' : 'text-[#4A5A6F]'
                  }`}
                >
                  تسجيل الدخول
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMode('register');
                    setError('');
                  }}
                  className={`min-h-[40px] rounded-md text-sm font-semibold transition-colors cursor-pointer ${
                    mode === 'register' ? 'bg-white text-[#0B192C] shadow-sm' : 'text-[#4A5A6F]'
                  }`}
                >
                  حساب جديد
                </button>
              </div>

              {/* Honest local auth notice */}
              <div className="flex items-start gap-2 p-3 mb-5 rounded-lg bg-[#F8F1DF]/60 border border-[#C89B3C]/30 text-xs text-[#0B192C] leading-relaxed">
                <Info className="w-4 h-4 text-[#A37A23] shrink-0 mt-0.5" />
                <span>
                  يعمل التسجيل حالياً بوضع الحفظ المحلي المشفّر على هذا الجهاز لأن إعداد المصادقة السحابية (Firebase) لم يُفعّل بعد. لا تُحفظ كلمات المرور بنص صريح.
                </span>
              </div>

              {mode === 'register' && (
                <div className="grid grid-cols-2 gap-2.5 mb-5">
                  <button
                    type="button"
                    onClick={() => setRole('student')}
                    className={`min-h-[42px] rounded-lg border text-sm font-semibold transition-colors cursor-pointer ${
                      role === 'student'
                        ? 'border-[#C89B3C] bg-[#0B192C] text-white'
                        : 'border-[#0B192C]/15 text-[#4A5A6F]'
                    }`}
                  >
                    حساب طالب
                  </button>
                  <button
                    type="button"
                    onClick={() => setRole('teacher')}
                    className={`min-h-[42px] rounded-lg border text-sm font-semibold transition-colors cursor-pointer ${
                      role === 'teacher'
                        ? 'border-[#C89B3C] bg-[#0B192C] text-white'
                        : 'border-[#0B192C]/15 text-[#4A5A6F]'
                    }`}
                  >
                    طلب انضمام معلم
                  </button>
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-4" noValidate>
                {error && (
                  <div className="flex items-start gap-2 p-3 rounded-lg bg-red-50 border border-red-200 text-red-800 text-sm">
                    <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
                    <span>{error}</span>
                  </div>
                )}

                {mode === 'register' && (
                  <div>
                    <label className="block text-sm font-medium text-[#0B192C] mb-1.5">
                      الاسم الكامل <span className="text-red-600">*</span>
                    </label>
                    <input
                      type="text"
                      maxLength={120}
                      autoComplete="name"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="الاسم الكامل"
                      className="w-full min-h-[44px] px-3.5 rounded-lg border border-[#0B192C]/18 text-sm focus:border-[#C89B3C] focus:outline-none"
                    />
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-[#0B192C] mb-1.5">
                      البريد الإلكتروني أو رقم الهاتف <span className="text-red-600">*</span>
                    </label>
                    <input
                      type="text"
                      maxLength={160}
                      autoComplete="username"
                      value={contact}
                      onChange={(e) => setContact(e.target.value)}
                      placeholder="email@example.com أو 05XXXXXXXX"
                      className="w-full min-h-[44px] px-3.5 rounded-lg border border-[#0B192C]/18 text-sm focus:border-[#C89B3C] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-[#0B192C] mb-1.5">
                      كلمة المرور <span className="text-red-600">*</span>
                    </label>
                    <input
                      type="password"
                      maxLength={128}
                      autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="6 أحرف على الأقل"
                      className="w-full min-h-[44px] px-3.5 rounded-lg border border-[#0B192C]/18 text-sm focus:border-[#C89B3C] focus:outline-none"
                    />
                  </div>
                </div>

                {mode === 'register' && role === 'teacher' && (
                  <div className="space-y-4 pt-3 border-t border-[#0B192C]/10">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-[#0B192C] mb-1.5">
                          التخصص <span className="text-red-600">*</span>
                        </label>
                        <input
                          type="text"
                          maxLength={120}
                          value={specialty}
                          onChange={(e) => setSpecialty(e.target.value)}
                          placeholder="مثال: الكيمياء التحليلية"
                          className="w-full min-h-[44px] px-3.5 rounded-lg border border-[#0B192C]/18 text-sm focus:border-[#C89B3C] focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-[#0B192C] mb-1.5">
                          المؤهل العلمي <span className="text-red-600">*</span>
                        </label>
                        <input
                          type="text"
                          maxLength={160}
                          value={qualification}
                          onChange={(e) => setQualification(e.target.value)}
                          placeholder="مثال: ماجستير في الكيمياء"
                          className="w-full min-h-[44px] px-3.5 rounded-lg border border-[#0B192C]/18 text-sm focus:border-[#C89B3C] focus:outline-none"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-[#0B192C] mb-1.5">
                          سنوات الخبرة
                        </label>
                        <input
                          type="number"
                          min="0"
                          max="60"
                          value={experienceYears}
                          onChange={(e) => setExperienceYears(e.target.value)}
                          className="w-full min-h-[44px] px-3.5 rounded-lg border border-[#0B192C]/18 text-sm tabular-nums focus:border-[#C89B3C] focus:outline-none"
                        />
                      </div>
                      <div className="sm:col-span-2">
                        <label className="block text-sm font-medium text-[#0B192C] mb-1.5">
                          ملخص الخبرات
                        </label>
                        <input
                          type="text"
                          maxLength={300}
                          value={experienceSummary}
                          onChange={(e) => setExperienceSummary(e.target.value)}
                          placeholder="المدارس أو المراحل التي درّستها..."
                          className="w-full min-h-[44px] px-3.5 rounded-lg border border-[#0B192C]/18 text-sm focus:border-[#C89B3C] focus:outline-none"
                        />
                      </div>
                    </div>

                    <div>
                      <p className="text-sm font-medium text-[#0B192C] mb-2">
                        المواد التي ترغب بتدريسها
                      </p>
                      <div className="flex flex-wrap gap-2">
                        {subjects.map((sub) => {
                          const active = selectedSubjectIds.includes(sub.id);
                          return (
                            <button
                              key={sub.id}
                              type="button"
                              onClick={() => toggleSubject(sub.id)}
                              className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors cursor-pointer ${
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

                    <div>
                      <label className="block text-sm font-medium text-[#0B192C] mb-1.5">
                        نبذة تعريفية <span className="text-red-600">*</span>
                      </label>
                      <textarea
                        rows={3}
                        maxLength={600}
                        value={bio}
                        onChange={(e) => setBio(e.target.value)}
                        placeholder="عرّف الطلاب بأسلوبك في الشرح والتأسيس..."
                        className="w-full px-3.5 py-2.5 rounded-lg border border-[#0B192C]/18 text-sm focus:border-[#C89B3C] focus:outline-none resize-none"
                      />
                    </div>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={busy}
                  className="w-full min-h-[48px] rounded-lg bg-[#C89B3C] hover:bg-[#DBB55F] disabled:opacity-60 text-[#0B192C] text-sm font-semibold transition-colors cursor-pointer"
                >
                  {busy
                    ? 'جارٍ التحقق...'
                    : mode === 'login'
                    ? 'دخول'
                    : role === 'teacher'
                    ? 'إرسال طلب الانضمام للمراجعة'
                    : 'إنشاء حساب الطالب'}
                </button>
              </form>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
