import {
  BookmarkPlus,
  CheckCircle2,
  Grid3X3,
  Headphones,
  Mic,
  MicOff,
  Pause,
  Phone,
  PhoneCall,
  PhoneOff,
  Play,
  Send,
  Sparkles,
  Star,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { useCallback, useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import type {
  ReflectionEntry,
  SupportCallLog,
  SupportTopic,
  SupportTranscriptTurn,
  SupportVoiceLanguage,
  UserAccount,
  UserGuidanceData,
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
  VOICE_LANGUAGE_LABELS,
} from '../utils/aiSupportEngine';
import { useI18n } from '../i18n';

interface AiPhoneCallModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialTopic?: SupportTopic;
  account?: UserAccount | null;
  guidanceData?: UserGuidanceData | null;
  onCallLogged?: (log: SupportCallLog) => void;
  onSaveReflection?: (entry: ReflectionEntry) => void;
}

type CallPhase = 'setup' | 'dialing' | 'connected' | 'ended';

interface MinimalSpeechRecognition {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  onresult: ((event: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

export function AiPhoneCallModal({
  isOpen,
  onClose,
  initialTopic = 'career',
  account,
  guidanceData,
  onCallLogged,
  onSaveReflection,
}: AiPhoneCallModalProps) {
  const { language: appLanguage, t } = useI18n();
  const [phase, setPhase] = useState<CallPhase>('setup');
  const [topic, setTopic] = useState<SupportTopic>(initialTopic);
  const [language, setLanguage] = useState<SupportVoiceLanguage>(() =>
    mapAppLanguageToVoiceLang(appLanguage)
  );
  const [speakerOn, setSpeakerOn] = useState(true);
  const [isOnHold, setIsOnHold] = useState(false);
  const [isAiSpeaking, setIsAiSpeaking] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [showKeypad, setShowKeypad] = useState(false);
  const [dialLabel, setDialLabel] = useState('Connecting…');
  const [durationSec, setDurationSec] = useState(0);
  const [transcript, setTranscript] = useState<SupportTranscriptTurn[]>([]);
  const [messageInput, setMessageInput] = useState('');
  const [rating, setRating] = useState<number>(5);
  const [savedToNotes, setSavedToNotes] = useState(false);

  const recognitionRef = useRef<MinimalSpeechRecognition | null>(null);
  const transcriptBoxRef = useRef<HTMLDivElement | null>(null);
  const timerRef = useRef<number | null>(null);
  const dialTimerRef = useRef<number | null>(null);
  const dialTimer2Ref = useRef<number | null>(null);

  const speechSynthAvailable = isSpeechSynthesisSupported();
  const micAvailable = isSpeechRecognitionSupported();
  const voiceGender = guidanceData?.voicePreference?.gender ?? 'auto';
  const voiceURI = guidanceData?.voicePreference?.voiceURI ?? '';
  const voicePref = useMemo(
    () => ({ gender: voiceGender, voiceURI }),
    [voiceGender, voiceURI]
  );
  const targetBcp47 = VOICE_LANGUAGE_LABELS[language]?.bcp47 ?? 'en-IN';

  const stopSpeechOutput = useCallback(() => {
    if (isSpeechSynthesisSupported()) {
      window.speechSynthesis.cancel();
    }
    setIsAiSpeaking(false);
  }, []);

  const stopMicListening = useCallback(() => {
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {
        // Ignore already stopped error
      }
      recognitionRef.current = null;
    }
    setIsListening(false);
  }, []);

  const speakText = useCallback(
    (text: string, forceEnable?: boolean) => {
      const shouldSpeak = forceEnable ?? speakerOn;
      if (!shouldSpeak || !isSpeechSynthesisSupported()) {
        setIsAiSpeaking(true);
        window.setTimeout(() => setIsAiSpeaking(false), Math.min(3400, Math.max(1200, text.length * 22)));
        return;
      }

      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = targetBcp47;
      utterance.rate = 1.0;

      const voices = getAvailableSpeechVoices();
      const { voice } = selectPreferredSpeechVoice(voices, targetBcp47, voicePref);
      if (voice) {
        utterance.voice = voice;
      }

      utterance.onstart = () => setIsAiSpeaking(true);
      utterance.onend = () => setIsAiSpeaking(false);
      utterance.onerror = () => setIsAiSpeaking(false);

      setIsAiSpeaking(true);
      window.speechSynthesis.speak(utterance);
    },
    [speakerOn, targetBcp47, voicePref]
  );

  // Clean up timers & audio when closed
  useEffect(() => {
    if (!isOpen) {
      stopSpeechOutput();
      stopMicListening();
      if (timerRef.current) window.clearInterval(timerRef.current);
      if (dialTimerRef.current) window.clearTimeout(dialTimerRef.current);
      if (dialTimer2Ref.current) window.clearTimeout(dialTimer2Ref.current);
    }
  }, [isOpen, stopMicListening, stopSpeechOutput]);

  // Auto-scroll transcript
  useEffect(() => {
    if (transcriptBoxRef.current) {
      transcriptBoxRef.current.scrollTop = transcriptBoxRef.current.scrollHeight;
    }
  }, [transcript]);

  // Call duration clock
  useEffect(() => {
    if (phase !== 'connected' || isOnHold) {
      if (timerRef.current) {
        window.clearInterval(timerRef.current);
        timerRef.current = null;
      }
      return;
    }
    timerRef.current = window.setInterval(() => {
      setDurationSec((prev) => prev + 1);
    }, 1000);
    return () => {
      if (timerRef.current) {
        window.clearInterval(timerRef.current);
        timerRef.current = null;
      }
    };
  }, [phase, isOnHold]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      stopSpeechOutput();
      stopMicListening();
      if (timerRef.current) window.clearInterval(timerRef.current);
      if (dialTimerRef.current) window.clearTimeout(dialTimerRef.current);
      if (dialTimer2Ref.current) window.clearTimeout(dialTimer2Ref.current);
    };
  }, [stopMicListening, stopSpeechOutput]);

  if (!isOpen) return null;

  const appendTurn = (speaker: SupportTranscriptTurn['speaker'], text: string) => {
    setTranscript((prev) => [
      ...prev,
      {
        id: `turn_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        speaker,
        text,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      },
    ]);
  };

  const handleStartCall = () => {
    setPhase('dialing');
    setDialLabel('Connecting encrypted AI voice line…');
    setDurationSec(0);
    setTranscript([]);
    setSavedToNotes(false);

    dialTimerRef.current = window.setTimeout(() => {
      setDialLabel('Ringing Asha · Yukti Marg AI…');
    }, 550);

    dialTimer2Ref.current = window.setTimeout(() => {
      setPhase('connected');
      const greeting = buildAiGreeting(topic, language, account, guidanceData);
      appendTurn('system', `Connected to Asha (AI Support · ${VOICE_LANGUAGE_LABELS[language].badge})`);
      appendTurn('ai', greeting);
      speakText(greeting, speakerOn);
    }, 1250);
  };

  const handleSendUserTurn = async (rawText: string) => {
    const clean = rawText.trim();
    if (!clean || phase !== 'connected') return;

    if (isOnHold) {
      setIsOnHold(false);
    }

    appendTurn('user', clean);
    setMessageInput('');

    const res = await requestAiAssistantReply({
      message: clean,
      topic,
      voiceLanguage: language,
      appLanguage,
      account,
      guidanceData,
      shareContext: guidanceData?.shareContextWithAi !== false,
    });
    appendTurn('ai', res.reply);
    speakText(res.reply);
  };

  const handleSubmitText = (event: FormEvent) => {
    event.preventDefault();
    handleSendUserTurn(messageInput);
  };

  const handleToggleMic = () => {
    if (isListening) {
      stopMicListening();
      return;
    }
    if (!micAvailable) return;

    stopSpeechOutput();
    const win = window as unknown as {
      SpeechRecognition?: new () => MinimalSpeechRecognition;
      webkitSpeechRecognition?: new () => MinimalSpeechRecognition;
    };
    const RecognitionCtor = win.SpeechRecognition ?? win.webkitSpeechRecognition;
    if (!RecognitionCtor) return;

    const recognition = new RecognitionCtor();
    recognition.lang = targetBcp47;
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;

    recognition.onresult = (event) => {
      const spoken = event.results?.[0]?.[0]?.transcript;
      setIsListening(false);
      if (spoken) {
        handleSendUserTurn(spoken);
      }
    };
    recognition.onerror = () => {
      setIsListening(false);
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
    }
  };

  const handleToggleSpeaker = () => {
    const next = !speakerOn;
    setSpeakerOn(next);
    if (!next) {
      stopSpeechOutput();
    }
  };

  const handleToggleHold = () => {
    const next = !isOnHold;
    setIsOnHold(next);
    if (next) {
      stopSpeechOutput();
      stopMicListening();
      appendTurn('system', 'Call placed on hold');
    } else {
      appendTurn('system', 'Call resumed');
    }
  };

  const handleKeypadPress = (digit: string, nextTopic: SupportTopic, label: string) => {
    setTopic(nextTopic);
    setShowKeypad(false);
    appendTurn('system', `Switched line via #${digit} → ${label}`);
    const switchMsg = buildAiGreeting(nextTopic, language, account, guidanceData);
    appendTurn('ai', switchMsg);
    speakText(switchMsg);
  };

  const handleEndCall = () => {
    if (dialTimerRef.current) window.clearTimeout(dialTimerRef.current);
    if (dialTimer2Ref.current) window.clearTimeout(dialTimer2Ref.current);
    stopSpeechOutput();
    stopMicListening();

    if (phase === 'dialing') {
      setPhase('setup');
      return;
    }

    const aiTurns = transcript.filter((t) => t.speaker === 'ai');
    const summaryText =
      aiTurns.length > 0
        ? aiTurns[aiTurns.length - 1].text
        : 'AI Phone Support session completed.';

    onCallLogged?.({
      id: `call_${Date.now()}`,
      topic,
      durationSec,
      summary: summaryText.slice(0, 180),
      createdAt: new Date().toISOString(),
      rating,
    });

    setPhase('ended');
  };

  const handleSaveNotesToJournal = () => {
    if (!onSaveReflection || savedToNotes) return;
    const topicMeta = SUPPORT_TOPICS.find((t) => t.id === topic) ?? SUPPORT_TOPICS[0];
    const body = transcript
      .filter((t) => t.speaker !== 'system')
      .map((t) => `${t.speaker === 'ai' ? 'Asha (AI)' : 'Me'}: ${t.text}`)
      .join('\n\n');

    onSaveReflection({
      id: `ref_call_${Date.now()}`,
      category: topic === 'career' ? 'Career' : topic === 'study' ? 'Academics' : 'Clarity',
      title: `AI Support Call — ${topicMeta.label}`,
      content: body || 'Completed an AI Phone Support session on Yukti Marg.',
      createdAt: new Date().toISOString(),
    });
    setSavedToNotes(true);
  };

  const activeTopicMeta = SUPPORT_TOPICS.find((t) => t.id === topic) ?? SUPPORT_TOPICS[0];
  const waveBars = Array.from({ length: 14 }, (_, idx) => idx);

  return (
    <div
      className="call-modal-backdrop animate-enter"
      role="dialog"
      aria-modal="true"
      aria-label="Yukti Marg AI Phone Call Support"
    >
      <div className="call-phone-shell">
        {/* Top Call Header */}
        <div
          style={{
            padding: '16px 22px',
            borderBottom: '1px solid rgba(148, 163, 184, 0.14)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 12,
            background: 'rgba(10, 15, 29, 0.72)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <span className="icon-tile" style={{ background: 'rgba(16, 185, 129, 0.18)', color: '#34d399', border: '1px solid rgba(52, 211, 153, 0.35)' }}>
              <PhoneCall size={18} />
            </span>
            <div>
              <div style={{ fontWeight: 700, fontSize: '0.98rem', display: 'flex', alignItems: 'center', gap: 8 }}>
                Yukti Marg AI Phone Support
                <span className="badge badge-emerald" style={{ fontSize: '0.7rem', padding: '2px 8px' }}>
                  <span className="live-dot" /> 24/7 Live
                </span>
              </div>
              <div style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>
                Instant voice guidance with Asha · Private &amp; Personal
              </div>
            </div>
          </div>

          <button
            type="button"
            className="btn btn-ghost"
            onClick={() => {
              stopSpeechOutput();
              stopMicListening();
              onClose();
            }}
            aria-label="Close AI Support Call"
            style={{ padding: 8 }}
          >
            <X size={18} />
          </button>
        </div>

        {/* Body */}
        <div className="call-stage-body">
          {phase === 'setup' && (
            <>
              <div
                className="glass-card"
                style={{
                  padding: 18,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 14,
                  flexWrap: 'wrap',
                  background: 'linear-gradient(135deg, rgba(16, 185, 129, 0.14), rgba(20, 184, 166, 0.08))',
                  borderColor: 'rgba(52, 211, 153, 0.28)',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                  <div
                    style={{
                      width: 54,
                      height: 54,
                      borderRadius: 18,
                      background: 'linear-gradient(135deg, #10b981, #14b8a6)',
                      color: '#022c22',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      boxShadow: '0 10px 24px -6px rgba(16, 185, 129, 0.5)',
                    }}
                  >
                    <Headphones size={26} />
                  </div>
                  <div>
                    <div style={{ fontWeight: 700, fontSize: '1.05rem' }}>
                      Asha — AI Support Counselor
                    </div>
                    <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
                      Voice + Interactive Call · Personalized to your Yukti Marg profile
                    </div>
                  </div>
                </div>
                <span className="badge badge-teal">Zero Wait Time</span>
              </div>

              <div>
                <div className="field-label" style={{ marginBottom: 10 }}>
                  1. Choose what you want to call about
                </div>
                <div className="grid-2" style={{ gap: 10 }}>
                  {SUPPORT_TOPICS.map((item) => {
                    const active = item.id === topic;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => setTopic(item.id)}
                        className="glass-card"
                        style={{
                          padding: '13px 14px',
                          textAlign: 'left',
                          cursor: 'pointer',
                          fontFamily: 'inherit',
                          color: 'var(--text-primary)',
                          borderColor: active ? 'rgba(52, 211, 153, 0.6)' : 'var(--border-subtle)',
                          background: active
                            ? 'linear-gradient(155deg, rgba(16, 185, 129, 0.16), rgba(15, 23, 42, 0.72))'
                            : undefined,
                        }}
                      >
                        <div style={{ fontWeight: 700, fontSize: '0.9rem', marginBottom: 3 }}>
                          {item.label}
                        </div>
                        <div style={{ fontSize: '0.77rem', color: 'var(--text-muted)' }}>
                          {item.shortDesc}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="grid-2" style={{ gap: 12, alignItems: 'center' }}>
                <div>
                  <div className="field-label" style={{ marginBottom: 8 }}>
                    2. Voice Style / Language
                  </div>
                  <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                    {(Object.keys(VOICE_LANGUAGE_LABELS) as SupportVoiceLanguage[]).map((langKey) => (
                      <button
                        key={langKey}
                        type="button"
                        className={`nav-pill ${language === langKey ? 'active' : ''}`}
                        style={{
                          border: '1px solid var(--border-subtle)',
                          fontSize: '0.8rem',
                          padding: '7px 12px',
                        }}
                        onClick={() => setLanguage(langKey)}
                      >
                        {VOICE_LANGUAGE_LABELS[langKey].label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="glass-card" style={{ padding: '12px 14px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10 }}>
                  <div>
                    <div style={{ fontSize: '0.85rem', fontWeight: 600 }}>AI Voice Audio</div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                      {speechSynthAvailable ? 'Spoken audio enabled when supported' : 'Live visual call transcript mode'}
                    </div>
                  </div>
                  <button
                    type="button"
                    className={`btn ${speakerOn ? 'btn-teal' : 'btn-secondary'}`}
                    style={{ padding: '7px 12px', fontSize: '0.8rem' }}
                    onClick={() => setSpeakerOn((s) => !s)}
                  >
                    {speakerOn ? <Volume2 size={15} /> : <VolumeX size={15} />}
                    {speakerOn ? 'Voice On' : 'Muted'}
                  </button>
                </div>
              </div>

              <div className="alert alert-info" style={{ fontSize: '0.78rem' }}>
                <span>
                  <strong>{t('support.micNoticeTitle')}:</strong> {t('support.micNoticeDesc')}
                </span>
              </div>

              <button
                type="button"
                className="btn btn-call"
                onClick={handleStartCall}
                style={{ width: '100%', padding: '14px 20px', fontSize: '1rem' }}
              >
                <Phone size={18} /> Start AI Voice Call Now
              </button>
            </>
          )}

          {phase === 'dialing' && (
            <div style={{ textAlign: 'center', padding: '32px 12px' }}>
              <div className="ai-voice-orb-wrap" style={{ marginBottom: 20 }}>
                <div className="ai-voice-orb speaking">
                  <PhoneCall size={34} />
                </div>
              </div>
              <h2 className="display-title" style={{ fontSize: '1.5rem', marginBottom: 8 }}>
                Calling Asha · Yukti Marg AI
              </h2>
              <p style={{ color: '#6ee7b7', fontSize: '0.92rem', margin: '0 0 24px' }}>
                {dialLabel}
              </p>
              <button type="button" className="call-end-btn" onClick={handleEndCall} aria-label="Cancel call">
                <PhoneOff size={20} />
              </button>
            </div>
          )}

          {phase === 'connected' && (
            <>
              {/* Compact Live Voice Stage */}
              <div
                className="glass-card"
                style={{
                  padding: '12px 16px',
                  background: 'linear-gradient(175deg, rgba(16, 185, 129, 0.12), rgba(15, 23, 42, 0.74))',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 14,
                  flexWrap: 'wrap',
                  flexShrink: 0,
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                  <div className="ai-voice-orb-wrap" style={{ margin: 0 }}>
                    <div
                      className={`ai-voice-orb ${
                        isListening ? 'listening' : isAiSpeaking && !isOnHold ? 'speaking' : ''
                      }`}
                    >
                      {isListening ? <Mic size={26} /> : <Sparkles size={26} />}
                    </div>
                  </div>

                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4, flexWrap: 'wrap' }}>
                      <span className="badge badge-emerald" style={{ fontSize: '0.72rem' }}>
                        <span className="live-dot" />
                        {isOnHold ? 'ON HOLD' : isListening ? 'Listening to You…' : isAiSpeaking ? 'Asha Speaking…' : 'Connected'}
                      </span>
                      <span style={{ fontFamily: 'monospace', fontSize: '0.9rem', fontWeight: 700, color: '#a7f3d0' }}>
                        {formatCallDuration(durationSec)}
                      </span>
                    </div>
                    <div style={{ fontWeight: 700, fontSize: '0.98rem' }}>
                      Asha · {activeTopicMeta.label}
                    </div>
                  </div>
                </div>

                <div
                  className={`voice-wave ${
                    isListening ? 'active listening' : isAiSpeaking && !isOnHold ? 'active' : ''
                  }`}
                  aria-hidden="true"
                >
                  {waveBars.map((idx) => (
                    <span
                      key={idx}
                      className="voice-wave-bar"
                      style={{ animationDelay: `${(idx % 6) * 0.11}s` }}
                    />
                  ))}
                </div>
              </div>

              {/* Keypad Topic Switcher Drawer */}
              {showKeypad && (
                <div className="glass-card" style={{ padding: 14 }}>
                  <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginBottom: 8, fontWeight: 600 }}>
                    IVR Quick Switch — Tap a line to switch topic mid-call:
                  </div>
                  <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                    {SUPPORT_TOPICS.map((item, idx) => (
                      <button
                        key={item.id}
                        type="button"
                        className="btn btn-secondary"
                        style={{ padding: '6px 11px', fontSize: '0.78rem' }}
                        onClick={() => handleKeypadPress(String(idx + 1), item.id, item.label)}
                      >
                        #{idx + 1} {item.label}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Transcript */}
              <div className="call-transcript-box" ref={transcriptBoxRef} aria-live="polite">
                {transcript.map((turn) => (
                  <div key={turn.id} className={`transcript-turn ${turn.speaker}`}>
                    <div className="transcript-bubble">{turn.text}</div>
                    {turn.speaker !== 'system' && (
                      <span style={{ fontSize: '0.68rem', color: 'var(--text-muted)', paddingInline: 4 }}>
                        {turn.speaker === 'ai' ? 'Asha AI' : 'You'} · {turn.timestamp}
                      </span>
                    )}
                  </div>
                ))}
              </div>

              {/* Quick Topic Prompts */}
              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                {activeTopicMeta.quickPrompts.map((promptText) => (
                  <button
                    key={promptText}
                    type="button"
                    className="btn btn-secondary"
                    style={{ padding: '6px 11px', fontSize: '0.77rem', borderRadius: 999 }}
                    onClick={() => handleSendUserTurn(promptText)}
                  >
                    {promptText}
                  </button>
                ))}
              </div>

              {/* Say / Type Input */}
              <form onSubmit={handleSubmitText} style={{ display: 'flex', gap: 8 }}>
                <input
                  type="text"
                  className="input-control"
                  placeholder={
                    micAvailable
                      ? 'Tap Mic to speak, or type here to ask Asha…'
                      : 'Type what you want to say on the call…'
                  }
                  value={messageInput}
                  onChange={(e) => setMessageInput(e.target.value)}
                  aria-label="Message to AI counselor"
                />
                <button
                  type="submit"
                  className="btn btn-teal"
                  disabled={!messageInput.trim()}
                  aria-label="Send message on call"
                >
                  <Send size={16} />
                </button>
              </form>

              {/* Phone Controls */}
              <div className="call-controls-bar">
                <button
                  type="button"
                  className={`call-ctrl-btn ${isListening ? 'is-mic-live' : ''}`}
                  onClick={handleToggleMic}
                  disabled={!micAvailable}
                  title={micAvailable ? (isListening ? 'Stop Microphone' : 'Speak with Microphone') : 'Microphone voice input unavailable in this browser'}
                  aria-label={isListening ? 'Stop microphone' : 'Start microphone'}
                >
                  {isListening ? <Mic size={20} /> : <MicOff size={20} />}
                </button>

                <button
                  type="button"
                  className={`call-ctrl-btn ${speakerOn ? 'is-active' : ''}`}
                  onClick={handleToggleSpeaker}
                  title={speakerOn ? 'Mute AI Voice' : 'Unmute AI Voice'}
                  aria-label={speakerOn ? 'Mute AI Voice' : 'Unmute AI Voice'}
                >
                  {speakerOn ? <Volume2 size={20} /> : <VolumeX size={20} />}
                </button>

                <button
                  type="button"
                  className={`call-ctrl-btn ${isOnHold ? 'is-active' : ''}`}
                  onClick={handleToggleHold}
                  title={isOnHold ? 'Resume Call' : 'Hold Call'}
                  aria-label={isOnHold ? 'Resume Call' : 'Hold Call'}
                >
                  {isOnHold ? <Play size={20} /> : <Pause size={20} />}
                </button>

                <button
                  type="button"
                  className={`call-ctrl-btn ${showKeypad ? 'is-active' : ''}`}
                  onClick={() => setShowKeypad((p) => !p)}
                  title="Switch Support Line (IVR Keypad)"
                  aria-label="Toggle topic keypad"
                >
                  <Grid3X3 size={20} />
                </button>

                <button
                  type="button"
                  className="call-end-btn"
                  onClick={handleEndCall}
                  title="End Call"
                  aria-label="End Call"
                >
                  <PhoneOff size={21} />
                </button>
              </div>
            </>
          )}

          {phase === 'ended' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16, textAlign: 'center', padding: '10px 4px' }}>
              <div
                style={{
                  width: 60,
                  height: 60,
                  margin: '0 auto',
                  borderRadius: 20,
                  background: 'rgba(16, 185, 129, 0.16)',
                  border: '1px solid rgba(52, 211, 153, 0.4)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: '#6ee7b7',
                }}
              >
                <CheckCircle2 size={28} />
              </div>

              <div>
                <h2 className="display-title" style={{ fontSize: '1.45rem' }}>
                  Call Completed · {formatCallDuration(durationSec)}
                </h2>
                <p style={{ margin: '6px 0 0', fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
                  Topic: <strong>{activeTopicMeta.label}</strong>
                </p>
              </div>

              <div className="glass-card" style={{ padding: 16 }}>
                <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)', marginBottom: 8 }}>
                  Rate your AI Phone Support experience
                </div>
                <div style={{ display: 'flex', justifyContent: 'center', gap: 8 }}>
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      className="btn btn-ghost"
                      style={{ padding: 6 }}
                      onClick={() => setRating(star)}
                      aria-label={`Rate ${star} stars`}
                    >
                      <Star
                        size={22}
                        color="#fbbf24"
                        fill={star <= rating ? '#fbbf24' : 'transparent'}
                      />
                    </button>
                  ))}
                </div>
              </div>

              <div style={{ display: 'flex', gap: 10, justifyContent: 'center', flexWrap: 'wrap' }}>
                {onSaveReflection && (
                  <button
                    type="button"
                    className="btn btn-teal"
                    onClick={handleSaveNotesToJournal}
                    disabled={savedToNotes}
                  >
                    <BookmarkPlus size={16} />
                    {savedToNotes ? 'Saved to Private Reflections' : 'Save Call Advice to Reflections'}
                  </button>
                )}

                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => setPhase('setup')}
                >
                  <PhoneCall size={16} /> Call Again
                </button>

                <button type="button" className="btn btn-primary" onClick={onClose}>
                  Done
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
