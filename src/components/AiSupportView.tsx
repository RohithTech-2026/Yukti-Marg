import {
  AlertTriangle,
  Bot,
  Clock,
  Headphones,
  Mic,
  MicOff,
  PhoneCall,
  RefreshCw,
  Send,
  ShieldCheck,
  Sparkles,
  Square,
  Star,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { useCallback, useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import { SUPPORTED_LANGUAGES, useI18n } from '../i18n';
import type {
  SupportCallLog,
  SupportTopic,
  SupportTranscriptTurn,
  UserAccount,
  UserGuidanceData,
  VoiceGenderPreference,
  VoicePreference,
} from '../types/app';
import {
  buildAiGreeting,
  formatCallDuration,
  getAvailableSpeechVoices,
  isSpeechRecognitionSupported,
  isSpeechSynthesisSupported,
  mapAppLanguageToVoiceLang,
  requestAiAssistantReply,
  selectPreferredSpeechVoice,
  SUPPORT_TOPICS,
} from '../utils/aiSupportEngine';

interface AiSupportViewProps {
  account: UserAccount;
  guidanceData: UserGuidanceData;
  callLogs: SupportCallLog[];
  onStartAiCall: (topic?: SupportTopic) => void;
  onUpdateVoicePreference: (pref: VoicePreference) => void;
  onToggleShareContext: (share: boolean) => void;
  onRecordAiActivity: (title: string) => void;
}

interface MinimalSpeechRecognition {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  onresult: ((event: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  onerror: ((event: { error?: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

export function AiSupportView({
  account,
  guidanceData,
  callLogs,
  onStartAiCall,
  onUpdateVoicePreference,
  onToggleShareContext,
  onRecordAiActivity,
}: AiSupportViewProps) {
  const { language, t } = useI18n();
  const voiceLang = mapAppLanguageToVoiceLang(language);
  const bcp47 =
    SUPPORTED_LANGUAGES.find((l) => l.code === language)?.bcp47 ?? 'en-IN';

  const [topic, setTopic] = useState<SupportTopic>('career');
  const [messages, setMessages] = useState<SupportTranscriptTurn[]>(() => [
    {
      id: 'init-greeting',
      speaker: 'ai',
      text: buildAiGreeting('career', voiceLang, account, guidanceData),
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    },
  ]);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const [aiSource, setAiSource] = useState<'server-ai' | 'local-fallback'>('local-fallback');
  const [speakerEnabled, setSpeakerEnabled] = useState(true);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [voiceStatusError, setVoiceStatusError] = useState<string | null>(null);
  const [availableVoices, setAvailableVoices] = useState<SpeechSynthesisVoice[]>(() =>
    getAvailableSpeechVoices()
  );

  const recognitionRef = useRef<MinimalSpeechRecognition | null>(null);
  const chatScrollRef = useRef<HTMLDivElement | null>(null);

  const ttsSupported = isSpeechSynthesisSupported();
  const sttSupported = isSpeechRecognitionSupported();
  const voiceGender = guidanceData.voicePreference?.gender ?? 'auto';
  const voiceURI = guidanceData.voicePreference?.voiceURI ?? '';
  const voicePref: VoicePreference = useMemo(
    () => ({ gender: voiceGender, voiceURI }),
    [voiceGender, voiceURI]
  );
  const shareContext = guidanceData.shareContextWithAi !== false;

  useEffect(() => {
    if (!ttsSupported) return;
    const refreshVoices = () => {
      setAvailableVoices(getAvailableSpeechVoices());
    };
    refreshVoices();
    window.speechSynthesis.addEventListener?.('voiceschanged', refreshVoices);
    return () => {
      window.speechSynthesis.removeEventListener?.('voiceschanged', refreshVoices);
    };
  }, [ttsSupported]);

  useEffect(() => {
    if (chatScrollRef.current) {
      chatScrollRef.current.scrollTop = chatScrollRef.current.scrollHeight;
    }
  }, [messages]);

  const stopSpeech = useCallback(() => {
    if (isSpeechSynthesisSupported()) {
      window.speechSynthesis.cancel();
    }
    setIsSpeaking(false);
  }, []);

  const stopListening = useCallback(() => {
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {
        // Ignore
      }
      recognitionRef.current = null;
    }
    setIsListening(false);
  }, []);

  useEffect(() => {
    return () => {
      stopSpeech();
      stopListening();
    };
  }, [stopListening, stopSpeech]);

  const voiceSelection = useMemo(
    () => selectPreferredSpeechVoice(availableVoices, bcp47, voicePref),
    [availableVoices, bcp47, voicePref]
  );

  const speakResponse = useCallback(
    (text: string) => {
      if (!speakerEnabled || !ttsSupported) return;
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = bcp47;
      if (voiceSelection.voice) {
        utterance.voice = voiceSelection.voice;
      }
      utterance.rate = 1.0;
      utterance.onstart = () => setIsSpeaking(true);
      utterance.onend = () => setIsSpeaking(false);
      utterance.onerror = () => setIsSpeaking(false);
      setIsSpeaking(true);
      window.speechSynthesis.speak(utterance);
    },
    [bcp47, speakerEnabled, ttsSupported, voiceSelection.voice]
  );

  const sendUserMessage = async (raw: string) => {
    const clean = raw.trim();
    if (!clean || sending) return;

    const userTurn: SupportTranscriptTurn = {
      id: `u_${Date.now()}`,
      speaker: 'user',
      text: clean,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages((prev) => [...prev, userTurn]);
    setInput('');
    setSending(true);
    setVoiceStatusError(null);

    try {
      const response = await requestAiAssistantReply({
        message: clean,
        topic,
        voiceLanguage: voiceLang,
        appLanguage: language,
        account,
        guidanceData,
        shareContext,
      });

      setAiSource(response.source);

      const aiTurn: SupportTranscriptTurn = {
        id: `a_${Date.now()}`,
        speaker: 'ai',
        text: response.reply,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        safetyNotice: response.safetyNotice,
      };
      setMessages((prev) => [...prev, aiTurn]);
      speakResponse(response.reply);
      onRecordAiActivity(`AI Support chat (${topic})`);
    } finally {
      setSending(false);
    }
  };

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    void sendUserMessage(input);
  };

  const handleStartVoice = () => {
    setVoiceStatusError(null);
    if (!sttSupported) {
      setVoiceStatusError(t('support.voiceUnsupportedNotice'));
      return;
    }

    stopSpeech();
    const win = window as unknown as {
      SpeechRecognition?: new () => MinimalSpeechRecognition;
      webkitSpeechRecognition?: new () => MinimalSpeechRecognition;
    };
    const RecognitionCtor = win.SpeechRecognition ?? win.webkitSpeechRecognition;
    if (!RecognitionCtor) {
      setVoiceStatusError(t('support.voiceUnsupportedNotice'));
      return;
    }

    const recognition = new RecognitionCtor();
    recognition.lang = bcp47;
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;

    recognition.onresult = (event) => {
      const spoken = event.results?.[0]?.[0]?.transcript;
      setIsListening(false);
      if (spoken) {
        void sendUserMessage(spoken);
      }
    };
    recognition.onerror = (evt) => {
      setIsListening(false);
      setVoiceStatusError(
        evt?.error === 'not-allowed'
          ? 'Microphone permission was denied. You can enable it in browser settings or use text chat.'
          : 'Voice recognition could not capture speech. Tap Retry Voice or type your message.'
      );
    };
    recognition.onend = () => {
      setIsListening(false);
    };

    recognitionRef.current = recognition;
    setIsListening(true);
    try {
      recognition.start();
    } catch {
      setIsListening(false);
      setVoiceStatusError('Unable to start microphone input. Try again or use text chat.');
    }
  };

  const handleResetChat = () => {
    stopSpeech();
    stopListening();
    setMessages([
      {
        id: `init_${Date.now()}`,
        speaker: 'ai',
        text: buildAiGreeting(topic, voiceLang, account, guidanceData),
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      },
    ]);
  };

  const activeTopicMeta = SUPPORT_TOPICS.find((item) => item.id === topic) ?? SUPPORT_TOPICS[0];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      {/* Header & Voice Call CTA */}
      <section className="glass-panel section-card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 16, flexWrap: 'wrap' }}>
          <div style={{ maxWidth: 680 }}>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 10 }}>
              <span className="badge badge-emerald">
                <Bot size={13} /> {t('support.badge')}
              </span>
              <span className="badge badge-indigo">
                {aiSource === 'server-ai' ? t('support.modeServerAi') : t('support.modeLocalFallback')}
              </span>
            </div>
            <h1 className="display-title" style={{ fontSize: 'clamp(1.45rem, 2.8vw, 1.95rem)' }}>
              {t('support.title')}
            </h1>
            <p style={{ margin: '6px 0 0', fontSize: '0.91rem', color: 'var(--text-secondary)' }}>
              {t('support.subtitle')}
            </p>
          </div>

          <button
            type="button"
            className="btn btn-call"
            onClick={() => onStartAiCall(topic)}
          >
            <PhoneCall size={16} /> {t('support.startCallBtn')}
          </button>
        </div>

        {/* Safety Notice */}
        <div className="alert alert-info" style={{ marginTop: 14, fontSize: '0.81rem' }}>
          <AlertTriangle size={16} style={{ flexShrink: 0, marginTop: 2, color: '#fbbf24' }} />
          <div>
            <strong>{t('support.safetyBannerTitle')}:</strong> {t('support.safetyBannerDesc')}
          </div>
        </div>
      </section>

      <div className="grid-2" style={{ alignItems: 'start' }}>
        {/* Left: Text Chat & Voice Controls */}
        <section className="glass-panel section-card" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          {/* Topic Selector */}
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
            {SUPPORT_TOPICS.map((item) => (
              <button
                key={item.id}
                type="button"
                className={`nav-pill ${topic === item.id ? 'active' : ''}`}
                style={{ border: '1px solid var(--border-subtle)', fontSize: '0.78rem', padding: '5px 11px' }}
                onClick={() => setTopic(item.id)}
              >
                {item.label}
              </button>
            ))}
          </div>

          {/* Chat Transcript */}
          <div
            className="call-transcript-box"
            ref={chatScrollRef}
            style={{ minHeight: 240, maxHeight: 340 }}
            aria-live="polite"
          >
            {messages.map((turn) => (
              <div key={turn.id} className={`transcript-turn ${turn.speaker}`}>
                <div className="transcript-bubble">{turn.text}</div>
                <span style={{ fontSize: '0.68rem', color: 'var(--text-muted)', paddingInline: 4 }}>
                  {turn.speaker === 'ai' ? 'Yuktimarg AI' : account.fullName} · {turn.timestamp}
                </span>
              </div>
            ))}
          </div>

          {/* Quick Prompts */}
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
            {activeTopicMeta.quickPrompts.map((promptText) => (
              <button
                key={promptText}
                type="button"
                className="btn btn-secondary"
                style={{ padding: '5px 10px', fontSize: '0.76rem', borderRadius: 999 }}
                onClick={() => void sendUserMessage(promptText)}
                disabled={sending}
              >
                {promptText}
              </button>
            ))}
          </div>

          {/* Voice Status / Unsupported Notice */}
          {(!sttSupported || !ttsSupported || !voiceSelection.languageMatched) && (
            <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
              {t('support.voiceUnsupportedNotice')}
            </div>
          )}

          {voiceStatusError && (
            <div className="alert alert-error" role="alert" style={{ fontSize: '0.81rem' }}>
              <span>{voiceStatusError}</span>
            </div>
          )}

          {/* Voice & Text Input Controls */}
          <form onSubmit={handleSubmit} style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <input
              type="text"
              className="input-control"
              placeholder={t('support.chatPlaceholder')}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              style={{ flex: '1 1 220px' }}
              aria-label={t('support.chatPlaceholder')}
            />
            <button
              type="submit"
              className="btn btn-primary"
              disabled={!input.trim() || sending}
            >
              <Send size={15} /> {t('support.sendBtn')}
            </button>
          </form>

          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
            {!isListening ? (
              <button
                type="button"
                className="btn btn-teal"
                onClick={handleStartVoice}
                disabled={!sttSupported}
                style={{ fontSize: '0.82rem', padding: '8px 12px' }}
              >
                <Mic size={15} /> {t('support.startVoiceBtn')}
              </button>
            ) : (
              <button
                type="button"
                className="btn btn-danger-outline"
                onClick={stopListening}
                style={{ fontSize: '0.82rem', padding: '8px 12px' }}
              >
                <Square size={14} /> {t('support.stopVoiceBtn')}
              </button>
            )}

            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => {
                const next = !speakerEnabled;
                setSpeakerEnabled(next);
                if (!next) stopSpeech();
              }}
              style={{ fontSize: '0.82rem', padding: '8px 12px' }}
            >
              {speakerEnabled ? <Volume2 size={15} /> : <VolumeX size={15} />}
              {speakerEnabled ? t('support.muteBtn') : t('support.unmuteBtn')}
            </button>

            {isSpeaking && (
              <button
                type="button"
                className="btn btn-secondary"
                onClick={stopSpeech}
                style={{ fontSize: '0.82rem', padding: '8px 12px' }}
              >
                <MicOff size={14} /> {t('support.stopVoiceBtn')}
              </button>
            )}

            {voiceStatusError && sttSupported && (
              <button
                type="button"
                className="btn btn-secondary"
                onClick={handleStartVoice}
                style={{ fontSize: '0.82rem', padding: '8px 12px' }}
              >
                <RefreshCw size={14} /> {t('support.retryVoiceBtn')}
              </button>
            )}

            <button
              type="button"
              className="btn btn-ghost"
              onClick={handleResetChat}
              style={{ fontSize: '0.82rem', marginLeft: 'auto' }}
            >
              <Sparkles size={14} /> {t('support.clearChatBtn')}
            </button>
          </div>
        </section>

        {/* Right: Voice Preferences, Privacy Notice & Recent Calls */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          <section className="glass-panel section-card" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <h2 style={{ margin: 0, fontSize: '1.12rem', display: 'flex', alignItems: 'center', gap: 8 }}>
              <Headphones size={18} color="#5eead4" /> {t('support.voiceSettingsTitle')}
            </h2>

            <div className="field-group">
              <span className="field-label">{t('support.voiceStyleLabel')}</span>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                {(
                  [
                    { id: 'auto', label: t('support.voiceGenderAuto') },
                    { id: 'female', label: t('support.voiceGenderFemale') },
                    { id: 'male', label: t('support.voiceGenderMale') },
                  ] as { id: VoiceGenderPreference; label: string }[]
                ).map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    className={`nav-pill ${voicePref.gender === opt.id ? 'active' : ''}`}
                    style={{ border: '1px solid var(--border-subtle)', fontSize: '0.8rem', padding: '6px 12px' }}
                    onClick={() => onUpdateVoicePreference({ gender: opt.id, voiceURI: '' })}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="field-group">
              <label className="field-label" htmlFor="support-voice-select">
                {t('support.specificVoiceLabel')}
              </label>
              {availableVoices.length === 0 ? (
                <p style={{ margin: 0, fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                  {t('support.noVoicesAvailable')}
                </p>
              ) : (
                <select
                  id="support-voice-select"
                  className="input-control"
                  value={voicePref.voiceURI}
                  onChange={(e) =>
                    onUpdateVoicePreference({
                      ...voicePref,
                      voiceURI: e.target.value,
                    })
                  }
                >
                  <option value="">
                    {t('support.voiceGenderAuto')} ({bcp47})
                  </option>
                  {availableVoices.map((v) => (
                    <option key={v.voiceURI} value={v.voiceURI}>
                      {v.name} ({v.lang})
                    </option>
                  ))}
                </select>
              )}
            </div>

            <label
              className="glass-card"
              style={{
                padding: '11px 13px',
                display: 'flex',
                alignItems: 'center',
                gap: 10,
                cursor: 'pointer',
              }}
            >
              <input
                type="checkbox"
                checked={shareContext}
                onChange={(e) => onToggleShareContext(e.target.checked)}
                style={{ accentColor: 'var(--accent-teal)', width: 16, height: 16 }}
              />
              <span style={{ fontSize: '0.84rem' }}>{t('support.shareContextLabel')}</span>
            </label>

            <div className="glass-card" style={{ padding: 13 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontWeight: 600, fontSize: '0.84rem', color: '#5eead4' }}>
                <ShieldCheck size={15} /> {t('support.micNoticeTitle')}
              </div>
              <p style={{ margin: '5px 0 0', fontSize: '0.79rem', color: 'var(--text-muted)' }}>
                {t('support.micNoticeDesc')}
              </p>
            </div>
          </section>

          {/* Call History */}
          <section className="glass-panel section-card" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
              <h2 style={{ margin: 0, fontSize: '1.1rem', display: 'flex', alignItems: 'center', gap: 8 }}>
                <Clock size={17} color="var(--accent-amber-bright)" /> Recent Voice Calls
              </h2>
              <button
                type="button"
                className="btn btn-secondary"
                style={{ padding: '6px 12px', fontSize: '0.78rem' }}
                onClick={() => onStartAiCall(topic)}
              >
                <PhoneCall size={14} /> New Call
              </button>
            </div>

            {callLogs.length === 0 ? (
              <div className="glass-card" style={{ padding: 16, textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.84rem' }}>
                No voice calls recorded yet.
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {callLogs.slice(0, 5).map((log) => (
                  <article key={log.id} className="glass-card" style={{ padding: 12 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                      <strong style={{ fontSize: '0.86rem' }}>
                        {SUPPORT_TOPICS.find((item) => item.id === log.topic)?.label ?? 'Support Call'}
                      </strong>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                        {log.rating && (
                          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 3, fontSize: '0.75rem', color: '#fbbf24' }}>
                            <Star size={11} fill="#fbbf24" /> {log.rating}/5
                          </span>
                        )}
                        <span className="badge badge-emerald" style={{ fontSize: '0.72rem' }}>
                          {formatCallDuration(log.durationSec)}
                        </span>
                      </div>
                    </div>
                    <p style={{ margin: 0, fontSize: '0.8rem', color: 'var(--text-secondary)' }}>{log.summary}</p>
                  </article>
                ))}
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
