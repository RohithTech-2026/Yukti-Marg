import type {
  CareerDomain,
  CareerMilestone,
  CareerStage,
  UserGuidanceData,
} from '../types/app';

export interface DailyInsight {
  quote: string;
  author: string;
  actionPrompt: string;
}

export const DAILY_INSIGHTS: DailyInsight[] = [
  {
    quote: 'Clarity comes from small, consistent action — not overthinking alone.',
    author: 'Yukti Marg Student Principle',
    actionPrompt:
      'Pick one subject concept or career skill and practice it deeply for 25 focused minutes without phone notifications.',
  },
  {
    quote: 'Your student years are for compounding curiosity, real projects, and genuine friendships.',
    author: 'Yukti Marg Student Principle',
    actionPrompt:
      'Message one senior, professor, or peer whose work inspires you and ask one thoughtful question.',
  },
  {
    quote: 'Marks open doors, but skills, character, and calm decision-making build your path.',
    author: 'Yukti Marg Student Principle',
    actionPrompt:
      'Check your Life Balance Compass and raise your lowest-scoring student pillar by 1 point this week.',
  },
  {
    quote: 'A calm mind learns twice as fast as an anxious mind.',
    author: 'Yukti Marg Student Principle',
    actionPrompt:
      'Before opening social media tonight, write down 3 small wins from today in your private journal.',
  },
];

export interface LifeFramework {
  id: string;
  title: string;
  subtitle: string;
  tag: string;
  steps: string[];
  reflectionQuestion: string;
}

export const LIFE_FRAMEWORKS: LifeFramework[] = [
  {
    id: 'ikigai',
    title: 'Student Ikigai Compass',
    subtitle: 'Discover where your curiosity, natural strengths, societal need, and future career meet.',
    tag: 'Purpose',
    steps: [
      'List 3 topics or activities you explore even when no exam requires it.',
      'List 3 things classmates or family naturally come to you for help with.',
      'Identify a real problem around your campus, town, or industry you want to solve.',
      'Pick one small 2-week experiment (project, club, or mini-course) at that overlap.',
    ],
    reflectionQuestion: 'Which subject or problem makes you lose track of time in a good way?',
  },
  {
    id: 'exam-calm',
    title: 'Exam & Stress Control Matrix',
    subtitle: 'Beat overwhelm by separating today’s controllable study actions from comparison.',
    tag: 'Exam Calm',
    steps: [
      'Write down the exam, deadline, or career worry causing pressure right now.',
      'Split it into two lists: "What I Control Today" vs. "Outcomes Outside My Control".',
      'Choose just ONE high-priority chapter or task from the controllable list for the next 45 minutes.',
      'Close comparison tabs and take a 10-minute walk or breathing reset after your block.',
    ],
    reflectionQuestion: 'If you stopped comparing your Chapter 1 to someone else’s Chapter 10, what would you do next?',
  },
  {
    id: 'study-energy',
    title: 'Weekly Study & Energy Audit',
    subtitle: 'Build sustainable academic and skill habits without late-night burnout.',
    tag: 'Habits & Sleep',
    steps: [
      'Check your sleep & screen habits over the past 7 days: what gave you morning energy?',
      'Notice the top 2 distractions stealing your evening focus (e.g., reels, context switching).',
      'Anchor a 45-minute deep-study block right after an existing daily routine (like morning tea).',
      'Protect at least 7 hours of sleep and 1 guilt-free rest window every week.',
    ],
    reflectionQuestion: 'Which single habit change would improve both your focus and mood this week?',
  },
  {
    id: 'decision-filter',
    title: 'Stream & Career Decision Filter',
    subtitle: 'Make confident choices between colleges, internships, or career paths without regret.',
    tag: 'Decisions',
    steps: [
      'Define your top 3 non-negotiables (e.g., learning speed, financial support, location, interest).',
      'Compare your top 2 options on 1-year learning potential, not just short-term hype.',
      'Talk to 2 seniors currently in that path to hear the unfiltered day-to-day reality.',
      'Commit to a 90-day trial plan and review your progress objectively.',
    ],
    reflectionQuestion: 'What decision are you postponing out of fear of choosing imperfectly?',
  },
];

export const LIFE_WHEEL_META: Record<
  keyof UserGuidanceData['lifeWheel'],
  { label: string; tipLow: string; tipHigh: string }
> = {
  health: {
    label: 'Sleep, Fitness & Vitality',
    tipLow: 'Aim for a fixed sleep window, drink more water, and take a 20-minute outdoor walk.',
    tipHigh: 'Great physical baseline — keep protecting your sleep before heavy study weeks.',
  },
  relationships: {
    label: 'Family, Friends & Mentors',
    tipLow: 'Call home or meet a supportive friend without rushing; good company lowers stress.',
    tipHigh: 'Nurture your circle and thank a teacher, senior, or friend who helped you recently.',
  },
  mindfulness: {
    label: 'Exam Calm & Focus',
    tipLow: 'Try 5 minutes of quiet breathing or brain-dump journaling before starting study blocks.',
    tipHigh: 'Your calm mindset is a superpower during deadlines and interviews.',
  },
  purpose: {
    label: 'Clarity & Self-Belief',
    tipLow: 'Reconnect with why your education matters to you personally, beyond external pressure.',
    tipHigh: 'Help a junior or classmate understand a tough topic — teaching deepens purpose.',
  },
  finances: {
    label: 'Pocket Money & Budgeting',
    tipLow: 'Track your weekly spending for 7 days and set aside a small emergency or skill fund.',
    tipHigh: 'Keep building smart money habits early — explore scholarships or paid internships.',
  },
  growth: {
    label: 'Curiosity & Skill Growth',
    tipLow: 'Spend 20 minutes daily building something practical beyond textbook memorization.',
    tipHigh: 'Publish your notes, code, or project online to turn learning into visible proof.',
  },
};

export const CAREER_STAGE_LABELS: Record<CareerStage, { label: string; summary: string }> = {
  school: {
    label: 'High School (Class 11–12)',
    summary: 'Explore streams, discover natural aptitudes, and prepare calmly for entrance exams.',
  },
  undergrad: {
    label: 'Undergraduate (Degree / B.Tech)',
    summary: 'Balance academics with real projects, clubs, internships, and portfolio proof.',
  },
  postgrad: {
    label: 'Postgraduate / Masters',
    summary: 'Deepen domain specialization, publish research or capstones, and target top roles.',
  },
  exam_prep: {
    label: 'Competitive Exam / Govt Prep',
    summary: 'Build disciplined daily revision cycles, mock analysis, and a resilient backup plan.',
  },
  early: {
    label: 'Final Year / Placement Ready',
    summary: 'Polish resume, practice mock interviews, apply strategically, and negotiate offers.',
  },
};

export const CAREER_DOMAIN_LABELS: Record<CareerDomain, string> = {
  tech: 'Software, Data & AI Engineering',
  product: 'Product, UI/UX & Digital Design',
  business: 'Business, Finance & Startups',
  creative: 'Creative Media, Writing & Design',
  impact: 'Healthcare, Civil Services & Teaching',
  research: 'Core Science, Academia & R&D',
};

export interface CareerBlueprint {
  headline: string;
  focusSkills: string[];
  actionPlan: string[];
  starterProjects: string[];
  interviewTip: string;
}

export function getCareerBlueprint(
  stage: CareerStage,
  domain: CareerDomain
): CareerBlueprint {
  const domainSkills: Record<CareerDomain, string[]> = {
    tech: ['DSA & Problem Solving', 'Full-Stack / Python Foundations', 'AI & Prompt Engineering', 'Git & Clean Testing'],
    product: ['User Interviews & Empathy', 'Wireframing & Figma', 'Product Metrics & Strategy', 'Clear Storytelling'],
    business: ['Financial Literacy & Excel', 'Structured Case Thinking', 'Communication & Pitching', 'Market Research'],
    creative: ['Visual / Written Storytelling', 'Portfolio Curation', 'Audience Psychology', 'Consistent Publishing'],
    impact: ['Current Affairs & Policy', 'Community Empathy', 'Analytical Writing', 'Program Execution'],
    research: ['Scientific Literature Review', 'Experimental Design', 'Data & Statistical Analysis', 'Technical Writing'],
  };

  const domainProjects: Record<CareerDomain, string[]> = {
    tech: ['Build a student utility web app with login & database', 'Automate a campus or study workflow with Python/AI'],
    product: ['Redesign an everyday student app and write a 1-page UX case study', 'Run 5 user interviews and prototype a solution in Figma'],
    business: ['Analyze a profitable Indian or global startup unit-economics breakdown', 'Lead a college fest budget or campus micro-venture'],
    creative: ['Publish a 4-part video, newsletter, or design series on a topic you love', 'Build a crisp portfolio showcasing 3 original pieces'],
    impact: ['Volunteer or document a local education/health challenge with proposed solutions', 'Write weekly structured essays synthesizing policy topics'],
    research: ['Replicate a classic paper’s findings or dataset analysis in a notebook', 'Approach a professor for a mini literature review or lab assist'],
  };

  const stagePlans: Record<CareerStage, string[]> = {
    school: [
      'Protect core fundamentals in Math, Science, or Commerce before chasing shortcuts.',
      'Try 2 weekend mini-explorations in your target domain to test real interest.',
      'Maintain a weekly mock & mistake notebook instead of cramming last minute.',
    ],
    undergrad: [
      'Build 2 real-world projects that solve actual problems rather than tutorial clones.',
      'Apply for summer internships, open-source, or research assistantships early.',
      'Document what you learn publicly on GitHub, LinkedIn, or a personal blog.',
    ],
    postgrad: [
      'Choose a thesis or capstone aligned with high-growth industry or research problems.',
      'Network with alumni and researchers working on your exact niche.',
      'Translate deep academic work into clear, outcome-driven portfolio case studies.',
    ],
    exam_prep: [
      'Follow a realistic 80/20 timetable: syllabus mastery + timed mocks + error analysis.',
      'Keep one parallel skill block (3 hrs/week) to stay confident and career-resilient.',
      'Protect physical exercise and weekly breaks to avoid mid-year burnout.',
    ],
    early: [
      'Tailor a clean 1-page resume highlighting measurable outcomes in projects & internships.',
      'Practice 2 mock interviews weekly (technical + behavioral STAR stories).',
      'Track applications systematically and ask alumni or mentors for warm referrals.',
    ],
  };

  const interviewTips: Record<CareerStage, string> = {
    school: 'Show genuine curiosity, strong basics, and how you learn from mistakes quickly.',
    undergrad: 'Highlight ownership in your projects, what broke during building, and how you fixed it.',
    postgrad: 'Connect your specialized depth to real-world impact and cross-team collaboration.',
    exam_prep: 'Demonstrate structured thinking, calm under pressure, and balanced perspective.',
    early: 'Lead with crisp STAR examples, quantify impact, and ask thoughtful questions to interviewers.',
  };

  return {
    headline: `${CAREER_STAGE_LABELS[stage].label} Roadmap — ${CAREER_DOMAIN_LABELS[domain]}`,
    focusSkills: domainSkills[domain],
    actionPlan: stagePlans[stage],
    starterProjects: domainProjects[domain],
    interviewTip: interviewTips[stage],
  };
}

export function createDefaultGuidanceData(): UserGuidanceData {
  const now = new Date().toISOString();
  const defaultMilestones: CareerMilestone[] = [
    {
      id: 'ms-1',
      title: 'Define my top 2 career interests and weekly study schedule',
      horizon: '30 Days',
      completed: true,
      createdAt: now,
    },
    {
      id: 'ms-2',
      title: 'Build and publish 1 hands-on student project or case study',
      horizon: '60 Days',
      completed: false,
      createdAt: now,
    },
    {
      id: 'ms-3',
      title: 'Connect with 2 seniors or mentors for career feedback',
      horizon: '90 Days',
      completed: false,
      createdAt: now,
    },
  ];

  return {
    lifeWheel: {
      health: 7,
      relationships: 8,
      mindfulness: 6,
      purpose: 7,
      finances: 6,
      growth: 8,
    },
    reflections: [
      {
        id: 'ref-welcome',
        category: 'Clarity',
        title: 'Starting my Yukti Marg student journey',
        content:
          'Committed to balancing consistent study and career skill-building with calm, healthy daily habits.',
        createdAt: now,
      },
    ],
    careerStage: 'undergrad',
    careerDomain: 'tech',
    milestones: defaultMilestones,
    studyHabits: {
      dailyFocusMinutes: 90,
      targetHoursPerWeek: 14,
      currentFocusGoal: 'Master core fundamentals and finish my first portfolio project',
    },
    language: 'en',
    onboarding: {
      answers: {},
      confirmed: false,
      confirmedAt: null,
      welcomeShown: false,
      updatedAt: now,
    },
    voicePreference: {
      gender: 'auto',
      voiceURI: '',
    },
    shareContextWithAi: true,
    resourceProgress: {
      openedIds: [],
      completedIds: [],
      updatedAt: now,
    },
    activityEvents: [],
    updatedAt: now,
  };
}
