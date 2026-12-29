import React from 'react';
import { loadFont } from '@remotion/google-fonts/Cairo';
import { Highlight, Underline } from '@remotion/rough-notation';
import { TransitionSeries, linearTiming, springTiming } from '@remotion/transitions';
import { fade } from '@remotion/transitions/fade';
import { slide } from '@remotion/transitions/slide';
import {
  AbsoluteFill,
  Easing,
  Interactive,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import type { KnowledgeVideoProps, MotionPreset, VideoThemeId } from '../types';

const { fontFamily } = loadFont('normal', {
  weights: ['500', '700', '800', '900'],
  subsets: ['arabic', 'latin'],
});

const THEMES: Record<
  VideoThemeId,
  {
    bg: string;
    cardBg: string;
    cardBorder: string;
    text: string;
    muted: string;
    accent: string;
    accentSoft: string;
    accentText: string;
    takeawayBg: string;
  }
> = {
  emerald: {
    bg: 'linear-gradient(155deg, #07261e 0%, #145746 52%, #0a1f1a 100%)',
    cardBg: 'rgba(255, 255, 255, 0.08)',
    cardBorder: 'rgba(255, 255, 255, 0.18)',
    text: '#f8faf9',
    muted: 'rgba(240, 247, 244, 0.8)',
    accent: '#ebb94d',
    accentSoft: 'rgba(235, 185, 77, 0.28)',
    accentText: '#0a1f1a',
    takeawayBg: 'rgba(235, 185, 77, 0.15)',
  },
  midnight: {
    bg: 'linear-gradient(155deg, #090d14 0%, #182233 56%, #0c1119 100%)',
    cardBg: 'rgba(255, 255, 255, 0.06)',
    cardBorder: 'rgba(229, 173, 73, 0.32)',
    text: '#f5f5f2',
    muted: 'rgba(225, 230, 236, 0.78)',
    accent: '#e5ad49',
    accentSoft: 'rgba(229, 173, 73, 0.26)',
    accentText: '#11161d',
    takeawayBg: 'rgba(229, 173, 73, 0.15)',
  },
  parchment: {
    bg: 'linear-gradient(155deg, #faf6ec 0%, #e9dfc9 100%)',
    cardBg: 'rgba(255, 255, 255, 0.88)',
    cardBorder: 'rgba(22, 92, 75, 0.22)',
    text: '#19221f',
    muted: '#4d5b56',
    accent: '#165c4b',
    accentSoft: 'rgba(22, 92, 75, 0.18)',
    accentText: '#ffffff',
    takeawayBg: 'rgba(22, 92, 75, 0.1)',
  },
  cobalt: {
    bg: 'linear-gradient(155deg, #0a1b33 0%, #1a3f70 55%, #0a172b 100%)',
    cardBg: 'rgba(255, 255, 255, 0.08)',
    cardBorder: 'rgba(255, 255, 255, 0.2)',
    text: '#f7faff',
    muted: 'rgba(224, 236, 255, 0.82)',
    accent: '#63b3ed',
    accentSoft: 'rgba(99, 179, 237, 0.28)',
    accentText: '#0a172b',
    takeawayBg: 'rgba(99, 179, 237, 0.16)',
  },
};

export function splitArabicWords(text: string): string[] {
  return (text || '').trim().split(/\s+/).filter(Boolean);
}

const TRANSITION_1_FRAMES = 18;
const TRANSITION_2_FRAMES = 16;

export function computeVideoTimeline(
  title: string,
  body: string,
  takeaway: string,
  showTakeaway: boolean,
  fps: number,
  speedMultiplier = 1
) {
  const titleWords = splitArabicWords(title);
  const bodyWords = splitArabicWords(body);
  const takeawayWords = showTakeaway ? splitArabicWords(takeaway) : [];

  const titleFpw = Math.max(4, Math.round(6.5 / speedMultiplier));
  const bodyFpw = Math.max(4, Math.round(7 / speedMultiplier));
  const takeawayFpw = Math.max(4, Math.round(6.5 / speedMultiplier));

  const scene1Duration = Math.max(Math.round(fps * 2.5), titleWords.length * titleFpw + 42);
  const scene2Duration = Math.max(Math.round(fps * 3.5), bodyWords.length * bodyFpw + 48);
  const hasScene3 = takeawayWords.length > 0;
  const scene3Duration = hasScene3
    ? Math.max(Math.round(fps * 2.8), takeawayWords.length * takeawayFpw + 48)
    : 0;

  const totalFrames = hasScene3
    ? scene1Duration + scene2Duration + scene3Duration - TRANSITION_1_FRAMES - TRANSITION_2_FRAMES
    : scene1Duration + scene2Duration - TRANSITION_1_FRAMES;

  return {
    titleWords,
    bodyWords,
    takeawayWords,
    titleFpw,
    bodyFpw,
    takeawayFpw,
    scene1Duration,
    scene2Duration,
    scene3Duration,
    hasScene3,
    totalFrames: Math.max(fps * 5, totalFrames),
  };
}

/* ---------- Reusable Animated Subcomponents (small frame subscriptions per Remotion best practices) ---------- */

const AmbientBackdrop: React.FC<{
  theme: (typeof THEMES)[VideoThemeId];
  showProgress?: boolean;
}> = ({ theme, showProgress = true }) => {
  const frame = useCurrentFrame();
  const { durationInFrames, width, height } = useVideoConfig();

  const bgScale = interpolate(frame, [0, Math.max(1, durationInFrames)], [1, 1.07], {
    extrapolateRight: 'clamp',
  });
  const orb1X = Math.sin(frame / 32) * 48;
  const orb1Y = Math.cos(frame / 38) * 36;
  const orb2X = Math.cos(frame / 36) * 52;
  const orb2Y = Math.sin(frame / 28) * 42;
  const borderProg = interpolate(frame, [0, 32], [0, 1], {
    easing: Easing.out(Easing.cubic),
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const progressPct = interpolate(frame, [0, Math.max(1, durationInFrames - 1)], [0, 100], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const perimeter = 2 * (width + height);
  const particles = [
    { x: 0.14, y: 0.2, size: 12, speed: 0.04, phase: 0.2 },
    { x: 0.86, y: 0.16, size: 16, speed: 0.03, phase: 1.4 },
    { x: 0.2, y: 0.8, size: 10, speed: 0.05, phase: 2.3 },
    { x: 0.82, y: 0.74, size: 14, speed: 0.035, phase: 3.6 },
    { x: 0.5, y: 0.11, size: 9, speed: 0.045, phase: 4.9 },
  ];

  return (
    <AbsoluteFill style={{ background: theme.bg, overflow: 'hidden', pointerEvents: 'none' }}>
      <AbsoluteFill style={{ scale: `${bgScale}` }}>
        <div
          style={{
            position: 'absolute',
            top: -130,
            left: -110,
            width: 540,
            height: 540,
            borderRadius: '50%',
            background: theme.accent,
            opacity: 0.14,
            filter: 'blur(82px)',
            translate: `${orb1X}px ${orb1Y}px`,
          }}
        />
        <div
          style={{
            position: 'absolute',
            bottom: -150,
            right: -100,
            width: 580,
            height: 580,
            borderRadius: '50%',
            background: theme.accent,
            opacity: 0.11,
            filter: 'blur(94px)',
            translate: `${orb2X}px ${orb2Y}px`,
          }}
        />
        {particles.map((p, idx) => (
          <div
            key={idx}
            style={{
              position: 'absolute',
              left: `${p.x * 100}%`,
              top: `${p.y * 100}%`,
              width: p.size,
              height: p.size,
              borderRadius: '50%',
              background: theme.accent,
              opacity: 0.16 + Math.abs(Math.sin(frame * 0.04 + p.phase)) * 0.26,
              translate: `${Math.cos(frame * p.speed * 0.8 + p.phase) * 18}px ${Math.sin(frame * p.speed + p.phase) * 26}px`,
            }}
          />
        ))}
      </AbsoluteFill>
      <svg width={width} height={height} style={{ position: 'absolute', inset: 0, opacity: 0.28 }}>
        <rect
          x={26}
          y={26}
          width={width - 52}
          height={height - 52}
          rx={38}
          fill="none"
          stroke={theme.accent}
          strokeWidth={3}
          strokeDasharray={perimeter}
          strokeDashoffset={perimeter * (1 - borderProg)}
        />
      </svg>
      {showProgress && (
        <div
          style={{
            position: 'absolute',
            top: 44,
            left: 76,
            right: 76,
            height: 6,
            borderRadius: 999,
            background: theme.cardBorder,
            overflow: 'hidden',
          }}
        >
          <div
            style={{
              width: `${progressPct}%`,
              height: '100%',
              background: theme.accent,
              borderRadius: 999,
            }}
          />
        </div>
      )}
    </AbsoluteFill>
  );
};

const AudioWaveform: React.FC<{ accent: string; active: boolean; barCount?: number }> = ({
  accent,
  active,
  barCount = 10,
}) => {
  const frame = useCurrentFrame();
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 6, height: 34 }}>
      {Array.from({ length: barCount }).map((_, i) => {
        const wave =
          Math.abs(Math.sin(frame * 0.26 + i * 0.72)) *
          Math.abs(Math.cos(frame * 0.12 + i * 0.38));
        const h = active ? 8 + wave * 26 : 8 + Math.abs(Math.sin(frame * 0.16 + i)) * 12;
        return (
          <div
            key={i}
            style={{
              width: 6,
              height: h,
              borderRadius: 999,
              background: accent,
              opacity: active ? 0.92 : 0.45,
            }}
          />
        );
      })}
    </div>
  );
};

const WordStream: React.FC<{
  words: string[];
  startFrame: number;
  framesPerWord: number;
  preset: MotionPreset;
  accent: string;
  accentText: string;
  baseColor: string;
  isTitle?: boolean;
}> = ({
  words,
  startFrame,
  framesPerWord,
  preset,
  accent,
  accentText,
  baseColor,
  isTitle = false,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  return (
    <div dir="rtl" lang="ar" style={{ display: 'inline' }}>
      {words.map((word, idx) => {
        const wordStart = startFrame + idx * framesPerWord;
        const wordEnd = wordStart + framesPerWord;
        const localFrame = frame - wordStart;
        const isActive = frame >= wordStart && frame < wordEnd + 3;
        const hasAppeared = frame >= wordStart;

        const prog = spring({
          frame: Math.max(0, localFrame),
          fps,
          config:
            preset === 'cinematic'
              ? { damping: 20, stiffness: 130 }
              : { damping: 13, stiffness: 185 },
        });

        let opacity = hasAppeared ? interpolate(prog, [0, 1], [0, 1]) : 0;
        let translate = '0px 0px';
        let scale = '1';
        let filter = 'none';
        let background = 'transparent';
        let color = baseColor;
        let padding = '0 4px';

        if (preset === 'karaoke') {
          opacity = hasAppeared ? 1 : 0.25;
          if (isActive) {
            background = accent;
            color = accentText;
            scale = `${interpolate(prog, [0, 1], [0.92, 1.06])}`;
            padding = '2px 12px';
          }
        } else if (preset === 'cinematic') {
          const tx = hasAppeared ? interpolate(prog, [0, 1], [28, 0]) : 28;
          const blur = hasAppeared ? interpolate(prog, [0, 1], [8, 0]) : 8;
          translate = `${tx}px 0px`;
          filter = `blur(${blur}px)`;
          if (isActive && !isTitle) color = accent;
        } else if (preset === 'wave') {
          const ty = hasAppeared
            ? interpolate(prog, [0, 1], [28, 0]) + (isActive ? -4 : 0)
            : 28;
          const sc = hasAppeared ? interpolate(prog, [0, 1], [0.78, isActive ? 1.07 : 1]) : 0.78;
          translate = `0px ${ty}px`;
          scale = `${sc}`;
          if (isActive) color = accent;
        } else {
          const ty = hasAppeared ? interpolate(prog, [0, 1], [22, 0]) : 22;
          const sc = hasAppeared ? interpolate(prog, [0, 1], [0.85, isActive ? 1.05 : 1]) : 0.85;
          translate = `0px ${ty}px`;
          scale = `${sc}`;
          if (isActive) color = accent;
        }

        return (
          <React.Fragment key={`${idx}-${word}`}>
            <span
              style={{
                display: 'inline-block',
                opacity,
                translate,
                scale,
                filter,
                background,
                color,
                padding,
                borderRadius: 12,
              }}
            >
              {word}
            </span>{' '}
          </React.Fragment>
        );
      })}
    </div>
  );
};

/* ---------- Scene 1: Intro Hook & Title ---------- */
const IntroScene: React.FC<{
  categoryName: string;
  categoryEmoji: string;
  titleWords: string[];
  titleFpw: number;
  theme: (typeof THEMES)[VideoThemeId];
  motionPreset: MotionPreset;
  format: KnowledgeVideoProps['format'];
  voiceActive: boolean;
}> = ({
  categoryName,
  categoryEmoji,
  titleWords,
  titleFpw,
  theme,
  motionPreset,
  format,
  voiceActive,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const isWide = format === 'wide';
  const isSquare = format === 'square';
  const padX = isWide ? 120 : 80;

  const emblemScale = interpolate(frame, [0, 22], [0.5, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.spring({ damping: 14, stiffness: 160 }),
  });

  const lineWidth = interpolate(frame, [10, 34], [0, 180], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.out(Easing.cubic),
  });

  const underlineStart = Math.max(18, titleWords.length * titleFpw);

  return (
    <AbsoluteFill style={{ direction: 'rtl', fontFamily, color: theme.text }}>
      <AmbientBackdrop theme={theme} showProgress={false} />
      <AbsoluteFill
        style={{
          padding: `84px ${padX}px`,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          textAlign: 'center',
          gap: isWide ? 28 : 40,
        }}
      >
        <Interactive.Div
          name="شارة القسم والافتتاحية"
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 20,
            scale: `${emblemScale}`,
            opacity: interpolate(frame, [0, 14], [0, 1], {
              extrapolateLeft: 'clamp',
              extrapolateRight: 'clamp',
            }),
          }}
        >
          <div
            style={{
              width: isWide ? 112 : 132,
              height: isWide ? 112 : 132,
              borderRadius: 36,
              background: theme.cardBg,
              border: `3px solid ${theme.accent}`,
              display: 'grid',
              placeItems: 'center',
              fontSize: isWide ? 56 : 66,
            }}
          >
            {categoryEmoji}
          </div>
          <div
            style={{
              padding: '10px 30px',
              borderRadius: 999,
              background: theme.accentSoft,
              border: `2px solid ${theme.accent}`,
              color: theme.accent,
              fontSize: isWide ? 30 : 36,
              fontWeight: 800,
            }}
          >
            <Underline
              color={theme.accent}
              strokeWidth={4}
              progress={interpolate(frame, [10, 28], [0, 1], {
                extrapolateLeft: 'clamp',
                extrapolateRight: 'clamp',
              })}
            >
              {categoryName}
            </Underline>
          </div>
        </Interactive.Div>

        <div
          style={{
            width: lineWidth,
            height: 5,
            borderRadius: 999,
            background: theme.accent,
            opacity: 0.8,
          }}
        />

        <Interactive.Div
          name="عنوان المعلومة (كلمة كلمة)"
          style={{
            fontSize: isWide ? 64 : isSquare ? 58 : 72,
            fontWeight: 900,
            lineHeight: 1.45,
            maxWidth: '94%',
          }}
        >
          <Highlight
            color={theme.accentSoft}
            progress={interpolate(frame, [underlineStart, underlineStart + 18], [0, 1], {
              extrapolateLeft: 'clamp',
              extrapolateRight: 'clamp',
            })}
          >
            <WordStream
              words={titleWords}
              startFrame={10}
              framesPerWord={titleFpw}
              preset={motionPreset}
              accent={theme.accent}
              accentText={theme.accentText}
              baseColor={theme.text}
              isTitle
            />
          </Highlight>
        </Interactive.Div>

        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 16,
            marginTop: 12,
            opacity: interpolate(frame, [14, 30], [0, 1], {
              extrapolateLeft: 'clamp',
              extrapolateRight: 'clamp',
            }),
          }}
        >
          <AudioWaveform accent={theme.accent} active={voiceActive} barCount={10} />
          <span style={{ fontSize: 28, fontWeight: 800, color: theme.accent }}>📖 زاد اليوم</span>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/* ---------- Scene 2: Main Knowledge Body ---------- */
const BodyScene: React.FC<{
  categoryName: string;
  categoryEmoji: string;
  title: string;
  bodyWords: string[];
  bodyFpw: number;
  source: string;
  showSource: boolean;
  hasScene3: boolean;
  theme: (typeof THEMES)[VideoThemeId];
  motionPreset: MotionPreset;
  format: KnowledgeVideoProps['format'];
  voiceActive: boolean;
}> = ({
  categoryName,
  categoryEmoji,
  title,
  bodyWords,
  bodyFpw,
  source,
  showSource,
  hasScene3,
  theme,
  motionPreset,
  format,
  voiceActive,
}) => {
  const frame = useCurrentFrame();
  const isWide = format === 'wide';
  const isSquare = format === 'square';
  const padX = isWide ? 114 : 76;
  const padY = isWide ? 68 : isSquare ? 74 : 112;

  const cardScale = interpolate(frame, [0, 18], [0.94, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.spring({ damping: 18, stiffness: 140 }),
  });

  return (
    <AbsoluteFill style={{ direction: 'rtl', fontFamily, color: theme.text }}>
      <AmbientBackdrop theme={theme} />
      <AbsoluteFill
        style={{
          padding: `${padY}px ${padX}px`,
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
        }}
      >
        {/* Header Bar */}
        <Interactive.Div
          name="شريط القسم والموجة"
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            opacity: interpolate(frame, [0, 12], [0, 1], {
              extrapolateLeft: 'clamp',
              extrapolateRight: 'clamp',
            }),
          }}
        >
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 12,
              padding: '10px 24px',
              borderRadius: 999,
              background: theme.cardBg,
              border: `2px solid ${theme.cardBorder}`,
              fontSize: isWide ? 26 : 30,
              fontWeight: 800,
            }}
          >
            <span>{categoryEmoji}</span>
            <span>{categoryName}</span>
          </div>
          <AudioWaveform accent={theme.accent} active={voiceActive} barCount={isWide ? 14 : 10} />
        </Interactive.Div>

        {/* Knowledge Card */}
        <Interactive.Div
          name="بطاقة المعلومة (كلمة كلمة)"
          style={{
            background: theme.cardBg,
            border: `2px solid ${theme.cardBorder}`,
            borderRadius: 36,
            padding: isWide ? '38px 46px' : '48px 46px',
            scale: `${cardScale}`,
            opacity: interpolate(frame, [0, 14], [0, 1], {
              extrapolateLeft: 'clamp',
              extrapolateRight: 'clamp',
            }),
          }}
        >
          <div
            style={{
              fontSize: isWide ? 28 : 32,
              fontWeight: 800,
              color: theme.accent,
              marginBottom: 20,
            }}
          >
            {title}
          </div>
          <div
            style={{
              fontSize: isWide ? 36 : isSquare ? 36 : 45,
              fontWeight: 700,
              lineHeight: 1.85,
              color: theme.text,
            }}
          >
            <WordStream
              words={bodyWords}
              startFrame={8}
              framesPerWord={bodyFpw}
              preset={motionPreset}
              accent={theme.accent}
              accentText={theme.accentText}
              baseColor={theme.text}
            />
          </div>
        </Interactive.Div>

        {/* Footer */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            fontSize: isWide ? 24 : 26,
            color: theme.muted,
          }}
        >
          <span>{!hasScene3 && showSource && source ? `📌 ${source}` : '📖 زاد اليوم — معلومة كل يوم'}</span>
          <span style={{ color: theme.accent, fontWeight: 800 }}>#زاد_اليوم</span>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/* ---------- Scene 3: Takeaway & Outro ---------- */
const TakeawayScene: React.FC<{
  takeawayWords: string[];
  takeawayFpw: number;
  source: string;
  showSource: boolean;
  theme: (typeof THEMES)[VideoThemeId];
  motionPreset: MotionPreset;
  format: KnowledgeVideoProps['format'];
  voiceActive: boolean;
}> = ({
  takeawayWords,
  takeawayFpw,
  source,
  showSource,
  theme,
  motionPreset,
  format,
  voiceActive,
}) => {
  const frame = useCurrentFrame();
  const isWide = format === 'wide';
  const isSquare = format === 'square';
  const padX = isWide ? 116 : 80;

  return (
    <AbsoluteFill style={{ direction: 'rtl', fontFamily, color: theme.text }}>
      <AmbientBackdrop theme={theme} />
      <AbsoluteFill
        style={{
          padding: `90px ${padX}px`,
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          alignItems: 'center',
          textAlign: 'center',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          <AudioWaveform accent={theme.accent} active={voiceActive} barCount={12} />
        </div>

        <Interactive.Div
          name="الخلاصة وتطبيق اليوم"
          style={{
            width: '100%',
            background: theme.takeawayBg,
            border: `2px solid ${theme.accent}`,
            borderRadius: 36,
            padding: isWide ? '40px 48px' : '50px 44px',
            scale: `${interpolate(frame, [0, 18], [0.92, 1], {
              extrapolateLeft: 'clamp',
              extrapolateRight: 'clamp',
              easing: Easing.spring({ damping: 16, stiffness: 150 }),
            })}`,
          }}
        >
          <div
            style={{
              display: 'inline-block',
              fontSize: isWide ? 34 : 40,
              fontWeight: 900,
              color: theme.accent,
              marginBottom: 26,
            }}
          >
            <Highlight
              color={theme.accentSoft}
              progress={interpolate(frame, [6, 24], [0, 1], {
                extrapolateLeft: 'clamp',
                extrapolateRight: 'clamp',
              })}
            >
              ✨ تطبيق اليوم
            </Highlight>
          </div>

          <div
            style={{
              fontSize: isWide ? 38 : isSquare ? 38 : 48,
              fontWeight: 800,
              lineHeight: 1.75,
              color: theme.text,
            }}
          >
            <WordStream
              words={takeawayWords}
              startFrame={10}
              framesPerWord={takeawayFpw}
              preset={motionPreset}
              accent={theme.accent}
              accentText={theme.accentText}
              baseColor={theme.text}
            />
          </div>
        </Interactive.Div>

        <Interactive.Div
          name="المصدر والخاتمة"
          style={{
            width: '100%',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 10,
            opacity: interpolate(frame, [14, 30], [0, 1], {
              extrapolateLeft: 'clamp',
              extrapolateRight: 'clamp',
            }),
          }}
        >
          {showSource && source && (
            <div style={{ fontSize: isWide ? 24 : 28, color: theme.muted }}>
              📌 المصدر: {source}
            </div>
          )}
          <div style={{ fontSize: isWide ? 30 : 34, fontWeight: 900, color: theme.accent }}>
            📖 زاد اليوم • #زاد_اليوم
          </div>
        </Interactive.Div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/* ---------- Main Multi-Scene Composition with TransitionSeries ---------- */
export const KnowledgeVideo: React.FC<KnowledgeVideoProps> = ({
  categoryName,
  categoryEmoji,
  title,
  body,
  takeaway,
  source,
  themeId,
  motionPreset,
  showTakeaway,
  showSource,
  format,
  voiceActive,
}) => {
  const { fps } = useVideoConfig();
  const theme = THEMES[themeId] || THEMES.emerald;
  const tl = computeVideoTimeline(title, body, takeaway, showTakeaway, fps, 1);

  return (
    <TransitionSeries>
      <TransitionSeries.Sequence name="المشهد ١: الافتتاحية والعنوان" durationInFrames={tl.scene1Duration}>
        <IntroScene
          categoryName={categoryName}
          categoryEmoji={categoryEmoji}
          titleWords={tl.titleWords}
          titleFpw={tl.titleFpw}
          theme={theme}
          motionPreset={motionPreset}
          format={format}
          voiceActive={voiceActive}
        />
      </TransitionSeries.Sequence>

      <TransitionSeries.Transition
        presentation={slide({ direction: 'from-left' })}
        timing={springTiming({ config: { damping: 180 }, durationInFrames: TRANSITION_1_FRAMES })}
      />

      <TransitionSeries.Sequence name="المشهد ٢: المعلومة الأساسية" durationInFrames={tl.scene2Duration}>
        <BodyScene
          categoryName={categoryName}
          categoryEmoji={categoryEmoji}
          title={title}
          bodyWords={tl.bodyWords}
          bodyFpw={tl.bodyFpw}
          source={source}
          showSource={showSource}
          hasScene3={tl.hasScene3}
          theme={theme}
          motionPreset={motionPreset}
          format={format}
          voiceActive={voiceActive}
        />
      </TransitionSeries.Sequence>

      {tl.hasScene3 && (
        <>
          <TransitionSeries.Transition
            presentation={fade()}
            timing={linearTiming({ durationInFrames: TRANSITION_2_FRAMES })}
          />
          <TransitionSeries.Sequence name="المشهد ٣: تطبيق اليوم والخاتمة" durationInFrames={tl.scene3Duration}>
            <TakeawayScene
              takeawayWords={tl.takeawayWords}
              takeawayFpw={tl.takeawayFpw}
              source={source}
              showSource={showSource}
              theme={theme}
              motionPreset={motionPreset}
              format={format}
              voiceActive={voiceActive}
            />
          </TransitionSeries.Sequence>
        </>
      )}
    </TransitionSeries>
  );
};
