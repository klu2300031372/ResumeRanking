import { useCallback, useEffect, useState } from 'react';
import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  sendEmailVerification,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updateProfile,
  type User as FirebaseUser,
} from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import {
  BarChart3,
  Layers,
  LayoutDashboard,
  LogOut,
  Menu,
  Shield,
  Trophy,
  Upload,
  User as UserIcon,
  X,
} from 'lucide-react';
import { AdminDashboard } from './components/AdminDashboard';
import { AnalysisDetailView } from './components/AnalysisDetailView';
import { AnalyticsPage } from './components/AnalyticsPage';
import { AuthPages } from './components/AuthPages';
import { CvUploadPage } from './components/CvUploadPage';
import { ErrorBoundary } from './components/ErrorBoundary';
import { LandingPage } from './components/LandingPage';
import { ProfilePage } from './components/ProfilePage';
import { RankingsPage } from './components/RankingsPage';
import { SpecializationsPage } from './components/SpecializationsPage';
import { StudentDashboard } from './components/StudentDashboard';
import {
  DEMO_COHORT_RANKINGS,
  DEMO_RESUMES,
  DEMO_STUDENTS,
  DEFAULT_SPECIALIZATIONS,
} from './data/seedData';
import {
  ADMIN_EMAIL,
  auth,
  db,
  googleProvider,
  handleFirestoreError,
  OperationType,
  testFirestoreConnection,
} from './firebase';
import type {
  AppPage,
  CandidateRanking,
  EvaluationWeights,
  ResumeAnalysis,
  Specialization,
  StudentSummary,
  UserProfile,
} from './types';
import { DEFAULT_WEIGHTS, sanitizeId } from './utils/scoring';

function tsToIso(value: unknown): string {
  if (value instanceof Timestamp) return value.toDate().toISOString();
  if (typeof value === 'string') return value;
  return new Date().toISOString();
}

function getInitialPage(): AppPage {
  const params = new URLSearchParams(window.location.search);
  if (params.get('autostart') === '1') return 'dashboard';
  const path = window.location.pathname;
  if (path === '/login') return 'login';
  if (path === '/register') return 'register';
  if (path === '/forgot-password') return 'forgot-password';
  return 'landing';
}

function AppContent() {
  const [page, setPage] = useState<AppPage>(getInitialPage);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [authReady, setAuthReady] = useState(false);
  const [fbUser, setFbUser] = useState<FirebaseUser | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [demoRole, setDemoRole] = useState<'student' | 'admin' | null>(() => {
    const params = new URLSearchParams(window.location.search);
    return params.get('autostart') === '1' ? 'student' : null;
  });

  const [authError, setAuthError] = useState<string | null>(null);
  const [authSuccess, setAuthSuccess] = useState<string | null>(null);
  const [authBusy, setAuthBusy] = useState(false);

  const [specializations, setSpecializations] = useState<Specialization[]>(DEFAULT_SPECIALIZATIONS);
  const [weights, setWeights] = useState<EvaluationWeights>(DEFAULT_WEIGHTS);
  const [resumes, setResumes] = useState<ResumeAnalysis[]>([]);
  const [rankings, setRankings] = useState<CandidateRanking[]>([]);
  const [students, setStudents] = useState<StudentSummary[]>([]);
  const [allUsers, setAllUsers] = useState<UserProfile[]>([]);

  const [inspectedAnalysis, setInspectedAnalysis] = useState<ResumeAnalysis | null>(null);
  const [uploadSpecId, setUploadSpecId] = useState<string | undefined>(undefined);
  const [dataError, setDataError] = useState<string | null>(null);

  const isDemo = demoRole !== null && !fbUser;
  const activeRole: 'student' | 'admin' = fbUser
    ? profile?.role || (fbUser.email === ADMIN_EMAIL && fbUser.emailVerified ? 'admin' : 'student')
    : demoRole || 'student';

  const activeProfile: UserProfile | null = fbUser
    ? profile
    : demoRole
      ? {
          uid: demoRole === 'admin' ? 'demo-admin' : 'demo-s1',
          name: demoRole === 'admin' ? 'Dr. Kavita Rao' : 'Priya Sharma',
          email: demoRole === 'admin' ? 'admin@university.edu' : 'priya.sharma@university.edu',
          role: demoRole,
          registrationId: demoRole === 'admin' ? 'FAC-001' : '21AIM2004',
          specializationId: 'aiml',
          department: 'School of Engineering',
          yearOfStudy: demoRole === 'admin' ? 'Faculty' : '4th Year',
        }
      : null;

  // Startup Firestore connectivity probe
  useEffect(() => {
    void testFirestoreConnection();
  }, []);

  // Load workspace data for Demo Preview mode
  useEffect(() => {
    if (!demoRole || fbUser) return;
    setSpecializations(DEFAULT_SPECIALIZATIONS);
    setWeights(DEFAULT_WEIGHTS);
    setRankings(DEMO_COHORT_RANKINGS);
    setResumes(DEMO_RESUMES);
    setStudents(DEMO_STUDENTS);
    setAllUsers(
      DEMO_STUDENTS.map((s) => ({
        uid: s.ownerId,
        name: s.name,
        email: `${s.registrationId.toLowerCase()}@university.edu`,
        role: 'student',
        registrationId: s.registrationId,
        specializationId: s.specializationId,
        department: s.department,
        yearOfStudy: s.yearOfStudy,
      })),
    );
  }, [demoRole, fbUser]);

  // Fetch authenticated user's profile and collections from Firestore
  const loadAuthenticatedData = useCallback(async (user: FirebaseUser) => {
    setDataError(null);
    const userRef = doc(db, 'users', user.uid);
    let userProfile: UserProfile;

    try {
      const snap = await getDoc(userRef);
      if (snap.exists()) {
        const d = snap.data();
        userProfile = {
          uid: user.uid,
          name: d.name || user.displayName || 'Student',
          email: d.email || user.email || '',
          role: d.role === 'admin' ? 'admin' : 'student',
          registrationId: d.registrationId || '',
          specializationId: d.specializationId || 'cse',
          department: d.department || 'School of Engineering',
          yearOfStudy: d.yearOfStudy || '4th Year',
          phone: d.phone || '',
          createdAt: tsToIso(d.createdAt),
          updatedAt: tsToIso(d.updatedAt),
        };
      } else {
        const initialRole: 'admin' | 'student' =
          user.email === ADMIN_EMAIL && user.emailVerified ? 'admin' : 'student';
        const fallbackReg = `STU-${user.uid.slice(0, 6).toUpperCase()}`;
        userProfile = {
          uid: user.uid,
          name: user.displayName || user.email?.split('@')[0] || 'Student',
          email: user.email || '',
          role: initialRole,
          registrationId: fallbackReg,
          specializationId: 'cse',
          department: 'School of Engineering',
          yearOfStudy: '4th Year',
          phone: '',
        };
        if (user.emailVerified) {
          await setDoc(userRef, {
            uid: user.uid,
            name: userProfile.name,
            email: userProfile.email,
            role: initialRole,
            registrationId: fallbackReg,
            specializationId: 'cse',
            department: 'School of Engineering',
            yearOfStudy: '4th Year',
            phone: '',
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        }
      }
      setProfile(userProfile);
    } catch (error) {
      handleFirestoreError(error, OperationType.GET, `users/${user.uid}`);
    }

    // Load specializations (fallback to defaults if empty)
    try {
      const specSnap = await getDocs(query(collection(db, 'specializations'), limit(25)));
      if (!specSnap.empty) {
        const loaded = specSnap.docs.map((docItem) => {
          const d = docItem.data();
          return {
            id: d.id || docItem.id,
            code: d.code,
            name: d.name,
            shortName: d.shortName,
            description: d.description,
            coreSkills: Array.isArray(d.coreSkills) ? d.coreSkills : [],
            preferredSkills: Array.isArray(d.preferredSkills) ? d.preferredSkills : [],
            updatedAt: tsToIso(d.updatedAt),
          } as Specialization;
        });
        setSpecializations(loaded);
      } else {
        setSpecializations(DEFAULT_SPECIALIZATIONS);
      }
    } catch {
      setSpecializations(DEFAULT_SPECIALIZATIONS);
    }

    // Load global criteria weights
    try {
      const critSnap = await getDoc(doc(db, 'criteria', 'global'));
      if (critSnap.exists()) {
        const d = critSnap.data();
        setWeights({
          technicalSkills: Number(d.technicalSkills),
          projects: Number(d.projects),
          academics: Number(d.academics),
          internships: Number(d.internships),
          certifications: Number(d.certifications),
          achievements: Number(d.achievements),
        });
      } else {
        setWeights(DEFAULT_WEIGHTS);
      }
    } catch {
      setWeights(DEFAULT_WEIGHTS);
    }

    // Load rankings (non-PII leaderboard)
    try {
      const rankSnap = await getDocs(query(collection(db, 'rankings'), limit(150)));
      const loadedRanks: CandidateRanking[] = rankSnap.docs.map((docItem) => {
        const d = docItem.data();
        return {
          id: docItem.id,
          ownerId: d.ownerId,
          resumeId: d.resumeId,
          candidateName: d.candidateName,
          registrationId: d.registrationId,
          specializationId: d.specializationId,
          specializationName: d.specializationName,
          topSkills: Array.isArray(d.topSkills) ? d.topSkills : [],
          scoreBreakdown: d.scoreBreakdown || {
            technicalSkills: 0,
            projects: 0,
            academics: 0,
            internships: 0,
            certifications: 0,
            achievements: 0,
          },
          overallScore: Number(d.overallScore) || 0,
          skillMatchPercent: Number(d.skillMatchPercent) || 0,
          performanceCategory: d.performanceCategory || 'Developing',
          analyzedAt: tsToIso(d.analyzedAt),
          updatedAt: tsToIso(d.updatedAt),
        };
      });
      setRankings(loadedRanks);
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, 'rankings');
    }

    // Load non-PII student summaries
    try {
      const stuSnap = await getDocs(query(collection(db, 'students'), limit(150)));
      setStudents(
        stuSnap.docs.map((docItem) => {
          const d = docItem.data();
          return {
            ownerId: d.ownerId,
            name: d.name,
            registrationId: d.registrationId,
            specializationId: d.specializationId,
            specializationName: d.specializationName,
            department: d.department || '',
            yearOfStudy: d.yearOfStudy || '',
            latestScore: Number(d.latestScore) || 0,
            performanceCategory: d.performanceCategory || 'Unassessed',
            topSkills: Array.isArray(d.topSkills) ? d.topSkills : [],
            analysisCount: Number(d.analysisCount) || 0,
            updatedAt: tsToIso(d.updatedAt),
          };
        }),
      );
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, 'students');
    }

    const isAdminUser = userProfile.role === 'admin' || (user.email === ADMIN_EMAIL && user.emailVerified);

    // Load resumes scoped by role
    try {
      const resQuery = isAdminUser
        ? query(collection(db, 'resumes'), limit(150))
        : query(collection(db, 'resumes'), where('ownerId', '==', user.uid), limit(50));
      const resSnap = await getDocs(resQuery);
      const loadedResumes: ResumeAnalysis[] = resSnap.docs
        .map((docItem) => {
          const d = docItem.data();
          return {
            ...(d as Omit<ResumeAnalysis, 'id' | 'createdAt' | 'updatedAt'>),
            id: docItem.id,
            createdAt: tsToIso(d.createdAt),
            updatedAt: tsToIso(d.updatedAt),
          };
        })
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
      setResumes(loadedResumes);
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, 'resumes');
    }

    // Load users list strictly for admins
    if (isAdminUser) {
      try {
        const usersSnap = await getDocs(query(collection(db, 'users'), limit(150)));
        setAllUsers(
          usersSnap.docs.map((docItem) => {
            const d = docItem.data();
            return {
              uid: docItem.id,
              name: d.name || 'Student',
              email: d.email || '',
              role: d.role === 'admin' ? 'admin' : 'student',
              registrationId: d.registrationId || '',
              specializationId: d.specializationId || 'cse',
              department: d.department || '',
              yearOfStudy: d.yearOfStudy || '',
              phone: d.phone || '',
              createdAt: tsToIso(d.createdAt),
              updatedAt: tsToIso(d.updatedAt),
            };
          }),
        );
      } catch (error) {
        handleFirestoreError(error, OperationType.LIST, 'users');
      }
    }
  }, []);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setFbUser(user);
      if (user) {
        setDemoRole(null);
        try {
          await loadAuthenticatedData(user);
          setPage((prev) =>
            prev === 'landing' || prev === 'login' || prev === 'register' || prev === 'forgot-password'
              ? 'dashboard'
              : prev,
          );
        } catch (err) {
          setDataError(err instanceof Error ? err.message : 'Unable to load account records.');
        }
      } else {
        setProfile(null);
      }
      setAuthReady(true);
    });
    return unsubscribe;
  }, [loadAuthenticatedData]);

  // Auth Actions
  const handleGoogleLogin = async () => {
    setAuthError(null);
    setAuthSuccess(null);
    setAuthBusy(true);
    try {
      await signInWithPopup(auth, googleProvider);
      setPage('dashboard');
    } catch (err: any) {
      const code = err?.code || '';
      if (code === 'auth/popup-closed-by-user') {
        setAuthError('Google sign-in popup was closed before finishing.');
      } else {
        setAuthError(err?.message || 'Unable to sign in with Google.');
      }
    } finally {
      setAuthBusy(false);
    }
  };

  const handleEmailLogin = async (email: string, password: string) => {
    setAuthError(null);
    setAuthSuccess(null);
    setAuthBusy(true);
    try {
      await signInWithEmailAndPassword(auth, email, password);
      setPage('dashboard');
    } catch (err: any) {
      const code = err?.code || '';
      if (code === 'auth/operation-not-allowed') {
        setAuthError(
          'Email/Password sign-in is not yet enabled in Firebase Console. Please click "Continue with Google" or enable Email/Password under Authentication > Sign-in method.',
        );
      } else if (code === 'auth/invalid-credential' || code === 'auth/wrong-password' || code === 'auth/user-not-found') {
        setAuthError('Invalid email or password. Please verify your credentials.');
      } else {
        setAuthError(err?.message || 'Unable to log in right now.');
      }
    } finally {
      setAuthBusy(false);
    }
  };

  const handleEmailRegister = async (payload: {
    name: string;
    email: string;
    password: string;
    registrationId: string;
    specializationId: string;
  }) => {
    setAuthError(null);
    setAuthSuccess(null);
    setAuthBusy(true);
    try {
      const cred = await createUserWithEmailAndPassword(auth, payload.email, payload.password);
      await updateProfile(cred.user, { displayName: payload.name });
      await sendEmailVerification(cred.user);
      setAuthSuccess(
        'Account created. Please check your inbox to verify your email before saving records, or continue using Google Sign-In.',
      );
      setPage('dashboard');
    } catch (err: any) {
      const code = err?.code || '';
      if (code === 'auth/operation-not-allowed') {
        setAuthError(
          'Email/Password registration is not enabled yet in Firebase Console. Use "Continue with Google" or enable Email/Password under Authentication > Sign-in method.',
        );
      } else if (code === 'auth/email-already-in-use') {
        setAuthError('An account with this email already exists.');
      } else {
        setAuthError(err?.message || 'Registration failed.');
      }
    } finally {
      setAuthBusy(false);
    }
  };

  const handleForgotPassword = async (email: string) => {
    setAuthError(null);
    setAuthSuccess(null);
    setAuthBusy(true);
    try {
      await sendPasswordResetEmail(auth, email);
      setAuthSuccess(`Password reset email sent to ${email}.`);
    } catch (err: any) {
      setAuthError(err?.message || 'Could not send reset link.');
    } finally {
      setAuthBusy(false);
    }
  };

  const handleLogout = async () => {
    if (fbUser) {
      await signOut(auth);
    }
    setDemoRole(null);
    setProfile(null);
    setInspectedAnalysis(null);
    setPage('landing');
  };

  // Save CV analysis (Firestore or local demo state)
  const handleSaveAnalysis = async (
    analysisData: Omit<ResumeAnalysis, 'id' | 'ownerId' | 'createdAt' | 'updatedAt'>,
  ): Promise<ResumeAnalysis> => {
    const nowIso = new Date().toISOString();
    const resumeId = sanitizeId(`res-${analysisData.registrationId}-${Date.now()}`);
    const ownerId = activeProfile?.uid || 'demo-s1';

    const fullRecord: ResumeAnalysis = {
      ...analysisData,
      id: resumeId,
      ownerId,
      createdAt: nowIso,
      updatedAt: nowIso,
    };

    const rankingEntry: CandidateRanking = {
      id: resumeId,
      ownerId,
      resumeId,
      candidateName: fullRecord.studentName,
      registrationId: fullRecord.registrationId,
      specializationId: fullRecord.specializationId,
      specializationName: fullRecord.specializationName,
      topSkills: fullRecord.skills.slice(0, 8),
      scoreBreakdown: fullRecord.scoreBreakdown,
      overallScore: fullRecord.overallScore,
      skillMatchPercent: fullRecord.skillMatchPercent,
      performanceCategory: fullRecord.performanceCategory,
      analyzedAt: nowIso,
      updatedAt: nowIso,
    };

    if (fbUser && fbUser.emailVerified) {
      const batch = writeBatch(db);
      const resRef = doc(db, 'resumes', resumeId);
      const rankRef = doc(db, 'rankings', resumeId);
      const stuRef = doc(db, 'students', ownerId);

      batch.set(resRef, {
        ...fullRecord,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      batch.set(rankRef, {
        ...rankingEntry,
        analyzedAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      batch.set(stuRef, {
        ownerId,
        name: fullRecord.studentName,
        registrationId: fullRecord.registrationId,
        specializationId: fullRecord.specializationId,
        specializationName: fullRecord.specializationName,
        department: activeProfile?.department || 'School of Engineering',
        yearOfStudy: activeProfile?.yearOfStudy || '4th Year',
        latestScore: fullRecord.overallScore,
        performanceCategory: fullRecord.performanceCategory,
        topSkills: fullRecord.skills.slice(0, 8),
        analysisCount: resumes.filter((r) => r.ownerId === ownerId).length + 1,
        updatedAt: serverTimestamp(),
      });

      try {
        await batch.commit();
      } catch (error) {
        handleFirestoreError(error, OperationType.WRITE, `resumes/${resumeId}`);
      }
    }

    setResumes((prev) => [fullRecord, ...prev]);
    setRankings((prev) => [rankingEntry, ...prev]);
    return fullRecord;
  };

  const handleSaveWeights = async (nextWeights: EvaluationWeights) => {
    if (fbUser && fbUser.emailVerified) {
      try {
        await setDoc(doc(db, 'criteria', 'global'), {
          ...nextWeights,
          updatedBy: fbUser.uid,
          updatedAt: serverTimestamp(),
        });
      } catch (error) {
        handleFirestoreError(error, OperationType.WRITE, 'criteria/global');
      }
    }
    setWeights(nextWeights);
  };

  const handleSaveSpecialization = async (spec: Specialization) => {
    if (fbUser && fbUser.emailVerified) {
      try {
        await setDoc(doc(db, 'specializations', spec.id), {
          id: spec.id,
          code: spec.code,
          name: spec.name,
          shortName: spec.shortName,
          description: spec.description,
          coreSkills: spec.coreSkills.slice(0, 30),
          preferredSkills: spec.preferredSkills.slice(0, 30),
          updatedAt: serverTimestamp(),
        });
      } catch (error) {
        handleFirestoreError(error, OperationType.WRITE, `specializations/${spec.id}`);
      }
    }
    setSpecializations((prev) => prev.map((s) => (s.id === spec.id ? spec : s)));
  };

  const handleUpdateUserRole = async (uid: string, role: 'student' | 'admin') => {
    if (fbUser && fbUser.emailVerified) {
      try {
        await updateDoc(doc(db, 'users', uid), { role, updatedAt: serverTimestamp() });
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, `users/${uid}`);
      }
    }
    setAllUsers((prev) => prev.map((u) => (u.uid === uid ? { ...u, role } : u)));
  };

  const handleToggleResumeReviewed = async (resumeId: string, nextStatus: 'completed' | 'reviewed') => {
    if (fbUser && fbUser.emailVerified) {
      try {
        await updateDoc(doc(db, 'resumes', resumeId), {
          status: nextStatus,
          updatedAt: serverTimestamp(),
        });
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, `resumes/${resumeId}`);
      }
    }
    setResumes((prev) => prev.map((r) => (r.id === resumeId ? { ...r, status: nextStatus } : r)));
  };

  const handleDeleteResume = async (resumeId: string) => {
    if (fbUser && fbUser.emailVerified) {
      try {
        await deleteDoc(doc(db, 'resumes', resumeId));
        await deleteDoc(doc(db, 'rankings', resumeId));
      } catch (error) {
        handleFirestoreError(error, OperationType.DELETE, `resumes/${resumeId}`);
      }
    }
    setResumes((prev) => prev.filter((r) => r.id !== resumeId));
    setRankings((prev) => prev.filter((r) => r.id !== resumeId));
  };

  const handleSaveProfile = async (updates: Partial<UserProfile>) => {
    if (!activeProfile) return;
    const merged: UserProfile = { ...activeProfile, ...updates };
    if (fbUser && fbUser.emailVerified) {
      try {
        await updateDoc(doc(db, 'users', fbUser.uid), {
          name: merged.name,
          registrationId: merged.registrationId || '',
          specializationId: merged.specializationId || 'cse',
          department: merged.department || '',
          yearOfStudy: merged.yearOfStudy || '4th Year',
          phone: merged.phone || '',
          updatedAt: serverTimestamp(),
        });
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, `users/${fbUser.uid}`);
      }
    }
    setProfile(merged);
  };

  const handleSeedSampleCohort = async () => {
    if (!fbUser || !fbUser.emailVerified) return;
    const batch = writeBatch(db);
    // Seed 8 specializations
    for (const spec of DEFAULT_SPECIALIZATIONS) {
      batch.set(doc(db, 'specializations', spec.id), {
        ...spec,
        updatedAt: serverTimestamp(),
      });
    }
    // Seed global criteria
    batch.set(doc(db, 'criteria', 'global'), {
      ...DEFAULT_WEIGHTS,
      updatedBy: fbUser.uid,
      updatedAt: serverTimestamp(),
    });
    // Seed <= 8 sample rankings + 2 full resumes
    for (const r of DEMO_COHORT_RANKINGS) {
      batch.set(doc(db, 'rankings', r.id), {
        ...r,
        ownerId: fbUser.uid,
        analyzedAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
    await batch.commit();
    await loadAuthenticatedData(fbUser);
  };

  const handleInspectRanking = (ranking: CandidateRanking) => {
    const match = resumes.find((r) => r.id === ranking.resumeId);
    if (match) {
      setInspectedAnalysis(match);
      return;
    }
    // Synthesize read-only summary view from verified ranking record
    setInspectedAnalysis({
      id: ranking.id,
      ownerId: ranking.ownerId,
      studentName: ranking.candidateName,
      registrationId: ranking.registrationId,
      specializationId: ranking.specializationId,
      specializationName: ranking.specializationName,
      fileName: `${ranking.registrationId}_CV.pdf`,
      fileType: 'PDF',
      personalInfo: { fullName: ranking.candidateName },
      education: [],
      skills: ranking.topSkills,
      projects: [],
      internships: [],
      certifications: [],
      achievements: [],
      detectedSpecialization: ranking.specializationName,
      matchedCoreSkills: ranking.topSkills,
      missingCoreSkills: [],
      matchedPreferredSkills: [],
      skillMatchPercent: ranking.skillMatchPercent,
      scoreBreakdown: ranking.scoreBreakdown,
      weightsUsed: weights,
      overallScore: ranking.overallScore,
      performanceCategory: ranking.performanceCategory,
      semanticSummary: `Public cohort ranking summary for ${ranking.candidateName} (${ranking.specializationName}). Detailed private CV sections are restricted to the candidate and verified administrators.`,
      strengths: ['Ranked based on weighted specialization rubric.'],
      suggestions: ['Only the owning student or an administrator can inspect the full uploaded document text.'],
      status: 'completed',
      createdAt: ranking.analyzedAt,
      updatedAt: ranking.updatedAt,
    });
  };

  if (!authReady && !demoRole) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <p className="text-sm text-slate-500">Loading workspace...</p>
      </div>
    );
  }

  // Public Pages
  if (page === 'landing') {
    return (
      <LandingPage
        specializations={specializations}
        weights={weights}
        onNavigateLogin={() => {
          setAuthError(null);
          setAuthSuccess(null);
          setPage('login');
        }}
        onNavigateRegister={() => {
          setAuthError(null);
          setAuthSuccess(null);
          setPage('register');
        }}
        onEnterDemo={(role) => {
          setDemoRole(role);
          setPage(role === 'admin' ? 'admin' : 'dashboard');
        }}
      />
    );
  }

  if (page === 'login' || page === 'register' || page === 'forgot-password') {
    return (
      <AuthPages
        mode={page}
        specializations={specializations}
        onSwitchMode={(next) => {
          setAuthError(null);
          setAuthSuccess(null);
          setPage(next);
        }}
        onGoogleLogin={handleGoogleLogin}
        onEmailLogin={handleEmailLogin}
        onEmailRegister={handleEmailRegister}
        onForgotPassword={handleForgotPassword}
        onEnterDemo={(role) => {
          setDemoRole(role);
          setPage(role === 'admin' ? 'admin' : 'dashboard');
        }}
        authError={authError}
        authSuccess={authSuccess}
        busy={authBusy}
      />
    );
  }

  // Workspace Shell
  if (!activeProfile) {
    setPage('login');
    return null;
  }

  const navItems: { id: AppPage; label: string; icon: typeof LayoutDashboard; adminOnly?: boolean }[] = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'upload', label: 'Upload CV', icon: Upload },
    { id: 'rankings', label: 'Rankings', icon: Trophy },
    { id: 'specializations', label: 'Specializations', icon: Layers },
    { id: 'analytics', label: 'Analytics', icon: BarChart3 },
    { id: 'admin', label: 'Admin Console', icon: Shield, adminOnly: true },
    { id: 'profile', label: 'Profile', icon: UserIcon },
  ];

  const visibleNav = navItems.filter((item) => !item.adminOnly || activeRole === 'admin');
  const myResumes = isDemo && activeRole === 'student'
    ? resumes.filter((r) => r.ownerId === activeProfile.uid)
    : resumes.filter((r) => activeRole === 'admin' || r.ownerId === activeProfile.uid);

  return (
    <div className="min-h-screen bg-slate-50 flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:flex-col w-64 bg-white border-r border-slate-200 shrink-0 sticky top-0 h-screen">
        <div className="h-16 px-5 border-b border-slate-200 flex items-center">
          <button
            type="button"
            onClick={() => {
              setInspectedAnalysis(null);
              setPage('dashboard');
            }}
            className="text-sm font-bold tracking-tight text-navy-900 whitespace-nowrap"
          >
            CV Screening System
          </button>
        </div>

        <nav className="flex-1 p-3 space-y-1 overflow-y-auto" aria-label="Primary workspace navigation">
          {visibleNav.map((item) => {
            const Icon = item.icon;
            const active = page === item.id && !inspectedAnalysis;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setInspectedAnalysis(null);
                  setPage(item.id);
                }}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors whitespace-nowrap ${
                  active
                    ? 'bg-navy-900 text-white'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                {item.label}
              </button>
            );
          })}
        </nav>

        <div className="p-4 border-t border-slate-200 space-y-3">
          <div className="text-xs">
            <p className="font-semibold text-slate-900 truncate">{activeProfile.name}</p>
            <p className="text-slate-500 capitalize">
              {activeRole}
              {isDemo ? ' · Demo Preview' : ''}
            </p>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            className="w-full flex items-center justify-center gap-2 px-3 py-2 text-xs font-medium text-slate-700 bg-slate-50 border border-slate-200 hover:border-navy-900 hover:text-navy-900 rounded-lg transition-colors"
          >
            <LogOut className="w-3.5 h-3.5" />
            {isDemo ? 'Exit Demo' : 'Log out'}
          </button>
        </div>
      </aside>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-900/40"
            onClick={() => setMobileMenuOpen(false)}
            aria-hidden="true"
          />
          <aside className="relative w-64 max-w-[80vw] bg-white h-full border-r border-slate-200 flex flex-col">
            <div className="h-16 px-5 border-b border-slate-200 flex items-center justify-between">
              <span className="text-sm font-bold text-navy-900">CV Screening System</span>
              <button
                type="button"
                aria-label="Close navigation menu"
                onClick={() => setMobileMenuOpen(false)}
                className="p-1 text-slate-500 hover:text-slate-900"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <nav className="flex-1 p-3 space-y-1">
              {visibleNav.map((item) => {
                const Icon = item.icon;
                const active = page === item.id && !inspectedAnalysis;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setInspectedAnalysis(null);
                      setPage(item.id);
                      setMobileMenuOpen(false);
                    }}
                    className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium ${
                      active ? 'bg-navy-900 text-white' : 'text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    {item.label}
                  </button>
                );
              })}
            </nav>
            <div className="p-4 border-t border-slate-200">
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  void handleLogout();
                }}
                className="w-full flex items-center justify-center gap-2 px-3 py-2 text-xs font-medium text-slate-700 bg-slate-50 border border-slate-200 rounded-lg"
              >
                <LogOut className="w-3.5 h-3.5" />
                {isDemo ? 'Exit Demo' : 'Log out'}
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-16 bg-white border-b border-slate-200 px-4 lg:px-8 flex items-center justify-between gap-4 sticky top-0 z-20">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              aria-label="Open navigation menu"
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden p-2 -ml-2 text-slate-600 hover:text-navy-900"
            >
              <Menu className="w-5 h-5" />
            </button>
            <p className="text-sm font-medium text-slate-500 truncate">
              Workspace <span className="mx-1.5 text-slate-300">/</span>
              <span className="text-slate-900 font-semibold">
                {inspectedAnalysis
                  ? 'Assessment Report'
                  : visibleNav.find((n) => n.id === page)?.label || 'Dashboard'}
              </span>
            </p>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            {isDemo && (
              <button
                type="button"
                onClick={() => {
                  setDemoRole(null);
                  setPage('login');
                }}
                className="text-xs font-semibold text-navy-900 hover:underline whitespace-nowrap"
              >
                Sign in to save data
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                setInspectedAnalysis(null);
                setPage('upload');
              }}
              className="px-3.5 py-2 text-xs font-semibold text-white bg-navy-900 hover:bg-navy-800 rounded-lg transition-colors whitespace-nowrap"
            >
              Upload CV
            </button>
          </div>
        </header>

        <main className="flex-1 p-5 lg:p-8 max-w-6xl w-full mx-auto">
          {dataError && (
            <div role="alert" className="mb-6 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
              {dataError}
            </div>
          )}

          {inspectedAnalysis ? (
            <AnalysisDetailView
              analysis={inspectedAnalysis}
              onBack={() => setInspectedAnalysis(null)}
              onBackLabel={`Back to ${visibleNav.find((n) => n.id === page)?.label || 'workspace'}`}
            />
          ) : (
            <>
              {page === 'dashboard' && (
                <StudentDashboard
                  profile={activeProfile}
                  specializations={specializations}
                  myResumes={myResumes}
                  rankings={rankings}
                  onNavigateUpload={() => setPage('upload')}
                  onNavigateRankings={() => setPage('rankings')}
                  onViewAnalysis={(a) => setInspectedAnalysis(a)}
                />
              )}

              {page === 'upload' && (
                <CvUploadPage
                  profile={activeProfile}
                  specializations={specializations}
                  weights={weights}
                  initialSpecializationId={uploadSpecId}
                  onSaveAnalysis={handleSaveAnalysis}
                />
              )}

              {page === 'rankings' && (
                <RankingsPage
                  rankings={rankings}
                  specializations={specializations}
                  onInspectCandidate={handleInspectRanking}
                />
              )}

              {page === 'specializations' && (
                <SpecializationsPage
                  specializations={specializations}
                  rankings={rankings}
                  onScreenSpecialization={(specId) => {
                    setUploadSpecId(specId);
                    setPage('upload');
                  }}
                />
              )}

              {page === 'analytics' && (
                <AnalyticsPage rankings={rankings} specializations={specializations} />
              )}

              {page === 'admin' && activeRole === 'admin' && (
                <AdminDashboard
                  isDemo={isDemo}
                  users={allUsers}
                  students={students}
                  specializations={specializations}
                  weights={weights}
                  resumes={resumes}
                  rankings={rankings}
                  onSaveWeights={handleSaveWeights}
                  onSaveSpecialization={handleSaveSpecialization}
                  onUpdateUserRole={handleUpdateUserRole}
                  onToggleResumeReviewed={handleToggleResumeReviewed}
                  onDeleteResume={handleDeleteResume}
                  onInspectResume={(r) => setInspectedAnalysis(r)}
                  onSeedSampleCohort={handleSeedSampleCohort}
                />
              )}

              {page === 'profile' && (
                <ProfilePage
                  profile={activeProfile}
                  specializations={specializations}
                  onSaveProfile={handleSaveProfile}
                />
              )}
            </>
          )}
        </main>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <AppContent />
    </ErrorBoundary>
  );
}
