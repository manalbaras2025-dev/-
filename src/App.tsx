import { useCallback, useEffect, useRef, useState } from 'react';
import type {
  AdItem,
  AppView,
  LessonRequest,
  PlatformData,
  PreviewVideo,
  Teacher,
  UserAccount,
  UserRole,
} from './types';
import {
  loadPlatformData,
  loadUserSession,
  resetPlatformData,
  savePlatformData,
  saveUserSession,
  type ActiveUserSession,
} from './services/storage';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { HomePage } from './components/HomePage';
import { SubjectsDirectoryPage, SubjectDetailPage } from './components/SubjectPage';
import { AboutPage, TeachersPage, VideosPage } from './components/DirectoryPages';
import { VideoModal } from './components/VideoModal';
import { LessonRequestModal } from './components/LessonRequestModal';
import { AdRequestModal } from './components/AdRequestModal';
import { AuthModal } from './components/AuthModal';
import { AdminDashboard } from './components/AdminDashboard';

function parseHashToView(hash: string): AppView {
  const clean = hash.replace(/^#\/?/, '').trim();
  if (!clean || clean === 'home') return { page: 'home' };
  if (clean === 'subjects') return { page: 'subjects' };
  if (clean.startsWith('subject/')) {
    const rawId = clean.slice('subject/'.length);
    try {
      const subjectId = decodeURIComponent(rawId);
      if (subjectId) return { page: 'subject', subjectId };
    } catch {
      return { page: 'subjects' };
    }
  }
  if (clean === 'teachers') return { page: 'teachers' };
  if (clean === 'videos') return { page: 'videos' };
  if (clean === 'about') return { page: 'about' };
  if (clean === 'admin') return { page: 'admin' };
  return { page: 'home' };
}

function viewToHash(view: AppView): string {
  switch (view.page) {
    case 'home':
      return '#/';
    case 'subjects':
      return '#/subjects';
    case 'subject':
      return `#/subject/${encodeURIComponent(view.subjectId)}`;
    case 'teachers':
      return '#/teachers';
    case 'videos':
      return '#/videos';
    case 'about':
      return '#/about';
    case 'admin':
      return '#/admin';
  }
}

export default function App() {
  const [data, setData] = useState<PlatformData>(() => loadPlatformData());
  const dataRef = useRef<PlatformData>(data);
  dataRef.current = data;
  const [userSession, setUserSession] = useState<ActiveUserSession | null>(() =>
    loadUserSession()
  );
  const [currentView, setCurrentView] = useState<AppView>(() =>
    typeof window !== 'undefined' ? parseHashToView(window.location.hash) : { page: 'home' }
  );

  // Modals state
  const [activeVideo, setActiveVideo] = useState<PreviewVideo | null>(null);
  const [lessonModal, setLessonModal] = useState<{
    open: boolean;
    subjectId?: string;
    lessonTitle?: string;
    grade?: string;
  }>({ open: false });
  const [adModalOpen, setAdModalOpen] = useState(false);
  const [authModal, setAuthModal] = useState<{
    open: boolean;
    mode: 'login' | 'register';
    role: UserRole;
  }>({ open: false, mode: 'login', role: 'student' });

  useEffect(() => {
    const onHashChange = () => {
      setCurrentView(parseHashToView(window.location.hash));
      window.scrollTo({ top: 0, behavior: 'smooth' });
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const navigate = useCallback((view: AppView) => {
    setCurrentView(view);
    const nextHash = viewToHash(view);
    if (window.location.hash !== nextHash) {
      window.location.hash = nextHash;
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const updateData = useCallback((updater: (prev: PlatformData) => PlatformData) => {
    const next = updater(dataRef.current);
    const result = savePlatformData(next);
    if (result.ok) {
      dataRef.current = next;
      setData(next);
    }
    return result;
  }, []);

  const handleResetData = useCallback(() => {
    const fresh = resetPlatformData();
    dataRef.current = fresh;
    setData(fresh);
  }, []);

  const handleOpenRequestLesson = useCallback(
    (subjectId?: string, lessonTitle?: string, grade?: string) => {
      setLessonModal({
        open: true,
        subjectId,
        lessonTitle,
        grade,
      });
    },
    []
  );

  const handleOpenAuth = useCallback((mode: 'login' | 'register', role: UserRole = 'student') => {
    setAuthModal({ open: true, mode, role });
  }, []);

  const handleLoginSuccess = useCallback((session: ActiveUserSession) => {
    setUserSession(session);
    saveUserSession(session);
  }, []);

  const handleLogout = useCallback(() => {
    setUserSession(null);
    saveUserSession(null);
  }, []);

  const handleLessonRequestSubmit = useCallback(
    (request: LessonRequest) =>
      updateData((prev) => ({
        ...prev,
        lessonRequests: [request, ...prev.lessonRequests],
      })),
    [updateData]
  );

  const handleAdRequestSubmit = useCallback(
    (ad: AdItem) =>
      updateData((prev) => ({
        ...prev,
        ads: [ad, ...prev.ads],
      })),
    [updateData]
  );

  const handleRegisterStudent = useCallback(
    (user: UserAccount) =>
      updateData((prev) => ({
        ...prev,
        users: [...prev.users, user],
      })),
    [updateData]
  );

  const handleRegisterTeacher = useCallback(
    (user: UserAccount, teacherApp: Teacher) =>
      updateData((prev) => ({
        ...prev,
        users: [...prev.users, user],
        teachers: [teacherApp, ...prev.teachers],
      })),
    [updateData]
  );

  const activeSubject =
    currentView.page === 'subject'
      ? data.subjects.find((s) => s.id === currentView.subjectId)
      : undefined;

  useEffect(() => {
    const base = `${data.settings.platformName} | ${data.settings.platformEnglishName}`;
    switch (currentView.page) {
      case 'home':
        document.title = base;
        break;
      case 'subjects':
        document.title = `المواد الدراسية | ${data.settings.platformName}`;
        break;
      case 'subject':
        document.title = activeSubject
          ? `${activeSubject.name} | ${data.settings.platformName}`
          : `المواد الدراسية | ${data.settings.platformName}`;
        break;
      case 'teachers':
        document.title = `المعلمون المعتمدون | ${data.settings.platformName}`;
        break;
      case 'videos':
        document.title = `فيديوهات المعاينة | ${data.settings.platformName}`;
        break;
      case 'about':
        document.title = `عن المنصة | ${data.settings.platformName}`;
        break;
      case 'admin':
        document.title = `لوحة الإدارة | ${data.settings.platformName}`;
        break;
    }
  }, [currentView, activeSubject, data.settings.platformName, data.settings.platformEnglishName]);

  const videoSubject = activeVideo
    ? data.subjects.find((s) => s.id === activeVideo.subjectId)
    : undefined;
  const videoLesson = activeVideo?.lessonId
    ? data.lessons.find((l) => l.id === activeVideo.lessonId)
    : undefined;

  return (
    <div className="min-h-screen flex flex-col bg-[#F7F8FA] text-[#0B192C]">
      <Navbar
        currentView={currentView}
        platformName={data.settings.platformName}
        userSession={userSession}
        onNavigate={navigate}
        onOpenAuth={handleOpenAuth}
        onLogout={handleLogout}
      />

      <main className="flex-1">
        {currentView.page === 'home' && (
          <HomePage
            data={data}
            onNavigate={navigate}
            onOpenRequestLesson={handleOpenRequestLesson}
            onOpenJoinTeacher={() => handleOpenAuth('register', 'teacher')}
            onOpenAdRequest={() => setAdModalOpen(true)}
            onPlayVideo={setActiveVideo}
          />
        )}

        {currentView.page === 'subjects' && (
          <SubjectsDirectoryPage
            data={data}
            onNavigate={navigate}
            onOpenRequestLesson={(subId) => handleOpenRequestLesson(subId)}
          />
        )}

        {currentView.page === 'subject' &&
          (activeSubject ? (
            <SubjectDetailPage
              subject={activeSubject}
              data={data}
              onNavigate={navigate}
              onOpenRequestLesson={handleOpenRequestLesson}
              onPlayVideo={setActiveVideo}
            />
          ) : (
            <SubjectsDirectoryPage
              data={data}
              onNavigate={navigate}
              onOpenRequestLesson={(subId) => handleOpenRequestLesson(subId)}
            />
          ))}

        {currentView.page === 'teachers' && (
          <TeachersPage
            data={data}
            onOpenRequestLesson={(subId) => handleOpenRequestLesson(subId)}
            onOpenJoinTeacher={() => handleOpenAuth('register', 'teacher')}
          />
        )}

        {currentView.page === 'videos' && (
          <VideosPage
            data={data}
            onPlayVideo={setActiveVideo}
            onOpenRequestLesson={handleOpenRequestLesson}
          />
        )}

        {currentView.page === 'about' && (
          <AboutPage
            data={data}
            onNavigate={navigate}
            onOpenRequestLesson={() => handleOpenRequestLesson()}
            onOpenJoinTeacher={() => handleOpenAuth('register', 'teacher')}
          />
        )}

        {currentView.page === 'admin' && (
          <AdminDashboard
            data={data}
            onUpdateData={updateData}
            onResetData={handleResetData}
            onGoHome={() => navigate({ page: 'home' })}
          />
        )}
      </main>

      <Footer
        settings={data.settings}
        onNavigate={navigate}
        onOpenRequestLesson={() => handleOpenRequestLesson()}
        onOpenJoinTeacher={() => handleOpenAuth('register', 'teacher')}
        onOpenAdRequest={() => setAdModalOpen(true)}
      />

      {/* Interactive Modals */}
      <VideoModal
        video={activeVideo}
        subject={videoSubject}
        lesson={videoLesson}
        onClose={() => setActiveVideo(null)}
        onRequestFullLesson={(subId, title, grade) =>
          handleOpenRequestLesson(subId, title, grade)
        }
      />

      <LessonRequestModal
        open={lessonModal.open}
        subjects={data.subjects}
        whatsappNumber={data.settings.whatsappNumber}
        initialSubjectId={lessonModal.subjectId}
        initialLessonTitle={lessonModal.lessonTitle}
        initialGrade={lessonModal.grade}
        defaultStudentName={userSession?.role === 'student' ? userSession.name : ''}
        defaultContact={userSession?.contact ?? ''}
        onClose={() => setLessonModal({ open: false })}
        onSubmit={handleLessonRequestSubmit}
      />

      <AdRequestModal
        open={adModalOpen}
        onClose={() => setAdModalOpen(false)}
        onSubmit={handleAdRequestSubmit}
      />

      <AuthModal
        open={authModal.open}
        initialMode={authModal.mode}
        initialRole={authModal.role}
        subjects={data.subjects}
        existingUsers={data.users}
        onClose={() => setAuthModal((prev) => ({ ...prev, open: false }))}
        onLoginSuccess={handleLoginSuccess}
        onRegisterStudent={handleRegisterStudent}
        onRegisterTeacher={handleRegisterTeacher}
      />
    </div>
  );
}
