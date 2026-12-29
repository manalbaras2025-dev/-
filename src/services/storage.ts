import { INITIAL_PLATFORM_DATA } from '../data/seedData';
import type { PlatformData, UserRole } from '../types';

const DATA_KEY = 'ks_platform_data_v1';
const SESSION_KEY = 'ks_user_session_v1';
const ADMIN_HASH_KEY = 'ks_admin_passcode_hash_v1';
const ADMIN_SESSION_KEY = 'ks_admin_session_v1';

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

export function loadPlatformData(): PlatformData {
  try {
    const raw = window.localStorage.getItem(DATA_KEY);
    if (!raw) return structuredClone(INITIAL_PLATFORM_DATA);
    const parsed = JSON.parse(raw) as Partial<PlatformData>;
    const version = parsed.version ?? 1;
    const rawTeachers = Array.isArray(parsed.teachers) ? parsed.teachers : [];
    const rawLessons = Array.isArray(parsed.lessons)
      ? parsed.lessons
      : INITIAL_PLATFORM_DATA.lessons;
    const rawVideos = Array.isArray(parsed.previewVideos)
      ? parsed.previewVideos
      : INITIAL_PLATFORM_DATA.previewVideos;

    const needsTeacherCleanup = version < 2;
    const cleanedTeachers = needsTeacherCleanup
      ? rawTeachers.filter((t) => !LEGACY_DEMO_TEACHER_IDS.has(t.id))
      : rawTeachers;
    const cleanedLessons = needsTeacherCleanup
      ? rawLessons.map((l) =>
          LEGACY_DEMO_TEACHER_IDS.has(l.teacherId) ? { ...l, teacherId: '' } : l
        )
      : rawLessons;
    const cleanedVideos = needsTeacherCleanup
      ? rawVideos.map((v) =>
          LEGACY_DEMO_TEACHER_NAMES.has(v.teacherName) ? { ...v, teacherName: '' } : v
        )
      : rawVideos;

    const data: PlatformData = {
      version: INITIAL_PLATFORM_DATA.version,
      subjects: Array.isArray(parsed.subjects) ? parsed.subjects : INITIAL_PLATFORM_DATA.subjects,
      lessons: cleanedLessons,
      teachers: cleanedTeachers,
      previewVideos: cleanedVideos,
      lessonRequests: Array.isArray(parsed.lessonRequests) ? parsed.lessonRequests : [],
      ads: Array.isArray(parsed.ads) ? parsed.ads : [],
      users: Array.isArray(parsed.users) ? parsed.users : [],
      settings: {
        ...INITIAL_PLATFORM_DATA.settings,
        ...(parsed.settings ?? {}),
      },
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
    return JSON.parse(raw) as ActiveUserSession;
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
    const parsed = JSON.parse(jsonText) as Partial<PlatformData>;
    if (!Array.isArray(parsed.subjects) || !Array.isArray(parsed.lessons)) {
      return null;
    }
    return {
      version: parsed.version ?? 1,
      subjects: parsed.subjects,
      lessons: parsed.lessons,
      teachers: Array.isArray(parsed.teachers) ? parsed.teachers : [],
      previewVideos: Array.isArray(parsed.previewVideos) ? parsed.previewVideos : [],
      lessonRequests: Array.isArray(parsed.lessonRequests) ? parsed.lessonRequests : [],
      ads: Array.isArray(parsed.ads) ? parsed.ads : [],
      users: Array.isArray(parsed.users) ? parsed.users : [],
      settings: {
        ...INITIAL_PLATFORM_DATA.settings,
        ...(parsed.settings ?? {}),
      },
    };
  } catch {
    return null;
  }
}
