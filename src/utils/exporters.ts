import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import type { CandidateRanking, ResumeAnalysis } from '../types';
import { formatCsvReport } from './scoring';

function triggerDownload(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function downloadRankingsCsv(rankings: CandidateRanking[], filename = 'candidate-rankings.csv') {
  const headers = [
    'Overall Rank',
    'Spec Rank',
    'Candidate Name',
    'Registration ID',
    'Specialization',
    'Overall Score',
    'Skill Match %',
    'Category',
    'Top Skills',
    'Analyzed Date',
  ];
  const rows = rankings.map((r) => [
    r.overallRank ?? '-',
    r.specializationRank ?? '-',
    r.candidateName,
    r.registrationId,
    r.specializationName,
    r.overallScore.toFixed(1),
    r.skillMatchPercent.toFixed(1),
    r.performanceCategory,
    r.topSkills.join('; '),
    r.analyzedAt ? r.analyzedAt.slice(0, 10) : '',
  ]);
  const csv = formatCsvReport(headers, rows);
  triggerDownload(new Blob([csv], { type: 'text/csv;charset=utf-8;' }), filename);
}

export function downloadRankingsPdf(
  rankings: CandidateRanking[],
  subtitle = 'All Specializations',
  filename = 'candidate-rankings-report.pdf',
) {
  const doc = new jsPDF({ orientation: 'landscape' });
  doc.setFontSize(16);
  doc.setTextColor(17, 34, 77);
  doc.text('Student CV Screening & Talent Assessment System', 14, 18);

  doc.setFontSize(10);
  doc.setTextColor(71, 85, 105);
  doc.text(`Candidate Ranking Report  |  ${subtitle}  |  Generated ${new Date().toISOString().slice(0, 10)}`, 14, 25);

  autoTable(doc, {
    startY: 32,
    head: [['Rank', 'Spec Rank', 'Candidate', 'Reg ID', 'Specialization', 'Score', 'Skill Match', 'Category', 'Top Skills']],
    body: rankings.map((r) => [
      String(r.overallRank ?? '-'),
      String(r.specializationRank ?? '-'),
      r.candidateName,
      r.registrationId,
      r.specializationName,
      `${r.overallScore.toFixed(1)} / 100`,
      `${r.skillMatchPercent.toFixed(0)}%`,
      r.performanceCategory,
      r.topSkills.slice(0, 4).join(', '),
    ]),
    styles: { fontSize: 8, cellPadding: 3 },
    headStyles: { fillColor: [17, 34, 77], textColor: 255 },
    alternateRowStyles: { fillColor: [248, 250, 252] },
  });

  doc.save(filename);
}

export function downloadAnalysisPdf(analysis: ResumeAnalysis) {
  const doc = new jsPDF();
  doc.setFontSize(15);
  doc.setTextColor(17, 34, 77);
  doc.text('Candidate Talent Assessment Report', 14, 18);

  doc.setFontSize(10);
  doc.setTextColor(71, 85, 105);
  doc.text(`${analysis.studentName} (${analysis.registrationId})  |  ${analysis.specializationName}`, 14, 25);
  doc.text(`Overall Score: ${analysis.overallScore.toFixed(1)} / 100  |  Category: ${analysis.performanceCategory}  |  Skill Match: ${analysis.skillMatchPercent.toFixed(1)}%`, 14, 31);

  doc.setFontSize(11);
  doc.setTextColor(15, 23, 42);
  doc.text('Executive Summary', 14, 42);
  doc.setFontSize(9);
  doc.setTextColor(51, 65, 85);
  const summaryLines = doc.splitTextToSize(analysis.semanticSummary || 'No summary recorded.', 180);
  doc.text(summaryLines, 14, 48);

  const afterSummaryY = 48 + summaryLines.length * 4.5 + 6;

  autoTable(doc, {
    startY: afterSummaryY,
    head: [['Criterion', 'Score (0-100)', 'Weight %']],
    body: [
      ['Technical Skills', analysis.scoreBreakdown.technicalSkills.toFixed(1), `${analysis.weightsUsed.technicalSkills}%`],
      ['Projects', analysis.scoreBreakdown.projects.toFixed(1), `${analysis.weightsUsed.projects}%`],
      ['Academic Qualifications', analysis.scoreBreakdown.academics.toFixed(1), `${analysis.weightsUsed.academics}%`],
      ['Internships & Experience', analysis.scoreBreakdown.internships.toFixed(1), `${analysis.weightsUsed.internships}%`],
      ['Certifications', analysis.scoreBreakdown.certifications.toFixed(1), `${analysis.weightsUsed.certifications}%`],
      ['Achievements & Competencies', analysis.scoreBreakdown.achievements.toFixed(1), `${analysis.weightsUsed.achievements}%`],
    ],
    headStyles: { fillColor: [17, 34, 77], textColor: 255 },
    styles: { fontSize: 9 },
  });

  const nextY = (doc as any).lastAutoTable.finalY + 10;
  doc.setFontSize(11);
  doc.setTextColor(15, 23, 42);
  doc.text('Extracted Skills', 14, nextY);
  doc.setFontSize(9);
  doc.setTextColor(51, 65, 85);
  const skillLines = doc.splitTextToSize(analysis.skills.join(', ') || 'None extracted', 180);
  doc.text(skillLines, 14, nextY + 6);

  let cursorY = nextY + 6 + skillLines.length * 4.5 + 6;
  if (analysis.suggestions.length > 0 && cursorY < 260) {
    doc.setFontSize(11);
    doc.setTextColor(15, 23, 42);
    doc.text('Improvement Suggestions', 14, cursorY);
    cursorY += 6;
    doc.setFontSize(9);
    doc.setTextColor(51, 65, 85);
    for (const item of analysis.suggestions.slice(0, 6)) {
      const wrapped = doc.splitTextToSize(`• ${item}`, 180);
      if (cursorY + wrapped.length * 4.5 > 280) break;
      doc.text(wrapped, 14, cursorY);
      cursorY += wrapped.length * 4.5 + 1.5;
    }
  }

  const safeName = analysis.registrationId.replace(/[^a-zA-Z0-9_-]/g, '_') || 'candidate';
  doc.save(`${safeName}_assessment_report.pdf`);
}

export function downloadAnalysisJson(analysis: ResumeAnalysis) {
  const safeName = analysis.registrationId.replace(/[^a-zA-Z0-9_-]/g, '_') || 'candidate';
  triggerDownload(
    new Blob([JSON.stringify(analysis, null, 2)], { type: 'application/json' }),
    `${safeName}_analysis.json`,
  );
}
