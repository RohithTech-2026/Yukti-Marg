import {
  CAREER_DOMAIN_LABELS,
  CAREER_STAGE_LABELS,
  LIFE_WHEEL_META,
} from '../data/guidanceContent';
import type {
  AppLanguage,
  LifeWheelScores,
  SupportCallLog,
  SupportTopic,
  SupportVoiceLanguage,
  UserAccount,
  UserGuidanceData,
  VoicePreference,
} from '../types/app';
import { firebaseAuth } from './firebase';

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
    shortDesc: 'Resources, activity reset & navigation guidance',
    accent: 'indigo',
    quickPrompts: [
      'Where are my private reflections saved?',
      'How does Source Activity tracking work?',
      'How can I update my 9 questionnaire answers?',
    ],
  },
];

export const VOICE_LANGUAGE_LABELS: Record<
  SupportVoiceLanguage,
  { label: string; badge: string; bcp47: string }
> = {
  'en-IN': { label: 'English', badge: 'EN', bcp47: 'en-IN' },
  'hi-IN': { label: 'हिन्दी (Hindi)', badge: 'HI', bcp47: 'hi-IN' },
  'ta-IN': { label: 'தமிழ் (Tamil)', badge: 'TA', bcp47: 'ta-IN' },
  'te-IN': { label: 'తెలుగు (Telugu)', badge: 'TE', bcp47: 'te-IN' },
  'hi-EN': { label: 'Hindi + English Mix', badge: 'HI-EN', bcp47: 'hi-IN' },
  'te-EN': { label: 'Telugu + English Mix', badge: 'TE-EN', bcp47: 'te-IN' },
};

export function mapAppLanguageToVoiceLang(lang: AppLanguage): SupportVoiceLanguage {
  switch (lang) {
    case 'hi':
      return 'hi-IN';
    case 'ta':
      return 'ta-IN';
    case 'te':
      return 'te-IN';
    default:
      return 'en-IN';
  }
}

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

export function getAvailableSpeechVoices(): SpeechSynthesisVoice[] {
  if (!isSpeechSynthesisSupported()) return [];
  try {
    return window.speechSynthesis.getVoices();
  } catch {
    return [];
  }
}

const FEMALE_VOICE_HINTS =
  /female|woman|asha|samantha|zira|heera|kalpana|lekha|veena|vani|pallavi|shruti|swara|aria|jenny|karen|susan/i;
const MALE_VOICE_HINTS =
  /male|man|ravi|david|mark|george|daniel|madhur|prabhat|valluvar|mohan|alex|ryan|hemant/i;

/**
 * Selects a browser speech voice based ONLY on the user's explicit voice preference
 * and active language—never inferred from Gmail or user identity.
 */
export function selectPreferredSpeechVoice(
  voices: SpeechSynthesisVoice[],
  targetBcp47: string,
  preference: VoicePreference
): { voice: SpeechSynthesisVoice | null; languageMatched: boolean } {
  if (!voices.length) {
    return { voice: null, languageMatched: false };
  }

  if (preference.voiceURI) {
    const exact = voices.find((v) => v.voiceURI === preference.voiceURI);
    if (exact) {
      return {
        voice: exact,
        languageMatched: exact.lang.toLowerCase().startsWith(targetBcp47.slice(0, 2).toLowerCase()),
      };
    }
  }

  const langPrefix = targetBcp47.slice(0, 2).toLowerCase();
  const langVoices = voices.filter((v) => v.lang.toLowerCase().startsWith(langPrefix));
  const pool = langVoices.length > 0 ? langVoices : voices;

  if (preference.gender === 'female') {
    const match = pool.find((v) => FEMALE_VOICE_HINTS.test(v.name));
    if (match) return { voice: match, languageMatched: langVoices.length > 0 };
  } else if (preference.gender === 'male') {
    const match = pool.find((v) => MALE_VOICE_HINTS.test(v.name));
    if (match) return { voice: match, languageMatched: langVoices.length > 0 };
  }

  const regional = pool.find((v) => v.lang.toLowerCase() === targetBcp47.toLowerCase());
  return {
    voice: regional ?? pool[0] ?? null,
    languageMatched: langVoices.length > 0,
  };
}

const SAFETY_SENSITIVE_PATTERNS = [
  /\b(suicide|suicidal|kill myself|end my life|self[- ]harm|hurt myself|want to die|no reason to live)\b/i,
  /\b(hopeless|worthless|panic attack|severe depression|can'?t go on)\b/i,
];

export function detectSafetySensitiveTopic(message: string): boolean {
  return SAFETY_SENSITIVE_PATTERNS.some((re) => re.test(message));
}

export function buildSafetySupportReply(langCode: AppLanguage): string {
  switch (langCode) {
    case 'hi':
      return 'आप जो महसूस कर रहे हैं वह बहुत महत्वपूर्ण है, और आपको इससे अकेले नहीं गुजरना है। युक्तिमार्ग एक AI मार्गदर्शन उपकरण है, चिकित्सीय या आपातकालीन सेवा नहीं। कृपया अभी किसी विश्वसनीय व्यक्ति या योग्य विशेषज्ञ से बात करें: भारत में Tele-MANAS (24/7 निःशुल्क हेल्पलाइन) 14416 या 1-800-89-14416 पर कॉल करें, या https://telemanas.mohfw.gov.in/ देखें। यदि तुरंत खतरा हो तो अपने स्थानीय आपातकालीन नंबर (112) पर संपर्क करें।';
    case 'ta':
      return 'நீங்கள் உணர்வது மிகவும் முக்கியமானது; இதைக் கடக்க நீங்கள் தனியாக இல்லை. யுக்திமார்க் மருத்துவ அல்லது அவசரச் சேவை அல்ல. தயவுசெய்து நம்பகமான பெரியவர் அல்லது தகுதியான ஆலோசகரிடம் உடனே பேசுங்கள்: இந்தியாவில் Tele-MANAS (24/7 இலவச உதவி எண்) 14416 அல்லது https://telemanas.mohfw.gov.in/ ஐத் தொடர்பு கொள்ளவும். அவசர நிலையில் 112 ஐ அழைக்கவும்.';
    case 'te':
      return 'మీరు అనుభవిస్తున్న భావాలు చాలా ముఖ్యమైనవి, మీరు ఒంటరిగా లేరు. యుక్తిమార్గ్ వైద్య లేదా అత్యవసర సేవ కాదు. దయచేసి వెంటనే విశ్వసనీయ వ్యక్తి లేదా నిపుణులతో మాట్లాడండి: భారతదేశంలో Tele-MANAS (24/7 ఉచిత హెల్ప్‌లైన్) 14416 కు కాల్ చేయండి లేదా https://telemanas.mohfw.gov.in/ సందర్శించండి. అత్యవసరమైతే 112 కు కాల్ చేయండి.';
    default:
      return 'Thank you for sharing honestly—your wellbeing matters, and you do not have to carry heavy distress alone. Yuktimarg provides educational and personal guidance, not clinical or crisis care. Please consider reaching out right away to a trusted person, campus counselor, or qualified professional: in India, Tele-MANAS offers free 24/7 confidential support at 14416 (or 1-800-89-14416, https://telemanas.mohfw.gov.in/). If you are in immediate danger, please contact local emergency services (112 / 911).';
  }
}

const OFF_TOPIC_PATTERNS = [
  /\b(betting|gambling|casino|lottery numbers|crypto pump|stock tip)\b/i,
  /\b(celebrity gossip|movie spoiler|horoscope prediction|astrology prediction)\b/i,
  /\b(hack|exploit|bypass password|crack)\b/i,
];

function isOffTopicRequest(message: string): boolean {
  return OFF_TOPIC_PATTERNS.some((re) => re.test(message));
}

function getLangCodeFromVoiceLang(language: SupportVoiceLanguage): AppLanguage {
  if (language.startsWith('hi')) return 'hi';
  if (language.startsWith('ta')) return 'ta';
  if (language.startsWith('te')) return 'te';
  return 'en';
}

export function buildAiGreeting(
  topic: SupportTopic,
  language: SupportVoiceLanguage,
  account?: UserAccount | null,
  guidanceData?: UserGuidanceData | null
): string {
  const firstName = account?.fullName?.split(' ')[0] || 'friend';
  const domainLabel = guidanceData
    ? CAREER_DOMAIN_LABELS[guidanceData.careerDomain]
    : 'your career path';

  if (language === 'hi-IN') {
    return `नमस्ते ${firstName}! मैं युक्तिमार्ग AI सहायक हूँ। आप अभी ${domainLabel} और अपने व्यक्तिगत लक्ष्यों पर ध्यान दे रहे हैं। बताइए, आज जीवन मार्गदर्शन, करियर योजना, अध्ययन या संसाधनों में मैं आपकी कैसे मदद कर सकता हूँ?`;
  }

  if (language === 'ta-IN') {
    return `வணக்கம் ${firstName}! நான் யுக்திமார்க் AI உதவியாளர். நீங்கள் ${domainLabel} மற்றும் உங்கள் தனிப்பட்ட வளர்ச்சியில் கவனம் செலுத்தி வருகிறீர்கள். இன்று கல்வி, தொழில், திறன்கள் அல்லது வாழ்க்கை வழிகாட்டுதலில் நான் எப்படி உதவலாம்?`;
  }

  if (language === 'te-IN') {
    return `నమస్కారం ${firstName}! నేను యుక్తిమార్గ్ AI సహాయకుడిని. మీరు ${domainLabel} మరియు వ్యక్తిగత లక్ష్యాలపై దృష్టి పెడుతున్నారు. ఈరోజు కెరీర్, చదువు, నైపుణ్యాలు లేదా జీవిత మార్గదర్శకంలో నేను ఎలా సహాయపడగలను?`;
  }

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
        return `Namaskaram ${firstName}! Yukti Marg AI Support line ki welcome. App features, resources, leda feedback edaina share cheyandi — I am listening!`;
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
      return `Hello ${firstName}, this is Asha from Yuktimarg AI Support. I can see you are exploring ${domainLabel}. What career decision, skill, or milestone would you like guidance on right now?`;
    case 'wellness':
      return `Hi ${firstName}, Asha here on your Yuktimarg support line. Take a calm breath — whether it's exam overwhelm, burnout, or life balance, I'm right here with you. What's weighing on your mind?`;
    case 'study':
      return `Hello ${firstName}! Asha from Yuktimarg here. Let's fine-tune your study rhythm and daily focus blocks. What part of your study routine feels hardest right now?`;
    case 'account':
      return `Hi ${firstName}, you've reached Yuktimarg Security & Account Support. Ask me anything about App Lock passwords, lockout cooldowns, or Cloud Sync setup.`;
    default:
      return `Hello ${firstName}! Welcome to Yuktimarg AI Support. Ask me about life guidance, career paths, study plans, or learning resources.`;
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
  const langCode = getLangCodeFromVoiceLang(language);

  if (detectSafetySensitiveTopic(userMessage)) {
    return buildSafetySupportReply(langCode);
  }

  if (isOffTopicRequest(userMessage)) {
    if (langCode === 'hi') {
      return 'मैं जीवन मार्गदर्शन, करियर योजना, शिक्षा, कौशल विकास और सीखने के संसाधनों में आपकी सहायता करने के लिए बनाया गया हूँ। कृपया इन विषयों से जुड़ा प्रश्न पूछें।';
    }
    if (langCode === 'ta') {
      return 'வாழ்க்கை வழிகாட்டுதல், தொழில் திட்டமிடல், கல்வி, திறன் மேம்பாடு மற்றும் கற்றல் ஆதாரங்களில் உதவவே நான் வடிவமைக்கப்பட்டுள்ளேன். இந்தத் தலைப்புகளில் உங்கள் கேள்வியைக் கேளுங்கள்.';
    }
    if (langCode === 'te') {
      return 'జీవిత మార్గదర్శకం, కెరీర్ ప్రణాళిక, విద్య, నైపుణ్య అభివృద్ధి మరియు అభ్యాస వనరులలో సహాయం చేయడానికి నేను రూపొందించబడ్డాను. దయచేసి ఈ అంశాలపై మీ ప్రశ్నను అడగండి.';
    }
    return 'I’m focused on life guidance, career paths, education, skills, learning resources, and personal development. Tell me what goal, study habit, or career decision you’d like to work through today!';
  }

  const q = userMessage.toLowerCase();
  const firstName = account?.fullName?.split(' ')[0] || 'there';

  if (
    q.includes('lock') ||
    q.includes('password') ||
    q.includes('pin') ||
    q.includes('forgot') ||
    q.includes('security')
  ) {
    if (language === 'te-EN') {
      return `${firstName}, mee App Lock password salted PBKDF2-SHA256 tho protect avtundi — so nobody can read it in plain text. Wrong password 5 times enter cheste 30-second cooldown vastundi. Inside the app, Settings tab lo "Update App Lock Password" use chesi rotate cheyochu!`;
    }
    if (langCode === 'hi') {
      return `आपका ऐप लॉक पासवर्ड salted PBKDF2-SHA256 हैशिंग से सुरक्षित है। 5 गलत प्रयासों के बाद 30 सेकंड का सुरक्षा कूलडाउन लागू होता है। आप Settings टैब से अपना ऐप लॉक बदल सकते हैं।`;
    }
    if (langCode === 'ta') {
      return `உங்கள் ஆப் லாக் கடவுச்சொல் salted PBKDF2-SHA256 மூலம் பாதுகாக்கப்படுகிறது. 5 தவறான முயற்சிகளுக்குப் பிறகு 30 வினாடிகள் காத்திருப்பு நேரம் செயல்படும். Settings பகுதியிலிருந்து இதைப் புதுப்பிக்கலாம்.`;
    }
    if (langCode === 'te') {
      return `మీ యాప్ లాక్ పాస్‌వర్డ్ salted PBKDF2-SHA256 హ్యాషింగ్‌తో రక్షించబడుతుంది. 5 తప్పు ప్రయత్నాల తర్వాత 30 సెకన్ల భద్రతా కూల్‌డౌన్ వస్తుంది. మీరు Settings ట్యాబ్ నుండి దీన్ని మార్చవచ్చు.`;
    }
    return `Your App Lock password is protected with salted PBKDF2-SHA256 hashing so your reflections stay private. After 5 incorrect tries, a brief 30-second safety cooldown activates. Once inside, you can rotate your App Lock anytime under Settings.`;
  }

  if (q.includes('google') || q.includes('firebase') || q.includes('sync') || q.includes('cloud') || q.includes('backup')) {
    return `Right now your data is safely cached in your browser${
      account?.provider && account.provider !== 'local-demo' && account.provider !== 'guest'
        ? ' and synced to Cloud Firestore in real time.'
        : '. To turn on live Google Sign-In and cross-device Firestore cloud sync, add your Firebase Web App keys inside .env.local and sign in with Google or email.'
    }`;
  }

  if (
    q.includes('stress') ||
    q.includes('anxious') ||
    q.includes('tired') ||
    q.includes('overwhelm') ||
    q.includes('calm') ||
    q.includes('exam') ||
    q.includes('tension') ||
    (topic === 'wellness' && (q.includes('wheel') || q.includes('score') || q.includes('balance')))
  ) {
    if (guidanceData) {
      const lowest = getLowestLifePillar(guidanceData.lifeWheel);
      const lowestMeta = LIFE_WHEEL_META[lowest];
      if (language === 'te-EN') {
        return `${firstName}, mee Life Balance Wheel lo "${lowestMeta.label}" score ${guidanceData.lifeWheel[lowest]}/10 lo undi. Ee roju oka chinna step: ${lowestMeta.tipLow} Exam tension tagginchadaniki next 25 minutes oka single topic meeda mathrame focus cheyandi — comparison vadileyandi.`;
      }
      if (langCode === 'hi') {
        return `${firstName}, आपके जीवन संतुलन में "${lowestMeta.label}" अभी ${guidanceData.lifeWheel[lowest]}/10 पर है। एक छोटा व्यावहारिक कदम: ${lowestMeta.tipLow} अगले 25 मिनट केवल एक छोटे नियंत्रणीय कार्य पर ध्यान दें।`;
      }
      if (langCode === 'ta') {
        return `${firstName}, உங்கள் வாழ்க்கை சமநிலையில் "${lowestMeta.label}" ${guidanceData.lifeWheel[lowest]}/10 ஆக உள்ளது. இன்றைய எளிய படி: ${lowestMeta.tipLow} அடுத்த 25 நிமிடங்கள் ஒரே ஒரு பணியில் கவனம் செலுத்துங்கள்.`;
      }
      if (langCode === 'te') {
        return `${firstName}, మీ జీవిత సమతుల్యతలో "${lowestMeta.label}" ${guidanceData.lifeWheel[lowest]}/10 వద్ద ఉంది. ఈరోజు ఒక చిన్న అడుగు: ${lowestMeta.tipLow} తదుపరి 25 నిమిషాలు కేవలం ఒక చిన్న అంశంపై దృష్టి పెట్టండి.`;
      }
      return `I hear you, ${firstName}. Looking at your Life Balance Wheel, "${lowestMeta.label}" is at ${guidanceData.lifeWheel[lowest]}/10. A gentle reset step: ${lowestMeta.tipLow} For exam calm right now, split worries into what you control today and pick just one 25-minute block.`;
    }
    return `Take a slow 4-second inhale and 6-second exhale, ${firstName}. Pick just ONE small controllable task for the next 25 minutes instead of worrying about the entire syllabus.`;
  }

  if (
    q.includes('career') ||
    q.includes('roadmap') ||
    q.includes('internship') ||
    q.includes('job') ||
    q.includes('skill') ||
    q.includes('project') ||
    q.includes('milestone') ||
    q.includes('resource')
  ) {
    if (guidanceData) {
      const stage = CAREER_STAGE_LABELS[guidanceData.careerStage].label;
      const domain = CAREER_DOMAIN_LABELS[guidanceData.careerDomain];
      const pending = guidanceData.milestones.filter((m) => !m.completed).length;
      const completed = guidanceData.milestones.filter((m) => m.completed).length;
      if (language === 'te-EN') {
        return `Great question ${firstName}! Meeru currently ${stage} stage lo "${domain}" track lo unnaru — ${completed} milestones complete chesaru, ${pending} pending unnayi. Next 30 days lo oka real portfolio project build chesi Resources tab lo unna official docs use cheyandi!`;
      }
      if (langCode === 'hi') {
        return `${firstName}, आप अभी ${stage} चरण में "${domain}" पथ पर हैं (${completed} पूर्ण और ${pending} शेष लक्ष्य)। अगले 30 दिनों में 1 व्यावहारिक प्रोजेक्ट पूरा करें और अपनी भाषा में संसाधन टैब से आधिकारिक सामग्री देखें।`;
      }
      if (langCode === 'ta') {
        return `${firstName}, நீங்கள் தற்போது ${stage} நிலையில் "${domain}" பாதையில் உள்ளீர்கள் (${completed} முடிந்த இலக்குகள், ${pending} நிலுவையில்). அடுத்த 30 நாட்களில் ஒரு சிறிய செயல்முறைத் திட்டத்தை உருவாக்கி Resources பகுதியில் உள்ள ஆதாரங்களைப் பயன்படுத்துங்கள்.`;
      }
      if (langCode === 'te') {
        return `${firstName}, మీరు ప్రస్తుతం ${stage} దశలో "${domain}" మార్గంలో ఉన్నారు (${completed} పూర్తయిన లక్ష్యాలు, ${pending} మిగిలి ఉన్నాయి). రాబోయే 30 రోజుల్లో ఒక ప్రాక్టికల్ ప్రాజెక్ట్ పూర్తి చేసి Resources విభాగంలోని వనరులను ఉపయోగించండి.`;
      }
      return `You are currently mapped to ${domain} (${stage}), with ${completed} completed and ${pending} active milestones. For your next 30-day leap, prioritize shipping one real starter project and exploring the curated documentation in the Resources tab — tangible proof builds strong momentum (without needing any hype or false guarantees).`;
    }
    return `For strong career momentum, pair 1 core skill with 1 tangible mini-project every 30 days. Head to Career Guidance and Resources to explore verified learning materials.`;
  }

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
    if (language === 'te-EN') {
      return `Super focus question ${firstName}! Mee target ${mins} mins/day (${hrs} hrs/week)${
        goal ? ` — "${goal}" meeda` : ''
      }. Best trick: phone ni vere room lo petti, morning routine tarvata exact 25-minute deep block start cheyandi.`;
    }
    if (langCode === 'hi') {
      return `आपका वर्तमान लक्ष्य ${mins} मिनट/दिन (${hrs} घंटे/सप्ताह)${goal ? ` — "${goal}"` : ''} है। फ़ोन को दूसरे कमरे में रखकर 25 मिनट का पहला डीप-फ़ोकस ब्लॉक शुरू करें।`;
    }
    if (langCode === 'ta') {
      return `உங்கள் தற்போதைய இலக்கு தினமும் ${mins} நிமிடங்கள் (வாரத்திற்கு ${hrs} மணிநேரம்). தொலைபேசியை தூரமாக வைத்து, 25 நிமிட ஆழ்ந்த கற்றல் நேரத்துடன் தொடங்குங்கள்.`;
    }
    if (langCode === 'te') {
      return `మీ ప్రస్తుత లక్ష్యం రోజుకు ${mins} నిమిషాలు (వారానికి ${hrs} గంటలు). ఫోన్‌ను దూరంగా ఉంచి, ఒక 25 నిమిషాల ఏకాగ్రత బ్లాక్‌తో ప్రారంభించండి.`;
    }
    return `Your current rhythm is set to ${mins} minutes/day (${hrs} hours/week)${
      goal ? ` toward "${goal}"` : ''
    }. Anchor your first focus block right after a daily habit, place your phone out of reach, and protect a 10-minute break afterward.`;
  }

  if (q.includes('reflection') || q.includes('journal') || q.includes('activity') || q.includes('questionnaire')) {
    return `Your private reflections live in Life Guidance, your real learning progress lives in Source Activity, and you can review or update your 9 questionnaire answers anytime in Settings.`;
  }

  if (language === 'te-EN') {
    return `Arthamaindi ${firstName}! "${userMessage}" gurinchi cheppinanduku thanks. Mee life balance, study consistency, leda career 30/60/90-day plan lo next best step teeskodaniki nenu ikkade unnanu. Would you like a specific 3-step action plan for today?`;
  }
  if (language === 'hi-EN') {
    return `Samajh gayi ${firstName}! Aapne jo share kiya woh important hai. Kya main iske liye aapko ek simple 3-step action plan du jo aap aaj hi try kar sakein?`;
  }
  if (langCode === 'hi') {
    return `समझ गया ${firstName}! आपने जो साझा किया वह महत्वपूर्ण है। क्या आप चाहेंगे कि मैं आपके करियर रोडमैप, अध्ययन समय-सारणी या जीवन संतुलन के लिए आज के 3 सरल कदम सुझाऊँ?`;
  }
  if (langCode === 'ta') {
    return `புரிந்தது ${firstName}! நீங்கள் பகிர்ந்தது முக்கியமானது. உங்கள் தொழில் திட்டம், படிப்பு ஒழுங்கு அல்லது மன அமைதிக்கான இன்றைய 3 எளிய படிகளைப் பகிரட்டுமா?`;
  }
  if (langCode === 'te') {
    return `అర్థమైంది ${firstName}! మీరు పంచుకున్నది ముఖ్యమైనది. మీ కెరీర్ ప్రణాళిక, చదువు సమయం లేదా జీవిత సమతుల్యత కోసం ఈరోజు 3 సులభమైన అడుగులు సూచించమంటారా?`;
  }
  return `Thanks for sharing that, ${firstName}. Let's turn this into one clear next step: tell me whether you'd like a 3-step action plan for your career roadmap, daily study focus, learning resources, or stress balance right now.`;
}

export interface ServerAiResponse {
  reply: string;
  source: 'server-ai' | 'local-fallback';
  safetyNotice: boolean;
}

/**
 * Calls the server-side AI endpoint (/api/ai-support) if available so API secrets
 * never touch the client bundle, and falls back gracefully to the contextual local engine.
 */
export async function requestAiAssistantReply(params: {
  message: string;
  topic: SupportTopic;
  voiceLanguage: SupportVoiceLanguage;
  appLanguage: AppLanguage;
  account?: UserAccount | null;
  guidanceData?: UserGuidanceData | null;
  shareContext: boolean;
}): Promise<ServerAiResponse> {
  const langCode = params.appLanguage || getLangCodeFromVoiceLang(params.voiceLanguage);
  if (detectSafetySensitiveTopic(params.message)) {
    return {
      reply: buildSafetySupportReply(langCode),
      source: 'local-fallback',
      safetyNotice: true,
    };
  }

  try {
    const token = firebaseAuth?.currentUser
      ? await firebaseAuth.currentUser.getIdToken().catch(() => null)
      : null;

    const contextPayload =
      params.shareContext && params.guidanceData
        ? {
            careerStage: params.guidanceData.careerStage,
            careerDomain: params.guidanceData.careerDomain,
            studyHabits: params.guidanceData.studyHabits,
            onboardingAnswers: params.guidanceData.onboarding?.confirmed
              ? params.guidanceData.onboarding.answers
              : undefined,
          }
        : undefined;

    const controller = new AbortController();
    const timeout = window.setTimeout(() => controller.abort(), 7000);

    const res = await fetch('/api/ai-support', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: JSON.stringify({
        message: params.message.trim().slice(0, 1000),
        topic: params.topic,
        language: params.appLanguage,
        context: contextPayload,
      }),
      signal: controller.signal,
    });

    window.clearTimeout(timeout);

    if (res.ok) {
      const data = (await res.json()) as { reply?: string; safetyNotice?: boolean };
      if (data.reply && typeof data.reply === 'string') {
        return {
          reply: data.reply,
          source: 'server-ai',
          safetyNotice: Boolean(data.safetyNotice),
        };
      }
    }
  } catch {
    // Endpoint not deployed or offline — fall back cleanly to local contextual guidance
  }

  const localReply = generateAiSupportReply(
    params.message,
    params.topic,
    params.voiceLanguage,
    params.account,
    params.shareContext ? params.guidanceData : null
  );

  return {
    reply: localReply,
    source: 'local-fallback',
    safetyNotice: false,
  };
}

export function formatCallDuration(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}
