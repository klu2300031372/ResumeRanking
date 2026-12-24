import { ArrowLeft, CheckCircle2, Download, FileJson, XCircle } from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import type { ResumeAnalysis } from '../types';
import { downloadAnalysisJson, downloadAnalysisPdf } from '../utils/exporters';

interface AnalysisDetailViewProps {
  analysis: ResumeAnalysis;
  onBack?: () => void;
  onBackLabel?: string;
}

export function AnalysisDetailView({
  analysis,
  onBack,
  onBackLabel = 'Back',
}: AnalysisDetailViewProps) {
  const chartData = [
    { name: 'Tech Skills', score: analysis.scoreBreakdown.technicalSkills, weight: analysis.weightsUsed.technicalSkills },
    { name: 'Projects', score: analysis.scoreBreakdown.projects, weight: analysis.weightsUsed.projects },
    { name: 'Academics', score: analysis.scoreBreakdown.academics, weight: analysis.weightsUsed.academics },
    { name: 'Internships', score: analysis.scoreBreakdown.internships, weight: analysis.weightsUsed.internships },
    { name: 'Certs', score: analysis.scoreBreakdown.certifications, weight: analysis.weightsUsed.certifications },
    { name: 'Achievements', score: analysis.scoreBreakdown.achievements, weight: analysis.weightsUsed.achievements },
  ];

  const categoryColor =
    analysis.performanceCategory === 'Exceptional'
      ? 'text-emerald-700'
      : analysis.performanceCategory === 'Strong'
        ? 'text-navy-900'
        : analysis.performanceCategory === 'Developing'
          ? 'text-amber-700'
          : 'text-red-700';

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          {onBack && (
            <button
              type="button"
              onClick={onBack}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-200 hover:border-navy-900 rounded-lg transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              {onBackLabel}
            </button>
          )}
          <div>
            <h2 className="text-xl font-bold text-slate-950">{analysis.studentName}</h2>
            <p className="text-xs text-slate-500 mt-0.5">
              <span className="font-mono">{analysis.registrationId}</span>
              <span className="mx-1.5">·</span>
              <span>{analysis.specializationName}</span>
              <span className="mx-1.5">·</span>
              <span>{analysis.fileName}</span>
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0 no-print">
          <button
            type="button"
            onClick={() => downloadAnalysisJson(analysis)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 hover:border-navy-900 rounded-lg transition-colors whitespace-nowrap"
          >
            <FileJson className="w-3.5 h-3.5" />
            Export JSON
          </button>
          <button
            type="button"
            onClick={() => downloadAnalysisPdf(analysis)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-white bg-navy-900 hover:bg-navy-800 rounded-lg transition-colors whitespace-nowrap"
          >
            <Download className="w-3.5 h-3.5" />
            Download PDF
          </button>
        </div>
      </div>

      {/* Top Assessment Summary */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-xs text-slate-500">Overall Score</p>
          <p className="text-3xl font-bold font-mono tabular-nums text-navy-900 mt-1">
            {analysis.overallScore.toFixed(1)}
            <span className="text-sm font-normal text-slate-400"> / 100</span>
          </p>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-xs text-slate-500">Performance Category</p>
          <p className={`text-xl font-semibold mt-2 ${categoryColor}`}>
            {analysis.performanceCategory}
          </p>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-xs text-slate-500">Specialization Skill Match</p>
          <p className="text-3xl font-bold font-mono tabular-nums text-slate-900 mt-1">
            {analysis.skillMatchPercent.toFixed(1)}%
          </p>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-xs text-slate-500">Extracted Skills</p>
          <p className="text-3xl font-bold font-mono tabular-nums text-slate-900 mt-1">
            {analysis.skills.length}
          </p>
        </div>
      </div>

      {/* Executive Summary + Score Breakdown Chart */}
      <div className="grid lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-6 flex flex-col justify-between gap-5">
          <div>
            <h3 className="text-sm font-semibold text-slate-900 mb-2">Assessment Summary</h3>
            <p className="text-sm text-slate-600 leading-relaxed">{analysis.semanticSummary}</p>
            {analysis.detectedSpecialization && (
              <p className="text-xs text-slate-500 mt-3">
                Detected track alignment:{' '}
                <span className="font-medium text-slate-800">{analysis.detectedSpecialization}</span>
              </p>
            )}
          </div>

          {typeof analysis.jobMatchScore === 'number' && analysis.jobMatchScore > 0 && (
            <div className="pt-4 border-t border-slate-100">
              <div className="flex items-center justify-between mb-1">
                <span className="text-xs font-medium text-slate-700">Job Description Match</span>
                <span className="font-mono text-sm font-semibold text-navy-900 tabular-nums">
                  {analysis.jobMatchScore.toFixed(1)}%
                </span>
              </div>
              {analysis.jobMatchNotes && (
                <p className="text-xs text-slate-600 leading-relaxed">{analysis.jobMatchNotes}</p>
              )}
            </div>
          )}

          <div className="pt-4 border-t border-slate-100">
            <h4 className="text-xs font-semibold text-slate-800 mb-2">Personal Information</h4>
            <dl className="grid grid-cols-2 gap-x-4 gap-y-2 text-xs">
              {analysis.personalInfo?.location && (
                <div>
                  <dt className="text-slate-400">Location</dt>
                  <dd className="text-slate-700">{analysis.personalInfo.location}</dd>
                </div>
              )}
              {analysis.personalInfo?.github && (
                <div>
                  <dt className="text-slate-400">GitHub</dt>
                  <dd className="text-slate-700 truncate">{analysis.personalInfo.github}</dd>
                </div>
              )}
              {analysis.personalInfo?.linkedin && (
                <div>
                  <dt className="text-slate-400">LinkedIn</dt>
                  <dd className="text-slate-700 truncate">{analysis.personalInfo.linkedin}</dd>
                </div>
              )}
              {analysis.personalInfo?.email && (
                <div>
                  <dt className="text-slate-400">Email</dt>
                  <dd className="text-slate-700 truncate">{analysis.personalInfo.email}</dd>
                </div>
              )}
            </dl>
          </div>
        </div>

        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-semibold text-slate-900">Weighted Criterion Scores</h3>
            <span className="text-xs text-slate-500">Scale: 0–100 per criterion</span>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} margin={{ top: 8, right: 12, left: -16, bottom: 4 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                <XAxis dataKey="name" tick={{ fontSize: 12, fill: '#475569' }} axisLine={false} tickLine={false} />
                <YAxis domain={[0, 100]} tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} />
                <Tooltip
                  formatter={(value: any, _name: any, props: any) => [
                    `${Number(value).toFixed(1)} / 100 (weight ${props.payload.weight}%)`,
                    'Score',
                  ]}
                  contentStyle={{
                    borderRadius: '8px',
                    border: '1px solid #e2e8f0',
                    fontSize: '12px',
                  }}
                />
                <Bar dataKey="score" fill="#11224d" radius={[6, 6, 0, 0]} maxBarSize={44} isAnimationActive={false} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Skill Match Matrix */}
      <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
        <h3 className="text-sm font-semibold text-slate-900">Specialization Skill Alignment</h3>
        <div className="grid md:grid-cols-3 gap-6">
          <div>
            <p className="text-xs font-medium text-emerald-700 mb-2 flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5" />
              Matched Core Skills ({analysis.matchedCoreSkills.length})
            </p>
            <p className="text-sm text-slate-700 leading-relaxed">
              {analysis.matchedCoreSkills.length > 0 ? analysis.matchedCoreSkills.join(' · ') : 'None matched'}
            </p>
          </div>
          <div>
            <p className="text-xs font-medium text-red-700 mb-2 flex items-center gap-1.5">
              <XCircle className="w-3.5 h-3.5" />
              Missing Core Skills ({analysis.missingCoreSkills.length})
            </p>
            <p className="text-sm text-slate-700 leading-relaxed">
              {analysis.missingCoreSkills.length > 0 ? analysis.missingCoreSkills.join(' · ') : 'All core skills covered'}
            </p>
          </div>
          <div>
            <p className="text-xs font-medium text-navy-900 mb-2">
              Matched Preferred Skills ({analysis.matchedPreferredSkills.length})
            </p>
            <p className="text-sm text-slate-700 leading-relaxed">
              {analysis.matchedPreferredSkills.length > 0 ? analysis.matchedPreferredSkills.join(' · ') : 'None matched'}
            </p>
          </div>
        </div>
        <div className="pt-4 border-t border-slate-100">
          <p className="text-xs font-medium text-slate-500 mb-1.5">All Extracted Technical Skills</p>
          <p className="text-sm text-slate-800 leading-relaxed">
            {analysis.skills.length > 0 ? analysis.skills.join(' · ') : 'No technical skills extracted from document.'}
          </p>
        </div>
      </div>

      {/* Strengths & Improvement Suggestions */}
      <div className="grid md:grid-cols-2 gap-6">
        <div className="bg-white border border-slate-200 rounded-xl p-6">
          <h3 className="text-sm font-semibold text-slate-900 mb-3">Key Strengths</h3>
          {analysis.strengths.length > 0 ? (
            <ul className="space-y-2.5 text-sm text-slate-700">
              {analysis.strengths.map((item, idx) => (
                <li key={idx} className="flex items-start gap-2.5">
                  <span className="font-mono text-xs text-emerald-700 mt-0.5 tabular-nums">
                    {String(idx + 1).padStart(2, '0')}
                  </span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-slate-500">No strengths noted.</p>
          )}
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-6">
          <h3 className="text-sm font-semibold text-slate-900 mb-3">Resume Improvement Suggestions</h3>
          {analysis.suggestions.length > 0 ? (
            <ul className="space-y-2.5 text-sm text-slate-700">
              {analysis.suggestions.map((item, idx) => (
                <li key={idx} className="flex items-start gap-2.5">
                  <span className="font-mono text-xs text-navy-900 mt-0.5 tabular-nums">
                    {String(idx + 1).padStart(2, '0')}
                  </span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-slate-500">No improvement suggestions recorded.</p>
          )}
        </div>
      </div>

      {/* Structured Resume Sections */}
      <div className="grid lg:grid-cols-2 gap-6">
        <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
          <h3 className="text-sm font-semibold text-slate-900">Education</h3>
          {analysis.education.length > 0 ? (
            <div className="divide-y divide-slate-100">
              {analysis.education.map((edu, idx) => (
                <div key={idx} className="py-3 first:pt-0 last:pb-0">
                  <p className="text-sm font-semibold text-slate-900">
                    {edu.degree}
                    {edu.fieldOfStudy ? ` in ${edu.fieldOfStudy}` : ''}
                  </p>
                  <p className="text-xs text-slate-600 mt-0.5">{edu.institution}</p>
                  <p className="text-xs text-slate-500 mt-0.5 font-mono tabular-nums">
                    {[edu.graduationYear, edu.gpaOrScore].filter(Boolean).join(' · ')}
                  </p>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-slate-500">No education entries extracted.</p>
          )}

          <div className="pt-4 border-t border-slate-100">
            <h3 className="text-sm font-semibold text-slate-900 mb-3">Internships &amp; Experience</h3>
            {analysis.internships.length > 0 ? (
              <div className="divide-y divide-slate-100">
                {analysis.internships.map((item, idx) => (
                  <div key={idx} className="py-3 first:pt-0 last:pb-0">
                    <p className="text-sm font-semibold text-slate-900">
                      {item.role} <span className="font-normal text-slate-500">· {item.company}</span>
                    </p>
                    {item.duration && <p className="text-xs text-slate-500 mt-0.5">{item.duration}</p>}
                    <p className="text-xs text-slate-600 mt-1 leading-relaxed">{item.highlights}</p>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-slate-500">No internship experience found in the resume.</p>
            )}
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
          <h3 className="text-sm font-semibold text-slate-900">Projects</h3>
          {analysis.projects.length > 0 ? (
            <div className="divide-y divide-slate-100">
              {analysis.projects.map((proj, idx) => (
                <div key={idx} className="py-3 first:pt-0 last:pb-0">
                  <p className="text-sm font-semibold text-slate-900">{proj.title}</p>
                  <p className="text-xs text-slate-600 mt-1 leading-relaxed">{proj.description}</p>
                  {proj.impact && <p className="text-xs text-emerald-700 mt-1">{proj.impact}</p>}
                  {proj.technologies.length > 0 && (
                    <p className="text-xs text-slate-500 mt-1">{proj.technologies.join(' · ')}</p>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-slate-500">No projects extracted.</p>
          )}

          <div className="pt-4 border-t border-slate-100 grid sm:grid-cols-2 gap-4">
            <div>
              <h3 className="text-sm font-semibold text-slate-900 mb-2">Certifications</h3>
              {analysis.certifications.length > 0 ? (
                <ul className="space-y-1.5 text-xs text-slate-700">
                  {analysis.certifications.map((cert, idx) => (
                    <li key={idx}>
                      <span className="font-medium">{cert.name}</span>
                      {(cert.issuer || cert.year) && (
                        <span className="text-slate-500">
                          {' '}
                          · {[cert.issuer, cert.year].filter(Boolean).join(' ')}
                        </span>
                      )}
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-xs text-slate-500">None listed.</p>
              )}
            </div>
            <div>
              <h3 className="text-sm font-semibold text-slate-900 mb-2">Achievements</h3>
              {analysis.achievements.length > 0 ? (
                <ul className="space-y-1.5 text-xs text-slate-700">
                  {analysis.achievements.map((ach, idx) => (
                    <li key={idx}>{ach}</li>
                  ))}
                </ul>
              ) : (
                <p className="text-xs text-slate-500">None listed.</p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
