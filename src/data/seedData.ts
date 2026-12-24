import type { CandidateRanking, ResumeAnalysis, Specialization, StudentSummary } from '../types';

export const DEFAULT_SPECIALIZATIONS: Specialization[] = [
  {
    id: 'cse',
    code: 'CSE',
    name: 'Computer Science and Engineering',
    shortName: 'Computer Science',
    description: 'Full-stack systems, algorithms, distributed computing, software architecture, and cloud platforms.',
    coreSkills: ['Data Structures', 'Algorithms', 'Python', 'Java', 'SQL', 'Git', 'REST APIs', 'Operating Systems'],
    preferredSkills: ['TypeScript', 'React', 'Node.js', 'Docker', 'AWS', 'System Design', 'CI/CD'],
  },
  {
    id: 'aiml',
    code: 'AIML',
    name: 'Artificial Intelligence and Machine Learning',
    shortName: 'AI & ML',
    description: 'Supervised/unsupervised learning, deep neural networks, NLP, computer vision, and MLOps pipelines.',
    coreSkills: ['Python', 'Machine Learning', 'Deep Learning', 'PyTorch', 'TensorFlow', 'NLP', 'Linear Algebra', 'SQL'],
    preferredSkills: ['Transformers', 'Computer Vision', 'Scikit-learn', 'MLOps', 'Docker', 'CUDA', 'FastAPI'],
  },
  {
    id: 'ds',
    code: 'DS',
    name: 'Data Science',
    shortName: 'Data Science',
    description: 'Statistical modeling, exploratory data analysis, predictive analytics, BI visualization, and data engineering.',
    coreSkills: ['Python', 'Statistics', 'SQL', 'Pandas', 'NumPy', 'Data Visualization', 'Machine Learning', 'R'],
    preferredSkills: ['Tableau', 'Power BI', 'Apache Spark', 'BigQuery', 'A/B Testing', 'Airflow', 'ETL'],
  },
  {
    id: 'it',
    code: 'IT',
    name: 'Information Technology',
    shortName: 'Information Tech',
    description: 'Web engineering, enterprise networking, database administration, cybersecurity, and cloud deployment.',
    coreSkills: ['HTML/CSS', 'JavaScript', 'SQL', 'Networking', 'Linux', 'Cybersecurity', 'Git', 'Database Management'],
    preferredSkills: ['React', 'Cloud Computing', 'AWS', 'DevOps', 'Docker', 'API Security', 'Agile'],
  },
  {
    id: 'ece',
    code: 'ECE',
    name: 'Electronics and Communication Engineering',
    shortName: 'Electronics (ECE)',
    description: 'Embedded systems, VLSI design, digital signal processing, IoT hardware, and RF communications.',
    coreSkills: ['C/C++', 'Embedded Systems', 'Microcontrollers', 'Verilog', 'DSP', 'PCB Design', 'MATLAB', 'VLSI'],
    preferredSkills: ['FPGA', 'RTOS', 'ARM Cortex', 'IoT', 'MQTT', 'Python', 'Altium Designer'],
  },
  {
    id: 'eee',
    code: 'EEE',
    name: 'Electrical and Electronics Engineering',
    shortName: 'Electrical (EEE)',
    description: 'Power systems, control engineering, renewable energy integration, electric drives, and instrumentation.',
    coreSkills: ['Power Systems', 'Control Systems', 'MATLAB', 'Simulink', 'Circuit Analysis', 'PLC', 'Electrical Machines', 'AutoCAD Electrical'],
    preferredSkills: ['SCADA', 'Renewable Energy', 'Power Electronics', 'ETAP', 'BMS', 'Embedded C', 'IoT'],
  },
  {
    id: 'me',
    code: 'ME',
    name: 'Mechanical Engineering',
    shortName: 'Mechanical',
    description: 'CAD/CAM design, finite element analysis, thermodynamics, robotics, manufacturing automation, and materials.',
    coreSkills: ['SolidWorks', 'AutoCAD', 'CATIA', 'ANSYS', 'Thermodynamics', 'FEA', 'GD&T', 'Manufacturing'],
    preferredSkills: ['CFD', 'CNC Machining', 'MATLAB', 'Robotics', '3D Printing', 'Six Sigma', 'Lean Manufacturing'],
  },
  {
    id: 'ce',
    code: 'CE',
    name: 'Civil Engineering',
    shortName: 'Civil',
    description: 'Structural engineering, geotechnical analysis, construction management, BIM modeling, and transportation.',
    coreSkills: ['AutoCAD', 'STAAD.Pro', 'ETABS', 'Revit', 'Structural Analysis', 'Surveying', 'Concrete Design', 'Estimation'],
    preferredSkills: ['BIM', 'Primavera P6', 'GIS', 'Geotechnical Engineering', 'SAP2000', 'LEED', 'Project Management'],
  },
];

export const SAMPLE_CVS: Record<string, { label: string; studentName: string; registrationId: string; specializationId: string; text: string }> = {
  cse: {
    label: 'CSE Sample CV',
    studentName: 'Ananya Rao',
    registrationId: '21CSE1042',
    specializationId: 'cse',
    text: `Ananya Rao
Email: ananya.rao@university.edu | Phone: +1 555-0148 | Location: Bengaluru, India
GitHub: github.com/ananyarao | LinkedIn: linkedin.com/in/ananyarao

EDUCATION
B.Tech in Computer Science and Engineering (2022 - 2026)
National Institute of Technology | CGPA: 8.92 / 10.0
Relevant Coursework: Data Structures, Algorithms, Operating Systems, Database Management Systems, Computer Networks

TECHNICAL SKILLS
Languages: Python, Java, TypeScript, JavaScript, SQL, C++
Frameworks & Tools: React, Node.js, Express, REST APIs, Git, Docker, AWS, PostgreSQL, Redis, System Design

PROJECTS
1. Distributed Task Scheduler (Java, Node.js, Redis, Docker)
   - Engineered a fault-tolerant job queue supporting delayed retries, priority scheduling, and worker autoscaling.
   - Reduced average dispatch latency by 38% across 10,000 simulated concurrent jobs.
2. Campus Placement Portal (React, TypeScript, PostgreSQL, REST APIs)
   - Built a role-based web portal serving 650+ final-year students and 40 recruiters with automated interview slot conflict detection.

INTERNSHIPS & EXPERIENCE
Software Engineering Intern — Meridian Cloud Systems (May 2025 - Jul 2025)
- Built REST API endpoints in Node.js and PostgreSQL with unit tests reaching 91% coverage.
- Automated Docker-based CI/CD pipelines reducing staging deployment time from 14 minutes to 4 minutes.

CERTIFICATIONS
- AWS Certified Cloud Practitioner (2025)
- Meta Front-End Developer Specialization (2024)

ACHIEVEMENTS
- 1st Place among 120 teams at National Smart Campus Hackathon (2025)
- Solved 450+ algorithmic problems on competitive coding platforms`,
  },
  aiml: {
    label: 'AI & ML Sample CV',
    studentName: 'Rohan Mehta',
    registrationId: '21AIM2019',
    specializationId: 'aiml',
    text: `Rohan Mehta
Email: rohan.mehta@university.edu | Phone: +1 555-0192 | Location: Hyderabad, India
GitHub: github.com/rohanmehta-ml

EDUCATION
B.Tech in Artificial Intelligence and Machine Learning (2022 - 2026)
Institute of Engineering & Technology | CGPA: 9.15 / 10.0
Coursework: Machine Learning, Deep Learning, NLP, Linear Algebra, Probability & Statistics

TECHNICAL SKILLS
Python, PyTorch, TensorFlow, Scikit-learn, NLP, Transformers, Computer Vision, SQL, FastAPI, Docker, MLOps, Linear Algebra, Git

PROJECTS
1. Clinical Discharge Summary Extractor (Python, PyTorch, Transformers, FastAPI)
   - Fine-tuned a domain-specific transformer to extract structured diagnoses and medication schedules with 0.89 F1 score.
   - Containerized inference API with Docker serving sub-250ms responses on CPU.
2. Traffic Sign Recognition on Edge Devices (TensorFlow, Computer Vision, OpenCV)
   - Trained a quantized CNN achieving 96.4% validation accuracy on 43 classes at 28 FPS.

INTERNSHIPS & EXPERIENCE
Machine Learning Research Intern — Applied AI Lab (May 2025 - Aug 2025)
- Built evaluation pipelines for retrieval-augmented QA models across 1,500 benchmark prompts.
- Published internal technical report on hallucination reduction via grounded citation scoring.

CERTIFICATIONS
- DeepLearning.AI TensorFlow Developer Certificate (2024)
- Hugging Face NLP Course Certification (2025)

ACHIEVEMENTS
- Co-authored conference paper at IEEE Student Symposium on Applied AI (2025)
- Top 5% finisher in national tabular ML competition`,
  },
  me: {
    label: 'Mechanical Sample CV',
    studentName: 'Karthik Nair',
    registrationId: '21ME4077',
    specializationId: 'me',
    text: `Karthik Nair
Email: karthik.nair@university.edu | Phone: +1 555-0174 | Location: Pune, India

EDUCATION
B.E. in Mechanical Engineering (2022 - 2026)
College of Engineering Pune | CGPA: 8.45 / 10.0
Coursework: Thermodynamics, Strength of Materials, Fluid Mechanics, Heat Transfer, Manufacturing Processes

TECHNICAL SKILLS
SolidWorks, AutoCAD, CATIA, ANSYS, FEA, CFD, GD&T, MATLAB, 3D Printing, Manufacturing, CNC Machining

PROJECTS
1. Lightweight EV Suspension Wishbone Optimization (SolidWorks, ANSYS, FEA)
   - Performed topology optimization and static structural FEA, lowering component mass by 22% while keeping safety factor above 2.1.
2. Regenerative Braking Test Rig (MATLAB, Thermodynamics, CAD)
   - Designed and fabricated a scaled laboratory fixture measuring energy recovery efficiency across variable loads.

INTERNSHIPS & EXPERIENCE
Design Engineering Intern — Precision Automotive Components (Jun 2025 - Aug 2025)
- Produced GD&T-compliant manufacturing drawings in SolidWorks and AutoCAD for 14 stamped bracket assemblies.
- Supported root-cause analysis on dimensional variance using Six Sigma DMAIC tools.

CERTIFICATIONS
- Certified SolidWorks Associate (CSWA) (2024)
- Lean Six Sigma Yellow Belt (2025)

ACHIEVEMENTS
- Captain, Formula Student Suspension Sub-team (2024 - 2025)
- Runner-up in Regional CAD Design Challenge`,
  },
};

export const DEMO_COHORT_RANKINGS: CandidateRanking[] = [
  {
    id: 'demo-r-1',
    ownerId: 'demo-s1',
    resumeId: 'demo-r-1',
    candidateName: 'Priya Sharma',
    registrationId: '21AIM2004',
    specializationId: 'aiml',
    specializationName: 'Artificial Intelligence and Machine Learning',
    topSkills: ['Python', 'PyTorch', 'Transformers', 'NLP', 'SQL', 'Docker'],
    scoreBreakdown: {
      technicalSkills: 92,
      projects: 90,
      academics: 91,
      internships: 84,
      certifications: 88,
      achievements: 82,
    },
    overallScore: 89.2,
    skillMatchPercent: 87.5,
    performanceCategory: 'Exceptional',
    analyzedAt: '2026-12-20T09:15:00.000Z',
    updatedAt: '2026-12-20T09:15:00.000Z',
  },
  {
    id: 'demo-r-2',
    ownerId: 'demo-s2',
    resumeId: 'demo-r-2',
    candidateName: 'Vikram Deshmukh',
    registrationId: '21CSE1018',
    specializationId: 'cse',
    specializationName: 'Computer Science and Engineering',
    topSkills: ['Data Structures', 'Java', 'React', 'Node.js', 'SQL', 'AWS'],
    scoreBreakdown: {
      technicalSkills: 90,
      projects: 88,
      academics: 86,
      internships: 86,
      certifications: 80,
      achievements: 78,
    },
    overallScore: 86.2,
    skillMatchPercent: 85.2,
    performanceCategory: 'Exceptional',
    analyzedAt: '2026-12-21T14:30:00.000Z',
    updatedAt: '2026-12-21T14:30:00.000Z',
  },
  {
    id: 'demo-r-3',
    ownerId: 'demo-s3',
    resumeId: 'demo-r-3',
    candidateName: 'Meera Iyer',
    registrationId: '21DS3012',
    specializationId: 'ds',
    specializationName: 'Data Science',
    topSkills: ['Python', 'Statistics', 'SQL', 'Pandas', 'Tableau', 'Machine Learning'],
    scoreBreakdown: {
      technicalSkills: 86,
      projects: 82,
      academics: 88,
      internships: 76,
      certifications: 82,
      achievements: 70,
    },
    overallScore: 82.0,
    skillMatchPercent: 81.4,
    performanceCategory: 'Strong',
    analyzedAt: '2026-12-19T11:20:00.000Z',
    updatedAt: '2026-12-19T11:20:00.000Z',
  },
  {
    id: 'demo-r-4',
    ownerId: 'demo-s4',
    resumeId: 'demo-r-4',
    candidateName: 'Arjun Kulkarni',
    registrationId: '21ECE5021',
    specializationId: 'ece',
    specializationName: 'Electronics and Communication Engineering',
    topSkills: ['C/C++', 'Embedded Systems', 'Verilog', 'Microcontrollers', 'PCB Design', 'FPGA'],
    scoreBreakdown: {
      technicalSkills: 84,
      projects: 80,
      academics: 82,
      internships: 74,
      certifications: 70,
      achievements: 76,
    },
    overallScore: 79.2,
    skillMatchPercent: 78.6,
    performanceCategory: 'Strong',
    analyzedAt: '2026-12-18T16:40:00.000Z',
    updatedAt: '2026-12-18T16:40:00.000Z',
  },
  {
    id: 'demo-r-5',
    ownerId: 'demo-s5',
    resumeId: 'demo-r-5',
    candidateName: 'Neha Verma',
    registrationId: '21IT1105',
    specializationId: 'it',
    specializationName: 'Information Technology',
    topSkills: ['JavaScript', 'React', 'SQL', 'Linux', 'Cybersecurity', 'Git'],
    scoreBreakdown: {
      technicalSkills: 79,
      projects: 76,
      academics: 80,
      internships: 72,
      certifications: 74,
      achievements: 68,
    },
    overallScore: 75.9,
    skillMatchPercent: 75.0,
    performanceCategory: 'Strong',
    analyzedAt: '2026-12-17T10:10:00.000Z',
    updatedAt: '2026-12-17T10:10:00.000Z',
  },
  {
    id: 'demo-r-6',
    ownerId: 'demo-s6',
    resumeId: 'demo-r-6',
    candidateName: 'Siddharth Menon',
    registrationId: '21ME4034',
    specializationId: 'me',
    specializationName: 'Mechanical Engineering',
    topSkills: ['SolidWorks', 'AutoCAD', 'ANSYS', 'FEA', 'GD&T', 'MATLAB'],
    scoreBreakdown: {
      technicalSkills: 76,
      projects: 74,
      academics: 78,
      internships: 66,
      certifications: 72,
      achievements: 70,
    },
    overallScore: 73.4,
    skillMatchPercent: 72.1,
    performanceCategory: 'Strong',
    analyzedAt: '2026-12-16T08:45:00.000Z',
    updatedAt: '2026-12-16T08:45:00.000Z',
  },
  {
    id: 'demo-r-7',
    ownerId: 'demo-s7',
    resumeId: 'demo-r-7',
    candidateName: 'Kavya Reddy',
    registrationId: '21EEE6015',
    specializationId: 'eee',
    specializationName: 'Electrical and Electronics Engineering',
    topSkills: ['MATLAB', 'Simulink', 'Power Systems', 'PLC', 'Control Systems'],
    scoreBreakdown: {
      technicalSkills: 70,
      projects: 66,
      academics: 74,
      internships: 58,
      certifications: 64,
      achievements: 60,
    },
    overallScore: 66.4,
    skillMatchPercent: 64.5,
    performanceCategory: 'Developing',
    analyzedAt: '2026-12-15T13:05:00.000Z',
    updatedAt: '2026-12-15T13:05:00.000Z',
  },
  {
    id: 'demo-r-8',
    ownerId: 'demo-s8',
    resumeId: 'demo-r-8',
    candidateName: 'Aditya Joshi',
    registrationId: '21CE7028',
    specializationId: 'ce',
    specializationName: 'Civil Engineering',
    topSkills: ['AutoCAD', 'STAAD.Pro', 'Revit', 'Surveying'],
    scoreBreakdown: {
      technicalSkills: 62,
      projects: 60,
      academics: 72,
      internships: 45,
      certifications: 50,
      achievements: 52,
    },
    overallScore: 58.4,
    skillMatchPercent: 54.0,
    performanceCategory: 'Developing',
    analyzedAt: '2026-12-14T15:50:00.000Z',
    updatedAt: '2026-12-14T15:50:00.000Z',
  },
];

export const DEMO_RESUMES: ResumeAnalysis[] = [
  {
    id: 'demo-r-1',
    ownerId: 'demo-s1',
    studentName: 'Priya Sharma',
    registrationId: '21AIM2004',
    specializationId: 'aiml',
    specializationName: 'Artificial Intelligence and Machine Learning',
    fileName: 'Priya_Sharma_AIML_CV.pdf',
    fileType: 'PDF',
    fileSize: 284120,
    extractedTextSnippet:
      'Priya Sharma — B.Tech Artificial Intelligence and Machine Learning, CGPA 9.18. Skills: Python, PyTorch, TensorFlow, NLP, Transformers, SQL, Docker, FastAPI, Linear Algebra.',
    personalInfo: {
      fullName: 'Priya Sharma',
      location: 'Bengaluru, India',
      github: 'github.com/priyasharma-ml',
      linkedin: 'linkedin.com/in/priyasharma-ml',
    },
    education: [
      {
        degree: 'B.Tech',
        fieldOfStudy: 'Artificial Intelligence and Machine Learning',
        institution: 'National Institute of Engineering',
        graduationYear: '2026',
        gpaOrScore: '9.18 / 10.0',
      },
    ],
    skills: ['Python', 'PyTorch', 'TensorFlow', 'NLP', 'Transformers', 'Deep Learning', 'Machine Learning', 'SQL', 'Docker', 'FastAPI', 'Linear Algebra', 'Scikit-learn'],
    projects: [
      {
        title: 'Multilingual Document Summarizer',
        description: 'Fine-tuned sequence-to-sequence transformer pipeline evaluated across academic abstracts with ROUGE tracking.',
        technologies: ['Python', 'PyTorch', 'Transformers', 'FastAPI'],
        impact: 'Improved summary faithfulness by 14% over baseline model.',
      },
      {
        title: 'Real-Time Defect Inspection Vision Model',
        description: 'Built CNN inspection classifier deployed behind a Dockerized inference API.',
        technologies: ['TensorFlow', 'Docker', 'OpenCV'],
        impact: 'Reached 95.8% validation accuracy across 6 surface defect classes.',
      },
    ],
    internships: [
      {
        role: 'ML Engineering Intern',
        company: 'Vectra Analytics',
        duration: 'May 2025 – Jul 2025',
        highlights: 'Optimized batch embedding inference latency by 31% and wrote automated regression benchmarks.',
      },
    ],
    certifications: [
      { name: 'DeepLearning.AI Specialization', issuer: 'Coursera', year: '2025' },
      { name: 'TensorFlow Developer Certificate', issuer: 'Google', year: '2024' },
    ],
    achievements: [
      'Winner, Campus AI Research Showcase 2025',
      'Published student paper on low-resource NLP evaluation',
    ],
    detectedSpecialization: 'Artificial Intelligence and Machine Learning',
    matchedCoreSkills: ['Python', 'Machine Learning', 'Deep Learning', 'PyTorch', 'TensorFlow', 'NLP', 'Linear Algebra', 'SQL'],
    missingCoreSkills: [],
    matchedPreferredSkills: ['Transformers', 'Scikit-learn', 'Docker', 'FastAPI'],
    skillMatchPercent: 87.5,
    scoreBreakdown: {
      technicalSkills: 92,
      projects: 90,
      academics: 91,
      internships: 84,
      certifications: 88,
      achievements: 82,
    },
    weightsUsed: {
      technicalSkills: 30,
      projects: 20,
      academics: 15,
      internships: 15,
      certifications: 10,
      achievements: 10,
    },
    overallScore: 89.2,
    performanceCategory: 'Exceptional',
    semanticSummary:
      'Strong alignment with Artificial Intelligence and Machine Learning requirements. Demonstrates verified hands-on experience across deep learning frameworks, NLP transformer fine-tuning, and containerized model serving.',
    strengths: [
      'Covers 100% of core AIML specialization competencies including PyTorch, TensorFlow, and NLP.',
      'Quantified engineering impact across both academic research projects and internship deliverables.',
      'High academic standing (9.18 CGPA) complemented by recognized ML certifications.',
    ],
    suggestions: [
      'Add MLOps experiment tracking tooling (such as MLflow or Weights & Biases) to strengthen production readiness.',
      'Highlight CUDA/GPU profiling experience if targeting systems-heavy ML engineering roles.',
      'Include links to reproducible notebooks or evaluation benchmarks for the defect inspection project.',
    ],
    status: 'reviewed',
    createdAt: '2026-12-20T09:15:00.000Z',
    updatedAt: '2026-12-20T09:15:00.000Z',
  },
  {
    id: 'demo-r-2',
    ownerId: 'demo-s2',
    studentName: 'Vikram Deshmukh',
    registrationId: '21CSE1018',
    specializationId: 'cse',
    specializationName: 'Computer Science and Engineering',
    fileName: 'Vikram_Deshmukh_CSE_Resume.docx',
    fileType: 'DOCX',
    fileSize: 194500,
    extractedTextSnippet:
      'Vikram Deshmukh — B.Tech Computer Science and Engineering, CGPA 8.74. Skills: Java, TypeScript, React, Node.js, Data Structures, Algorithms, SQL, REST APIs, Docker, AWS.',
    personalInfo: {
      fullName: 'Vikram Deshmukh',
      location: 'Mumbai, India',
      github: 'github.com/vikramd-dev',
      linkedin: 'linkedin.com/in/vikramd-dev',
    },
    education: [
      {
        degree: 'B.Tech',
        fieldOfStudy: 'Computer Science and Engineering',
        institution: 'Regional Institute of Technology',
        graduationYear: '2026',
        gpaOrScore: '8.74 / 10.0',
      },
    ],
    skills: ['Data Structures', 'Algorithms', 'Java', 'TypeScript', 'React', 'Node.js', 'SQL', 'Git', 'REST APIs', 'Operating Systems', 'Docker', 'AWS'],
    projects: [
      {
        title: 'Multi-Tenant Classroom Scheduler',
        description: 'Full-stack scheduling web app with conflict resolution graph algorithms and role-based access.',
        technologies: ['TypeScript', 'React', 'Node.js', 'SQL'],
        impact: 'Used in pilot across 3 university departments.',
      },
      {
        title: 'Log Ingestion Pipeline',
        description: 'High-throughput structured log collector written in Java with backpressure queues.',
        technologies: ['Java', 'Docker', 'REST APIs'],
        impact: 'Processed 25k events/sec in local stress tests.',
      },
    ],
    internships: [
      {
        role: 'Software Developer Intern',
        company: 'Northstar Systems',
        duration: 'May 2025 – Jul 2025',
        highlights: 'Delivered GraphQL-to-REST migration endpoints and improved query pagination performance.',
      },
    ],
    certifications: [
      { name: 'AWS Certified Cloud Practitioner', issuer: 'Amazon Web Services', year: '2025' },
    ],
    achievements: ['Finalist, Regional Collegiate Coding Contest 2025'],
    detectedSpecialization: 'Computer Science and Engineering',
    matchedCoreSkills: ['Data Structures', 'Algorithms', 'Java', 'SQL', 'Git', 'REST APIs', 'Operating Systems'],
    missingCoreSkills: ['Python'],
    matchedPreferredSkills: ['TypeScript', 'React', 'Node.js', 'Docker', 'AWS'],
    skillMatchPercent: 85.2,
    scoreBreakdown: {
      technicalSkills: 90,
      projects: 88,
      academics: 86,
      internships: 86,
      certifications: 80,
      achievements: 78,
    },
    weightsUsed: {
      technicalSkills: 30,
      projects: 20,
      academics: 15,
      internships: 15,
      certifications: 10,
      achievements: 10,
    },
    overallScore: 86.2,
    performanceCategory: 'Exceptional',
    semanticSummary:
      'Strong software engineering profile aligned with Computer Science and Engineering. Solid full-stack implementation skills paired with backend concurrency and cloud fundamentals.',
    strengths: [
      'Demonstrates 7 of 8 core CSE fundamentals and 5 preferred industry technologies.',
      'Production internship work with clear API and database optimization ownership.',
      'Well-scoped systems projects with concrete performance numbers.',
    ],
    suggestions: [
      'Consider adding Python proficiency or scripting examples to complete core CSE coverage.',
      'Detail automated CI/CD workflows and observability tooling used in your internship.',
      'Include architecture diagrams or system design trade-offs in project descriptions.',
    ],
    status: 'completed',
    createdAt: '2026-12-21T14:30:00.000Z',
    updatedAt: '2026-12-21T14:30:00.000Z',
  },
];

export const DEMO_STUDENTS: StudentSummary[] = DEMO_COHORT_RANKINGS.map((r) => ({
  ownerId: r.ownerId,
  name: r.candidateName,
  registrationId: r.registrationId,
  specializationId: r.specializationId,
  specializationName: r.specializationName,
  department: r.specializationName,
  yearOfStudy: '4th Year',
  latestScore: r.overallScore,
  performanceCategory: r.performanceCategory,
  topSkills: r.topSkills,
  analysisCount: 1,
  updatedAt: r.updatedAt,
}));
