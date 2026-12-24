import { ArrowRight } from 'lucide-react';
import type { CandidateRanking, Specialization } from '../types';

interface SpecializationsPageProps {
  specializations: Specialization[];
  rankings: CandidateRanking[];
  onScreenSpecialization: (specId: string) => void;
}

export function SpecializationsPage({
  specializations,
  rankings,
  onScreenSpecialization,
}: SpecializationsPageProps) {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-950">Academic Specializations</h1>
        <p className="text-sm text-slate-500 mt-1">
          Each track defines tailored core and preferred skill criteria for fair candidate comparison.
        </p>
      </div>

      <div className="grid md:grid-cols-2 gap-5">
        {specializations.map((spec) => {
          const cohort = rankings.filter((r) => r.specializationId === spec.id);
          const avgScore =
            cohort.length > 0
              ? cohort.reduce((sum, item) => sum + item.overallScore, 0) / cohort.length
              : null;

          return (
            <div
              key={spec.id}
              className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col justify-between gap-5"
            >
              <div>
                <div className="flex items-start justify-between gap-4 mb-2">
                  <div>
                    <p className="font-mono text-xs font-semibold text-navy-900">{spec.code}</p>
                    <h2 className="text-base font-semibold text-slate-900 mt-0.5">{spec.name}</h2>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="font-mono text-lg font-bold text-slate-900 tabular-nums">
                      {avgScore !== null ? avgScore.toFixed(1) : '—'}
                    </p>
                    <p className="text-[11px] text-slate-500">
                      {cohort.length} candidate{cohort.length === 1 ? '' : 's'}
                    </p>
                  </div>
                </div>

                <p className="text-sm text-slate-600 leading-relaxed mb-4">{spec.description}</p>

                <div className="space-y-2.5 text-xs border-t border-slate-100 pt-3">
                  <div>
                    <p className="font-semibold text-slate-800 mb-1">Core Required Skills</p>
                    <p className="text-slate-600 leading-relaxed">{spec.coreSkills.join(' · ')}</p>
                  </div>
                  <div>
                    <p className="font-semibold text-slate-800 mb-1">Preferred Skills</p>
                    <p className="text-slate-500 leading-relaxed">{spec.preferredSkills.join(' · ')}</p>
                  </div>
                </div>
              </div>

              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={() => onScreenSpecialization(spec.id)}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-navy-900 hover:underline"
                >
                  Screen CV for {spec.code}
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
