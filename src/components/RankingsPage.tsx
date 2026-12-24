import { useMemo, useState } from 'react';
import { ArrowUpDown, Download, Search } from 'lucide-react';
import type { CandidateRanking, Specialization } from '../types';
import { downloadRankingsCsv, downloadRankingsPdf } from '../utils/exporters';
import { rankCandidates, type RankSortKey } from '../utils/scoring';

interface RankingsPageProps {
  rankings: CandidateRanking[];
  specializations: Specialization[];
  onInspectCandidate: (ranking: CandidateRanking) => void;
}

export function RankingsPage({
  rankings,
  specializations,
  onInspectCandidate,
}: RankingsPageProps) {
  const [search, setSearch] = useState('');
  const [specializationId, setSpecializationId] = useState('all');
  const [category, setCategory] = useState('all');
  const [sortBy, setSortBy] = useState<RankSortKey>('overallScore');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('desc');
  const [rankMode, setRankMode] = useState<'overall' | 'specialization'>('overall');

  const filtered = useMemo(
    () =>
      rankCandidates(rankings, {
        specializationId,
        category,
        search,
        sortBy,
        sortDir,
      }),
    [rankings, specializationId, category, search, sortBy, sortDir],
  );

  const topPerformers = useMemo(
    () => rankCandidates(rankings, { specializationId }).slice(0, 3),
    [rankings, specializationId],
  );

  const toggleSort = (key: RankSortKey) => {
    if (sortBy === key) {
      setSortDir((prev) => (prev === 'desc' ? 'asc' : 'desc'));
    } else {
      setSortBy(key);
      setSortDir(key === 'candidateName' ? 'asc' : 'desc');
    }
  };

  const activeSpecLabel =
    specializationId === 'all'
      ? 'All Specializations'
      : specializations.find((s) => s.id === specializationId)?.name || 'Selected Specialization';

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-950">Candidate Rankings</h1>
          <p className="text-sm text-slate-500 mt-1">
            Compare evaluated students overall or within specific engineering specialization cohorts.
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0 no-print">
          <button
            type="button"
            onClick={() => downloadRankingsCsv(filtered)}
            disabled={filtered.length === 0}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 hover:border-navy-900 rounded-lg transition-colors disabled:opacity-50 whitespace-nowrap"
          >
            <Download className="w-3.5 h-3.5" />
            Export CSV
          </button>
          <button
            type="button"
            onClick={() => downloadRankingsPdf(filtered, activeSpecLabel)}
            disabled={filtered.length === 0}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-white bg-navy-900 hover:bg-navy-800 rounded-lg transition-colors disabled:opacity-50 whitespace-nowrap"
          >
            <Download className="w-3.5 h-3.5" />
            Export PDF
          </button>
        </div>
      </div>

      {/* Top Performing Strip */}
      {topPerformers.length > 0 && (
        <div className="grid md:grid-cols-3 gap-4">
          {topPerformers.map((cand, idx) => (
            <button
              key={cand.id}
              type="button"
              onClick={() => onInspectCandidate(cand)}
              className="text-left bg-white border border-slate-200 hover:border-navy-900 rounded-xl p-5 transition-colors"
            >
              <div className="flex items-center justify-between text-xs text-slate-500 mb-2">
                <span className="font-mono font-semibold text-navy-900">
                  #{idx + 1} Top Candidate
                </span>
                <span className="font-mono tabular-nums">{cand.registrationId}</span>
              </div>
              <p className="text-base font-semibold text-slate-900">{cand.candidateName}</p>
              <p className="text-xs text-slate-500 mt-0.5 truncate">{cand.specializationName}</p>
              <div className="flex items-baseline justify-between mt-3 pt-3 border-t border-slate-100">
                <span className="font-mono text-xl font-bold text-navy-900 tabular-nums">
                  {cand.overallScore.toFixed(1)}
                </span>
                <span className="text-xs text-slate-600">{cand.performanceCategory}</span>
              </div>
            </button>
          ))}
        </div>
      )}

      {/* Filters & Controls */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 flex flex-col lg:flex-row items-stretch lg:items-center gap-3">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" aria-hidden="true" />
          <input
            type="search"
            aria-label="Search candidates"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name, registration ID, or skill..."
            className="w-full h-10 pl-9 pr-3 rounded-lg border border-slate-200 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-navy-900 focus:ring-2 focus:ring-navy-900/10"
          />
        </div>

        <select
          aria-label="Filter by specialization"
          value={specializationId}
          onChange={(e) => {
            setSpecializationId(e.target.value);
            if (e.target.value !== 'all') setRankMode('specialization');
          }}
          className="h-10 px-3 rounded-lg border border-slate-200 text-sm text-slate-800 bg-white focus:outline-none focus:border-navy-900"
        >
          <option value="all">All Specializations</option>
          {specializations.map((spec) => (
            <option key={spec.id} value={spec.id}>
              {spec.code} — {spec.shortName}
            </option>
          ))}
        </select>

        <select
          aria-label="Filter by performance category"
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className="h-10 px-3 rounded-lg border border-slate-200 text-sm text-slate-800 bg-white focus:outline-none focus:border-navy-900"
        >
          <option value="all">All Categories</option>
          <option value="Exceptional">Exceptional</option>
          <option value="Strong">Strong</option>
          <option value="Developing">Developing</option>
          <option value="Needs Improvement">Needs Improvement</option>
        </select>

        <div className="flex items-center p-1 bg-slate-100 rounded-lg shrink-0">
          <button
            type="button"
            onClick={() => setRankMode('overall')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
              rankMode === 'overall' ? 'bg-white text-navy-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Overall Rank
          </button>
          <button
            type="button"
            onClick={() => setRankMode('specialization')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
              rankMode === 'specialization' ? 'bg-white text-navy-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Track Rank
          </button>
        </div>
      </div>

      {/* Rankings Table */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-50 text-xs font-medium text-slate-500 border-b border-slate-200">
              <tr>
                <th className="px-5 py-3 w-20">Rank</th>
                <th className="px-4 py-3">
                  <button
                    type="button"
                    onClick={() => toggleSort('candidateName')}
                    className="inline-flex items-center gap-1 hover:text-navy-900"
                  >
                    Candidate
                    <ArrowUpDown className="w-3 h-3" />
                  </button>
                </th>
                <th className="px-4 py-3">Reg ID</th>
                <th className="px-4 py-3">Specialization</th>
                <th className="px-4 py-3">Technical Skills</th>
                <th className="px-4 py-3 text-right">
                  <button
                    type="button"
                    onClick={() => toggleSort('overallScore')}
                    className="inline-flex items-center gap-1 hover:text-navy-900"
                  >
                    Score
                    <ArrowUpDown className="w-3 h-3" />
                  </button>
                </th>
                <th className="px-4 py-3 text-right">
                  <button
                    type="button"
                    onClick={() => toggleSort('skillMatchPercent')}
                    className="inline-flex items-center gap-1 hover:text-navy-900"
                  >
                    Match
                    <ArrowUpDown className="w-3 h-3" />
                  </button>
                </th>
                <th className="px-4 py-3">Category</th>
                <th className="px-5 py-3 text-right no-print">Report</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.length > 0 ? (
                filtered.map((cand) => {
                  const displayRank = rankMode === 'specialization' ? cand.specializationRank : cand.overallRank;
                  return (
                    <tr key={cand.id} className="hover:bg-slate-50 transition-colors">
                      <td className="px-5 py-3.5 font-mono font-semibold text-navy-900 tabular-nums">
                        #{displayRank}
                      </td>
                      <td className="px-4 py-3.5 font-medium text-slate-900 whitespace-nowrap">
                        {cand.candidateName}
                      </td>
                      <td className="px-4 py-3.5 font-mono text-xs text-slate-600 tabular-nums whitespace-nowrap">
                        {cand.registrationId}
                      </td>
                      <td className="px-4 py-3.5 text-slate-600 max-w-[210px] truncate">
                        {cand.specializationName}
                      </td>
                      <td className="px-4 py-3.5 text-xs text-slate-600 max-w-[220px] truncate">
                        {cand.topSkills.slice(0, 4).join(' · ')}
                      </td>
                      <td className="px-4 py-3.5 text-right font-mono font-semibold text-navy-900 tabular-nums">
                        {cand.overallScore.toFixed(1)}
                      </td>
                      <td className="px-4 py-3.5 text-right font-mono text-xs text-slate-600 tabular-nums">
                        {cand.skillMatchPercent.toFixed(0)}%
                      </td>
                      <td className="px-4 py-3.5 text-xs font-medium text-slate-700 whitespace-nowrap">
                        {cand.performanceCategory}
                      </td>
                      <td className="px-5 py-3.5 text-right no-print">
                        <button
                          type="button"
                          onClick={() => onInspectCandidate(cand)}
                          className="text-xs font-semibold text-navy-900 hover:underline whitespace-nowrap"
                        >
                          View
                        </button>
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan={9} className="px-6 py-10 text-center text-sm text-slate-500">
                    No candidates match the active filters.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
