import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DEFAULT_WEIGHTS,
  classifyPerformance,
  computeWeightedScore,
  formatCsvReport,
  matchSpecializationSkills,
  preprocessResumeText,
  rankCandidates,
  validateUploadFile,
  validateWeights,
} from './scoring';
import type { CandidateRanking } from '../types';

test('validateWeights accepts default 100% weights and rejects non-100 sums', () => {
  const ok = validateWeights(DEFAULT_WEIGHTS);
  assert.equal(ok.valid, true);
  assert.equal(ok.total, 100);

  const bad = validateWeights({ ...DEFAULT_WEIGHTS, technicalSkills: 40 });
  assert.equal(bad.valid, false);
  assert.equal(bad.total, 110);

  const negative = validateWeights({ ...DEFAULT_WEIGHTS, projects: -5, technicalSkills: 55 });
  assert.equal(negative.valid, false);
});

test('computeWeightedScore calculates exact weighted average and clamps bounds', () => {
  const score = computeWeightedScore(
    {
      technicalSkills: 90,
      projects: 80,
      academics: 70,
      internships: 60,
      certifications: 100,
      achievements: 50,
    },
    DEFAULT_WEIGHTS,
  );
  // 90*0.3 + 80*0.2 + 70*0.15 + 60*0.15 + 100*0.1 + 50*0.1 = 27 + 16 + 10.5 + 9 + 10 + 5 = 77.5
  assert.equal(score, 77.5);

  const clamped = computeWeightedScore(
    {
      technicalSkills: 150,
      projects: -20,
      academics: 100,
      internships: 100,
      certifications: 100,
      achievements: 100,
    },
    DEFAULT_WEIGHTS,
  );
  // 100*0.3 + 0*0.2 + 100*0.5 = 80
  assert.equal(clamped, 80);
});

test('classifyPerformance maps thresholds accurately', () => {
  assert.equal(classifyPerformance(91), 'Exceptional');
  assert.equal(classifyPerformance(85), 'Exceptional');
  assert.equal(classifyPerformance(78), 'Strong');
  assert.equal(classifyPerformance(70), 'Strong');
  assert.equal(classifyPerformance(60), 'Developing');
  assert.equal(classifyPerformance(42), 'Needs Improvement');
});

test('matchSpecializationSkills identifies matched and missing skills case-insensitively', () => {
  const match = matchSpecializationSkills(['Python', 'SQL', 'Machine Learning', 'Docker'], {
    coreSkills: ['Python', 'TensorFlow', 'Machine Learning', 'SQL'],
    preferredSkills: ['Docker', 'Kubernetes'],
  });
  assert.deepEqual(match.matchedCoreSkills, ['Python', 'Machine Learning', 'SQL']);
  assert.deepEqual(match.missingCoreSkills, ['TensorFlow']);
  assert.deepEqual(match.matchedPreferredSkills, ['Docker']);
  assert.equal(match.skillMatchPercent, 69.5);
});

test('rankCandidates assigns overall and specialization-wise ranks with tie support', () => {
  const base: Omit<CandidateRanking, 'id' | 'candidateName' | 'specializationId' | 'overallScore'> = {
    ownerId: 'u1',
    resumeId: 'r1',
    registrationId: 'REG-1',
    specializationName: 'CSE',
    topSkills: ['React'],
    scoreBreakdown: {
      technicalSkills: 80,
      projects: 80,
      academics: 80,
      internships: 80,
      certifications: 80,
      achievements: 80,
    },
    skillMatchPercent: 80,
    performanceCategory: 'Strong',
    analyzedAt: '2026-12-01T10:00:00.000Z',
    updatedAt: '2026-12-01T10:00:00.000Z',
  };

  const candidates: CandidateRanking[] = [
    { ...base, id: 'a', candidateName: 'Alice', specializationId: 'cse', overallScore: 90 },
    { ...base, id: 'b', candidateName: 'Bob', specializationId: 'aiml', overallScore: 85 },
    { ...base, id: 'c', candidateName: 'Cara', specializationId: 'cse', overallScore: 85 },
    { ...base, id: 'd', candidateName: 'Dan', specializationId: 'cse', overallScore: 70 },
  ];

  const ranked = rankCandidates(candidates);
  assert.equal(ranked.find((c) => c.id === 'a')?.overallRank, 1);
  assert.equal(ranked.find((c) => c.id === 'b')?.overallRank, 2);
  assert.equal(ranked.find((c) => c.id === 'c')?.overallRank, 2);
  assert.equal(ranked.find((c) => c.id === 'd')?.overallRank, 4);

  const cseOnly = rankCandidates(candidates, { specializationId: 'cse' });
  assert.equal(cseOnly.length, 3);
  assert.equal(cseOnly.find((c) => c.id === 'c')?.specializationRank, 2);
  assert.equal(cseOnly.find((c) => c.id === 'd')?.specializationRank, 3);
});

test('validateUploadFile enforces extensions and 8MB cap', () => {
  assert.equal(validateUploadFile({ name: 'resume.pdf', size: 1024 }).valid, true);
  assert.equal(validateUploadFile({ name: 'cv.DOCX', size: 4096 }).valid, true);
  assert.equal(validateUploadFile({ name: 'script.exe', size: 512 }).valid, false);
  assert.equal(validateUploadFile({ name: 'empty.pdf', size: 0 }).valid, false);
  assert.equal(validateUploadFile({ name: 'huge.pdf', size: 9 * 1024 * 1024 }).valid, false);
});

test('preprocessResumeText normalizes whitespace and strips null bytes', () => {
  const cleaned = preprocessResumeText('Hello\u0000   world\r\n\r\n\r\nSection   2');
  assert.equal(cleaned, 'Hello world\n\nSection 2');
});

test('formatCsvReport neutralizes formula injection and escapes quotes', () => {
  const csv = formatCsvReport(['Name', 'Note'], [['=SUM(A1)', 'Said "Hi", ok']]);
  assert.equal(csv, 'Name,Note\r\n\'=SUM(A1),"Said ""Hi"", ok"');
});
