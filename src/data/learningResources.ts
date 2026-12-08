import type { AppLanguage, CareerDomain } from '../types/app';

export type ResourceType =
  | 'youtube'
  | 'website'
  | 'platform'
  | 'documentation'
  | 'material';

export interface LearningResource {
  id: string;
  title: string;
  provider: string;
  type: ResourceType;
  url: string;
  languages: AppLanguage[];
  domains: (CareerDomain | 'life' | 'general')[];
  description: string;
  purpose: string;
}

/**
 * Curated, authoritative learning resources.
 * Every external URL listed here was verified during development against live HTTP responses.
 */
export const LEARNING_RESOURCES: LearningResource[] = [
  {
    id: 'res-freecodecamp-yt',
    title: 'freeCodeCamp.org — Full Computer Science & Web Courses',
    provider: 'YouTube (freeCodeCamp)',
    type: 'youtube',
    url: 'https://www.youtube.com/@freecodecamp',
    languages: ['en'],
    domains: ['tech', 'general'],
    description: 'Long-form, ad-free project tutorials covering Python, JavaScript, React, SQL, and Data Science.',
    purpose: 'Best for hands-on visual learners building real software projects from scratch.',
  },
  {
    id: 'res-codewithharry-hi',
    title: 'CodeWithHarry — Programming & Web Development in Hindi',
    provider: 'YouTube (CodeWithHarry)',
    type: 'youtube',
    url: 'https://www.youtube.com/@CodeWithHarry',
    languages: ['hi', 'en'],
    domains: ['tech', 'general'],
    description: 'Structured Hindi video playlists on Python, C++, Web Development, and DSA.',
    purpose: 'Ideal for Hindi-speaking students learning software engineering fundamentals.',
  },
  {
    id: 'res-apnacollege-hi',
    title: 'Apna College — DSA, Placement & College Coding Guidance',
    provider: 'YouTube (Apna College)',
    type: 'youtube',
    url: 'https://www.youtube.com/@ApnaCollegeOfficial',
    languages: ['hi', 'en'],
    domains: ['tech', 'general'],
    description: 'Hindi-first coding, DSA problem-solving, and internship/placement preparation videos.',
    purpose: 'Supports undergraduate and final-year students preparing for technical interviews.',
  },
  {
    id: 'res-errormakesclever-ta',
    title: 'Error Makes Clever — Software & Full-Stack Tutorials in Tamil',
    provider: 'YouTube (Error Makes Clever)',
    type: 'youtube',
    url: 'https://www.youtube.com/@ErrorMakesClever',
    languages: ['ta', 'en'],
    domains: ['tech', 'general'],
    description: 'Beginner-to-project coding and full-stack development lessons explained clearly in Tamil.',
    purpose: 'Great for Tamil learners moving from fundamentals into practical web projects.',
  },
  {
    id: 'res-teluguwebguru-te',
    title: 'Telugu Web Guru — Programming & Career Skills in Telugu',
    provider: 'YouTube (Telugu Web Guru)',
    type: 'youtube',
    url: 'https://www.youtube.com/@TeluguWebGuru',
    languages: ['te', 'en'],
    domains: ['tech', 'general'],
    description: 'Java, Python, SQL, and web engineering tutorials taught step-by-step in Telugu.',
    purpose: 'Helps Telugu-speaking students build core programming and interview readiness.',
  },
  {
    id: 'res-khanacademy-yt',
    title: 'Khan Academy — Math, Science & Economics Video Library',
    provider: 'YouTube (Khan Academy)',
    type: 'youtube',
    url: 'https://www.youtube.com/@khanacademy',
    languages: ['en'],
    domains: ['research', 'business', 'general'],
    description: 'Clear conceptual video explanations across Mathematics, Physics, Statistics, and Finance.',
    purpose: 'Useful for strengthening school, undergraduate, and competitive-exam fundamentals.',
  },
  {
    id: 'res-crashcourse-yt',
    title: 'CrashCourse — Study Skills, Psychology, Business & Science',
    provider: 'YouTube (CrashCourse)',
    type: 'youtube',
    url: 'https://www.youtube.com/@CrashCourse',
    languages: ['en'],
    domains: ['life', 'business', 'impact', 'creative', 'general'],
    description: 'Engaging 10-minute educational series including Study Skills, Entrepreneurship, and Media Literacy.',
    purpose: 'Fast conceptual overviews for study habits, communication, and broad career curiosity.',
  },
  {
    id: 'res-teded-yt',
    title: 'TED-Ed — Critical Thinking, Creativity & Life Insights',
    provider: 'YouTube (TED-Ed)',
    type: 'youtube',
    url: 'https://www.youtube.com/@TEDEd',
    languages: ['en'],
    domains: ['life', 'creative', 'impact', 'general'],
    description: 'Short animated lessons on curiosity, decision-making, habit formation, and big ideas.',
    purpose: 'Encourages reflective thinking, creativity, and personal growth habits.',
  },
  {
    id: 'res-mdn-docs',
    title: 'MDN Web Docs — Official Web Standards Documentation',
    provider: 'Mozilla (MDN)',
    type: 'documentation',
    url: 'https://developer.mozilla.org/en-US/',
    languages: ['en'],
    domains: ['tech', 'product'],
    description: 'Authoritative reference and tutorials for HTML, CSS, JavaScript, and Web Accessibility.',
    purpose: 'Primary reference documentation for anyone building modern web applications.',
  },
  {
    id: 'res-python-docs',
    title: 'Official Python 3 Documentation & Tutorial',
    provider: 'Python Software Foundation',
    type: 'documentation',
    url: 'https://docs.python.org/3/',
    languages: ['en'],
    domains: ['tech', 'research'],
    description: 'Official Python language tutorial, standard library reference, and setup guides.',
    purpose: 'Authoritative source for software, data analysis, and scientific computing learners.',
  },
  {
    id: 'res-roadmap-sh',
    title: 'roadmap.sh — Community Developer & Role Skill Roadmaps',
    provider: 'roadmap.sh',
    type: 'material',
    url: 'https://roadmap.sh/',
    languages: ['en'],
    domains: ['tech', 'product'],
    description: 'Interactive step-by-step skill trees for Frontend, Backend, AI/Data, UX Design, and Product roles.',
    purpose: 'Helps structure 30/60/90-day learning plans without getting lost in random tutorials.',
  },
  {
    id: 'res-nptel-platform',
    title: 'NPTEL — IIT & IISc Online Courses & Certifications',
    provider: 'NPTEL (IITs & IISc)',
    type: 'platform',
    url: 'https://nptel.ac.in/',
    languages: ['en', 'hi', 'ta', 'te'],
    domains: ['tech', 'research', 'business', 'impact', 'general'],
    description: 'University-level engineering, science, management, and humanities courses with regional transcripts.',
    purpose: 'Authoritative Indian academic platform supporting deep fundamentals and exam prep.',
  },
  {
    id: 'res-khan-en',
    title: 'Khan Academy — Free Personalized Practice & Courses',
    provider: 'Khan Academy',
    type: 'platform',
    url: 'https://www.khanacademy.org/',
    languages: ['en'],
    domains: ['research', 'business', 'general', 'life'],
    description: 'Interactive practice exercises and mastery-based courses for Math, Computing, and Life Skills.',
    purpose: 'Ideal for self-paced foundational mastery with zero cost.',
  },
  {
    id: 'res-khan-hi',
    title: 'Khan Academy हिन्दी — गणित, विज्ञान और कंप्यूटिंग',
    provider: 'Khan Academy Hindi',
    type: 'platform',
    url: 'https://hi.khanacademy.org/',
    languages: ['hi'],
    domains: ['research', 'tech', 'general'],
    description: 'हिन्दी में निःशुल्क गणित, विज्ञान, अर्थशास्त्र और कंप्यूटिंग अभ्यास।',
    purpose: 'हिन्दी माध्यम के विद्यार्थियों के लिए मूलभूत अवधारणाएँ मजबूत करने हेतु।',
  },
  {
    id: 'res-khan-ta',
    title: 'Khan Academy தமிழ் — கணிதம் & அறிவியல் பயிற்சி',
    provider: 'Khan Academy Tamil',
    type: 'platform',
    url: 'https://ta.khanacademy.org/',
    languages: ['ta'],
    domains: ['research', 'tech', 'general'],
    description: 'தமிழில் கணிதம் மற்றும் அறிவியல் பாடங்களுக்கான இலவசப் பயிற்சி தளம்.',
    purpose: 'தமிழ் மொழியில் அடிப்படைப் பாடங்களைத் தெளிவாகக் கற்க உதவும் தளம்.',
  },
  {
    id: 'res-khan-te',
    title: 'Khan Academy తెలుగు — గణితం & సైన్స్ కోర్సులు',
    provider: 'Khan Academy Telugu',
    type: 'platform',
    url: 'https://te.khanacademy.org/',
    languages: ['te'],
    domains: ['research', 'tech', 'general'],
    description: 'తెలుగులో గణితం మరియు సైన్స్ అంశాలపై ఉచిత అభ్యాస పాఠ్యాంశాలు.',
    purpose: 'తెలుగులో ప్రాథమిక భావనలను బలోపేతం చేసుకోవడానికి నమ్మకమైన వేదిక.',
  },
  {
    id: 'res-freecodecamp-platform',
    title: 'freeCodeCamp Interactive Coding Curriculum',
    provider: 'freeCodeCamp',
    type: 'platform',
    url: 'https://www.freecodecamp.org/',
    languages: ['en'],
    domains: ['tech', 'product'],
    description: 'Free, hands-on interactive coding challenges and verified project-based certifications.',
    purpose: 'Great for practicing web, Python, and data skills directly in the browser.',
  },
  {
    id: 'res-coursera',
    title: 'Coursera — University & Industry Specializations',
    provider: 'Coursera',
    type: 'platform',
    url: 'https://www.coursera.org/courses',
    languages: ['en', 'hi', 'ta', 'te'],
    domains: ['tech', 'product', 'business', 'creative', 'impact', 'research'],
    description: 'Courses from global universities and industry leaders (many available to audit for free).',
    purpose: 'Useful for structured domain exploration across business, design, tech, and public health.',
  },
  {
    id: 'res-edx',
    title: 'edX — University Courses in Science, Business & Humanities',
    provider: 'edX',
    type: 'platform',
    url: 'https://www.edx.org/',
    languages: ['en'],
    domains: ['business', 'research', 'impact', 'tech'],
    description: 'Academic courses and micro-credentials across computer science, economics, and leadership.',
    purpose: 'Strong resource for postgraduates, researchers, and structured self-learners.',
  },
  {
    id: 'res-grow-google',
    title: 'Grow with Google — Career Skills & Digital Readiness',
    provider: 'Google',
    type: 'website',
    url: 'https://grow.google/',
    languages: ['en'],
    domains: ['business', 'product', 'tech', 'creative'],
    description: 'Official Google hub for career readiness, digital marketing, UX, data analytics, and AI literacy.',
    purpose: 'Practical career preparation materials and role-aligned learning paths.',
  },
  {
    id: 'res-figma-library',
    title: 'Figma Resource Library — UI/UX & Product Design Guides',
    provider: 'Figma',
    type: 'material',
    url: 'https://www.figma.com/resource-library/',
    languages: ['en'],
    domains: ['product', 'creative'],
    description: 'Guides on design systems, wireframing, user research, and collaborative product workflows.',
    purpose: 'Essential study material for UI/UX, product thinking, and creative portfolio projects.',
  },
  {
    id: 'res-mindtools',
    title: 'MindTools — Time Management, Stress & Decision Frameworks',
    provider: 'MindTools',
    type: 'material',
    url: 'https://www.mindtools.com/',
    languages: ['en'],
    domains: ['life', 'business', 'general'],
    description: 'Practical toolkits for goal setting, communication, prioritization, and stress management.',
    purpose: 'Supports personal development, study consistency, and career leadership skills.',
  },
  {
    id: 'res-telemanas',
    title: 'Tele-MANAS — Government of India 24/7 Mental Health Support',
    provider: 'Ministry of Health & Family Welfare, India',
    type: 'website',
    url: 'https://telemanas.mohfw.gov.in/',
    languages: ['en', 'hi', 'ta', 'te'],
    domains: ['life', 'impact'],
    description: 'Official toll-free (14416) multilingual mental health guidance and professional counseling portal.',
    purpose: 'Qualified professional support when stress, anxiety, or emotional distress needs expert care.',
  },
];

export function getTailoredResources(params: {
  domain: CareerDomain;
  language: AppLanguage;
  guidanceFocus?: string;
}): LearningResource[] {
  const { domain, language, guidanceFocus } = params;

  const scoreResource = (res: LearningResource): number => {
    let score = 0;
    if (res.languages.includes(language)) score += 10;
    if (res.domains.includes(domain)) score += 6;
    if (guidanceFocus === 'life_first' && res.domains.includes('life')) score += 5;
    if (res.domains.includes('life')) score += 2;
    if (res.domains.includes('general')) score += 1;
    return score;
  };

  return [...LEARNING_RESOURCES].sort((a, b) => scoreResource(b) - scoreResource(a));
}
