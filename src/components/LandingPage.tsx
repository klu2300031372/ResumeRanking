import {
  ArrowRight,
  BarChart3,
  CheckCircle2,
  FileSearch,
  Layers,
  ShieldCheck,
  SlidersHorizontal,
  Trophy,
  Upload,
} from 'lucide-react';
import type { EvaluationWeights, Specialization } from '../types';
import { WEIGHT_LABELS } from '../utils/scoring';

interface LandingPageProps {
  specializations: Specialization[];
  weights: EvaluationWeights;
  onNavigateLogin: () => void;
  onNavigateRegister: () => void;
  onEnterDemo: (role: 'student' | 'admin') => void;
}

const FEATURES = [
  {
    index: '01',
    icon: FileSearch,
    title: 'Document Extraction & Parsing',
    description:
      'Upload PDF, DOCX, or TXT resumes. Clean text extraction isolates personal details, education, technical skills, projects, internships, certifications, and achievements.',
  },
  {
    index: '02',
    icon: Layers,
    title: 'Specialization-Aware Evaluation',
    description:
      'Candidates are evaluated strictly against their chosen engineering discipline instead of generic keywords—supporting 8 distinct academic specialization tracks.',
  },
  {
    index: '03',
    icon: SlidersHorizontal,
    title: 'Configurable Weighted Scoring',
    description:
      'Administrators tune criteria weights across technical skills, projects, academics, internships, certifications, and achievements totaling 100 points.',
  },
  {
    index: '04',
    icon: Trophy,
    title: 'Fair Candidate Ranking',
    description:
      'Compare students both overall and within their exact specialization cohorts. Export structured ranking sheets as CSV or formatted PDF reports.',
  },
  {
    index: '05',
    icon: ShieldCheck,
    title: 'Evidence-Only Assessment',
    description:
      'AI analysis extracts solely what is written on the submitted CV. Missing sections score conservatively with zero fabricated skills or qualifications.',
  },
  {
    index: '06',
    icon: BarChart3,
    title: 'Cohort Analytics & Reporting',
    description:
      'Track score distributions, specialization averages, skill coverage gaps, and top-performing students across departments from one unified workspace.',
  },
];

const PIPELINE_STEPS = [
  { num: '01', title: 'Upload CV', detail: 'Drag and drop PDF, DOCX, or TXT with instant preview and validation.' },
  { num: '02', title: 'Select Track', detail: 'Pick from 8 engineering specializations with defined core competencies.' },
  { num: '03', title: 'Extract & Parse', detail: 'Structure education, skills, projects, internships, and certifications.' },
  { num: '04', title: 'Weighted Score', detail: 'Apply configurable criteria weights out of 100 with zero fabrication.' },
  { num: '05', title: 'Rank & Improve', detail: 'Review cohort rankings, skill gaps, and actionable revision guidance.' },
];

export function LandingPage({
  specializations,
  weights,
  onNavigateLogin,
  onNavigateRegister,
  onEnterDemo,
}: LandingPageProps) {
  return (
    <div className="min-h-screen bg-white text-slate-900">
      {/* Top Bar Contract: 3 clean single-line zones */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-sm border-b border-slate-200">
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between gap-8">
          <a
            href="#top"
            className="text-base font-bold tracking-tight text-navy-900 whitespace-nowrap shrink-0"
          >
            CV Screening System
          </a>

          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600">
            <a href="#features" className="hover:text-navy-900 transition-colors whitespace-nowrap shrink-0">
              Features
            </a>
            <a href="#how-it-works" className="hover:text-navy-900 transition-colors whitespace-nowrap shrink-0">
              How It Works
            </a>
            <a href="#specializations" className="hover:text-navy-900 transition-colors whitespace-nowrap shrink-0">
              Specializations
            </a>
            <a href="#criteria" className="hover:text-navy-900 transition-colors whitespace-nowrap shrink-0">
              Criteria
            </a>
          </nav>

          <button
            type="button"
            onClick={onNavigateLogin}
            className="px-4 py-2 text-sm font-medium text-white bg-navy-900 hover:bg-navy-800 rounded-lg transition-colors whitespace-nowrap shrink-0"
          >
            Log in
          </button>
        </div>
      </header>

      <main id="top">
        {/* Hero Split */}
        <section className="border-b border-slate-200 bg-white">
          <div className="max-w-6xl mx-auto px-6 py-16 lg:py-24 grid lg:grid-cols-12 gap-12 items-stretch">
            <div className="lg:col-span-6 flex flex-col justify-center">
              <p className="text-xs font-medium text-navy-900 tracking-wide mb-4">
                Academic Talent Assessment Platform
              </p>
              <h1 className="text-4xl lg:text-5xl font-bold tracking-tight text-slate-950 leading-[1.1] mb-6">
                Student CV Screening &amp; Talent Assessment System
              </h1>
              <p className="text-base lg:text-lg text-slate-600 leading-relaxed max-w-xl mb-8">
                A centralized university platform where students across eight academic specializations
                receive structured resume parsing, specialization-aware evaluation, weighted scoring,
                and transparent candidate ranking.
              </p>

              <div className="flex flex-wrap items-center gap-3 mb-6">
                <button
                  type="button"
                  onClick={onNavigateRegister}
                  className="inline-flex items-center gap-2 px-5 py-3 text-sm font-semibold text-white bg-navy-900 hover:bg-navy-800 rounded-lg transition-colors whitespace-nowrap shrink-0"
                >
                  Get Started
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => onEnterDemo('student')}
                  className="inline-flex items-center gap-2 px-5 py-3 text-sm font-medium text-navy-900 bg-white border border-slate-300 hover:border-navy-900 rounded-lg transition-colors whitespace-nowrap shrink-0"
                >
                  Explore Student Workspace
                </button>
              </div>

              <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-slate-500">
                <span>PDF, DOCX &amp; TXT parsing</span>
                <span aria-hidden="true">·</span>
                <span>8 academic specializations</span>
                <span aria-hidden="true">·</span>
                <button
                  type="button"
                  onClick={() => onEnterDemo('admin')}
                  className="text-navy-900 font-medium hover:underline"
                >
                  Preview Admin Console
                </button>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="h-full min-h-[280px] rounded-2xl overflow-hidden border border-slate-200 bg-slate-100 relative">
                <img
                  src="/src/assets/images/hero_talent_assessment_1798136000302.jpg"
                  alt="University engineering career assessment center with daylight desks"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
          </div>

          {/* Full-width summary strip */}
          <div className="border-t border-slate-200 bg-slate-50">
            <div className="max-w-6xl mx-auto px-6 py-8 grid grid-cols-2 lg:grid-cols-4 gap-8">
              <div>
                <p className="text-2xl font-bold text-navy-900 tabular-nums font-mono">8</p>
                <p className="text-sm text-slate-600 mt-1">Academic specialization tracks</p>
              </div>
              <div>
                <p className="text-2xl font-bold text-navy-900 tabular-nums font-mono">14</p>
                <p className="text-sm text-slate-600 mt-1">Structured CV analysis stages</p>
              </div>
              <div>
                <p className="text-2xl font-bold text-navy-900 tabular-nums font-mono">6</p>
                <p className="text-sm text-slate-600 mt-1">Admin-configurable scoring criteria</p>
              </div>
              <div>
                <p className="text-2xl font-bold text-navy-900 tabular-nums font-mono">100</p>
                <p className="text-sm text-slate-600 mt-1">Weighted talent assessment scale</p>
              </div>
            </div>
          </div>
        </section>

        {/* Features Section */}
        <section id="features" className="py-20 lg:py-24 border-b border-slate-200">
          <div className="max-w-6xl mx-auto px-6">
            <div className="max-w-2xl mb-14">
              <p className="text-xs font-medium text-navy-900 mb-3">Platform Capabilities</p>
              <h2 className="text-3xl font-bold tracking-tight text-slate-950 mb-4">
                Built for fair, discipline-specific campus screening
              </h2>
              <p className="text-base text-slate-600 leading-relaxed">
                Evaluate Computer Science portfolios alongside Mechanical CAD projects using tailored
                rubrics, verifiable extraction, and transparent rankings.
              </p>
            </div>

            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-x-10 gap-y-12">
              {FEATURES.map((feat) => {
                const Icon = feat.icon;
                return (
                  <div key={feat.index} className="flex flex-col border-t border-slate-200 pt-6">
                    <div className="flex items-center justify-between mb-4">
                      <span className="text-xs font-mono font-medium text-slate-500 tabular-nums">
                        {feat.index}
                      </span>
                      <Icon className="w-5 h-5 text-navy-900" aria-hidden="true" />
                    </div>
                    <h3 className="text-lg font-semibold text-slate-900 mb-2">{feat.title}</h3>
                    <p className="text-sm text-slate-600 leading-relaxed">{feat.description}</p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* How It Works */}
        <section id="how-it-works" className="py-20 lg:py-24 bg-slate-50 border-b border-slate-200">
          <div className="max-w-6xl mx-auto px-6 grid lg:grid-cols-12 gap-12 items-stretch">
            <div className="lg:col-span-5 flex flex-col justify-between">
              <div>
                <p className="text-xs font-medium text-navy-900 mb-3">Assessment Workflow</p>
                <h2 className="text-3xl font-bold tracking-tight text-slate-950 mb-4">
                  From raw resume file to specialization rank
                </h2>
                <p className="text-sm text-slate-600 leading-relaxed mb-8">
                  Every uploaded CV progresses through deterministic text extraction, AI-assisted
                  structured parsing, core competency matching, weighted calculation, and cohort ranking.
                </p>
              </div>
              <div className="rounded-2xl overflow-hidden border border-slate-200 bg-slate-200 aspect-[4/3]">
                <img
                  src="/src/assets/images/campus_engineering_atrium_1798135999421.jpg"
                  alt="Modern university engineering faculty atrium"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>

            <div className="lg:col-span-7 flex flex-col justify-center divide-y divide-slate-200 border-y border-slate-200 bg-white px-6 lg:px-8 rounded-2xl border">
              {PIPELINE_STEPS.map((step) => (
                <div key={step.num} className="py-6 flex items-start gap-5">
                  <span className="font-mono text-sm font-semibold text-navy-900 tabular-nums shrink-0 mt-0.5">
                    {step.num}
                  </span>
                  <div>
                    <h3 className="text-base font-semibold text-slate-900 mb-1">{step.title}</h3>
                    <p className="text-sm text-slate-600 leading-relaxed">{step.detail}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Specializations */}
        <section id="specializations" className="py-20 lg:py-24 border-b border-slate-200">
          <div className="max-w-6xl mx-auto px-6">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
              <div className="max-w-2xl">
                <p className="text-xs font-medium text-navy-900 mb-3">Evaluation Categories</p>
                <h2 className="text-3xl font-bold tracking-tight text-slate-950">
                  Eight academic specializations
                </h2>
              </div>
              <button
                type="button"
                onClick={onNavigateRegister}
                className="inline-flex items-center gap-2 text-sm font-semibold text-navy-900 hover:underline whitespace-nowrap shrink-0"
              >
                <Upload className="w-4 h-4" />
                Upload a resume
              </button>
            </div>

            <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
              {specializations.map((spec) => (
                <div
                  key={spec.id}
                  className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col justify-between hover:border-slate-300 transition-colors"
                >
                  <div>
                    <p className="font-mono text-xs font-medium text-navy-900 mb-2">{spec.code}</p>
                    <h3 className="text-base font-semibold text-slate-900 leading-snug mb-2">
                      {spec.name}
                    </h3>
                    <p className="text-xs text-slate-600 leading-relaxed mb-4">{spec.description}</p>
                  </div>
                  <p className="text-xs text-slate-500 pt-3 border-t border-slate-100 leading-relaxed">
                    {spec.coreSkills.slice(0, 4).join(' · ')}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Weighted Criteria */}
        <section id="criteria" className="py-20 lg:py-24 bg-slate-50">
          <div className="max-w-6xl mx-auto px-6 grid lg:grid-cols-12 gap-12 items-start">
            <div className="lg:col-span-5">
              <p className="text-xs font-medium text-navy-900 mb-3">Scoring Rubric</p>
              <h2 className="text-3xl font-bold tracking-tight text-slate-950 mb-4">
                Transparent weighted assessment out of 100
              </h2>
              <p className="text-sm text-slate-600 leading-relaxed mb-6">
                Default institutional weights emphasize hands-on technical mastery and applied project
                delivery. Administrators can update these percentages live inside the console while
                preserving the 100% total invariant.
              </p>
              <div className="space-y-2.5 text-sm text-slate-700">
                <div className="flex items-center gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-navy-900 shrink-0" />
                  <span>Exceptional: 85.0 – 100.0</span>
                </div>
                <div className="flex items-center gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-navy-900 shrink-0" />
                  <span>Strong: 70.0 – 84.9</span>
                </div>
                <div className="flex items-center gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-navy-900 shrink-0" />
                  <span>Developing: 55.0 – 69.9</span>
                </div>
                <div className="flex items-center gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-navy-900 shrink-0" />
                  <span>Needs Improvement: Below 55.0</span>
                </div>
              </div>
            </div>

            <div className="lg:col-span-7 bg-white border border-slate-200 rounded-2xl divide-y divide-slate-200">
              {WEIGHT_LABELS.map((item) => (
                <div key={item.key} className="px-6 py-4 flex items-center justify-between gap-6">
                  <div>
                    <p className="text-sm font-semibold text-slate-900">{item.label}</p>
                    <p className="text-xs text-slate-500 mt-0.5">{item.description}</p>
                  </div>
                  <div className="flex items-center gap-4 shrink-0">
                    <div className="hidden sm:block w-28 h-2 bg-slate-100 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-navy-900 rounded-full"
                        style={{ width: `${Math.min(100, weights[item.key] * 2.5)}%` }}
                      />
                    </div>
                    <span className="font-mono text-sm font-semibold text-navy-900 tabular-nums w-12 text-right">
                      {weights[item.key]}%
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>

      {/* Quiet Footer */}
      <footer className="bg-white border-t border-slate-200 py-10">
        <div className="max-w-6xl mx-auto px-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6 text-sm text-slate-600">
          <div>
            <p className="font-semibold text-navy-900">Student CV Screening &amp; Talent Assessment System</p>
            <p className="text-xs text-slate-500 mt-1">
              Specialization-aware academic resume evaluation and candidate ranking.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-6 text-xs">
            <button type="button" onClick={onNavigateLogin} className="hover:text-navy-900">
              Log in
            </button>
            <button type="button" onClick={onNavigateRegister} className="hover:text-navy-900">
              Register
            </button>
            <button type="button" onClick={() => onEnterDemo('student')} className="hover:text-navy-900">
              Student Demo
            </button>
            <button type="button" onClick={() => onEnterDemo('admin')} className="hover:text-navy-900">
              Admin Demo
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}
