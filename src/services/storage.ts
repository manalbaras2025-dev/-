import { INITIAL_PLATFORM_DATA } from '../data/seedData';
import type {
  AdItem,
  Lesson,
  LessonRequest,
  PlatformData,
  PreviewVideo,
  SiteSettings,
  Subject,
  Teacher,
  UserAccount,
  UserRole,
} from '../types';
import { extractYouTubeId, isSafeHttpUrl, isValidEmail } from '../utils/youtube';

const DATA_KEY = 'ks_platform_data_v1';
const SESSION_KEY = 'ks_user_session_v1';
const ADMIN_HASH_KEY = 'ks_admin_passcode_hash_v1';
const ADMIN_SESSION_KEY = 'ks_admin_session_v1';

const MAX_BACKUP_BYTES = 2 * 1024 * 1024; // 2 MB

export interface ActiveUserSession {
  userId: string;
  name: string;
  contact: string;
  role: UserRole;
  teacherId?: string;
}

/**
 * تشفير رمز المرور باستخدام SHA-256 عبر Web Crypto API دون تخزين كلمات مرور نصية
 */
export async function hashSecret(input: string): Promise<string> {
  const normalized = `ks-salt-v1:${input.trim()}`;
  if (typeof crypto !== 'undefined' && crypto.subtle) {
    const encoded = new TextEncoder().encode(normalized);
    const buffer = await crypto.subtle.digest('SHA-256', encoded);
    return Array.from(new Uint8Array(buffer))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  }
  // Fallback deterministic non-plaintext digest for environments without SubtleCrypto
  let hash = 2166136261;
  for (let i = 0; i < normalized.length; i += 1) {
    hash ^= normalized.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return `fallback-${(hash >>> 0).toString(16)}`;
}

const LEGACY_DEMO_TEACHER_IDS = new Set(['t-1', 't-2', 't-3', 't-4']);
const LEGACY_DEMO_TEACHER_NAMES = new Set([
  'د. طارق المنصور',
  'أ. نورة العتيبي',
  'أ. سامر الحسين',
  'د. ريم الخالدي',
]);

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function asString(value: unknown, fallback = '', maxLen = 2000): string {
  if (typeof value !== 'string') return fallback;
  return value.slice(0, maxLen);
}

function asSafeUrl(value: unknown): string {
  if (typeof value !== 'string') return '';
  const trimmed = value.trim();
  return isSafeHttpUrl(trimmed) ? trimmed : '';
}

function sanitizeSettings(raw: unknown): SiteSettings {
  const defaults = INITIAL_PLATFORM_DATA.settings;
  if (!isRecord(raw)) return { ...defaults };

  const rawChannel = typeof raw.whatsappChannelUrl === 'string' ? raw.whatsappChannelUrl.trim() : '';
  const rawEmail = typeof raw.contactEmail === 'string' ? raw.contactEmail.trim() : '';

  return {
    platformName: asString(raw.platformName, defaults.platformName, 120) || defaults.platformName,
    platformEnglishName:
      asString(raw.platformEnglishName, defaults.platformEnglishName, 120) ||
      defaults.platformEnglishName,
    slogan: asString(raw.slogan, defaults.slogan, 240) || defaults.slogan,
    heroDescription: asString(raw.heroDescription, defaults.heroDescription, 600),
    aboutMission: asString(raw.aboutMission, defaults.aboutMission, 1000),
    aboutVision: asString(raw.aboutVision, defaults.aboutVision, 1000),
    whatsappNumber: asString(raw.whatsappNumber, defaults.whatsappNumber, 24).replace(/[^\d+]/g, ''),
    whatsappChannelUrl: rawChannel && isSafeHttpUrl(rawChannel) ? rawChannel : defaults.whatsappChannelUrl,
    contactEmail: rawEmail ? (isValidEmail(rawEmail) ? rawEmail : '') : defaults.contactEmail,
    socialNote: asString(raw.socialNote, defaults.socialNote, 300),
    showTeachersSection:
      typeof raw.showTeachersSection === 'boolean'
        ? raw.showTeachersSection
        : defaults.showTeachersSection,
    showAdsSection:
      typeof raw.showAdsSection === 'boolean' ? raw.showAdsSection : defaults.showAdsSection,
    showPreviewVideosSection:
      typeof raw.showPreviewVideosSection === 'boolean'
        ? raw.showPreviewVideosSection
        : defaults.showPreviewVideosSection,
  };
}

function sanitizeSubjects(raw: unknown): Subject[] | null {
  if (!Array.isArray(raw)) return null;
  const result: Subject[] = [];
  for (const item of raw) {
    if (!isRecord(item)) continue;
    const id = asString(item.id, '', 80).trim();
    const name = asString(item.name, '', 120).trim();
    if (!id || !name) continue;
    const image = asSafeUrl(item.image);
    const validIcons = new Set(['flask', 'dna', 'atom', 'compass', 'book', 'globe', 'cpu', 'pen']);
    const icon = typeof item.icon === 'string' && validIcons.has(item.icon) ? item.icon : 'book';
    result.push({
      id,
      name,
      englishName: asString(item.englishName, name, 120) || name,
      description: asString(item.description, '', 500),
      grades: Array.isArray(item.grades)
        ? item.grades.filter((g): g is string => typeof g === 'string' && g.trim().length > 0).slice(0, 20)
        : ['الأول الثانوي', 'الثاني الثانوي', 'الثالث الثانوي'],
      icon: icon as Subject['icon'],
      image: image || undefined,
      featured: Boolean(item.featured),
      order: typeof item.order === 'number' && Number.isFinite(item.order) ? item.order : result.length + 1,
    });
  }
  return result;
}

function sanitizeLessons(raw: unknown): Lesson[] | null {
  if (!Array.isArray(raw)) return null;
  const result: Lesson[] = [];
  for (const item of raw) {
    if (!isRecord(item)) continue;
    const id = asString(item.id, '', 80).trim();
    const subjectId = asString(item.subjectId, '', 80).trim();
    const title = asString(item.title, '', 200).trim();
    if (!id || !subjectId || !title) continue;
    result.push({
      id,
      subjectId,
      title,
      grade: asString(item.grade, '', 80),
      summary: asString(item.summary, '', 600),
      durationMinutes:
        typeof item.durationMinutes === 'number' && Number.isFinite(item.durationMinutes)
          ? Math.max(10, Math.min(300, Math.round(item.durationMinutes)))
          : 60,
      teacherId: asString(item.teacherId, '', 80),
      keyPoints: Array.isArray(item.keyPoints)
        ? item.keyPoints
            .filter((p): p is string => typeof p === 'string' && p.trim().length > 0)
            .map((p) => p.slice(0, 240))
            .slice(0, 20)
        : [],
    });
  }
  return result;
}

function sanitizeTeachers(raw: unknown): Teacher[] {
  if (!Array.isArray(raw)) return [];
  const validStatuses = new Set(['pending', 'approved', 'suspended']);
  const result: Teacher[] = [];
  for (const item of raw) {
    if (!isRecord(item)) continue;
    const id = asString(item.id, '', 80).trim();
    const name = asString(item.name, '', 120).trim();
    if (!id || !name) continue;
    const status =
      typeof item.status === 'string' && validStatuses.has(item.status) ? item.status : 'pending';
    result.push({
      id,
      name,
      contact: asString(item.contact, '', 160),
      specialty: asString(item.specialty, '', 120),
      subjectIds: Array.isArray(item.subjectIds)
        ? item.subjectIds.filter((s): s is string => typeof s === 'string').slice(0, 30)
        : [],
      qualification: asString(item.qualification, '', 160),
      experienceYears:
        typeof item.experienceYears === 'number' && Number.isFinite(item.experienceYears)
          ? Math.max(0, Math.min(70, Math.round(item.experienceYears)))
          : 0,
      experienceSummary: asString(item.experienceSummary, '', 300),
      bio: asString(item.bio, '', 600),
      status: status as Teacher['status'],
      createdAt: asString(item.createdAt, new Date().toISOString(), 40),
    });
  }
  return result;
}

function sanitizeVideos(raw: unknown): PreviewVideo[] {
  if (!Array.isArray(raw)) return [];
  const result: PreviewVideo[] = [];
  for (const item of raw) {
    if (!isRecord(item)) continue;
    const id = asString(item.id, '', 80).trim();
    const subjectId = asString(item.subjectId, '', 80).trim();
    const title = asString(item.title, '', 200).trim();
    if (!id || !subjectId || !title) continue;
    const rawYt = asString(item.youtubeUrl, '', 300).trim();
    const safeYt = rawYt && extractYouTubeId(rawYt) ? rawYt : '';
    const thumb = asSafeUrl(item.thumbnail);
    result.push({
      id,
      subjectId,
      lessonId: asString(item.lessonId, '', 80) || undefined,
      title,
      grade: asString(item.grade, '', 80),
      durationLabel: asString(item.durationLabel, '0:45', 20) || '0:45',
      youtubeUrl: safeYt,
      thumbnail: thumb || undefined,
      teacherName: asString(item.teacherName, '', 120),
      featured: Boolean(item.featured),
    });
  }
  return result;
}

function sanitizeLessonRequests(raw: unknown): LessonRequest[] {
  if (!Array.isArray(raw)) return [];
  const validStatuses = new Set(['new', 'contacted', 'scheduled', 'completed', 'archived']);
  const result: LessonRequest[] = [];
  for (const item of raw) {
    if (!isRecord(item)) continue;
    const id = asString(item.id, '', 80).trim();
    const studentName = asString(item.studentName, '', 120).trim();
    if (!id || !studentName) continue;
    const status =
      typeof item.status === 'string' && validStatuses.has(item.status) ? item.status : 'new';
    result.push({
      id,
      studentName,
      contact: asString(item.contact, '', 160),
      grade: asString(item.grade, '', 80),
      subjectId: asString(item.subjectId, '', 80),
      subjectName: asString(item.subjectName, '', 120),
      lessonTitle: asString(item.lessonTitle, '', 200),
      notes: asString(item.notes, '', 800),
      status: status as LessonRequest['status'],
      createdAt: asString(item.createdAt, new Date().toISOString(), 40),
    });
  }
  return result;
}

function sanitizeAds(raw: unknown): AdItem[] {
  if (!Array.isArray(raw)) return [];
  const validStatuses = new Set(['pending', 'active', 'paused', 'expired']);
  const result: AdItem[] = [];
  for (const item of raw) {
    if (!isRecord(item)) continue;
    const id = asString(item.id, '', 80).trim();
    const title = asString(item.title, '', 160).trim();
    if (!id || !title) continue;
    const status =
      typeof item.status === 'string' && validStatuses.has(item.status) ? item.status : 'pending';
    result.push({
      id,
      advertiserName: asString(item.advertiserName, '', 120),
      contact: asString(item.contact, '', 160),
      title,
      description: asString(item.description, '', 500),
      imageUrl: asSafeUrl(item.imageUrl) || undefined,
      targetUrl: asSafeUrl(item.targetUrl),
      requestedDurationDays:
        typeof item.requestedDurationDays === 'number' && Number.isFinite(item.requestedDurationDays)
          ? Math.max(1, Math.min(365, Math.round(item.requestedDurationDays)))
          : 30,
      status: status as AdItem['status'],
      startDate: asString(item.startDate, '', 40) || undefined,
      endDate: asString(item.endDate, '', 40) || undefined,
      createdAt: asString(item.createdAt, new Date().toISOString(), 40),
    });
  }
  return result;
}

function sanitizeUsers(raw: unknown): UserAccount[] {
  if (!Array.isArray(raw)) return [];
  const result: UserAccount[] = [];
  for (const item of raw) {
    if (!isRecord(item)) continue;
    const id = asString(item.id, '', 80).trim();
    const contact = asString(item.contact, '', 160).trim();
    const passwordHash = asString(item.passwordHash, '', 128).trim();
    if (!id || !contact || !passwordHash) continue;
    const role: UserRole = item.role === 'teacher' ? 'teacher' : 'student';
    result.push({
      id,
      name: asString(item.name, '', 120),
      contact,
      role,
      passwordHash,
      teacherId: asString(item.teacherId, '', 80) || undefined,
      createdAt: asString(item.createdAt, new Date().toISOString(), 40),
    });
  }
  return result;
}

function stripLegacyDemoTeachers(
  teachers: Teacher[],
  lessons: Lesson[],
  videos: PreviewVideo[],
  needsCleanup: boolean
) {
  if (!needsCleanup) return { teachers, lessons, videos };
  return {
    teachers: teachers.filter((t) => !LEGACY_DEMO_TEACHER_IDS.has(t.id)),
    lessons: lessons.map((l) =>
      LEGACY_DEMO_TEACHER_IDS.has(l.teacherId) ? { ...l, teacherId: '' } : l
    ),
    videos: videos.map((v) =>
      LEGACY_DEMO_TEACHER_NAMES.has(v.teacherName) ? { ...v, teacherName: '' } : v
    ),
  };
}

export function loadPlatformData(): PlatformData {
  try {
    const raw = window.localStorage.getItem(DATA_KEY);
    if (!raw) return structuredClone(INITIAL_PLATFORM_DATA);
    const parsed = JSON.parse(raw) as unknown;
    if (!isRecord(parsed)) return structuredClone(INITIAL_PLATFORM_DATA);

    const version = typeof parsed.version === 'number' ? parsed.version : 1;
    const needsTeacherCleanup = version < 2;

    const subjects = sanitizeSubjects(parsed.subjects) ?? INITIAL_PLATFORM_DATA.subjects;
    const rawLessons = sanitizeLessons(parsed.lessons) ?? INITIAL_PLATFORM_DATA.lessons;
    const rawTeachers = sanitizeTeachers(parsed.teachers);
    const rawVideos = Array.isArray(parsed.previewVideos)
      ? sanitizeVideos(parsed.previewVideos)
      : INITIAL_PLATFORM_DATA.previewVideos;

    const cleaned = stripLegacyDemoTeachers(rawTeachers, rawLessons, rawVideos, needsTeacherCleanup);

    const data: PlatformData = {
      version: INITIAL_PLATFORM_DATA.version,
      subjects,
      lessons: cleaned.lessons,
      teachers: cleaned.teachers,
      previewVideos: cleaned.videos,
      lessonRequests: sanitizeLessonRequests(parsed.lessonRequests),
      ads: sanitizeAds(parsed.ads),
      users: sanitizeUsers(parsed.users),
      settings: sanitizeSettings(parsed.settings),
    };

    if (needsTeacherCleanup) {
      savePlatformData(data);
    }
    return data;
  } catch {
    return structuredClone(INITIAL_PLATFORM_DATA);
  }
}

export function savePlatformData(data: PlatformData): { ok: boolean; error?: string } {
  try {
    window.localStorage.setItem(DATA_KEY, JSON.stringify(data));
    return { ok: true };
  } catch (err) {
    const message =
      err instanceof Error && err.name === 'QuotaExceededError'
        ? 'تم تجاوز المساحة التخزينية المحلية للمتصفح. يرجى حذف بعض الإعلانات أو استخدام روابط صور بدلاً من رفع ملفات كبيرة.'
        : 'تعذر حفظ البيانات في هذا المتصفح. يرجى التأكد من تفعيل التخزين المحلي.';
    return { ok: false, error: message };
  }
}

export function resetPlatformData(): PlatformData {
  const fresh = structuredClone(INITIAL_PLATFORM_DATA);
  savePlatformData(fresh);
  return fresh;
}

export function loadUserSession(): ActiveUserSession | null {
  try {
    const raw = window.localStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as unknown;
    if (!isRecord(parsed)) return null;
    const userId = asString(parsed.userId, '', 80).trim();
    const name = asString(parsed.name, '', 120).trim();
    const contact = asString(parsed.contact, '', 160).trim();
    const role: UserRole | null =
      parsed.role === 'teacher' ? 'teacher' : parsed.role === 'student' ? 'student' : null;
    if (!userId || !name || !role) return null;
    return {
      userId,
      name,
      contact,
      role,
      teacherId: asString(parsed.teacherId, '', 80) || undefined,
    };
  } catch {
    return null;
  }
}

export function saveUserSession(session: ActiveUserSession | null): void {
  try {
    if (!session) {
      window.localStorage.removeItem(SESSION_KEY);
    } else {
      window.localStorage.setItem(SESSION_KEY, JSON.stringify(session));
    }
  } catch {
    // Ignore storage write errors on private mode gracefully
  }
}

export function hasAdminPasscodeConfigured(): boolean {
  try {
    return Boolean(window.localStorage.getItem(ADMIN_HASH_KEY));
  } catch {
    return false;
  }
}

export async function configureAdminPasscode(passcode: string): Promise<boolean> {
  try {
    const hashed = await hashSecret(passcode);
    window.localStorage.setItem(ADMIN_HASH_KEY, hashed);
    window.sessionStorage.setItem(ADMIN_SESSION_KEY, hashed);
    return true;
  } catch {
    return false;
  }
}

export async function verifyAdminPasscode(passcode: string): Promise<boolean> {
  try {
    const stored = window.localStorage.getItem(ADMIN_HASH_KEY);
    if (!stored) return false;
    const hashed = await hashSecret(passcode);
    if (hashed === stored) {
      window.sessionStorage.setItem(ADMIN_SESSION_KEY, hashed);
      return true;
    }
    return false;
  } catch {
    return false;
  }
}

export async function changeAdminPasscode(
  currentPasscode: string,
  newPasscode: string
): Promise<{ ok: boolean; error?: string }> {
  try {
    const stored = window.localStorage.getItem(ADMIN_HASH_KEY);
    if (!stored) {
      return { ok: false, error: 'لم يتم إعداد رمز إدارة مسبقاً.' };
    }
    const currentHash = await hashSecret(currentPasscode);
    if (currentHash !== stored) {
      return { ok: false, error: 'رمز الإدارة الحالي غير صحيح.' };
    }
    if (newPasscode.trim().length < 6) {
      return { ok: false, error: 'يجب أن يتكون الرمز الجديد من 6 أحرف أو أرقام على الأقل.' };
    }
    const nextHash = await hashSecret(newPasscode);
    window.localStorage.setItem(ADMIN_HASH_KEY, nextHash);
    window.sessionStorage.setItem(ADMIN_SESSION_KEY, nextHash);
    return { ok: true };
  } catch {
    return { ok: false, error: 'تعذر تحديث رمز الإدارة في هذا المتصفح.' };
  }
}

export function isAdminSessionUnlocked(): boolean {
  try {
    const stored = window.localStorage.getItem(ADMIN_HASH_KEY);
    const active = window.sessionStorage.getItem(ADMIN_SESSION_KEY);
    return Boolean(stored && active && stored === active);
  } catch {
    return false;
  }
}

export function lockAdminSession(): void {
  try {
    window.sessionStorage.removeItem(ADMIN_SESSION_KEY);
  } catch {
    // ignore
  }
}

export function exportPlatformBackup(data: PlatformData): string {
  const safeCopy = {
    ...data,
    exportedAt: new Date().toISOString(),
  };
  return JSON.stringify(safeCopy, null, 2);
}

export function parsePlatformBackup(jsonText: string): PlatformData | null {
  try {
    if (!jsonText || jsonText.length > MAX_BACKUP_BYTES) {
      return null;
    }
    const parsed = JSON.parse(jsonText) as unknown;
    if (!isRecord(parsed)) return null;

    const subjects = sanitizeSubjects(parsed.subjects);
    const lessons = sanitizeLessons(parsed.lessons);
    if (!subjects || !lessons) return null;

    const version = typeof parsed.version === 'number' ? parsed.version : 1;
    const cleaned = stripLegacyDemoTeachers(
      sanitizeTeachers(parsed.teachers),
      lessons,
      sanitizeVideos(parsed.previewVideos),
      version < 2
    );

    return {
      version: INITIAL_PLATFORM_DATA.version,
      subjects,
      lessons: cleaned.lessons,
      teachers: cleaned.teachers,
      previewVideos: cleaned.videos,
      lessonRequests: sanitizeLessonRequests(parsed.lessonRequests),
      ads: sanitizeAds(parsed.ads),
      users: sanitizeUsers(parsed.users),
      settings: sanitizeSettings(parsed.settings),
    };
  } catch {
    return null;
  }
}
