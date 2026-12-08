import type { ActiveTab, AppStage } from '../types/app';

export type MotionPosterId =
  | 'sunrise-compass'
  | 'sanctuary-vault'
  | 'constellation'
  | 'horizon-journey'
  | 'serene-lotus'
  | 'ascent-blueprint'
  | 'knowledge-prism'
  | 'momentum-pulse'
  | 'acoustic-aura'
  | 'observatory';

export function resolveMotionPoster(stage: AppStage, tab: ActiveTab): MotionPosterId {
  if (stage === 'welcome' || stage === 'personalised-welcome') {
    return 'sunrise-compass';
  }
  if (stage === 'login' || stage === 'setup-lock' || stage === 'verify-lock') {
    return 'sanctuary-vault';
  }
  if (stage === 'onboarding') {
    return 'constellation';
  }
  switch (tab) {
    case 'life':
      return 'serene-lotus';
    case 'career':
      return 'ascent-blueprint';
    case 'resources':
      return 'knowledge-prism';
    case 'activity':
      return 'momentum-pulse';
    case 'support':
      return 'acoustic-aura';
    case 'settings':
    case 'about':
      return 'observatory';
    default:
      return 'horizon-journey';
  }
}

interface MotionPosterBackdropProps {
  posterId: MotionPosterId;
  paused?: boolean;
}

const FLOATING_MOTES = [
  { left: '8%', top: '22%', size: 5, delay: '0s', duration: '11s' },
  { left: '19%', top: '74%', size: 4, delay: '-3s', duration: '13s' },
  { left: '34%', top: '16%', size: 6, delay: '-5s', duration: '14s' },
  { left: '52%', top: '82%', size: 4, delay: '-2s', duration: '10s' },
  { left: '68%', top: '28%', size: 5, delay: '-6s', duration: '12s' },
  { left: '82%', top: '68%', size: 6, delay: '-4s', duration: '15s' },
  { left: '91%', top: '19%', size: 4, delay: '-7s', duration: '11s' },
];

export function MotionPosterBackdrop({ posterId, paused = false }: MotionPosterBackdropProps) {
  return (
    <div
      className={`motion-poster-stage poster-${posterId} ${paused ? 'is-paused' : ''}`}
      aria-hidden="true"
    >
      {/* Dynamic color wash & drifting aurora layers */}
      <div className="poster-gradient-base" />
      <div className="poster-aurora poster-aurora-a" />
      <div className="poster-aurora poster-aurora-b" />
      <div className="poster-grid-overlay" />

      {/* Poster-specific animated SVG scene */}
      {posterId === 'sunrise-compass' && (
        <svg className="poster-svg-scene" viewBox="0 0 1440 900" preserveAspectRatio="xMidYMid slice">
          <defs>
            <radialGradient id="sunriseGlow" cx="50%" cy="32%" r="52%">
              <stop offset="0%" stopColor="rgba(251, 191, 36, 0.34)" />
              <stop offset="55%" stopColor="rgba(20, 184, 166, 0.14)" />
              <stop offset="100%" stopColor="transparent" />
            </radialGradient>
          </defs>
          <circle cx="720" cy="290" r="460" fill="url(#sunriseGlow)" className="poster-breathe" />
          <g transform="translate(720 290)" className="poster-spin-slow">
            <circle r="210" fill="none" stroke="rgba(251, 191, 36, 0.2)" strokeWidth="1.5" strokeDasharray="10 14" />
            <circle r="310" fill="none" stroke="rgba(45, 212, 191, 0.16)" strokeWidth="1" strokeDasharray="4 18" />
            <path d="M0,-250 L14,-22 L250,0 L14,22 L0,250 L-14,22 L-250,0 L-14,-22 Z" fill="rgba(251, 191, 36, 0.06)" />
          </g>
          <path d="M0,740 Q360,650 720,730 T1440,700 L1440,900 L0,900 Z" fill="rgba(15, 23, 42, 0.48)" />
        </svg>
      )}

      {posterId === 'sanctuary-vault' && (
        <svg className="poster-svg-scene" viewBox="0 0 1440 900" preserveAspectRatio="xMidYMid slice">
          <g transform="translate(1060 320)" className="poster-spin-slow">
            <circle r="240" fill="none" stroke="rgba(45, 212, 191, 0.22)" strokeWidth="1.5" strokeDasharray="24 12" />
            <circle r="175" fill="none" stroke="rgba(129, 140, 248, 0.24)" strokeWidth="1.5" strokeDasharray="6 10" />
            <circle r="115" fill="none" stroke="rgba(251, 191, 36, 0.2)" strokeWidth="1" />
          </g>
          <path d="M-80,620 C320,500 580,760 980,610 C1200,530 1360,570 1520,520" fill="none" stroke="rgba(45, 212, 191, 0.22)" strokeWidth="2.5" className="poster-wave-drift" />
          <path d="M-80,680 C340,560 620,800 1020,660 C1230,585 1380,620 1520,580" fill="none" stroke="rgba(129, 140, 248, 0.18)" strokeWidth="2" className="poster-wave-drift-rev" />
        </svg>
      )}

      {posterId === 'constellation' && (
        <svg className="poster-svg-scene" viewBox="0 0 1440 900" preserveAspectRatio="xMidYMid slice">
          <g stroke="rgba(94, 234, 212, 0.22)" strokeWidth="1.4" fill="none" className="poster-drift-pan">
            <polyline points="140,210 340,140 560,260 760,150 980,290 1240,170" />
            <polyline points="210,640 430,520 670,660 910,490 1180,620" />
            <line x1="340" y1="140" x2="430" y2="520" strokeDasharray="6 8" />
            <line x1="760" y1="150" x2="670" y2="660" strokeDasharray="6 8" />
            <line x1="980" y1="290" x2="910" y2="490" strokeDasharray="6 8" />
          </g>
          <g fill="#fbbf24" className="poster-breathe">
            <circle cx="140" cy="210" r="5" />
            <circle cx="340" cy="140" r="6" />
            <circle cx="560" cy="260" r="5" />
            <circle cx="760" cy="150" r="7" />
            <circle cx="980" cy="290" r="5" />
            <circle cx="1240" cy="170" r="6" />
            <circle cx="430" cy="520" r="5" fill="#2dd4bf" />
            <circle cx="670" cy="660" r="6" fill="#2dd4bf" />
            <circle cx="910" cy="490" r="5" fill="#2dd4bf" />
          </g>
        </svg>
      )}

      {posterId === 'horizon-journey' && (
        <svg className="poster-svg-scene" viewBox="0 0 1440 900" preserveAspectRatio="xMidYMid slice">
          <path d="M0,710 Q280,580 560,670 T1120,620 T1440,660 L1440,900 L0,900 Z" fill="rgba(20, 184, 166, 0.1)" className="poster-wave-drift" />
          <path d="M0,760 Q380,650 760,740 T1440,700 L1440,900 L0,900 Z" fill="rgba(245, 158, 11, 0.09)" className="poster-wave-drift-rev" />
          <path d="M-40,340 Q420,210 880,310 T1480,220" fill="none" stroke="rgba(251, 191, 36, 0.24)" strokeWidth="2.5" className="poster-wave-drift" />
        </svg>
      )}

      {posterId === 'serene-lotus' && (
        <svg className="poster-svg-scene" viewBox="0 0 1440 900" preserveAspectRatio="xMidYMid slice">
          <g transform="translate(1120 420)" className="poster-breathe">
            <circle r="90" fill="none" stroke="rgba(45, 212, 191, 0.25)" strokeWidth="1.5" />
            <circle r="170" fill="none" stroke="rgba(45, 212, 191, 0.18)" strokeWidth="1.3" />
            <circle r="260" fill="none" stroke="rgba(16, 185, 129, 0.14)" strokeWidth="1.1" />
            <circle r="360" fill="none" stroke="rgba(45, 212, 191, 0.09)" strokeWidth="1" />
          </g>
          <path d="M-40,560 C280,470 540,650 880,540 C1150,450 1320,540 1500,490" fill="none" stroke="rgba(94, 234, 212, 0.2)" strokeWidth="2.5" className="poster-wave-drift" />
        </svg>
      )}

      {posterId === 'ascent-blueprint' && (
        <svg className="poster-svg-scene" viewBox="0 0 1440 900" preserveAspectRatio="xMidYMid slice">
          <g stroke="rgba(129, 140, 248, 0.18)" strokeWidth="1.5" fill="none" className="poster-drift-pan">
            <path d="M80,820 L480,520 L790,590 L1320,160" stroke="rgba(251, 191, 36, 0.28)" strokeWidth="2.5" />
            <polygon points="260,720 440,600 620,720 440,840" />
            <polygon points="740,420 940,290 1140,420 940,550" />
          </g>
          <circle cx="1320" cy="160" r="14" fill="rgba(251, 191, 36, 0.35)" className="poster-breathe" />
        </svg>
      )}

      {posterId === 'knowledge-prism' && (
        <svg className="poster-svg-scene" viewBox="0 0 1440 900" preserveAspectRatio="xMidYMid slice">
          <g className="poster-drift-pan">
            <polygon points="220,140 460,520 120,520" fill="rgba(56, 189, 248, 0.08)" stroke="rgba(56, 189, 248, 0.24)" strokeWidth="1.5" />
            <line x1="340" y1="330" x2="1440" y2="180" stroke="rgba(251, 191, 36, 0.22)" strokeWidth="2" />
            <line x1="340" y1="330" x2="1440" y2="380" stroke="rgba(45, 212, 191, 0.22)" strokeWidth="2" />
            <line x1="340" y1="330" x2="1440" y2="590" stroke="rgba(129, 140, 248, 0.2)" strokeWidth="2" />
          </g>
        </svg>
      )}

      {posterId === 'momentum-pulse' && (
        <svg className="poster-svg-scene" viewBox="0 0 1440 900" preserveAspectRatio="xMidYMid slice">
          <path d="M0,520 C240,390 420,640 680,470 C920,310 1140,550 1440,360" fill="none" stroke="rgba(16, 185, 129, 0.28)" strokeWidth="3" className="poster-wave-drift" />
          <path d="M0,590 C280,480 480,690 760,530 C1000,390 1190,610 1440,450" fill="none" stroke="rgba(251, 191, 36, 0.22)" strokeWidth="2" className="poster-wave-drift-rev" />
        </svg>
      )}

      {posterId === 'acoustic-aura' && (
        <svg className="poster-svg-scene" viewBox="0 0 1440 900" preserveAspectRatio="xMidYMid slice">
          <g transform="translate(720 450)" className="poster-breathe">
            <ellipse rx="480" ry="150" fill="none" stroke="rgba(16, 185, 129, 0.22)" strokeWidth="1.6" />
            <ellipse rx="360" ry="110" fill="none" stroke="rgba(45, 212, 191, 0.24)" strokeWidth="1.4" />
            <ellipse rx="230" ry="70" fill="none" stroke="rgba(110, 231, 183, 0.26)" strokeWidth="1.2" />
          </g>
          <path d="M0,450 Q180,350 360,450 T720,450 T1080,450 T1440,450" fill="none" stroke="rgba(52, 211, 153, 0.24)" strokeWidth="2.2" className="poster-wave-drift" />
        </svg>
      )}

      {posterId === 'observatory' && (
        <svg className="poster-svg-scene" viewBox="0 0 1440 900" preserveAspectRatio="xMidYMid slice">
          <g transform="translate(260 260)" className="poster-spin-slow">
            <circle r="220" fill="none" stroke="rgba(245, 158, 11, 0.2)" strokeWidth="1.4" strokeDasharray="14 10" />
            <circle r="150" fill="none" stroke="rgba(148, 163, 184, 0.2)" strokeWidth="1.2" />
          </g>
          <g transform="translate(1180 650)" className="poster-spin-slow">
            <circle r="190" fill="none" stroke="rgba(20, 184, 166, 0.2)" strokeWidth="1.4" strokeDasharray="8 12" />
          </g>
        </svg>
      )}

      {/* Drifting luminous particles */}
      <div className="poster-motes">
        {FLOATING_MOTES.map((mote, idx) => (
          <span
            key={idx}
            className="poster-mote"
            style={{
              left: mote.left,
              top: mote.top,
              width: mote.size,
              height: mote.size,
              animationDelay: mote.delay,
              animationDuration: mote.duration,
            }}
          />
        ))}
      </div>

      {/* Contrast scrim so cards & text remain crisp */}
      <div className="poster-contrast-scrim" />
    </div>
  );
}
