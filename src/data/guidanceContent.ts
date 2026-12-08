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
    quote: 'Clarity comes from action, not thought alone. Take one intentional step today.',
    author: 'Yukti Marg Principle',
    actionPrompt: 'Identify one high-leverage habit or career skill you can practice for 25 minutes today.',
  },
  {
    quote: 'Your career is a marathon of compounding craft, curiosity, and relationships.',
    author: 'Yukti Marg Principle',
    actionPrompt: 'Reach out to one mentor or peer whose craft you admire and ask a thoughtful question.',
  },
  {
    quote: 'Alignment happens when your daily calendar reflects your deepest values.',
    author: 'Yukti Marg Principle',
    actionPrompt: 'Review your Life Balance Wheel and elevate your lowest-scoring pillar by 1 point this week.',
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
    title: 'Ikigai Alignment Compass',
    subtitle: 'Find where passion, skill, impact, and livelihood intersect.',
    tag: 'Purpose',
    steps: [
      'List 3 activities that make you lose track of time.',
      'List 3 strengths people consistently thank you for.',
      'Identify a real problem in your community or industry you care to solve.',
      'Spot the overlap where those strengths create sustainable value.',
    ],
    reflectionQuestion: 'Which intersection feels most energizing to explore over the next 30 days?',
  },
  {
    id: 'stoic-filter',
    title: 'Control & Clarity Matrix',
    subtitle: 'Release mental noise by separating controllable actions from external outcomes.',
    tag: 'Mindfulness',
    steps: [
      'Write down the decision or worry weighing on your mind.',
      'Draw two columns: Within My Control vs. Outside My Control.',
      'Commit to one concrete next step from the "Within My Control" column.',
      'Schedule a boundary or let go of the outcome outside your control.',
    ],
    reflectionQuestion: 'What energy opens up when you focus solely on your next right action?',
  },
  {
    id: 'energy-audit',
    title: 'Weekly Energy & Habit Audit',
    subtitle: 'Design your week around energy restoration rather than sheer willpower.',
    tag: 'Health & Habits',
    steps: [
      'Review the past 7 days: which 2 routines gave you noticeable energy?',
      'Which 2 commitments or distractions drained your focus?',
      'Protect one 45-minute deep-work or restorative block every morning.',
      'Anchor a small habit to an existing daily cue (habit stacking).',
    ],
    reflectionQuestion: 'What single small habit change would improve your mood and clarity most?',
  },
];

export const LIFE_WHEEL_META: Record<
  keyof UserGuidanceData['lifeWheel'],
  { label: string; tipLow: string; tipHigh: string }
> = {
  health: {
    label: 'Vitality & Health',
    tipLow: 'Prioritize consistent sleep windows, hydration, and a 20-minute daily walk.',
    tipHigh: 'Maintain your physical momentum and protect recovery days.',
  },
  relationships: {
    label: 'Relationships',
    tipLow: 'Schedule an unhurried call or coffee with someone who brings genuine warmth.',
    tipHigh: 'Deepen trust by celebrating a friend or mentor this week.',
  },
  mindfulness: {
    label: 'Mindfulness & Calm',
    tipLow: 'Try 5 minutes of quiet breathing or journaling before checking notifications.',
    tipHigh: 'Use your calm baseline to navigate tough decisions deliberately.',
  },
  purpose: {
    label: 'Purpose & Meaning',
    tipLow: 'Reconnect with a personal project or cause that reflects your core values.',
    tipHigh: 'Share what you are learning—mentoring others amplifies purpose.',
  },
  finances: {
    label: 'Financial Stability',
    tipLow: 'Track your top 3 recurring expenses and automate a small weekly savings transfer.',
    tipHigh: 'Consider aligning long-term investments with your career freedom goals.',
  },
  growth: {
    label: 'Learning & Growth',
    tipLow: 'Pick one book, course, or craft exercise and dedicate 15 minutes daily.',
    tipHigh: 'Apply your recent learning by shipping a real artifact or sharing notes.',
  },
};

export const CAREER_STAGE_LABELS: Record<CareerStage, { label: string; summary: string }> = {
  student: {
    label: 'Student / Fresher',
    summary: 'Build foundational craft, portfolio proof, and early industry network.',
  },
  early: {
    label: 'Early Career (1–4 yrs)',
    summary: 'Sharpen core execution, take ownership of outcomes, and accelerate skill depth.',
  },
  pivot: {
    label: 'Career Pivot / Transition',
    summary: 'Bridge transferable strengths into a new domain with targeted proof-of-work.',
  },
  leadership: {
    label: 'Senior / Leadership',
    summary: 'Multiply team impact, sharpen strategic thinking, and mentor rising talent.',
  },
};

export const CAREER_DOMAIN_LABELS: Record<CareerDomain, string> = {
  tech: 'Engineering & AI',
  product: 'Product & UX Design',
  business: 'Strategy, Finance & Ops',
  creative: 'Creative, Content & Media',
  impact: 'Healthcare, Education & Impact',
};

export interface CareerBlueprint {
  headline: string;
  focusSkills: string[];
  actionPlan: string[];
  interviewTip: string;
}

export function getCareerBlueprint(
  stage: CareerStage,
  domain: CareerDomain
): CareerBlueprint {
  const domainSkills: Record<CareerDomain, string[]> = {
    tech: ['System & Architecture Thinking', 'AI-Assisted Workflows', 'Clean Testing & Debugging', 'Technical Storytelling'],
    product: ['User Discovery & Synthesis', 'Prioritization Frameworks', 'Metric-Driven Iteration', 'Cross-Functional Alignment'],
    business: ['Financial & Unit Economics', 'Structured Problem Solving', 'Executive Communication', 'Stakeholder Negotiation'],
    creative: ['Narrative Craft & Voice', 'Audience Retention Analytics', 'Portfolio Curation', 'Consistent Shipping Cadence'],
    impact: ['Program Design & Evaluation', 'Community Empathy', 'Resource Mobilization', 'Policy & Systems Thinking'],
  };

  const stagePlans: Record<CareerStage, string[]> = {
    student: [
      'Build 2 tangible portfolio projects solving real problems rather than tutorial clones.',
      'Write concise breakdowns of what you learned and share them publicly.',
      'Conduct 3 informational chats with practitioners in your target domain.',
    ],
    early: [
      'Own one end-to-end deliverable this quarter and measure its business or user outcome.',
      'Document your wins weekly using the Situation-Task-Action-Result (STAR) structure.',
      'Identify one adjacent skill that multiplies your team’s velocity.',
    ],
    pivot: [
      'Map 3 transferable strengths from your previous role to problems in the new domain.',
      'Complete one capstone case study tailored to a real company in your target space.',
      'Rewrite your resume and bio around target outcomes instead of past job titles.',
    ],
    leadership: [
      'Clarify a 6-month strategic narrative for your team and remove their top two blockers.',
      'Delegate high-visibility ownership while coaching two peers on decision-making.',
      'Invest time in cross-org partnerships that shape next year’s roadmap.',
    ],
  };

  const interviewTips: Record<CareerStage, string> = {
    student: 'Highlight curiosity, learning speed, and how you debugged obstacles in your projects.',
    early: 'Quantify your individual ownership and show how you collaborate across functions.',
    pivot: 'Frame your past background as an unfair advantage that gives you fresh perspective.',
    leadership: 'Lead with strategic trade-offs, organizational clarity, and how you elevated others.',
  };

  return {
    headline: `${CAREER_STAGE_LABELS[stage].label} Roadmap in ${CAREER_DOMAIN_LABELS[domain]}`,
    focusSkills: domainSkills[domain],
    actionPlan: stagePlans[stage],
    interviewTip: interviewTips[stage],
  };
}

export function createDefaultGuidanceData(): UserGuidanceData {
  const defaultMilestones: CareerMilestone[] = [
    {
      id: 'ms-1',
      title: 'Define 3 core personal values and career non-negotiables',
      horizon: '30 Days',
      completed: true,
    },
    {
      id: 'ms-2',
      title: 'Complete one focused portfolio case study or skill sprint',
      horizon: '60 Days',
      completed: false,
    },
    {
      id: 'ms-3',
      title: 'Schedule 2 mentor/peer feedback conversations',
      horizon: '90 Days',
      completed: false,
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
        title: 'Starting my Yukti Marg journey',
        content:
          'Committed to balancing meaningful career progress with calm, intentional daily habits.',
        createdAt: new Date().toISOString(),
      },
    ],
    careerStage: 'early',
    careerDomain: 'tech',
    milestones: defaultMilestones,
  };
}
