import { ArrowRight, FileText, Trophy, Upload } from 'lucide-react';
import type { CandidateRanking, ResumeAnalysis, Specialization, UserProfile } from '../types';

interface StudentDashboardProps {
  profile: UserProfile;
  specializations: Specialization[];
  myResumes: ResumeAnalysis[];
  rankings: CandidateRanking[];
  onNavigateUpload: () => void;
  onNavigateRankings: () => void;
  onViewAnalysis: (analysis: ResumeAnalysis) => void;
}

export function StudentDashboard({
  profile,
  specializations,
  myResumes,
  rankings,
  onNavigateUpload,
  onNavigateRankings,
  onViewAnalysis,
}: StudentDashboardProps) {
  const latest = myResumes[0] ?? null;
  const spec = specializations.find((s) => s.id === (latest?.specializationId || profile.specializationId)) ?? specializations[0];

  const myRanking = latest
    ? rankings.find((r) => r.resumeId === latest.id || r.ownerId === profile.uid)
    : rankings.find((r) => r.ownerId === profile.uid);

  const sortedOverall = [...rankings].sort((a, b) => b.overallScore - a.overallScore);
  const overallPosition = myRanking ? sortedOverall.findIndex((r) => r.id === myRanking.id) + 1 : 0;

  const sameSpec = sortedOverall.filter((r) => r.specializationId === spec?.id);
  const specPosition = myRanking ? sameSpec.findIndex((r) => r.id === myRanking.id) + 1 : 0;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-950">
            Welcome, {profile.name}
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            {profile.registrationId ? (
              <>
                <span className="font-mono">{profile.registrationId}</span>
                <span className="mx-1.5">·</span>
              </>
            ) : null}
            <span>{spec?.name || 'Select a specialization'}</span>
          </p>
        </div>

        <button
          type="button"
          onClick={onNavigateUpload}
          className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-navy-900 hover:bg-navy-800 rounded-lg transition-colors whitespace-nowrap shrink-0"
        >
          <Upload className="w-4 h-4" />
          Upload New CV
        </button>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-xs text-slate-500">Total CV Analyses</p>
          <p className="text-2xl font-bold font-mono tabular-nums text-slate-950 mt-1">
            {myResumes.length}
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-xs text-slate-500">Latest Assessment Score</p>
          <p className="text-2xl font-bold font-mono tabular-nums text-navy-900 mt-1">
            {latest ? latest.overallScore.toFixed(1) : '—'}
            {latest && <span className="text-sm font-normal text-slate-400"> / 100</span>}
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-xs text-slate-500">Selected Specialization</p>
          <p className="text-lg font-semibold text-slate-900 mt-1 truncate">
            {spec?.shortName || 'Unassigned'}
          </p>
          <p className="text-xs text-slate-500 font-mono mt-0.5">{spec?.code}</p>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-xs text-slate-500">Candidate Ranking</p>
          <p className="text-2xl font-bold font-mono tabular-nums text-slate-950 mt-1">
            {overallPosition > 0 ? `#${overallPosition}` : '—'}
            {overallPosition > 0 && (
              <span className="text-xs font-sans font-normal text-slate-500 ml-1.5">
                of {rankings.length}
              </span>
            )}
          </p>
          {specPosition > 0 && (
            <p className="text-xs text-slate-500 mt-0.5">
              #{specPosition} in {spec?.code}
            </p>
          )}
        </div>
      </div>

      {latest ? (
        <div className="grid lg:grid-cols-12 gap-6">
          {/* Skills & Performance */}
          <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-6 space-y-5">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 className="text-base font-semibold text-slate-900">Latest Analysis Overview</h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  {latest.fileName} · {latest.performanceCategory} · {latest.skillMatchPercent.toFixed(1)}% skill match
                </p>
              </div>
              <button
                type="button"
                onClick={() => onViewAnalysis(latest)}
                className="inline-flex items-center gap-1 text-xs font-semibold text-navy-900 hover:underline whitespace-nowrap shrink-0"
              >
                Full report
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <p className="text-sm text-slate-600 leading-relaxed">{latest.semanticSummary}</p>

            <div className="grid sm:grid-cols-2 gap-4 pt-4 border-t border-slate-100">
              <div>
                <p className="text-xs font-medium text-slate-500 mb-1.5">Extracted Skills</p>
                <p className="text-sm text-slate-800 leading-relaxed">
                  {latest.skills.slice(0, 12).join(' · ') || 'No skills extracted'}
                </p>
              </div>
              <div>
                <p className="text-xs font-medium text-slate-500 mb-1.5">Core Skills to Add</p>
                <p className="text-sm text-slate-700 leading-relaxed">
                  {latest.missingCoreSkills.length > 0
                    ? latest.missingCoreSkills.join(' · ')
                    : 'All specialization core skills covered.'}
                </p>
              </div>
            </div>
          </div>

          {/* Improvement Suggestions */}
          <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-6">
            <h2 className="text-base font-semibold text-slate-900 mb-3">Improvement Suggestions</h2>
            {latest.suggestions.length > 0 ? (
              <ul className="space-y-3 text-sm text-slate-700">
                {latest.suggestions.map((tip, idx) => (
                  <li key={idx} className="flex items-start gap-2.5">
                    <span className="font-mono text-xs text-navy-900 mt-0.5 tabular-nums">
                      {String(idx + 1).padStart(2, '0')}
                    </span>
                    <span className="leading-relaxed">{tip}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-slate-500">No suggestions recorded for your latest upload.</p>
            )}
          </div>
        </div>
      ) : (
        <div className="bg-white border border-slate-200 rounded-xl p-10 text-center">
          <div className="w-11 h-11 rounded-xl bg-navy-50 text-navy-900 flex items-center justify-center mx-auto mb-3">
            <FileText className="w-5 h-5" />
          </div>
          <h2 className="text-base font-semibold text-slate-900 mb-1">No resumes screened yet</h2>
          <p className="text-sm text-slate-500 max-w-md mx-auto mb-5">
            Upload your PDF or DOCX CV to extract your skills, calculate your specialization-aware
            talent assessment score, and join the candidate rankings.
          </p>
          <button
            type="button"
            onClick={onNavigateUpload}
            className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-navy-900 hover:bg-navy-800 rounded-lg transition-colors"
          >
            <Upload className="w-4 h-4" />
            Upload your first CV
          </button>
        </div>
      )}

      {/* Recent Analysis History */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between gap-4">
          <h2 className="text-base font-semibold text-slate-900">Recent Analysis History</h2>
          <button
            type="button"
            onClick={onNavigateRankings}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-navy-900 hover:underline whitespace-nowrap"
          >
            <Trophy className="w-3.5 h-3.5" />
            View Rankings
          </button>
        </div>

        {myResumes.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-slate-50 text-xs font-medium text-slate-500 border-b border-slate-200">
                <tr>
                  <th className="px-6 py-3">Document</th>
                  <th className="px-4 py-3">Specialization</th>
                  <th className="px-4 py-3 text-right">Score</th>
                  <th className="px-4 py-3 text-right">Skill Match</th>
                  <th className="px-4 py-3">Category</th>
                  <th className="px-4 py-3">Date</th>
                  <th className="px-6 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {myResumes.map((res) => (
                  <tr key={res.id} className="hover:bg-slate-50 transition-colors">
                    <td className="px-6 py-3.5 font-medium text-slate-900 whitespace-nowrap">
                      {res.fileName}
                    </td>
                    <td className="px-4 py-3.5 text-slate-600">{res.specializationName}</td>
                    <td className="px-4 py-3.5 text-right font-mono font-semibold text-navy-900 tabular-nums">
                      {res.overallScore.toFixed(1)}
                    </td>
                    <td className="px-4 py-3.5 text-right font-mono text-slate-600 tabular-nums">
                      {res.skillMatchPercent.toFixed(1)}%
                    </td>
                    <td className="px-4 py-3.5 text-slate-700">{res.performanceCategory}</td>
                    <td className="px-4 py-3.5 text-slate-500 font-mono text-xs tabular-nums">
                      {res.createdAt.slice(0, 10)}
                    </td>
                    <td className="px-6 py-3.5 text-right">
                      <button
                        type="button"
                        onClick={() => onViewAnalysis(res)}
                        className="text-xs font-semibold text-navy-900 hover:underline"
                      >
                        Inspect
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="px-6 py-8 text-sm text-slate-500 text-center">
            Your submitted resume evaluations will appear here once analyzed.
          </div>
        )}
      </div>
    </div>
  );
}
