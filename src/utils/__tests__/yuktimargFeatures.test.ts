import { beforeEach, describe, expect, it, vi } from 'vitest';
import { LEARNING_RESOURCES, getTailoredResources } from '../../data/learningResources';
import {
  ONBOARDING_QUESTIONS,
  buildTailoredGuidance,
  deriveProfileFromAnswers,
} from '../../data/onboardingQuestions';
import { translateKey } from '../../i18n';
import { en } from '../../i18n/en';
import { hi } from '../../i18n/hi';
import { ta } from '../../i18n/ta';
import { te } from '../../i18n/te';
import {
  detectSafetySensitiveTopic,
  generateAiSupportReply,
  selectPreferredSpeechVoice,
} from '../aiSupportEngine';
import {
  endGuestSession,
  getUserGuidanceData,
  normalizeGuidanceData,
  saveUserGuidanceData,
  startOneTimeGuestSession,
} from '../storage';
import { validateContactForm, validateEmailAddress } from '../validation';
import { resolveMotionPoster } from '../../components/MotionPosterBackdrop';
import { handleAiSupportRequest, handleContactRequest } from '../../../functions/handlers.mjs';

function collectKeys(obj: Record<string, unknown>, prefix = ''): string[] {
  const keys: string[] = [];
  for (const [k, v] of Object.entries(obj)) {
    const path = prefix ? `${prefix}.${k}` : k;
    if (v && typeof v === 'object') {
      keys.push(...collectKeys(v as Record<string, unknown>, path));
    } else {
      keys.push(path);
    }
  }
  return keys;
}

describe('Multilingual Localisation (EN, HI, TA, TE)', () => {
  it('contains matching keys across English, Hindi, Tamil, and Telugu dictionaries', () => {
    const enKeys = collectKeys(en as unknown as Record<string, unknown>);
    const hiKeys = collectKeys(hi as unknown as Record<string, unknown>);
    const taKeys = collectKeys(ta as unknown as Record<string, unknown>);
    const teKeys = collectKeys(te as unknown as Record<string, unknown>);

    expect(hiKeys).toEqual(enKeys);
    expect(taKeys).toEqual(enKeys);
    expect(teKeys).toEqual(enKeys);
  });

  it('supports parameter interpolation and falls back to English for unknown keys', () => {
    expect(translateKey('hi', 'onboarding.stepOf', { current: 2, total: 5 })).toContain('2');
    expect(translateKey('ta', 'onboarding.welcomeTitle', { name: 'Rohith' })).toContain('Rohith');
    expect(translateKey('te', 'common.appName')).toContain('Yuktimarg');
    expect(translateKey('hi', 'nonexistent.key')).toBe('nonexistent.key');
  });
});

describe('Nine-Question Onboarding & Personalised Guidance', () => {
  it('defines exactly 9 multiple-choice questions and derives profile + tailored guidance', () => {
    expect(ONBOARDING_QUESTIONS).toHaveLength(9);
    for (const q of ONBOARDING_QUESTIONS) {
      expect(q.options.length).toBeGreaterThanOrEqual(4);
      expect(q.prompt.en).toBeTruthy();
      expect(q.prompt.hi).toBeTruthy();
      expect(q.prompt.ta).toBeTruthy();
      expect(q.prompt.te).toBeTruthy();
    }

    const answers = {
      q1_education: 'undergrad',
      q2_careerInterest: 'tech',
      q3_curiosity: 'building',
      q4_learningStyle: 'hands_on',
      q5_lifeGoal: 'calm_consistency',
      q6_ambition: 'internship_role',
      q7_challenge: 'practical_skills',
      q8_rhythm: 'deep_blocks',
      q9_focus: 'balanced',
    };

    const derived = deriveProfileFromAnswers(answers);
    expect(derived.careerStage).toBe('undergrad');
    expect(derived.careerDomain).toBe('tech');
    expect(derived.dailyFocusMinutes).toBe(90);

    const tailored = buildTailoredGuidance(answers, 'en');
    expect(tailored.lifeSuggestions.length).toBeGreaterThanOrEqual(2);
    expect(tailored.careerSuggestions.length).toBeGreaterThanOrEqual(2);
    expect(tailored.careerSuggestions[0].reason).toBeTruthy();
  });
});

describe('Authoritative Learning Resources', () => {
  it('provides valid external https links and prioritizes selected language & domain', () => {
    expect(LEARNING_RESOURCES.length).toBeGreaterThan(10);
    for (const res of LEARNING_RESOURCES) {
      expect(res.url.startsWith('https://')).toBe(true);
      expect(res.title.length).toBeGreaterThan(3);
      expect(res.provider.length).toBeGreaterThan(1);
      expect(res.purpose.length).toBeGreaterThan(5);
    }

    const tamilTech = getTailoredResources({ domain: 'tech', language: 'ta' });
    expect(tamilTech[0].languages).toContain('ta');

    const teluguTech = getTailoredResources({ domain: 'tech', language: 'te' });
    expect(teluguTech[0].languages).toContain('te');
  });
});

describe('Guest Mode One-Use Limit & Safe Migrations', () => {
  beforeEach(() => {
    localStorage.clear();
    sessionStorage.clear();
  });

  it('allows one guest session per browser and blocks creating a new guest session after sign-out', () => {
    const first = startOneTimeGuestSession();
    expect(first.ok).toBe(true);

    // Reusing same active session returns same guest account
    const sameSession = startOneTimeGuestSession();
    expect(sameSession.ok).toBe(true);

    // Ending session preserves the one-time browser marker
    endGuestSession();
    const secondAttempt = startOneTimeGuestSession();
    expect(secondAttempt.ok).toBe(false);
  });

  it('normalizes legacy guidance records non-destructively without fabricating activity', () => {
    const migrated = normalizeGuidanceData({
      careerStage: 'postgrad',
      careerDomain: 'research',
    });
    expect(migrated.careerStage).toBe('postgrad');
    expect(migrated.careerDomain).toBe('research');
    expect(migrated.resourceProgress?.openedIds).toEqual([]);
    expect(migrated.resourceProgress?.completedIds).toEqual([]);
    expect(migrated.activityEvents).toEqual([]);

    saveUserGuidanceData('student@example.com', migrated);
    const loaded = getUserGuidanceData('student@example.com');
    expect(loaded.onboarding?.confirmed).toBe(false);
  });
});

describe('AI Support, Voice Preferences, Safety & Validation', () => {
  it('selects voices strictly from user preference without inferring from identity', () => {
    const mockVoices = [
      { name: 'Google US English', lang: 'en-US', voiceURI: 'us-en' },
      { name: 'Microsoft Ravi - Male', lang: 'en-IN', voiceURI: 'ravi-in' },
      { name: 'Microsoft Heera - Female', lang: 'en-IN', voiceURI: 'heera-in' },
      { name: 'Google हिन्दी', lang: 'hi-IN', voiceURI: 'hi-in' },
    ] as unknown as SpeechSynthesisVoice[];

    const femaleChoice = selectPreferredSpeechVoice(mockVoices, 'en-IN', {
      gender: 'female',
      voiceURI: '',
    });
    expect(femaleChoice.voice?.voiceURI).toBe('heera-in');

    const maleChoice = selectPreferredSpeechVoice(mockVoices, 'en-IN', {
      gender: 'male',
      voiceURI: '',
    });
    expect(maleChoice.voice?.voiceURI).toBe('ravi-in');

    const hiChoice = selectPreferredSpeechVoice(mockVoices, 'hi-IN', {
      gender: 'auto',
      voiceURI: '',
    });
    expect(hiChoice.voice?.voiceURI).toBe('hi-in');
  });

  it('detects safety-sensitive topics and redirects unrelated requests politely', () => {
    expect(detectSafetySensitiveTopic('I want to hurt myself')).toBe(true);
    const safetyReply = generateAiSupportReply(
      'I feel hopeless and want to end my life',
      'wellness',
      'en-IN'
    );
    expect(safetyReply).toContain('14416');
    expect(safetyReply).toContain('telemanas.mohfw.gov.in');

    const offTopic = generateAiSupportReply(
      'Give me casino betting tips',
      'career',
      'hi-IN'
    );
    expect(offTopic).toContain('करियर');
  });

  it('validates general email addresses and contact form inputs', () => {
    expect(validateEmailAddress('student@vit.edu.in').valid).toBe(true);
    expect(validateEmailAddress('invalid').valid).toBe(false);

    expect(
      validateContactForm({
        name: 'Asha',
        subject: 'Question',
        message: 'This is a valid test inquiry message.',
      }).valid
    ).toBe(true);
    expect(
      validateContactForm({ name: 'A', subject: 'Hi', message: 'short' }).valid
    ).toBe(false);
  });
});

describe('Server-side AI Support & Contact Handlers', () => {
  it('returns 503 when GEMINI_API_KEY is absent and 200 with mocked Gemini response when configured', async () => {
    const missingKey = await handleAiSupportRequest({
      body: { message: 'How do I plan my 30-day roadmap?', language: 'en' },
      authUser: null,
      apiKey: '',
    });
    expect(missingKey.status).toBe(503);

    const mockFetch = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        candidates: [
          {
            content: {
              parts: [{ text: 'Focus on one core project and track weekly milestones.' }],
            },
          },
        ],
      }),
    });

    const okRes = await handleAiSupportRequest({
      body: { message: 'How do I plan my 30-day roadmap?', language: 'en' },
      authUser: { uid: 'user_123' },
      apiKey: 'test-server-key',
      fetchImpl: mockFetch as unknown as typeof fetch,
    });
    expect(okRes.status).toBe(200);
    expect(okRes.payload.reply).toContain('project');
    expect(mockFetch).toHaveBeenCalledTimes(1);
  });

  it('validates and stores contact submissions server-side', async () => {
    const setMock = vi.fn().mockResolvedValue(undefined);
    const mockDb = {
      collection: () => ({
        doc: () => ({ set: setMock }),
      }),
    };

    const bad = await handleContactRequest({
      body: { name: 'A', subject: 'Hi', message: 'Too short' },
      authUser: null,
      db: mockDb as never,
    });
    expect(bad.status).toBe(400);

    const good = await handleContactRequest({
      body: {
        name: 'Student Tester',
        subject: 'Resource Suggestion',
        message: 'Please consider adding more Tamil engineering playlists.',
      },
      authUser: { uid: 'u1' },
      db: mockDb as never,
    });
    expect(good.status).toBe(201);
    expect(setMock).toHaveBeenCalledTimes(1);
  });
});

describe('Motion Poster Backdrop Mapping', () => {
  it('assigns distinct motion posters across stages and workspace tabs', () => {
    const posters = new Set([
      resolveMotionPoster('welcome', 'overview'),
      resolveMotionPoster('login', 'overview'),
      resolveMotionPoster('onboarding', 'overview'),
      resolveMotionPoster('app', 'overview'),
      resolveMotionPoster('app', 'life'),
      resolveMotionPoster('app', 'career'),
      resolveMotionPoster('app', 'resources'),
      resolveMotionPoster('app', 'activity'),
      resolveMotionPoster('app', 'support'),
      resolveMotionPoster('app', 'settings'),
    ]);
    expect(posters.size).toBe(10);
  });
});
