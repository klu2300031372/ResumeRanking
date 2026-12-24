import { useState } from 'react';
import { Check, Database, Plus, Save, Trash2, X } from 'lucide-react';
import type {
  CandidateRanking,
  EvaluationWeights,
  ResumeAnalysis,
  Specialization,
  StudentSummary,
  UserProfile,
} from '../types';
import { downloadRankingsCsv, downloadRankingsPdf } from '../utils/exporters';
import { WEIGHT_LABELS, rankCandidates, validateWeights } from '../utils/scoring';

interface AdminDashboardProps {
  isDemo: boolean;
  users: UserProfile[];
  students: StudentSummary[];
  specializations: Specialization[];
  weights: EvaluationWeights;
  resumes: ResumeAnalysis[];
  rankings: CandidateRanking[];
  onSaveWeights: (weights: EvaluationWeights) => Promise<void>;
  onSaveSpecialization: (spec: Specialization) => Promise<void>;
  onUpdateUserRole: (uid: string, role: 'student' | 'admin') => Promise<void>;
  onToggleResumeReviewed: (resumeId: string, nextStatus: 'completed' | 'reviewed') => Promise<void>;
  onDeleteResume: (resumeId: string) => Promise<void>;
  onInspectResume: (resume: ResumeAnalysis) => void;
  onSeedSampleCohort: () => Promise<void>;
}

type AdminTab = 'overview' | 'weights' | 'specializations' | 'resumes' | 'users';

export function AdminDashboard({
  isDemo,
  users,
  students,
  specializations,
  weights,
  resumes,
  rankings,
  onSaveWeights,
  onSaveSpecialization,
  onUpdateUserRole,
  onToggleResumeReviewed,
  onDeleteResume,
  onInspectResume,
  onSeedSampleCohort,
}: AdminDashboardProps) {
  const [tab, setTab] = useState<AdminTab>('overview');
  const [draftWeights, setDraftWeights] = useState<EvaluationWeights>(weights);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const [selectedSpecId, setSelectedSpecId] = useState(specializations[0]?.id || 'cse');
  const [newCoreSkill, setNewCoreSkill] = useState('');
  const [newPrefSkill, setNewPrefSkill] = useState('');

  const weightCheck = validateWeights(draftWeights);
  const activeSpec = specializations.find((s) => s.id === selectedSpecId) ?? specializations[0];

  const notify = (msg: string) => {
    setErrorMsg(null);
    setStatusMsg(msg);
    setTimeout(() => setStatusMsg(null), 3500);
  };

  const handleSaveWeights = async () => {
    setErrorMsg(null);
    if (!weightCheck.valid) {
      setErrorMsg(weightCheck.error || 'Weights must sum to 100%.');
      return;
    }
    setSaving(true);
    try {
      await onSaveWeights(draftWeights);
      notify('Evaluation weights updated successfully.');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to save weights.');
    } finally {
      setSaving(false);
    }
  };

  const handleAddSkill = async (type: 'core' | 'preferred') => {
    if (!activeSpec) return;
    const raw = (type === 'core' ? newCoreSkill : newPrefSkill).trim();
    if (!raw) return;
    const key = type === 'core' ? 'coreSkills' : 'preferredSkills';
    if (activeSpec[key].some((s) => s.toLowerCase() === raw.toLowerCase())) {
      setErrorMsg(`"${raw}" is already listed in ${type} skills.`);
      return;
    }
    setSaving(true);
    try {
      await onSaveSpecialization({
        ...activeSpec,
        [key]: [...activeSpec[key], raw],
      });
      if (type === 'core') setNewCoreSkill('');
      else setNewPrefSkill('');
      notify(`Added "${raw}" to ${activeSpec.code} ${type} skills.`);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to update specialization.');
    } finally {
      setSaving(false);
    }
  };

  const handleRemoveSkill = async (type: 'core' | 'preferred', skill: string) => {
    if (!activeSpec) return;
    const key = type === 'core' ? 'coreSkills' : 'preferredSkills';
    setSaving(true);
    try {
      await onSaveSpecialization({
        ...activeSpec,
        [key]: activeSpec[key].filter((s) => s !== skill),
      });
      notify(`Removed "${skill}" from ${activeSpec.code}.`);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to remove skill.');
    } finally {
      setSaving(false);
    }
  };

  const ranked = rankCandidates(rankings);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-950">Administrator Console</h1>
          <p className="text-sm text-slate-500 mt-1">
            Manage students, academic specializations, scoring weights, uploaded CVs, and cohort reports.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {!isDemo && (
            <button
              type="button"
              onClick={async () => {
                setSaving(true);
                try {
                  await onSeedSampleCohort();
                  notify('Sample cohort seeded to Firestore.');
                } catch (err) {
                  setErrorMsg(err instanceof Error ? err.message : 'Unable to seed cohort.');
                } finally {
                  setSaving(false);
                }
              }}
              disabled={saving}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-navy-900 bg-white border border-slate-200 hover:border-navy-900 rounded-lg transition-colors whitespace-nowrap"
            >
              <Database className="w-3.5 h-3.5" />
              Seed Sample Cohort
            </button>
          )}
          <button
            type="button"
            onClick={() => downloadRankingsCsv(ranked, 'admin-rankings-export.csv')}
            disabled={ranked.length === 0}
            className="px-3.5 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 hover:border-navy-900 rounded-lg transition-colors disabled:opacity-50 whitespace-nowrap"
          >
            Export CSV
          </button>
          <button
            type="button"
            onClick={() => downloadRankingsPdf(ranked, 'Admin Master Ranking', 'admin-rankings-export.pdf')}
            disabled={ranked.length === 0}
            className="px-3.5 py-2 text-xs font-medium text-white bg-navy-900 hover:bg-navy-800 rounded-lg transition-colors disabled:opacity-50 whitespace-nowrap"
          >
            Export PDF
          </button>
        </div>
      </div>

      {statusMsg && (
        <div role="status" className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-sm text-emerald-800">
          {statusMsg}
        </div>
      )}
      {errorMsg && (
        <div role="alert" className="rounded-lg border border-red-200 bg-red-50 px-4 py-2.5 text-sm text-red-700">
          {errorMsg}
        </div>
      )}

      {/* Segmented Navigation Tabs */}
      <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-xl w-fit">
        {(
          [
            { id: 'overview', label: 'Overview' },
            { id: 'weights', label: 'Evaluation Weights' },
            { id: 'specializations', label: 'Specializations & Skills' },
            { id: 'resumes', label: `Uploaded CVs (${resumes.length})` },
            { id: 'users', label: `Students & Roles (${Math.max(students.length, users.length)})` },
          ] as { id: AdminTab; label: string }[]
        ).map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setTab(item.id)}
            className={`px-3.5 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap ${
              tab === item.id ? 'bg-white text-navy-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {tab === 'overview' && (
        <div className="space-y-6">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white border border-slate-200 rounded-xl p-5">
              <p className="text-xs text-slate-500">Registered Students</p>
              <p className="text-2xl font-bold font-mono tabular-nums text-slate-950 mt-1">
                {Math.max(students.length, users.length)}
              </p>
            </div>
            <div className="bg-white border border-slate-200 rounded-xl p-5">
              <p className="text-xs text-slate-500">Active Specializations</p>
              <p className="text-2xl font-bold font-mono tabular-nums text-navy-900 mt-1">
                {specializations.length}
              </p>
            </div>
            <div className="bg-white border border-slate-200 rounded-xl p-5">
              <p className="text-xs text-slate-500">Screened CVs</p>
              <p className="text-2xl font-bold font-mono tabular-nums text-slate-950 mt-1">
                {resumes.length}
              </p>
            </div>
            <div className="bg-white border border-slate-200 rounded-xl p-5">
              <p className="text-xs text-slate-500">Ranked Entries</p>
              <p className="text-2xl font-bold font-mono tabular-nums text-slate-950 mt-1">
                {rankings.length}
              </p>
            </div>
          </div>

          <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-200">
              <h2 className="text-sm font-semibold text-slate-900">Student Cohort Summary</h2>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="bg-slate-50 text-xs font-medium text-slate-500 border-b border-slate-200">
                  <tr>
                    <th className="px-6 py-3">Student</th>
                    <th className="px-4 py-3">Reg ID</th>
                    <th className="px-4 py-3">Specialization</th>
                    <th className="px-4 py-3 text-right">Latest Score</th>
                    <th className="px-6 py-3">Category</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {students.length > 0 ? (
                    students.map((st) => (
                      <tr key={st.ownerId} className="hover:bg-slate-50">
                        <td className="px-6 py-3 font-medium text-slate-900">{st.name}</td>
                        <td className="px-4 py-3 font-mono text-xs text-slate-600 tabular-nums">{st.registrationId}</td>
                        <td className="px-4 py-3 text-slate-600">{st.specializationName}</td>
                        <td className="px-4 py-3 text-right font-mono font-semibold text-navy-900 tabular-nums">
                          {st.latestScore.toFixed(1)}
                        </td>
                        <td className="px-6 py-3 text-xs text-slate-700">{st.performanceCategory}</td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={5} className="px-6 py-8 text-center text-sm text-slate-500">
                        No students recorded yet.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {tab === 'weights' && (
        <div className="bg-white border border-slate-200 rounded-xl p-6 max-w-3xl space-y-5">
          <div className="flex items-center justify-between gap-4 border-b border-slate-200 pb-4">
            <div>
              <h2 className="text-base font-semibold text-slate-900">Configure Evaluation Weights</h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Adjust the relative weight of each criterion. Total must equal 100%.
              </p>
            </div>
            <div className="text-right">
              <p
                className={`text-xl font-bold font-mono tabular-nums ${
                  weightCheck.valid ? 'text-emerald-700' : 'text-red-700'
                }`}
              >
                {weightCheck.total}%
              </p>
              <p className="text-[11px] text-slate-500">
                {weightCheck.valid ? 'Valid total' : 'Must equal 100%'}
              </p>
            </div>
          </div>

          <div className="space-y-4">
            {WEIGHT_LABELS.map((item) => (
              <div key={item.key} className="grid sm:grid-cols-12 gap-3 items-center">
                <div className="sm:col-span-5">
                  <label htmlFor={`weight-${item.key}`} className="text-sm font-medium text-slate-900 block">
                    {item.label}
                  </label>
                  <p className="text-xs text-slate-500">{item.description}</p>
                </div>
                <div className="sm:col-span-5 flex items-center gap-3">
                  <input
                    id={`weight-${item.key}`}
                    type="range"
                    min={0}
                    max={60}
                    step={5}
                    value={draftWeights[item.key]}
                    onChange={(e) =>
                      setDraftWeights((prev) => ({ ...prev, [item.key]: Number(e.target.value) }))
                    }
                    className="w-full accent-navy-900"
                  />
                </div>
                <div className="sm:col-span-2 flex justify-end">
                  <input
                    type="number"
                    aria-label={`${item.label} weight percentage`}
                    min={0}
                    max={100}
                    value={draftWeights[item.key]}
                    onChange={(e) =>
                      setDraftWeights((prev) => ({ ...prev, [item.key]: Number(e.target.value) }))
                    }
                    className="w-20 h-9 px-2 text-right font-mono text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-navy-900"
                  />
                </div>
              </div>
            ))}
          </div>

          <div className="pt-4 border-t border-slate-200 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={() => setDraftWeights(weights)}
              className="px-4 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 hover:border-navy-900 rounded-lg transition-colors"
            >
              Reset
            </button>
            <button
              type="button"
              onClick={handleSaveWeights}
              disabled={!weightCheck.valid || saving}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-navy-900 hover:bg-navy-800 rounded-lg transition-colors disabled:opacity-50"
            >
              <Save className="w-3.5 h-3.5" />
              Save Weights
            </button>
          </div>
        </div>
      )}

      {tab === 'specializations' && activeSpec && (
        <div className="grid lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-4 bg-white border border-slate-200 rounded-xl divide-y divide-slate-100 overflow-hidden">
            {specializations.map((spec) => (
              <button
                key={spec.id}
                type="button"
                onClick={() => setSelectedSpecId(spec.id)}
                className={`w-full text-left px-4 py-3.5 transition-colors ${
                  spec.id === activeSpec.id
                    ? 'bg-navy-50 text-navy-900'
                    : 'hover:bg-slate-50 text-slate-800'
                }`}
              >
                <p className="font-mono text-xs font-semibold">{spec.code}</p>
                <p className="text-sm font-medium mt-0.5 truncate">{spec.name}</p>
              </button>
            ))}
          </div>

          <div className="lg:col-span-8 bg-white border border-slate-200 rounded-xl p-6 space-y-6">
            <div>
              <p className="font-mono text-xs font-semibold text-navy-900">{activeSpec.code}</p>
              <h2 className="text-lg font-bold text-slate-950">{activeSpec.name}</h2>
              <p className="text-sm text-slate-600 mt-1">{activeSpec.description}</p>
            </div>

            <div className="space-y-3 border-t border-slate-100 pt-4">
              <h3 className="text-sm font-semibold text-slate-900">
                Core Required Skills ({activeSpec.coreSkills.length})
              </h3>
              <div className="flex flex-wrap gap-2">
                {activeSpec.coreSkills.map((skill) => (
                  <span
                    key={skill}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium text-navy-900 bg-navy-50 rounded-md"
                  >
                    {skill}
                    <button
                      type="button"
                      aria-label={`Remove core skill ${skill}`}
                      onClick={() => handleRemoveSkill('core', skill)}
                      className="text-slate-500 hover:text-red-700"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                ))}
              </div>
              <div className="flex gap-2 pt-1">
                <input
                  type="text"
                  value={newCoreSkill}
                  onChange={(e) => setNewCoreSkill(e.target.value)}
                  placeholder="Add core skill..."
                  className="flex-1 h-9 px-3 rounded-lg border border-slate-200 text-sm focus:outline-none focus:border-navy-900"
                />
                <button
                  type="button"
                  onClick={() => handleAddSkill('core')}
                  disabled={saving}
                  className="inline-flex items-center gap-1 px-3.5 h-9 text-xs font-semibold text-white bg-navy-900 hover:bg-navy-800 rounded-lg"
                >
                  <Plus className="w-3.5 h-3.5" />
                  Add
                </button>
              </div>
            </div>

            <div className="space-y-3 border-t border-slate-100 pt-4">
              <h3 className="text-sm font-semibold text-slate-900">
                Preferred Skills ({activeSpec.preferredSkills.length})
              </h3>
              <div className="flex flex-wrap gap-2">
                {activeSpec.preferredSkills.map((skill) => (
                  <span
                    key={skill}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium text-slate-700 bg-slate-100 rounded-md"
                  >
                    {skill}
                    <button
                      type="button"
                      aria-label={`Remove preferred skill ${skill}`}
                      onClick={() => handleRemoveSkill('preferred', skill)}
                      className="text-slate-500 hover:text-red-700"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                ))}
              </div>
              <div className="flex gap-2 pt-1">
                <input
                  type="text"
                  value={newPrefSkill}
                  onChange={(e) => setNewPrefSkill(e.target.value)}
                  placeholder="Add preferred skill..."
                  className="flex-1 h-9 px-3 rounded-lg border border-slate-200 text-sm focus:outline-none focus:border-navy-900"
                />
                <button
                  type="button"
                  onClick={() => handleAddSkill('preferred')}
                  disabled={saving}
                  className="inline-flex items-center gap-1 px-3.5 h-9 text-xs font-semibold text-white bg-navy-900 hover:bg-navy-800 rounded-lg"
                >
                  <Plus className="w-3.5 h-3.5" />
                  Add
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {tab === 'resumes' && (
        <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-slate-50 text-xs font-medium text-slate-500 border-b border-slate-200">
                <tr>
                  <th className="px-5 py-3">Student</th>
                  <th className="px-4 py-3">Document</th>
                  <th className="px-4 py-3">Specialization</th>
                  <th className="px-4 py-3 text-right">Score</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-5 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {resumes.length > 0 ? (
                  resumes.map((res) => (
                    <tr key={res.id} className="hover:bg-slate-50">
                      <td className="px-5 py-3 font-medium text-slate-900 whitespace-nowrap">
                        {res.studentName}
                        <span className="block font-mono text-[11px] font-normal text-slate-500">
                          {res.registrationId}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-xs text-slate-600">{res.fileName}</td>
                      <td className="px-4 py-3 text-xs text-slate-600">{res.specializationName}</td>
                      <td className="px-4 py-3 text-right font-mono font-semibold text-navy-900 tabular-nums">
                        {res.overallScore.toFixed(1)}
                      </td>
                      <td className="px-4 py-3 text-xs text-slate-700 capitalize">{res.status}</td>
                      <td className="px-5 py-3 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-3">
                          <button
                            type="button"
                            onClick={() => onInspectResume(res)}
                            className="text-xs font-semibold text-navy-900 hover:underline"
                          >
                            Review
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              onToggleResumeReviewed(
                                res.id,
                                res.status === 'reviewed' ? 'completed' : 'reviewed',
                              )
                            }
                            aria-label={res.status === 'reviewed' ? 'Mark unreviewed' : 'Mark reviewed'}
                            className="text-xs font-medium text-emerald-700 hover:underline inline-flex items-center gap-1"
                          >
                            <Check className="w-3.5 h-3.5" />
                            {res.status === 'reviewed' ? 'Reviewed' : 'Approve'}
                          </button>
                          <button
                            type="button"
                            onClick={() => onDeleteResume(res.id)}
                            aria-label={`Delete resume ${res.fileName}`}
                            className="text-slate-400 hover:text-red-700"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={6} className="px-6 py-8 text-center text-sm text-slate-500">
                      No uploaded CVs found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === 'users' && (
        <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-slate-50 text-xs font-medium text-slate-500 border-b border-slate-200">
                <tr>
                  <th className="px-6 py-3">User</th>
                  <th className="px-4 py-3">Email</th>
                  <th className="px-4 py-3">Reg ID</th>
                  <th className="px-4 py-3">Role</th>
                  <th className="px-6 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {users.length > 0 ? (
                  users.map((u) => (
                    <tr key={u.uid} className="hover:bg-slate-50">
                      <td className="px-6 py-3 font-medium text-slate-900">{u.name}</td>
                      <td className="px-4 py-3 text-xs text-slate-600">{u.email}</td>
                      <td className="px-4 py-3 font-mono text-xs text-slate-600">{u.registrationId || '—'}</td>
                      <td className="px-4 py-3 text-xs font-medium text-slate-800 capitalize">{u.role}</td>
                      <td className="px-6 py-3 text-right">
                        <button
                          type="button"
                          onClick={() => onUpdateUserRole(u.uid, u.role === 'admin' ? 'student' : 'admin')}
                          className="text-xs font-semibold text-navy-900 hover:underline"
                        >
                          Switch to {u.role === 'admin' ? 'Student' : 'Admin'}
                        </button>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={5} className="px-6 py-8 text-center text-sm text-slate-500">
                      User accounts will populate here as students register via Google or email.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
