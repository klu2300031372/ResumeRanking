import React, { useRef, useState } from 'react';
import { Check, FileText, Loader2, Sparkles, Upload } from 'lucide-react';
import { SAMPLE_CVS } from '../data/seedData';
import type { EvaluationWeights, ResumeAnalysis, Specialization, UserProfile } from '../types';
import { preprocessResumeText, validateUploadFile } from '../utils/scoring';
import { AnalysisDetailView } from './AnalysisDetailView';

interface CvUploadPageProps {
  profile: UserProfile;
  specializations: Specialization[];
  weights: EvaluationWeights;
  initialSpecializationId?: string;
  onSaveAnalysis: (analysisData: Omit<ResumeAnalysis, 'id' | 'ownerId' | 'createdAt' | 'updatedAt'>) => Promise<ResumeAnalysis>;
}

const PIPELINE_STAGES = [
  'Resume upload validated',
  'Document text extraction',
  'Text preprocessing & cleanup',
  'Personal information extraction',
  'Education extraction',
  'Technical skill identification',
  'Project identification',
  'Internship & experience extraction',
  'Certification extraction',
  'Specialization alignment check',
  'Core & preferred skill matching',
  'Weighted candidate scoring',
  'Ranking cohort preparation',
  'Actionable feedback generation',
];

export function CvUploadPage({
  profile,
  specializations,
  weights,
  initialSpecializationId,
  onSaveAnalysis,
}: CvUploadPageProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [studentName, setStudentName] = useState(profile.name || '');
  const [registrationId, setRegistrationId] = useState(profile.registrationId || '');
  const [specializationId, setSpecializationId] = useState(
    initialSpecializationId || profile.specializationId || specializations[0]?.id || 'cse',
  );
  const [jobDescription, setJobDescription] = useState('');

  const [fileName, setFileName] = useState('');
  const [fileType, setFileType] = useState('');
  const [fileSize, setFileSize] = useState(0);
  const [extractedText, setExtractedText] = useState('');
  const [pageCount, setPageCount] = useState<number | null>(null);

  const [isDragging, setIsDragging] = useState(false);
  const [extracting, setExtracting] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);
  const [activeStage, setActiveStage] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [completedAnalysis, setCompletedAnalysis] = useState<ResumeAnalysis | null>(null);

  const selectedSpec = specializations.find((s) => s.id === specializationId) ?? specializations[0];

  const handleFileSelected = async (file: File) => {
    setError(null);
    const check = validateUploadFile({ name: file.name, size: file.size });
    if (!check.valid) {
      setError(check.error || 'Unsupported file.');
      return;
    }

    setExtracting(true);
    try {
      const formData = new FormData();
      formData.append('file', file);

      const response = await fetch('/api/cv/extract', {
        method: 'POST',
        body: formData,
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'Failed to extract resume text.');
      }

      setFileName(data.fileName);
      setFileType(data.fileType);
      setFileSize(data.fileSize);
      setExtractedText(data.text);
      setPageCount(data.pageCount ?? 1);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to read resume file.');
    } finally {
      setExtracting(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) void handleFileSelected(file);
  };

  const loadSampleCv = (key: string) => {
    const sample = SAMPLE_CVS[key];
    if (!sample) return;
    setError(null);
    setStudentName(sample.studentName);
    setRegistrationId(sample.registrationId);
    setSpecializationId(sample.specializationId);
    setFileName(`${sample.studentName.replace(/\s+/g, '_')}_Sample_CV.txt`);
    setFileType('TXT');
    setFileSize(sample.text.length);
    setExtractedText(preprocessResumeText(sample.text));
    setPageCount(1);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!studentName.trim()) {
      setError('Please enter the student name.');
      return;
    }
    if (!registrationId.trim()) {
      setError('Please enter a valid registration ID.');
      return;
    }
    if (extractedText.trim().length < 40) {
      setError('Please upload a resume file or load a sample CV with at least 40 characters of text.');
      return;
    }

    setAnalyzing(true);
    setActiveStage(3);

    const progressTimer = setInterval(() => {
      setActiveStage((prev) => (prev < 11 ? prev + 1 : prev));
    }, 650);

    try {
      const response = await fetch('/api/cv/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          cvText: extractedText,
          fileName: fileName || 'submitted_resume.txt',
          fileType: fileType || 'TXT',
          fileSize,
          studentName: studentName.trim(),
          registrationId: registrationId.trim().toUpperCase(),
          specializationId,
          jobDescription: jobDescription.trim() || undefined,
          weights,
          specializationConfig: selectedSpec,
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'Resume analysis failed.');
      }

      setActiveStage(13);
      const saved = await onSaveAnalysis(data);
      setCompletedAnalysis(saved);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to analyze resume right now.');
    } finally {
      clearInterval(progressTimer);
      setAnalyzing(false);
    }
  };

  if (completedAnalysis) {
    return (
      <AnalysisDetailView
        analysis={completedAnalysis}
        onBack={() => {
          setCompletedAnalysis(null);
          setExtractedText('');
          setFileName('');
          setFileType('');
          setFileSize(0);
          setPageCount(null);
        }}
        onBackLabel="Screen another CV"
      />
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-950">CV Upload &amp; Analysis</h1>
          <p className="text-sm text-slate-500 mt-1">
            Upload a PDF, DOCX, or TXT resume for structured extraction and specialization-aware evaluation.
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0 flex-wrap">
          <span className="text-xs text-slate-500">Samples:</span>
          {Object.entries(SAMPLE_CVS).map(([key, sample]) => (
            <button
              key={key}
              type="button"
              onClick={() => loadSampleCv(key)}
              disabled={analyzing || extracting}
              className="px-3 py-1.5 text-xs font-medium text-navy-900 bg-white border border-slate-200 hover:border-navy-900 rounded-lg transition-colors whitespace-nowrap shrink-0"
            >
              {sample.specializationId.toUpperCase()}
            </button>
          ))}
        </div>
      </div>

      {error && (
        <div
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
        >
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="grid lg:grid-cols-12 gap-6 items-start">
        {/* Left: Upload + Student Details */}
        <div className="lg:col-span-7 space-y-6">
          <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
            <h2 className="text-sm font-semibold text-slate-900">1. Upload Resume Document</h2>

            <div
              onDragOver={(e) => {
                e.preventDefault();
                setIsDragging(true);
              }}
              onDragLeave={() => setIsDragging(false)}
              onDrop={handleDrop}
              className={`border-2 border-dashed rounded-xl p-8 text-center transition-colors ${
                isDragging ? 'border-navy-900 bg-navy-50' : 'border-slate-300 bg-slate-50/70'
              }`}
            >
              <input
                ref={fileInputRef}
                type="file"
                accept=".pdf,.docx,.txt"
                className="hidden"
                aria-label="Upload resume file"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) void handleFileSelected(file);
                }}
              />

              <div className="w-11 h-11 rounded-xl bg-white border border-slate-200 text-navy-900 flex items-center justify-center mx-auto mb-3">
                {extracting ? (
                  <Loader2 className="w-5 h-5 animate-spin" />
                ) : (
                  <Upload className="w-5 h-5" />
                )}
              </div>

              {fileName ? (
                <div>
                  <p className="text-sm font-semibold text-slate-900 flex items-center justify-center gap-1.5">
                    <FileText className="w-4 h-4 text-navy-900" />
                    {fileName}
                  </p>
                  <p className="text-xs text-slate-500 mt-1 font-mono tabular-nums">
                    {fileType} · {(fileSize / 1024).toFixed(1)} KB
                    {pageCount ? ` · ${pageCount} page${pageCount > 1 ? 's' : ''}` : ''}
                    {` · ${extractedText.split(/\s+/).filter(Boolean).length} words`}
                  </p>
                </div>
              ) : (
                <div>
                  <p className="text-sm font-medium text-slate-800">
                    Drag and drop your CV here, or browse from your device
                  </p>
                  <p className="text-xs text-slate-500 mt-1">
                    Supports PDF, DOCX, and TXT files up to 8 MB
                  </p>
                </div>
              )}

              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                disabled={extracting || analyzing}
                className="mt-4 px-4 py-2 text-xs font-semibold text-navy-900 bg-white border border-slate-300 hover:border-navy-900 rounded-lg transition-colors"
              >
                {fileName ? 'Replace File' : 'Choose File'}
              </button>
            </div>

            {extractedText && (
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label htmlFor="cv-preview" className="text-xs font-medium text-slate-700">
                    Extracted Document Preview (editable before submission)
                  </label>
                  <span className="text-[11px] font-mono text-slate-400 tabular-nums">
                    {extractedText.length} chars
                  </span>
                </div>
                <textarea
                  id="cv-preview"
                  rows={8}
                  value={extractedText}
                  onChange={(e) => setExtractedText(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 p-3 text-xs font-mono text-slate-700 leading-relaxed focus:outline-none focus:border-navy-900 focus:ring-2 focus:ring-navy-900/10"
                />
              </div>
            )}
          </div>

          <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
            <h2 className="text-sm font-semibold text-slate-900">2. Candidate &amp; Specialization Details</h2>

            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="cv-student-name" className="block text-xs font-medium text-slate-700 mb-1.5">
                  Student Name
                </label>
                <input
                  id="cv-student-name"
                  type="text"
                  value={studentName}
                  onChange={(e) => setStudentName(e.target.value)}
                  placeholder="Full name"
                  required
                  className="w-full h-10 px-3 rounded-lg border border-slate-200 text-sm text-slate-900 focus:outline-none focus:border-navy-900 focus:ring-2 focus:ring-navy-900/10"
                />
              </div>
              <div>
                <label htmlFor="cv-reg-id" className="block text-xs font-medium text-slate-700 mb-1.5">
                  Registration ID
                </label>
                <input
                  id="cv-reg-id"
                  type="text"
                  value={registrationId}
                  onChange={(e) => setRegistrationId(e.target.value)}
                  placeholder="e.g. 21CSE1042"
                  required
                  className="w-full h-10 px-3 rounded-lg border border-slate-200 text-sm font-mono text-slate-900 focus:outline-none focus:border-navy-900 focus:ring-2 focus:ring-navy-900/10"
                />
              </div>
            </div>

            <div>
              <label htmlFor="cv-spec" className="block text-xs font-medium text-slate-700 mb-1.5">
                Academic Specialization
              </label>
              <select
                id="cv-spec"
                value={specializationId}
                onChange={(e) => setSpecializationId(e.target.value)}
                className="w-full h-10 px-3 rounded-lg border border-slate-200 text-sm text-slate-900 bg-white focus:outline-none focus:border-navy-900 focus:ring-2 focus:ring-navy-900/10"
              >
                {specializations.map((spec) => (
                  <option key={spec.id} value={spec.id}>
                    {spec.code} — {spec.name}
                  </option>
                ))}
              </select>
            </div>

            {selectedSpec && (
              <div className="bg-slate-50 rounded-lg border border-slate-200 p-4 space-y-2">
                <p className="text-xs font-semibold text-slate-800">
                  Required Core Skills ({selectedSpec.code})
                </p>
                <p className="text-xs text-slate-600 leading-relaxed">
                  {selectedSpec.coreSkills.join(' · ')}
                </p>
                <p className="text-xs font-medium text-slate-700 pt-1">Preferred Skills</p>
                <p className="text-xs text-slate-500 leading-relaxed">
                  {selectedSpec.preferredSkills.join(' · ')}
                </p>
              </div>
            )}

            <div>
              <label htmlFor="cv-jd" className="block text-xs font-medium text-slate-700 mb-1.5">
                Target Job Description (optional)
              </label>
              <textarea
                id="cv-jd"
                rows={4}
                value={jobDescription}
                onChange={(e) => setJobDescription(e.target.value)}
                placeholder="Paste a role description to compute semantic resume-job alignment alongside the specialization score."
                className="w-full rounded-lg border border-slate-200 p-3 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-navy-900 focus:ring-2 focus:ring-navy-900/10"
              />
            </div>

            <button
              type="submit"
              disabled={analyzing || extracting}
              className="w-full h-11 inline-flex items-center justify-center gap-2 rounded-lg bg-navy-900 hover:bg-navy-800 text-white text-sm font-semibold transition-colors disabled:opacity-60"
            >
              {analyzing ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Analyzing Resume with Gemini...
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4" />
                  Submit CV for Analysis
                </>
              )}
            </button>
          </div>
        </div>

        {/* Right: Active Scoring Weights & 14-Stage Pipeline */}
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-white border border-slate-200 rounded-xl p-6">
            <h2 className="text-sm font-semibold text-slate-900 mb-3">Active Evaluation Weights</h2>
            <dl className="divide-y divide-slate-100 text-xs">
              <div className="py-2 flex justify-between">
                <dt className="text-slate-600">Technical Skills</dt>
                <dd className="font-mono font-semibold text-navy-900 tabular-nums">{weights.technicalSkills}%</dd>
              </div>
              <div className="py-2 flex justify-between">
                <dt className="text-slate-600">Projects</dt>
                <dd className="font-mono font-semibold text-navy-900 tabular-nums">{weights.projects}%</dd>
              </div>
              <div className="py-2 flex justify-between">
                <dt className="text-slate-600">Academic Qualifications</dt>
                <dd className="font-mono font-semibold text-navy-900 tabular-nums">{weights.academics}%</dd>
              </div>
              <div className="py-2 flex justify-between">
                <dt className="text-slate-600">Internships &amp; Experience</dt>
                <dd className="font-mono font-semibold text-navy-900 tabular-nums">{weights.internships}%</dd>
              </div>
              <div className="py-2 flex justify-between">
                <dt className="text-slate-600">Certifications</dt>
                <dd className="font-mono font-semibold text-navy-900 tabular-nums">{weights.certifications}%</dd>
              </div>
              <div className="py-2 flex justify-between">
                <dt className="text-slate-600">Achievements &amp; Competencies</dt>
                <dd className="font-mono font-semibold text-navy-900 tabular-nums">{weights.achievements}%</dd>
              </div>
            </dl>
          </div>

          <div className="bg-white border border-slate-200 rounded-xl p-6">
            <h2 className="text-sm font-semibold text-slate-900 mb-3">Analysis Pipeline</h2>
            <ol className="space-y-2 text-xs">
              {PIPELINE_STAGES.map((stage, idx) => {
                const done = extractedText && idx < (analyzing ? activeStage : 3);
                const current = analyzing && idx === activeStage;
                return (
                  <li key={stage} className="flex items-center gap-2.5">
                    <span
                      className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-mono shrink-0 ${
                        done
                          ? 'bg-emerald-100 text-emerald-800'
                          : current
                            ? 'bg-navy-900 text-white'
                            : 'bg-slate-100 text-slate-500'
                      }`}
                    >
                      {done ? <Check className="w-3 h-3" /> : idx + 1}
                    </span>
                    <span
                      className={
                        done
                          ? 'text-slate-800 font-medium'
                          : current
                            ? 'text-navy-900 font-semibold'
                            : 'text-slate-500'
                      }
                    >
                      {stage}
                    </span>
                  </li>
                );
              })}
            </ol>
          </div>
        </div>
      </form>
    </div>
  );
}
