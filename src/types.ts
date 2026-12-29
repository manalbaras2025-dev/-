export type SubjectIconKey =
  | 'flask'
  | 'dna'
  | 'atom'
  | 'compass'
  | 'book'
  | 'globe'
  | 'cpu'
  | 'pen';

export interface Subject {
  id: string;
  name: string;
  englishName: string;
  description: string;
  grades: string[];
  icon: SubjectIconKey;
  image?: string;
  featured: boolean;
  order: number;
}

export interface Lesson {
  id: string;
  subjectId: string;
  title: string;
  grade: string;
  summary: string;
  durationMinutes: number;
  teacherId: string;
  youtubeUrl?: string;
  keyPoints: string[];
}

export type TeacherStatus = 'approved' | 'pending' | 'suspended';

export interface Teacher {
  id: string;
  name: string;
  contact: string;
  specialty: string;
  subjectIds: string[];
  qualification: string;
  experienceYears: number;
  experienceSummary: string;
  bio: string;
  status: TeacherStatus;
  createdAt: string;
}

export interface PreviewVideo {
  id: string;
  subjectId: string;
  lessonId?: string;
  title: string;
  grade: string;
  durationLabel: string;
  youtubeUrl: string;
  thumbnail?: string;
  teacherName: string;
  featured: boolean;
}

export type LessonRequestStatus = 'new' | 'contacted' | 'scheduled' | 'completed' | 'archived';

export interface LessonRequest {
  id: string;
  studentName: string;
  contact: string;
  grade: string;
  subjectId: string;
  subjectName: string;
  lessonTitle: string;
  notes: string;
  status: LessonRequestStatus;
  createdAt: string;
}

export type AdStatus = 'pending' | 'active' | 'paused' | 'expired';

export interface AdItem {
  id: string;
  advertiserName: string;
  contact: string;
  title: string;
  description: string;
  imageUrl?: string;
  targetUrl: string;
  requestedDurationDays: number;
  status: AdStatus;
  startDate?: string;
  endDate?: string;
  createdAt: string;
}

export type UserRole = 'student' | 'teacher';

export interface UserAccount {
  id: string;
  name: string;
  contact: string;
  role: UserRole;
  passwordHash: string;
  teacherId?: string;
  createdAt: string;
}

export interface SiteSettings {
  platformName: string;
  platformEnglishName: string;
  slogan: string;
  heroDescription: string;
  aboutMission: string;
  aboutVision: string;
  whatsappNumber: string;
  whatsappChannelUrl: string;
  contactEmail: string;
  socialNote: string;
  showAdsSection: boolean;
  showPreviewVideosSection: boolean;
  showTeachersSection: boolean;
}

export interface PlatformData {
  version: number;
  subjects: Subject[];
  lessons: Lesson[];
  teachers: Teacher[];
  previewVideos: PreviewVideo[];
  lessonRequests: LessonRequest[];
  ads: AdItem[];
  users: UserAccount[];
  settings: SiteSettings;
}

export type AppView =
  | { page: 'home' }
  | { page: 'subjects' }
  | { page: 'subject'; subjectId: string }
  | { page: 'teachers' }
  | { page: 'videos' }
  | { page: 'about' }
  | { page: 'admin' };
