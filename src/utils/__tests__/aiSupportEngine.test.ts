import { beforeEach, describe, expect, it } from 'vitest';
import {
  buildAiGreeting,
  formatCallDuration,
  generateAiSupportReply,
  getSupportCallLogs,
  saveSupportCallLog,
} from '../aiSupportEngine';
import { getUserGuidanceData } from '../storage';

describe('AI Phone Support Engine', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('builds personalized greetings in English and Telugu-English mix', () => {
    const guidance = getUserGuidanceData('demo@gmail.com');
    const enGreeting = buildAiGreeting('career', 'en-IN', null, guidance);
    expect(enGreeting).toContain('Asha');

    const teCareerGreeting = buildAiGreeting('career', 'te-EN', null, guidance);
    expect(teCareerGreeting).toContain('Namaskaram');

    const teWellnessGreeting = buildAiGreeting('wellness', 'te-EN', null, guidance);
    expect(teWellnessGreeting).toContain('Nenu Asha matladutunnanu');
  });

  it('generates context-aware replies for career, wellness, and App Lock questions', () => {
    const guidance = getUserGuidanceData('demo@gmail.com');

    const lockReply = generateAiSupportReply(
      'How does App Lock password work?',
      'account',
      'en-IN',
      null,
      guidance
    );
    expect(lockReply).toContain('PBKDF2-SHA256');

    const careerReply = generateAiSupportReply(
      'Help me with my career internship roadmap',
      'career',
      'en-IN',
      null,
      guidance
    );
    expect(careerReply).toContain('milestones');

    const stressReply = generateAiSupportReply(
      'Exam stress tension ekkuva ga undi',
      'wellness',
      'te-EN',
      null,
      guidance
    );
    expect(stressReply).toContain('/10');
  });

  it('formats call durations and persists call logs per user', () => {
    expect(formatCallDuration(5)).toBe('00:05');
    expect(formatCallDuration(125)).toBe('02:05');

    const updated = saveSupportCallLog('student@gmail.com', {
      id: 'call_1',
      topic: 'career',
      durationSec: 65,
      summary: 'Discussed 30-day starter React project.',
      createdAt: new Date().toISOString(),
      rating: 5,
    });

    expect(updated).toHaveLength(1);
    expect(getSupportCallLogs('student@gmail.com')).toHaveLength(1);
    expect(getSupportCallLogs('other@gmail.com')).toHaveLength(0);
  });
});
