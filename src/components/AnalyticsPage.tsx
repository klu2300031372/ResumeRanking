import { useMemo } from 'react';
import { Download } from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import type { CandidateRanking, Specialization } from '../types';
import { downloadRankingsCsv, downloadRankingsPdf } from '../utils/exporters';
import { rankCandidates } from '../utils/scoring';

interface AnalyticsPageProps {
  rankings: CandidateRanking[];
  specializations: Specialization[];
}

const PIE_COLORS = ['#11224d', '#1f3c84', '#3b5fa8', '#64748b', '#94a3b8', '#cbd5e1', '#0f766e', '#d97706'];

export function AnalyticsPage({ rankings, specializations }: AnalyticsPageProps) {
  const ranked = useMemo(() => rankCandidates(rankings), [rankings]);

  const avgOverall = useMemo(() => {
    if (rankings.length === 0) return 0;
    return rankings.reduce((acc, r) => acc + r.overallScore, 0) / rankings.length;
  }, [rankings]);

  const exceptionalCount = rankings.filter((r) => r.performanceCategory === 'Exceptional').length;
  const avgSkillMatch = useMemo(() => {
    if (rankings.length === 0) return 0;
    return rankings.reduce((acc, r) => acc + r.skillMatchPercent, 0) / rankings.length;
  }, [rankings]);

  const specMetrics = useMemo(() => {
    return specializations
      .map((spec) => {
        const group = rankings.filter((r) => r.specializationId === spec.id);
        const avg = group.length > 0 ? group.reduce((s, x) => s + x.overallScore, 0) / group.length : 0;
        return {
          code: spec.code,
          name: spec.shortName,
          count: group.length,
          avgScore: Math.round(avg * 10) / 10,
        };
      })
      .filter((s) => s.count > 0);
  }, [rankings, specializations]);

  const scoreDistribution = useMemo(() => {
    const buckets = [
      { range: '0–54', count: 0 },
      { range: '55–69', count: 0 },
      { range: '70–84', count: 0 },
      { range: '85–100', count: 0 },
    ];
    for (const r of rankings) {
      if (r.overallScore >= 85) buckets[3].count += 1;
      else if (r.overallScore >= 70) buckets[2].count += 1;
      else if (r.overallScore >= 55) buckets[1].count += 1;
      else buckets[0].count += 1;
    }
    return buckets;
  }, [rankings]);

  const skillDistribution = useMemo(() => {
    const freq = new Map<string, number>();
    for (const r of rankings) {
      for (const s of r.topSkills) {
        freq.set(s, (freq.get(s) ?? 0) + 1);
      }
    }
    return Array.from(freq.entries())
      .map(([skill, count]) => ({ skill, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 10);
  }, [rankings]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-950">Reports &amp; Analytics</h1>
          <p className="text-sm text-slate-500 mt-1">
            Cohort performance metrics, specialization distribution, skill frequency, and exportable reports.
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0 no-print">
          <button
            type="button"
            onClick={() => downloadRankingsCsv(ranked, 'analytics-cohort-report.csv')}
            disabled={ranked.length === 0}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 hover:border-navy-900 rounded-lg transition-colors disabled:opacity-50 whitespace-nowrap"
          >
            <Download className="w-3.5 h-3.5" />
            Export CSV
          </button>
          <button
            type="button"
            onClick={() => downloadRankingsPdf(ranked, 'Analytics Summary Report', 'analytics-cohort-report.pdf')}
            disabled={ranked.length === 0}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-white bg-navy-900 hover:bg-navy-800 rounded-lg transition-colors disabled:opacity-50 whitespace-nowrap"
          >
            <Download className="w-3.5 h-3.5" />
            Export PDF
          </button>
        </div>
      </div>

      {/* KPI Summary */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-xs text-slate-500">Assessed Candidates</p>
          <p className="text-2xl font-bold font-mono tabular-nums text-slate-950 mt-1">
            {rankings.length}
          </p>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-xs text-slate-500">Average Assessment Score</p>
          <p className="text-2xl font-bold font-mono tabular-nums text-navy-900 mt-1">
            {avgOverall.toFixed(1)}
            <span className="text-xs font-normal text-slate-400"> / 100</span>
          </p>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-xs text-slate-500">Average Core Skill Match</p>
          <p className="text-2xl font-bold font-mono tabular-nums text-slate-950 mt-1">
            {avgSkillMatch.toFixed(1)}%
          </p>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-xs text-slate-500">Exceptional Tier (85+)</p>
          <p className="text-2xl font-bold font-mono tabular-nums text-emerald-700 mt-1">
            {exceptionalCount}
          </p>
        </div>
      </div>

      {rankings.length > 0 ? (
        <>
          {/* Charts Row 1 */}
          <div className="grid lg:grid-cols-12 gap-6">
            <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-6">
              <h2 className="text-sm font-semibold text-slate-900 mb-4">
                Average Score by Specialization
              </h2>
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={specMetrics} margin={{ top: 8, right: 12, left: -16, bottom: 4 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                    <XAxis dataKey="code" tick={{ fontSize: 12, fill: '#475569' }} axisLine={false} tickLine={false} />
                    <YAxis domain={[0, 100]} tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} />
                    <Tooltip
                      contentStyle={{ borderRadius: '8px', border: '1px solid #e2e8f0', fontSize: '12px' }}
                    />
                    <Bar
                      dataKey="avgScore"
                      name="Avg Score"
                      fill="#11224d"
                      radius={[6, 6, 0, 0]}
                      maxBarSize={42}
                      isAnimationActive={false}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-6">
              <h2 className="text-sm font-semibold text-slate-900 mb-4">
                Candidate Distribution by Track
              </h2>
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={specMetrics}
                      dataKey="count"
                      nameKey="code"
                      cx="50%"
                      cy="45%"
                      outerRadius={76}
                      innerRadius={44}
                      paddingAngle={2}
                      isAnimationActive={false}
                    >
                      {specMetrics.map((entry, idx) => (
                        <Cell key={entry.code} fill={PIE_COLORS[idx % PIE_COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip contentStyle={{ borderRadius: '8px', border: '1px solid #e2e8f0', fontSize: '12px' }} />
                    <Legend
                      iconType="circle"
                      iconSize={8}
                      wrapperStyle={{ fontSize: '11px', color: '#475569' }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          {/* Charts Row 2 */}
          <div className="grid lg:grid-cols-12 gap-6">
            <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-6">
              <h2 className="text-sm font-semibold text-slate-900 mb-4">Score Distribution Bands</h2>
              <div className="h-60 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={scoreDistribution} margin={{ top: 8, right: 12, left: -16, bottom: 4 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                    <XAxis dataKey="range" tick={{ fontSize: 12, fill: '#475569' }} axisLine={false} tickLine={false} />
                    <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} />
                    <Tooltip contentStyle={{ borderRadius: '8px', border: '1px solid #e2e8f0', fontSize: '12px' }} />
                    <Bar
                      dataKey="count"
                      name="Candidates"
                      fill="#1f3c84"
                      radius={[6, 6, 0, 0]}
                      maxBarSize={48}
                      isAnimationActive={false}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-6">
              <h2 className="text-sm font-semibold text-slate-900 mb-4">Most Frequent Candidate Skills</h2>
              <div className="h-60 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={skillDistribution}
                    layout="vertical"
                    margin={{ top: 4, right: 16, left: 24, bottom: 4 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" horizontal={false} />
                    <XAxis type="number" allowDecimals={false} tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} />
                    <YAxis
                      type="category"
                      dataKey="skill"
                      width={118}
                      interval={0}
                      tick={{ fontSize: 11, fill: '#334155' }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <Tooltip contentStyle={{ borderRadius: '8px', border: '1px solid #e2e8f0', fontSize: '12px' }} />
                    <Bar
                      dataKey="count"
                      name="Students"
                      fill="#11224d"
                      radius={[0, 5, 5, 0]}
                      maxBarSize={18}
                      isAnimationActive={false}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          {/* Top Candidates Summary */}
          <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-200">
              <h2 className="text-sm font-semibold text-slate-900">Top Performing Candidates</h2>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="bg-slate-50 text-xs font-medium text-slate-500 border-b border-slate-200">
                  <tr>
                    <th className="px-6 py-3">Rank</th>
                    <th className="px-4 py-3">Candidate</th>
                    <th className="px-4 py-3">Specialization</th>
                    <th className="px-4 py-3 text-right">Score</th>
                    <th className="px-6 py-3">Category</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {ranked.slice(0, 5).map((r) => (
                    <tr key={r.id}>
                      <td className="px-6 py-3 font-mono font-semibold text-navy-900 tabular-nums">
                        #{r.overallRank}
                      </td>
                      <td className="px-4 py-3 font-medium text-slate-900">{r.candidateName}</td>
                      <td className="px-4 py-3 text-slate-600">{r.specializationName}</td>
                      <td className="px-4 py-3 text-right font-mono font-semibold tabular-nums text-navy-900">
                        {r.overallScore.toFixed(1)}
                      </td>
                      <td className="px-6 py-3 text-xs text-slate-700">{r.performanceCategory}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      ) : (
        <div className="bg-white border border-slate-200 rounded-xl p-10 text-center text-sm text-slate-500">
          No assessment records available yet. Upload resumes or seed a sample cohort from the Admin Console to populate charts.
        </div>
      )}
    </div>
  );
}
