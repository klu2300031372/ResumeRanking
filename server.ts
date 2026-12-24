import 'dotenv/config';
import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import multer from 'multer';
import mammoth from 'mammoth';
import { extractText, getDocumentProxy } from 'unpdf';
import { z } from 'zod';
import { GoogleGenAI } from '@google/genai';
import {
  DEFAULT_WEIGHTS,
  MAX_UPLOAD_BYTES,
  classifyPerformance,
  clampScore,
  computeWeightedScore,
  matchSpecializationSkills,
  preprocessResumeText,
  validateUploadFile,
  validateWeights,
} from './src/utils/scoring.ts';
import { DEFAULT_SPECIALIZATIONS } from './src/data/seedData.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
});

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: MAX_UPLOAD_BYTES,
    files: 1,
  },
});

const weightsSchema = z.object({
  technicalSkills: z.number().min(0).max(100),
  projects: z.number().min(0).max(100),
  academics: z.number().min(0).max(100),
  internships: z.number().min(0).max(100),
  certifications: z.number().min(0).max(100),
  achievements: z.number().min(0).max(100),
});

const specializationSchema = z.object({
  id: z.string().min(1).max(64),
  code: z.string().min(1).max(16),
  name: z.string().min(1).max(120),
  shortName: z.string().min(1).max(40),
  description: z.string().max(600),
  coreSkills: z.array(z.string().max(80)).max(30),
  preferredSkills: z.array(z.string().max(80)).max(30),
});

const analyzeRequestSchema = z.object({
  cvText: z.string().min(40, 'Resume text must contain at least 40 characters for analysis.').max(35000),
  fileName: z.string().min(1).max(200),
  fileType: z.string().min(1).max(32),
  fileSize: z.number().min(0).max(10485760).optional(),
  studentName: z.string().min(1).max(120),
  registrationId: z.string().min(1).max(48),
  specializationId: z.string().min(1).max(64),
  jobDescription: z.string().max(8000).optional(),
  weights: weightsSchema.optional(),
  specializationConfig: specializationSchema.optional(),
});

const ANALYSIS_JSON_SCHEMA = {
  type: 'object',
  properties: {
    personalInfo: {
      type: 'object',
      properties: {
        fullName: { type: 'string' },
        email: { type: 'string' },
        phone: { type: 'string' },
        location: { type: 'string' },
        linkedin: { type: 'string' },
        github: { type: 'string' },
        portfolio: { type: 'string' },
      },
    },
    education: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          degree: { type: 'string' },
          institution: { type: 'string' },
          fieldOfStudy: { type: 'string' },
          graduationYear: { type: 'string' },
          gpaOrScore: { type: 'string' },
        },
        required: ['degree', 'institution'],
      },
    },
    skills: {
      type: 'array',
      items: { type: 'string' },
    },
    projects: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          title: { type: 'string' },
          description: { type: 'string' },
          technologies: { type: 'array', items: { type: 'string' } },
          impact: { type: 'string' },
        },
        required: ['title', 'description', 'technologies'],
      },
    },
    internships: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          role: { type: 'string' },
          company: { type: 'string' },
          duration: { type: 'string' },
          highlights: { type: 'string' },
        },
        required: ['role', 'company', 'highlights'],
      },
    },
    certifications: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          name: { type: 'string' },
          issuer: { type: 'string' },
          year: { type: 'string' },
        },
        required: ['name'],
      },
    },
    achievements: {
      type: 'array',
      items: { type: 'string' },
    },
    detectedSpecialization: { type: 'string' },
    scoreBreakdown: {
      type: 'object',
      properties: {
        technicalSkills: { type: 'number' },
        projects: { type: 'number' },
        academics: { type: 'number' },
        internships: { type: 'number' },
        certifications: { type: 'number' },
        achievements: { type: 'number' },
      },
      required: ['technicalSkills', 'projects', 'academics', 'internships', 'certifications', 'achievements'],
    },
    semanticSummary: { type: 'string' },
    jobMatchScore: { type: 'number' },
    jobMatchNotes: { type: 'string' },
    strengths: { type: 'array', items: { type: 'string' } },
    suggestions: { type: 'array', items: { type: 'string' } },
  },
  required: [
    'personalInfo',
    'education',
    'skills',
    'projects',
    'internships',
    'certifications',
    'achievements',
    'detectedSpecialization',
    'scoreBreakdown',
    'semanticSummary',
    'strengths',
    'suggestions',
  ],
};

function sanitizeString(value: unknown, maxLen: number): string {
  if (typeof value !== 'string') return '';
  return value.trim().slice(0, maxLen);
}

function sanitizeStringArray(arr: unknown, maxItems: number, maxLen = 120): string[] {
  if (!Array.isArray(arr)) return [];
  return arr
    .map((item) => sanitizeString(item, maxLen))
    .filter(Boolean)
    .slice(0, maxItems);
}

function safeFileType(fileName: string): string {
  const lower = fileName.toLowerCase();
  if (lower.endsWith('.pdf')) return 'PDF';
  if (lower.endsWith('.docx')) return 'DOCX';
  if (lower.endsWith('.txt')) return 'TXT';
  return 'DOCUMENT';
}

async function createApp() {
  const app = express();
  app.use(express.json({ limit: '2mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({
      status: 'ok',
      aiConfigured: Boolean(process.env.GEMINI_API_KEY),
    });
  });

  app.post('/api/cv/extract', (req, res) => {
    upload.single('file')(req, res, async (err) => {
      if (err) {
        if (err instanceof multer.MulterError && err.code === 'LIMIT_FILE_SIZE') {
          res.status(400).json({ error: 'File size exceeds the 8 MB limit.' });
          return;
        }
        res.status(400).json({ error: err instanceof Error ? err.message : 'Upload failed.' });
        return;
      }

      const file = req.file;
      if (!file) {
        res.status(400).json({ error: 'Please select a PDF, DOCX, or TXT resume file to upload.' });
        return;
      }

      const validation = validateUploadFile({ name: file.originalname, size: file.size });
      if (!validation.valid) {
        res.status(400).json({ error: validation.error });
        return;
      }

      const fileType = safeFileType(file.originalname);

      try {
        let rawText = '';
        let pageCount = 1;

        if (fileType === 'PDF') {
          const pdf = await getDocumentProxy(new Uint8Array(file.buffer));
          const result = await extractText(pdf, { mergePages: true });
          rawText = typeof result.text === 'string' ? result.text : '';
          pageCount = typeof result.totalPages === 'number' ? result.totalPages : 1;
        } else if (fileType === 'DOCX') {
          const result = await mammoth.extractRawText({ buffer: file.buffer });
          rawText = result.value || '';
        } else {
          rawText = file.buffer.toString('utf-8');
        }

        const cleaned = preprocessResumeText(rawText);
        if (cleaned.length < 20) {
          res.status(422).json({
            error:
              'Could not extract sufficient readable text from this file. Scanned image-only PDFs are not supported—please upload a text-based PDF, DOCX, or TXT resume.',
          });
          return;
        }

        const wordCount = cleaned.split(/\s+/).filter(Boolean).length;

        res.json({
          fileName: file.originalname.slice(0, 200),
          fileType,
          fileSize: file.size,
          text: cleaned,
          pageCount,
          wordCount,
        });
      } catch (extractError) {
        console.error('Resume extraction error:', extractError);
        res.status(422).json({
          error: 'Failed to parse document contents. Ensure the file is not password-protected or corrupted.',
        });
      }
    });
  });

  app.post('/api/cv/analyze', async (req, res) => {
    const parsedBody = analyzeRequestSchema.safeParse(req.body);
    if (!parsedBody.success) {
      res.status(400).json({
        error: parsedBody.error.issues[0]?.message || 'Invalid resume analysis request payload.',
      });
      return;
    }

    if (!process.env.GEMINI_API_KEY) {
      res.status(503).json({
        error:
          'GEMINI_API_KEY is not configured on the server. Add your Gemini API key in Settings > Secrets to enable AI resume analysis.',
      });
      return;
    }

    const input = parsedBody.data;
    const cleanedText = preprocessResumeText(input.cvText);

    const spec =
      input.specializationConfig ||
      DEFAULT_SPECIALIZATIONS.find((s) => s.id === input.specializationId) ||
      DEFAULT_SPECIALIZATIONS[0];

    const weights = input.weights ?? DEFAULT_WEIGHTS;
    const weightCheck = validateWeights(weights);
    const activeWeights = weightCheck.valid ? weights : DEFAULT_WEIGHTS;

    const systemInstruction = `You are a rigorous academic CV screening and talent assessment evaluator.
Analyze the provided student resume strictly against the selected academic specialization.

CRITICAL ANTI-FABRICATION RULES:
1. Extract ONLY facts, skills, degrees, projects, internships, certifications, and achievements explicitly present in the resume text.
2. NEVER invent, assume, extrapolate, or add qualifications, metrics, tools, or experiences that do not appear in the resume.
3. If a section is absent in the resume (for example, no internships or no certifications), return an empty array for that section and score that criterion low (0 to 25).
4. Score each of the six criteria from 0 to 100 fairly and conservatively based solely on evidence inside the resume:
   - technicalSkills: depth, relevance, and alignment with the specialization's core and preferred skills.
   - projects: technical rigor, relevance to the specialization, tools used, and quantified outcomes.
   - academics: degree alignment, GPA/CGPA standing, relevant coursework.
   - internships: industry/research internships, duration, responsibility, measurable engineering impact.
   - certifications: recognized, specialization-relevant technical certifications.
   - achievements: hackathons, publications, academic honors, leadership, competitions.
5. Keep semanticSummary factual and concise (2-3 sentences).
6. Keep strengths and suggestions specific, grounded, and actionable (3-5 items each).
7. Respond ONLY with valid JSON conforming to the requested schema.`;

    const prompt = `SELECTED SPECIALIZATION: ${spec.name} (${spec.code})
Specialization Focus: ${spec.description}
Required Core Skills: ${spec.coreSkills.join(', ')}
Preferred Skills: ${spec.preferredSkills.join(', ')}

STUDENT SUBMISSION METADATA:
Name: ${input.studentName}
Registration ID: ${input.registrationId}
${input.jobDescription?.trim() ? `\nTARGET JOB DESCRIPTION:\n${input.jobDescription.trim().slice(0, 4000)}\nEvaluate semantic fit against this job description and populate jobMatchScore (0-100) and jobMatchNotes.` : '\nNo target job description provided. Omit jobMatchScore or set to 0 and leave jobMatchNotes empty.'}

RESUME TEXT:
"""
${cleanedText}
"""`;

    try {
      const interaction = await ai.interactions.create({
        model: 'gemini-helium',
        system_instruction: systemInstruction,
        input: prompt,
        store: false,
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: ANALYSIS_JSON_SCHEMA,
        },
      });

      const rawOutput = interaction.output_text?.trim();
      if (!rawOutput) {
        res.status(502).json({ error: 'Gemini returned an empty analysis response. Please try again.' });
        return;
      }

      let aiData: Record<string, any>;
      try {
        aiData = JSON.parse(rawOutput);
      } catch {
        res.status(502).json({ error: 'Failed to parse structured JSON from Gemini response.' });
        return;
      }

      const skills = sanitizeStringArray(aiData.skills, 60, 80);
      const skillMatch = matchSpecializationSkills(skills, spec);

      const rawBreakdown = aiData.scoreBreakdown || {};
      const scoreBreakdown = {
        technicalSkills: clampScore(Number(rawBreakdown.technicalSkills)),
        projects: clampScore(Number(rawBreakdown.projects)),
        academics: clampScore(Number(rawBreakdown.academics)),
        internships: clampScore(Number(rawBreakdown.internships)),
        certifications: clampScore(Number(rawBreakdown.certifications)),
        achievements: clampScore(Number(rawBreakdown.achievements)),
      };

      const overallScore = computeWeightedScore(scoreBreakdown, activeWeights);
      const performanceCategory = classifyPerformance(overallScore);

      const rawPersonal = aiData.personalInfo && typeof aiData.personalInfo === 'object' ? aiData.personalInfo : {};
      const personalInfo: Record<string, string> = {};
      for (const key of ['fullName', 'email', 'phone', 'location', 'linkedin', 'github', 'portfolio'] as const) {
        const val = sanitizeString(rawPersonal[key], 160);
        if (val) personalInfo[key] = val;
      }

      const education = Array.isArray(aiData.education)
        ? aiData.education
            .filter((e: any) => e && typeof e === 'object')
            .slice(0, 12)
            .map((e: any) => ({
              degree: sanitizeString(e.degree, 120) || 'Degree',
              institution: sanitizeString(e.institution, 160) || 'Institution',
              fieldOfStudy: sanitizeString(e.fieldOfStudy, 120),
              graduationYear: sanitizeString(e.graduationYear, 32),
              gpaOrScore: sanitizeString(e.gpaOrScore, 48),
            }))
        : [];

      const projects = Array.isArray(aiData.projects)
        ? aiData.projects
            .filter((p: any) => p && typeof p === 'object')
            .slice(0, 15)
            .map((p: any) => ({
              title: sanitizeString(p.title, 140) || 'Project',
              description: sanitizeString(p.description, 450),
              technologies: sanitizeStringArray(p.technologies, 12, 50),
              impact: sanitizeString(p.impact, 240),
            }))
        : [];

      const internships = Array.isArray(aiData.internships)
        ? aiData.internships
            .filter((i: any) => i && typeof i === 'object')
            .slice(0, 15)
            .map((i: any) => ({
              role: sanitizeString(i.role, 120) || 'Intern',
              company: sanitizeString(i.company, 140) || 'Organization',
              duration: sanitizeString(i.duration, 64),
              highlights: sanitizeString(i.highlights, 450),
            }))
        : [];

      const certifications = Array.isArray(aiData.certifications)
        ? aiData.certifications
            .filter((c: any) => c && typeof c === 'object')
            .slice(0, 20)
            .map((c: any) => ({
              name: sanitizeString(c.name, 160) || 'Certification',
              issuer: sanitizeString(c.issuer, 120),
              year: sanitizeString(c.year, 24),
            }))
        : [];

      const result = {
        studentName: sanitizeString(input.studentName, 120),
        registrationId: sanitizeString(input.registrationId, 48),
        specializationId: spec.id,
        specializationName: spec.name,
        fileName: sanitizeString(input.fileName, 200),
        fileType: sanitizeString(input.fileType, 32),
        fileSize: input.fileSize ?? 0,
        extractedTextSnippet: cleanedText.slice(0, 3800),
        personalInfo,
        education,
        skills,
        projects,
        internships,
        certifications,
        achievements: sanitizeStringArray(aiData.achievements, 20, 220),
        detectedSpecialization: sanitizeString(aiData.detectedSpecialization, 120) || spec.name,
        matchedCoreSkills: skillMatch.matchedCoreSkills.slice(0, 30),
        missingCoreSkills: skillMatch.missingCoreSkills.slice(0, 30),
        matchedPreferredSkills: skillMatch.matchedPreferredSkills.slice(0, 30),
        skillMatchPercent: skillMatch.skillMatchPercent,
        scoreBreakdown,
        weightsUsed: activeWeights,
        overallScore,
        performanceCategory,
        semanticSummary: sanitizeString(aiData.semanticSummary, 1400),
        jobMatchScore: input.jobDescription?.trim() ? clampScore(Number(aiData.jobMatchScore)) : 0,
        jobMatchNotes: input.jobDescription?.trim() ? sanitizeString(aiData.jobMatchNotes, 950) : '',
        strengths: sanitizeStringArray(aiData.strengths, 15, 240),
        suggestions: sanitizeStringArray(aiData.suggestions, 15, 240),
        status: 'completed' as const,
      };

      res.json(result);
    } catch (error: any) {
      console.error('Gemini analysis error:', error);
      const status = typeof error?.status === 'number' ? error.status : 500;
      const message = error?.message || 'Unable to complete resume analysis right now.';
      if (status === 400 || status === 403) {
        res.status(status).json({
          error: 'Gemini API request was rejected. Please verify your GEMINI_API_KEY in Settings > Secrets.',
        });
        return;
      }
      if (status === 429) {
        res.status(429).json({
          error: 'Gemini API rate limit or quota reached. Please wait a moment and try again.',
        });
        return;
      }
      res.status(502).json({ error: message });
    }
  });

  if (process.env.NODE_ENV === 'production') {
    const distDir = path.resolve(__dirname, 'dist');
    if (fs.existsSync(distDir)) {
      app.use(express.static(distDir));
      app.get('*', (_req, res) => {
        res.sendFile(path.join(distDir, 'index.html'));
      });
    }
  } else {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server listening on http://localhost:${PORT}`);
  });
}

createApp().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
