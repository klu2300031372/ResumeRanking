export type UserRole = 'student' | 'admin';

export type PerformanceCategory =
  | 'Exceptional'
  | 'Strong'
  | 'Developing'
  | 'Needs Improvement';

export interface EvaluationWeights {
  technicalSkills: number;
  projects: number;
  academics: number;
  internships: number;
  certifications: number;
  achievements: number;
}

export interface ScoreBreakdown {
  technicalSkills: number;
  projects: number;
  academics: number;
  internships: number;
  certifications: number;
  achievements: number;
}

export interface Specialization {
  id: string;
  code: string;
  name: string;
  shortName: string;
  description: string;
  coreSkills: string[];
  preferredSkills: string[];
  updatedAt?: string;
}

export interface PersonalInfo {
  fullName?: string;
  email?: string;
  phone?: string;
  location?: string;
  linkedin?: string;
  github?: string;
  portfolio?: string;
}

export interface EducationItem {
  degree: string;
  institution: string;
  fieldOfStudy?: string;
  graduationYear?: string;
  gpaOrScore?: string;
}

export interface ProjectItem {
  title: string;
  description: string;
  technologies: string[];
  impact?: string;
}

export interface InternshipItem {
  role: string;
  company: string;
  duration?: string;
  highlights: string;
}

export interface CertificationItem {
  name: string;
  issuer?: string;
  year?: string;
}

export interface UserProfile {
  uid: string;
  name: string;
  email: string;
  role: UserRole;
  registrationId?: string;
  specializationId?: string;
  department?: string;
  yearOfStudy?: string;
  phone?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface StudentSummary {
  ownerId: string;
  name: string;
  registrationId: string;
  specializationId: string;
  specializationName: string;
  department?: string;
  yearOfStudy?: string;
  latestScore: number;
  performanceCategory: PerformanceCategory | 'Unassessed';
  topSkills: string[];
  analysisCount: number;
  updatedAt: string;
}

export interface ResumeAnalysis {
  id: string;
  ownerId: string;
  studentName: string;
  registrationId: string;
  specializationId: string;
  specializationName: string;
  fileName: string;
  fileType: string;
  fileSize?: number;
  extractedTextSnippet?: string;
  personalInfo: PersonalInfo;
  education: EducationItem[];
  skills: string[];
  projects: ProjectItem[];
  internships: InternshipItem[];
  certifications: CertificationItem[];
  achievements: string[];
  detectedSpecialization: string;
  matchedCoreSkills: string[];
  missingCoreSkills: string[];
  matchedPreferredSkills: string[];
  skillMatchPercent: number;
  scoreBreakdown: ScoreBreakdown;
  weightsUsed: EvaluationWeights;
  overallScore: number;
  performanceCategory: PerformanceCategory;
  semanticSummary: string;
  jobMatchScore?: number;
  jobMatchNotes?: string;
  strengths: string[];
  suggestions: string[];
  status: 'completed' | 'reviewed';
  createdAt: string;
  updatedAt: string;
}

export interface CandidateRanking {
  id: string;
  ownerId: string;
  resumeId: string;
  candidateName: string;
  registrationId: string;
  specializationId: string;
  specializationName: string;
  topSkills: string[];
  scoreBreakdown: ScoreBreakdown;
  overallScore: number;
  skillMatchPercent: number;
  performanceCategory: PerformanceCategory;
  analyzedAt: string;
  updatedAt: string;
  overallRank?: number;
  specializationRank?: number;
}

export type AppPage =
  | 'landing'
  | 'login'
  | 'register'
  | 'forgot-password'
  | 'dashboard'
  | 'upload'
  | 'rankings'
  | 'specializations'
  | 'analytics'
  | 'admin'
  | 'profile';
