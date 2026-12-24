import type {
  CandidateRanking,
  EvaluationWeights,
  PerformanceCategory,
  ScoreBreakdown,
  Specialization,
} from '../types';

export const DEFAULT_WEIGHTS: EvaluationWeights = {
  technicalSkills: 30,
  projects: 20,
  academics: 15,
  internships: 15,
  certifications: 10,
  achievements: 10,
};

export const WEIGHT_LABELS: { key: keyof EvaluationWeights; label: string; description: string }[] = [
  {
    key: 'technicalSkills',
    label: 'Technical Skills',
    description: 'Core specialization tools, languages, frameworks, and domain competencies.',
  },
  {
    key: 'projects',
    label: 'Projects',
    description: 'Applied engineering builds, complexity, methodology, and measurable outcomes.',
  },
  {
    key: 'academics',
    label: 'Academic Qualifications',
    description: 'Degree alignment, GPA/CGPA standing, relevant coursework, and honors.',
  },
  {
    key: 'internships',
    label: 'Internships & Experience',
    description: 'Industry internships, research assistantships, and hands-on engineering roles.',
  },
  {
    key: 'certifications',
    label: 'Certifications',
    description: 'Verified technical credentials, industry licenses, and coursework badges.',
  },
  {
    key: 'achievements',
    label: 'Achievements & Competencies',
    description: 'Competitions, publications, hackathons, leadership, and extra-curricular impact.',
  },
];

export function sumWeights(weights: EvaluationWeights): number {
  return (
    Number(weights.technicalSkills) +
    Number(weights.projects) +
    Number(weights.academics) +
    Number(weights.internships) +
    Number(weights.certifications) +
    Number(weights.achievements)
  );
}

export function validateWeights(weights: EvaluationWeights): { valid: boolean; total: number; error?: string } {
  const values = Object.values(weights);
  if (values.some((v) => !Number.isFinite(v) || v < 0 || v > 100)) {
    return { valid: false, total: sumWeights(weights), error: 'Every criterion weight must be between 0 and 100.' };
  }
  const total = Math.round(sumWeights(weights) * 100) / 100;
  if (total !== 100) {
    return { valid: false, total, error: `Weights must sum to exactly 100% (currently ${total}%).` };
  }
  return { valid: true, total };
}

export function clampScore(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.max(0, Math.min(100, Math.round(value * 10) / 10));
}

export function computeWeightedScore(breakdown: ScoreBreakdown, weights: EvaluationWeights): number {
  const totalWeight = sumWeights(weights) || 100;
  const weighted =
    clampScore(breakdown.technicalSkills) * weights.technicalSkills +
    clampScore(breakdown.projects) * weights.projects +
    clampScore(breakdown.academics) * weights.academics +
    clampScore(breakdown.internships) * weights.internships +
    clampScore(breakdown.certifications) * weights.certifications +
    clampScore(breakdown.achievements) * weights.achievements;
  return clampScore(weighted / totalWeight);
}

export function classifyPerformance(score: number): PerformanceCategory {
  if (score >= 85) return 'Exceptional';
  if (score >= 70) return 'Strong';
  if (score >= 55) return 'Developing';
  return 'Needs Improvement';
}

function normalizeToken(token: string): string {
  return token
    .toLowerCase()
    .replace(/[^a-z0-9+#./\-\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function matchSpecializationSkills(
  extractedSkills: string[],
  specialization: Pick<Specialization, 'coreSkills' | 'preferredSkills'>,
): {
  matchedCoreSkills: string[];
  missingCoreSkills: string[];
  matchedPreferredSkills: string[];
  skillMatchPercent: number;
} {
  const normalizedExtracted = extractedSkills.map(normalizeToken).filter(Boolean);

  const isMatched = (req: string): boolean => {
    const target = normalizeToken(req);
    if (!target) return false;
    return normalizedExtracted.some(
      (s) => s === target || s.includes(target) || (target.length >= 4 && target.includes(s) && s.length >= 3),
    );
  };

  const matchedCoreSkills: string[] = [];
  const missingCoreSkills: string[] = [];

  for (const core of specialization.coreSkills) {
    if (isMatched(core)) matchedCoreSkills.push(core);
    else missingCoreSkills.push(core);
  }

  const matchedPreferredSkills = specialization.preferredSkills.filter(isMatched);

  const coreRatio = specialization.coreSkills.length > 0 ? matchedCoreSkills.length / specialization.coreSkills.length : 0;
  const prefRatio =
    specialization.preferredSkills.length > 0 ? matchedPreferredSkills.length / specialization.preferredSkills.length : 0;

  const skillMatchPercent = clampScore((coreRatio * 0.78 + prefRatio * 0.22) * 100);

  return {
    matchedCoreSkills,
    missingCoreSkills,
    matchedPreferredSkills,
    skillMatchPercent,
  };
}

export type RankSortKey = 'overallScore' | 'skillMatchPercent' | 'candidateName' | 'analyzedAt';

export function rankCandidates(
  candidates: CandidateRanking[],
  options?: {
    specializationId?: string;
    category?: string;
    search?: string;
    sortBy?: RankSortKey;
    sortDir?: 'asc' | 'desc';
  },
): CandidateRanking[] {
  const byOverall = [...candidates].sort((a, b) => b.overallScore - a.overallScore || b.skillMatchPercent - a.skillMatchPercent);
  const overallRankMap = new Map<string, number>();
  byOverall.forEach((c, idx) => {
    const prev = idx > 0 ? byOverall[idx - 1] : null;
    if (prev && prev.overallScore === c.overallScore) {
      overallRankMap.set(c.id, overallRankMap.get(prev.id) ?? idx + 1);
    } else {
      overallRankMap.set(c.id, idx + 1);
    }
  });

  const specGroups = new Map<string, CandidateRanking[]>();
  for (const c of byOverall) {
    const group = specGroups.get(c.specializationId) ?? [];
    group.push(c);
    specGroups.set(c.specializationId, group);
  }
  const specRankMap = new Map<string, number>();
  for (const group of specGroups.values()) {
    group.forEach((c, idx) => {
      const prev = idx > 0 ? group[idx - 1] : null;
      if (prev && prev.overallScore === c.overallScore) {
        specRankMap.set(c.id, specRankMap.get(prev.id) ?? idx + 1);
      } else {
        specRankMap.set(c.id, idx + 1);
      }
    });
  }

  let list = candidates.map((c) => ({
    ...c,
    overallRank: overallRankMap.get(c.id) ?? 0,
    specializationRank: specRankMap.get(c.id) ?? 0,
  }));

  if (options?.specializationId && options.specializationId !== 'all') {
    list = list.filter((c) => c.specializationId === options.specializationId);
  }

  if (options?.category && options.category !== 'all') {
    list = list.filter((c) => c.performanceCategory === options.category);
  }

  if (options?.search?.trim()) {
    const q = options.search.trim().toLowerCase();
    list = list.filter(
      (c) =>
        c.candidateName.toLowerCase().includes(q) ||
        c.registrationId.toLowerCase().includes(q) ||
        c.specializationName.toLowerCase().includes(q) ||
        c.topSkills.some((s) => s.toLowerCase().includes(q)),
    );
  }

  const sortBy = options?.sortBy ?? 'overallScore';
  const sortDir = options?.sortDir ?? 'desc';
  const factor = sortDir === 'asc' ? 1 : -1;

  list.sort((a, b) => {
    if (sortBy === 'candidateName') {
      return a.candidateName.localeCompare(b.candidateName) * factor;
    }
    if (sortBy === 'analyzedAt') {
      return a.analyzedAt.localeCompare(b.analyzedAt) * factor;
    }
    if (sortBy === 'skillMatchPercent') {
      return (a.skillMatchPercent - b.skillMatchPercent) * factor;
    }
    return (a.overallScore - b.overallScore) * factor || (a.skillMatchPercent - b.skillMatchPercent) * factor;
  });

  return list;
}

export function preprocessResumeText(raw: string): string {
  return raw
    .replace(/\r\n/g, '\n')
    .replace(/\r/g, '\n')
    .replace(/\u0000/g, '')
    .replace(/[ \t]{2,}/g, ' ')
    .replace(/\n{3,}/g, '\n\n')
    .trim()
    .slice(0, 30000);
}

export const MAX_UPLOAD_BYTES = 8 * 1024 * 1024;
export const ALLOWED_EXTENSIONS = ['.pdf', '.docx', '.txt'] as const;

export function validateUploadFile(file: { name: string; size: number }): { valid: boolean; error?: string } {
  const lower = file.name.toLowerCase();
  const extOk = ALLOWED_EXTENSIONS.some((ext) => lower.endsWith(ext));
  if (!extOk) {
    return { valid: false, error: 'Only PDF, DOCX, and TXT resume files are supported.' };
  }
  if (file.size <= 0) {
    return { valid: false, error: 'The selected file is empty.' };
  }
  if (file.size > MAX_UPLOAD_BYTES) {
    return { valid: false, error: 'File size must not exceed 8 MB.' };
  }
  return { valid: true };
}

function escapeCsvCell(value: unknown): string {
  let str = String(value ?? '');
  if (/^[=+\-@\t\r]/.test(str)) {
    str = `'${str}`;
  }
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function formatCsvReport(headers: string[], rows: unknown[][]): string {
  const lines = [headers.map(escapeCsvCell).join(',')];
  for (const row of rows) {
    lines.push(row.map(escapeCsvCell).join(','));
  }
  return lines.join('\r\n');
}

export function sanitizeId(raw: string): string {
  return raw
    .toLowerCase()
    .replace(/[^a-z0-9_-]/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 96);
}
