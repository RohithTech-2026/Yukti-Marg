import {
  CAREER_DOMAIN_LABELS,
  CAREER_STAGE_LABELS,
  LIFE_WHEEL_META,
} from '../data/guidanceContent';
import type {
  LifeWheelScores,
  SupportCallLog,
  SupportTopic,
  SupportVoiceLanguage,
  UserAccount,
  UserGuidanceData,
} from '../types/app';

export interface SupportTopicMeta {
  id: SupportTopic;
  label: string;
  shortDesc: string;
  accent: 'teal' | 'amber' | 'indigo' | 'emerald';
  quickPrompts: string[];
}

export const SUPPORT_TOPICS: SupportTopicMeta[] = [
  {
    id: 'career',
    label: 'Career & Roadmap Advice',
    shortDesc: '30/60/90-day milestones, internships & skill direction',
    accent: 'indigo',
    quickPrompts: [
      'Review my current career roadmap',
      'What skill should I focus on next 30 days?',
      'How do I prepare for internships?',
    ],
  },
  {
    id: 'wellness',
    label: 'Stress & Life Balance',
    shortDesc: 'Exam calm, overwhelm relief & personal wellness support',
    accent: 'teal',
    quickPrompts: [
      'I feel stressed about upcoming exams',
      'How can I improve my lowest life wheel score?',
      'Give me a 2-minute calm reset plan',
    ],
  },
  {
    id: 'study',
    label: 'Study Focus & Habits',
    shortDesc: 'Deep work rhythm, avoiding distractions & consistency',
    accent: 'amber',
    quickPrompts: [
      'Help me stay consistent with daily focus',
      'How do I avoid phone distractions while studying?',
      'Suggest a weekly study schedule',
    ],
  },
  {
    id: 'account',
    label: 'App Lock & Account Help',
    shortDesc: 'Password rules, cloud sync, sign-in & vault security',
    accent: 'emerald',
    quickPrompts: [
      'How does my App Lock password protect me?',
      'How do I activate Google Cloud Sync?',
      'What if I enter wrong App Lock password?',
    ],
  },
  {
    id: 'technical',
    label: 'App Help & Feedback',
    shortDesc: 'Bug reporting, feature requests & navigation guidance',
    accent: 'indigo',
    quickPrompts: [
      'Where are my private reflections saved?',
      'How can I export or back up my plans?',
      'I want to share feedback for Yukti Marg',
    ],
  },
];

export const VOICE_LANGUAGE_LABELS: Record<
  SupportVoiceLanguage,
  { label: string; badge: string }
> = {
  'en-IN': { label: 'English (Clear & Warm)', badge: 'EN' },
  'te-EN': { label: 'Telugu + English Mix', badge: 'TE-EN' },
  'hi-EN': { label: 'Hindi + English Mix', badge: 'HI-EN' },
};

const CALL_LOGS_PREFIX = 'yukti_marg_support_calls_v1:';

export function getSupportCallLogs(userKey: string): SupportCallLog[] {
  try {
    const raw = localStorage.getItem(`${CALL_LOGS_PREFIX}${userKey}`);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveSupportCallLog(userKey: string, log: SupportCallLog): SupportCallLog[] {
  const existing = getSupportCallLogs(userKey);
  const next = [log, ...existing].slice(0, 12);
  try {
    localStorage.setItem(`${CALL_LOGS_PREFIX}${userKey}`, JSON.stringify(next));
  } catch {
    // Ignore storage quota errors
  }
  return next;
}

export function isSpeechSynthesisSupported(): boolean {
  return typeof window !== 'undefined' && 'speechSynthesis' in window;
}

export function isSpeechRecognitionSupported(): boolean {
  if (typeof window === 'undefined') return false;
  const win = window as unknown as Record<string, unknown>;
  return Boolean(win.SpeechRecognition || win.webkitSpeechRecognition);
}

export function buildAiGreeting(
  topic: SupportTopic,
  language: SupportVoiceLanguage,
  account?: UserAccount | null,
  guidanceData?: UserGuidanceData | null
): string {
  const firstName = account?.fullName?.split(' ')[0] || 'friend';

  if (language === 'te-EN') {
    switch (topic) {
      case 'career':
        return `Namaskaram ${firstName}! Nenu Asha, Yukti Marg AI Support Counselor ni. Mee ${
          guidanceData ? CAREER_DOMAIN_LABELS[guidanceData.careerDomain] : 'career'
        } track gurinchi clarity kavala? Tell me what decision or milestone you want help with today.`;
      case 'wellness':
        return `Hello ${firstName}! Nenu Asha matladutunnanu. Exam stress leda life balance gurinchi tension ga unda? Take a deep breath — cheppandi, ee roju ela help cheyagalanu?`;
      case 'study':
        return `Hi ${firstName}! Nenu Asha, Yukti Marg AI guide ni. Daily study consistency and focus improve cheyadaniki call connect ayindi. Mee focus goal gurinchi cheppandi!`;
      case 'account':
        return `Namaste ${firstName}! App Lock, Google Sign-In, leda Cloud Sync gurinchi help kavala? Nenu step-by-step guide chestanu. Cheppandi em issue undi?`;
      default:
        return `Namaskaram ${firstName}! Yukti Marg AI Support line ki welcome. App features, bugs, leda feedback edaina share cheyandi — I am listening!`;
    }
  }

  if (language === 'hi-EN') {
    switch (topic) {
      case 'career':
        return `Namaste ${firstName}! Main Asha hoon, aapki Yukti Marg AI Counselor. Aapke ${
          guidanceData ? CAREER_DOMAIN_LABELS[guidanceData.careerDomain] : 'career'
        } roadmap aur next 30-day goals ke baare mein baat karte hain. Bataiye kya doubt hai?`;
      case 'wellness':
        return `Hello ${firstName}! Main Asha bol rahi hoon. Agar study pressure ya stress feel ho raha hai, toh bilkul tension mat lijiye. Bataiye aaj main aapki kaise help kar sakti hoon?`;
      case 'account':
        return `Namaste ${firstName}! App Lock password, login, ya Cloud Firestore sync mein koi help chahiye? Main turant guide karungi.`;
      default:
        return `Namaste ${firstName}! Yukti Marg AI Support Call mein aapka swagat hai. Bataiye aaj hum kis topic par kaam karein?`;
    }
  }

  switch (topic) {
    case 'career':
      return `Hello ${firstName}, this is Asha from Yukti Marg AI Support. I can see you are exploring ${
        guidanceData ? CAREER_DOMAIN_LABELS[guidanceData.careerDomain] : 'your career path'
      }. What career decision, skill, or milestone would you like guidance on right now?`;
    case 'wellness':
      return `Hi ${firstName}, Asha here on your Yukti Marg support line. Take a calm breath — whether it's exam overwhelm, burnout, or life balance, I'm right here with you. What's weighing on your mind?`;
    case 'study':
      return `Hello ${firstName}! Asha from Yukti Marg here. Let's fine-tune your study rhythm and daily focus blocks. What part of your study routine feels hardest right now?`;
    case 'account':
      return `Hi ${firstName}, you've reached Yukti Marg Security & Account Support. Ask me anything about App Lock passwords, lockout cooldowns, or Cloud Sync setup.`;
    default:
      return `Hello ${firstName}! Welcome to Yukti Marg 24/7 AI Phone Support. How can I help you get the most out of your sanctuary today?`;
  }
}

function getLowestLifePillar(scores: LifeWheelScores): keyof LifeWheelScores {
  const keys = Object.keys(scores) as (keyof LifeWheelScores)[];
  return keys.reduce((lowest, key) => (scores[key] < scores[lowest] ? key : lowest), keys[0]);
}

export function generateAiSupportReply(
  userMessage: string,
  topic: SupportTopic,
  language: SupportVoiceLanguage,
  account?: UserAccount | null,
  guidanceData?: UserGuidanceData | null
): string {
  const q = userMessage.toLowerCase();
  const firstName = account?.fullName?.split(' ')[0] || 'there';

  // Account & Security queries
  if (
    q.includes('lock') ||
    q.includes('password') ||
    q.includes('pin') ||
    q.includes('forgot') ||
    q.includes('security')
  ) {
    return language === 'te-EN'
      ? `${firstName}, mee App Lock password salted PBKDF2-SHA256 tho protect avtundi — so nobody can read it in plain text. Wrong password 5 times enter cheste 30-second cooldown vastundi. Inside the app, Security tab lo "Update App Lock Password" use chesi rotate cheyochu!`
      : `Your App Lock password is protected with salted PBKDF2-SHA256 hashing so your reflections stay private. After 5 incorrect tries, a brief 30-second safety cooldown activates. Once inside, you can rotate your App Lock anytime under the Security tab.`;
  }

  if (q.includes('google') || q.includes('firebase') || q.includes('sync') || q.includes('cloud') || q.includes('backup')) {
    return `Right now your data is safely cached in your browser${
      account?.provider && account.provider !== 'local-demo'
        ? ' and synced to Cloud Firestore in real time.'
        : '. To turn on live Google Sign-In and cross-device Firestore cloud sync, add your Firebase Web App keys inside .env.local and restart the app.'
    }`;
  }

  // Stress / Wellness / Exam overwhelm
  if (
    q.includes('stress') ||
    q.includes('anxious') ||
    q.includes('tired') ||
    q.includes('overwhelm') ||
    q.includes('calm') ||
    q.includes('exam') ||
    q.includes('tension') ||
    topic === 'wellness' && (q.includes('wheel') || q.includes('score') || q.includes('balance'))
  ) {
    if (guidanceData) {
      const lowest = getLowestLifePillar(guidanceData.lifeWheel);
      const lowestMeta = LIFE_WHEEL_META[lowest];
      return language === 'te-EN'
        ? `${firstName}, mee Life Balance Wheel lo "${lowestMeta.label}" score ${guidanceData.lifeWheel[lowest]}/10 lo undi. Ee roju oka chinna step: ${lowestMeta.tipLow} Exam tension tagginchadaniki next 25 minutes oka single topic meeda mathrame focus cheyandi — comparison vadileyandi.`
        : `I hear you, ${firstName}. Looking at your Life Balance Wheel, "${lowestMeta.label}" is at ${guidanceData.lifeWheel[lowest]}/10. A gentle reset step: ${lowestMeta.tipLow} For exam calm right now, split worries into what you control today and pick just one 25-minute block.`;
    }
    return `Take a slow 4-second inhale and 6-second exhale, ${firstName}. Pick just ONE small controllable task for the next 25 minutes instead of worrying about the entire syllabus. Open the Exam & Stress Control Matrix in Life Guidance for a step-by-step reset.`;
  }

  // Career & Roadmap
  if (
    q.includes('career') ||
    q.includes('roadmap') ||
    q.includes('internship') ||
    q.includes('job') ||
    q.includes('skill') ||
    q.includes('project') ||
    q.includes('milestone')
  ) {
    if (guidanceData) {
      const stage = CAREER_STAGE_LABELS[guidanceData.careerStage].label;
      const domain = CAREER_DOMAIN_LABELS[guidanceData.careerDomain];
      const pending = guidanceData.milestones.filter((m) => !m.completed).length;
      const completed = guidanceData.milestones.filter((m) => m.completed).length;
      return language === 'te-EN'
        ? `Great question ${firstName}! Meeru currently ${stage} stage lo "${domain}" track lo unnaru — ${completed} milestones complete chesaru, ${pending} pending unnayi. Next 30 days lo oka real portfolio project build chesi GitHub lo publish cheyandi — adhi internships ki biggest edge istundi!`
        : `You are currently mapped to ${domain} (${stage}), with ${completed} completed and ${pending} active milestones. For your next 30-day leap, prioritize shipping one real starter project and documenting what you learned — that tangible proof beats passive tutorials in interviews.`;
    }
    return `For strong career momentum, pair 1 core skill with 1 tangible mini-project every 30 days. Head to Career Guidance to select your student stage and track customized 30/60/90-day milestones.`;
  }

  // Study Focus & Habits
  if (
    q.includes('study') ||
    q.includes('focus') ||
    q.includes('distract') ||
    q.includes('phone') ||
    q.includes('consistent') ||
    q.includes('schedule') ||
    q.includes('habit')
  ) {
    const mins = guidanceData?.studyHabits.dailyFocusMinutes ?? 45;
    const hrs = guidanceData?.studyHabits.targetHoursPerWeek ?? 14;
    const goal = guidanceData?.studyHabits.currentFocusGoal;
    return language === 'te-EN'
      ? `Super focus question ${firstName}! Mee target ${mins} mins/day (${hrs} hrs/week)${
          goal ? ` — "${goal}" meeda` : ''
        }. Best trick: phone ni vere room lo petti, morning routine tarvata exact 25-minute deep block start cheyandi. Small daily streak builds huge confidence!`
      : `Your current rhythm is set to ${mins} minutes/day (${hrs} hours/week)${
          goal ? ` toward "${goal}"` : ''
        }. Anchor your first focus block right after a daily habit like morning tea, place your phone out of reach, and protect a 10-minute break afterward so consistency feels effortless.`;
  }

  // Reflection / Feedback / Technical
  if (q.includes('reflection') || q.includes('journal') || q.includes('feedback') || q.includes('bug')) {
    return `Your private reflections live inside the Life Guidance tab and are encrypted/locked behind your App Lock password. I've also noted your message in this call transcript — you can save our call summary directly into your Reflections journal when we wrap up!`;
  }

  // Fallback empathetic response
  if (language === 'te-EN') {
    return `Arthamaindi ${firstName}! "${userMessage}" gurinchi cheppinanduku thanks. Mee life balance, study consistency, leda career 30/60/90-day plan lo next best step teeskodaniki nenu ikkade unnanu. Would you like a specific 3-step action plan for today?`;
  }
  if (language === 'hi-EN') {
    return `Samajh gayi ${firstName}! Aapne jo share kiya woh important hai. Kya main iske liye aapko ek simple 3-step action plan du jo aap aaj hi try kar sakein?`;
  }
  return `Thanks for sharing that, ${firstName}. Let's turn this into one clear next step: tell me whether you'd like a 3-step action plan for your career roadmap, daily study focus, or stress relief right now.`;
}

export function formatCallDuration(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}
