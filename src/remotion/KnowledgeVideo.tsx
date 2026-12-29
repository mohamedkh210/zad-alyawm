import React from 'react';
import {
  AbsoluteFill,
  Easing,
  Sequence,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import type { KnowledgeVideoProps, MotionPreset, VideoThemeId } from '../types';

const THEMES: Record<
  VideoThemeId,
  {
    bg: string;
    cardBg: string;
    cardBorder: string;
    text: string;
    muted: string;
    accent: string;
    accentText: string;
    takeawayBg: string;
  }
> = {
  emerald: {
    bg: 'linear-gradient(155deg, #092e25 0%, #165c4b 52%, #0c231e 100%)',
    cardBg: 'rgba(255, 255, 255, 0.08)',
    cardBorder: 'rgba(255, 255, 255, 0.17)',
    text: '#f8faf9',
    muted: 'rgba(240, 247, 244, 0.78)',
    accent: '#e8b954',
    accentText: '#0c231e',
    takeawayBg: 'rgba(232, 185, 84, 0.16)',
  },
  midnight: {
    bg: 'linear-gradient(155deg, #0b1017 0%, #1a2332 56%, #0d121a 100%)',
    cardBg: 'rgba(255, 255, 255, 0.06)',
    cardBorder: 'rgba(229, 173, 73, 0.3)',
    text: '#f5f5f2',
    muted: 'rgba(225, 230, 236, 0.78)',
    accent: '#e5ad49',
    accentText: '#11161d',
    takeawayBg: 'rgba(229, 173, 73, 0.16)',
  },
  parchment: {
    bg: 'linear-gradient(155deg, #f8f4ea 0%, #eae1cf 100%)',
    cardBg: 'rgba(255, 255, 255, 0.86)',
    cardBorder: 'rgba(22, 92, 75, 0.22)',
    text: '#1c2421',
    muted: '#4d5b56',
    accent: '#165c4b',
    accentText: '#ffffff',
    takeawayBg: 'rgba(22, 92, 75, 0.1)',
  },
  cobalt: {
    bg: 'linear-gradient(155deg, #0c1f3a 0%, #1b3f70 55%, #0c1a30 100%)',
    cardBg: 'rgba(255, 255, 255, 0.08)',
    cardBorder: 'rgba(255, 255, 255, 0.2)',
    text: '#f7faff',
    muted: 'rgba(224, 236, 255, 0.8)',
    accent: '#63b3ed',
    accentText: '#0c1a30',
    takeawayBg: 'rgba(99, 179, 237, 0.17)',
  },
};

export function splitArabicWords(text: string): string[] {
  return (text || '').trim().split(/\s+/).filter(Boolean);
}

/**
 * Helper to compute dynamic total frames so every word gets enough screen time
 */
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

  const titleFramesPerWord = Math.max(4, Math.round(7 / speedMultiplier));
  const bodyFramesPerWord = Math.max(4, Math.round(7.5 / speedMultiplier));
  const takeawayFramesPerWord = Math.max(4, Math.round(7 / speedMultiplier));

  const titleStart = 12;
  const titleDuration = Math.max(24, titleWords.length * titleFramesPerWord + 12);

  const bodyStart = titleStart + titleDuration;
  const bodyDuration = Math.max(36, bodyWords.length * bodyFramesPerWord + 18);

  const takeawayStart = bodyStart + bodyDuration;
  const takeawayDuration =
    takeawayWords.length > 0 ? Math.max(30, takeawayWords.length * takeawayFramesPerWord + 18) : 0;

  const footerStart = takeawayStart + Math.max(0, takeawayDuration - 12);
  const totalFrames = Math.max(fps * 5, takeawayStart + takeawayDuration + 36);

  return {
    titleWords,
    bodyWords,
    takeawayWords,
    titleFramesPerWord,
    bodyFramesPerWord,
    takeawayFramesPerWord,
    titleStart,
    bodyStart,
    takeawayStart,
    footerStart,
    totalFrames,
  };
}

interface WordStreamProps {
  words: string[];
  startFrame: number;
  framesPerWord: number;
  preset: MotionPreset;
  accent: string;
  accentText: string;
  baseColor: string;
  isTitle?: boolean;
}

const WordStream: React.FC<WordStreamProps> = ({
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
    <span style={{ display: 'inline' }}>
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
              : { damping: 13, stiffness: 180 },
        });

        let opacity = hasAppeared ? interpolate(prog, [0, 1], [0, 1]) : 0;
        let transform = 'none';
        let filter = 'none';
        let background = 'transparent';
        let color = baseColor;
        let padding = '0 4px';

        if (preset === 'karaoke') {
          opacity = hasAppeared ? 1 : 0.28;
          if (isActive) {
            background = accent;
            color = accentText;
            transform = `scale(${interpolate(prog, [0, 1], [0.92, 1.06])})`;
            padding = '2px 12px';
          } else if (hasAppeared) {
            color = baseColor;
          }
        } else if (preset === 'cinematic') {
          const tx = hasAppeared ? interpolate(prog, [0, 1], [26, 0]) : 26;
          const blur = hasAppeared ? interpolate(prog, [0, 1], [8, 0]) : 8;
          transform = `translateX(${tx}px)`;
          filter = `blur(${blur}px)`;
          if (isActive && !isTitle) {
            color = accent;
          }
        } else if (preset === 'wave') {
          const ty = hasAppeared
            ? interpolate(prog, [0, 1], [28, 0]) + (isActive ? -4 : 0)
            : 28;
          const sc = hasAppeared
            ? interpolate(prog, [0, 1], [0.78, isActive ? 1.07 : 1])
            : 0.78;
          transform = `translateY(${ty}px) scale(${sc})`;
          if (isActive) {
            color = accent;
          }
        } else {
          // kinetic pop (default)
          const ty = hasAppeared ? interpolate(prog, [0, 1], [22, 0]) : 22;
          const sc = hasAppeared
            ? interpolate(prog, [0, 1], [0.85, isActive ? 1.05 : 1])
            : 0.85;
          transform = `translateY(${ty}px) scale(${sc})`;
          if (isActive) {
            color = accent;
          }
        }

        return (
          <React.Fragment key={`${idx}-${word}`}>
            <span
              style={{
                display: 'inline-block',
                opacity,
                transform,
                filter,
                background,
                color,
                padding,
                borderRadius: 12,
                transition: 'color 0.1s ease',
                willChange: 'transform, opacity',
              }}
            >
              {word}
            </span>{' '}
          </React.Fragment>
        );
      })}
    </span>
  );
};

const AudioWaveform: React.FC<{ accent: string; active: boolean; barCount?: number }> = ({
  accent,
  active,
  barCount = 14,
}) => {
  const frame = useCurrentFrame();
  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: 6,
        height: 36,
      }}
    >
      {Array.from({ length: barCount }).map((_, i) => {
        const wave = Math.abs(Math.sin(frame * 0.24 + i * 0.75)) * Math.abs(Math.cos(frame * 0.11 + i * 0.4));
        const h = active ? 8 + wave * 28 : 8 + Math.abs(Math.sin(frame * 0.15 + i)) * 12;
        return (
          <div
            key={i}
            style={{
              width: 6,
              height: h,
              borderRadius: 999,
              background: accent,
              opacity: active ? 0.9 : 0.45,
            }}
          />
        );
      })}
    </div>
  );
};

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
  const frame = useCurrentFrame();
  const { fps, durationInFrames, width, height } = useVideoConfig();
  const theme = THEMES[themeId] || THEMES.emerald;

  const timeline = computeVideoTimeline(title, body, takeaway, showTakeaway, fps, 1);

  const isWide = format === 'wide';
  const isSquare = format === 'square';
  const padX = isWide ? 116 : 78;
  const padY = isWide ? 66 : isSquare ? 74 : 110;

  // Ken Burns slow drift on background
  const bgScale = interpolate(frame, [0, durationInFrames], [1, 1.07], {
    extrapolateRight: 'clamp',
  });
  const orb1X = Math.sin(frame / 35) * 45;
  const orb1Y = Math.cos(frame / 42) * 35;
  const orb2X = Math.cos(frame / 38) * 55;
  const orb2Y = Math.sin(frame / 30) * 40;

  // Animated border frame draw
  const borderProgress = interpolate(frame, [0, 35], [0, 1], {
    easing: Easing.out(Easing.cubic),
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const badgeSpring = spring({ frame, fps, config: { damping: 14, stiffness: 130 } });
  const cardSpring = spring({
    frame: Math.max(0, frame - (timeline.bodyStart - 8)),
    fps,
    config: { damping: 16, stiffness: 120 },
  });
  const takeawaySpring = spring({
    frame: Math.max(0, frame - (timeline.takeawayStart - 6)),
    fps,
    config: { damping: 15, stiffness: 130 },
  });
  const footerOpacity = interpolate(frame, [timeline.footerStart, timeline.footerStart + 18], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const progressPct = interpolate(frame, [0, Math.max(1, durationInFrames - 1)], [0, 100], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  // Floating particles
  const particles = [
    { x: 0.14, y: 0.22, size: 12, speed: 0.04, phase: 0.2 },
    { x: 0.86, y: 0.18, size: 16, speed: 0.03, phase: 1.4 },
    { x: 0.22, y: 0.78, size: 10, speed: 0.05, phase: 2.3 },
    { x: 0.82, y: 0.72, size: 14, speed: 0.035, phase: 3.6 },
    { x: 0.52, y: 0.12, size: 9, speed: 0.045, phase: 4.9 },
    { x: 0.45, y: 0.88, size: 11, speed: 0.038, phase: 5.7 },
  ];

  const perimeter = 2 * (width + height);

  return (
    <AbsoluteFill
      style={{
        direction: 'rtl',
        fontFamily: "'Segoe UI', 'Tahoma', 'Geeza Pro', 'Noto Naskh Arabic', system-ui, sans-serif",
        background: theme.bg,
        color: theme.text,
        overflow: 'hidden',
      }}
    >
      {/* Layer 1: Dynamic Animated Background & Particles */}
      <Sequence name="الخلفية المتحركة والجزيئات" from={0}>
        <AbsoluteFill style={{ pointerEvents: 'none', transform: `scale(${bgScale})` }}>
          <div
            style={{
              position: 'absolute',
              top: -120 + orb1Y,
              left: -100 + orb1X,
              width: 520,
              height: 520,
              borderRadius: '50%',
              background: theme.accent,
              opacity: 0.13,
              filter: 'blur(78px)',
            }}
          />
          <div
            style={{
              position: 'absolute',
              bottom: -140 + orb2Y,
              right: -90 + orb2X,
              width: 560,
              height: 560,
              borderRadius: '50%',
              background: theme.accent,
              opacity: 0.1,
              filter: 'blur(92px)',
            }}
          />
          {/* Floating ambient bokeh dots */}
          {particles.map((p, idx) => {
            const dy = Math.sin(frame * p.speed + p.phase) * 26;
            const dx = Math.cos(frame * p.speed * 0.8 + p.phase) * 18;
            const pOp = 0.15 + Math.abs(Math.sin(frame * 0.04 + p.phase)) * 0.25;
            return (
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
                  opacity: pOp,
                  transform: `translate(${dx}px, ${dy}px)`,
                }}
              />
            );
          })}
          {/* Animated SVG Decorative Frame */}
          <svg
            width={width}
            height={height}
            style={{ position: 'absolute', inset: 0, opacity: 0.28 }}
          >
            <rect
              x={26}
              y={26}
              width={width - 52}
              height={height - 52}
              rx={36}
              fill="none"
              stroke={theme.accent}
              strokeWidth={3}
              strokeDasharray={perimeter}
              strokeDashoffset={perimeter * (1 - borderProgress)}
            />
          </svg>
          {/* Top Progress Bar */}
          <div
            style={{
              position: 'absolute',
              top: 44,
              left: padX,
              right: padX,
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
        </AbsoluteFill>
      </Sequence>

      {/* Main Content Layout */}
      <AbsoluteFill
        style={{
          padding: `${padY}px ${padX}px`,
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
        }}
      >
        {/* Layer 2: Category Badge & Waveform */}
        <Sequence name="شارة القسم وموجة الصوت" from={0} layout="none">
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              opacity: badgeSpring,
              transform: `translateY(${interpolate(badgeSpring, [0, 1], [-24, 0])}px)`,
            }}
          >
            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 14,
                padding: '13px 26px',
                borderRadius: 999,
                background: theme.cardBg,
                border: `2px solid ${theme.cardBorder}`,
                fontSize: isWide ? 28 : 33,
                fontWeight: 800,
              }}
            >
              <span>{categoryEmoji}</span>
              <span>{categoryName}</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
              <AudioWaveform accent={theme.accent} active={voiceActive} barCount={isWide ? 14 : 10} />
              <div
                style={{
                  fontSize: isWide ? 26 : 29,
                  fontWeight: 800,
                  color: theme.accent,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8,
                }}
              >
                <span>📖</span>
                <span>زاد اليوم</span>
              </div>
            </div>
          </div>
        </Sequence>

        {/* Center Content */}
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            gap: isWide ? 24 : 34,
            marginTop: 'auto',
            marginBottom: 'auto',
          }}
        >
          {/* Layer 3: Title Word-by-Word */}
          <Sequence name="العنوان (كلمة كلمة)" from={timeline.titleStart} layout="none">
            <h1
              style={{
                margin: 0,
                fontSize: isWide ? 54 : isSquare ? 50 : 62,
                fontWeight: 900,
                lineHeight: 1.4,
                color: theme.text,
              }}
            >
              <WordStream
                words={timeline.titleWords}
                startFrame={timeline.titleStart}
                framesPerWord={timeline.titleFramesPerWord}
                preset={motionPreset}
                accent={theme.accent}
                accentText={theme.accentText}
                baseColor={theme.text}
                isTitle
              />
            </h1>
          </Sequence>

          {/* Layer 4: Body Word-by-Word */}
          <Sequence name="نص المعلومة (كلمة كلمة)" from={Math.max(0, timeline.bodyStart - 6)} layout="none">
            <div
              style={{
                background: theme.cardBg,
                border: `2px solid ${theme.cardBorder}`,
                borderRadius: 34,
                padding: isWide ? '30px 40px' : '38px 42px',
                fontSize: isWide ? 32 : isSquare ? 32 : 40,
                lineHeight: 1.85,
                color: theme.text,
                opacity: cardSpring,
                transform: `scale(${interpolate(cardSpring, [0, 1], [0.95, 1])})`,
              }}
            >
              <WordStream
                words={timeline.bodyWords}
                startFrame={timeline.bodyStart}
                framesPerWord={timeline.bodyFramesPerWord}
                preset={motionPreset}
                accent={theme.accent}
                accentText={theme.accentText}
                baseColor={theme.text}
              />
            </div>
          </Sequence>

          {/* Layer 5: Practical Takeaway Word-by-Word */}
          {showTakeaway && timeline.takeawayWords.length > 0 && (
            <Sequence name="الخلاصة العملية (كلمة كلمة)" from={Math.max(0, timeline.takeawayStart - 6)} layout="none">
              <div
                style={{
                  background: theme.takeawayBg,
                  borderRight: `8px solid ${theme.accent}`,
                  borderRadius: 24,
                  padding: isWide ? '22px 30px' : '28px 34px',
                  opacity: takeawaySpring,
                  transform: `translateY(${interpolate(takeawaySpring, [0, 1], [24, 0])}px)`,
                }}
              >
                <div
                  style={{
                    fontSize: isWide ? 24 : 28,
                    fontWeight: 800,
                    color: theme.accent,
                    marginBottom: 8,
                  }}
                >
                  ✨ تطبيق اليوم
                </div>
                <div
                  style={{
                    fontSize: isWide ? 27 : 33,
                    lineHeight: 1.65,
                    color: theme.text,
                  }}
                >
                  <WordStream
                    words={timeline.takeawayWords}
                    startFrame={timeline.takeawayStart}
                    framesPerWord={timeline.takeawayFramesPerWord}
                    preset={motionPreset}
                    accent={theme.accent}
                    accentText={theme.accentText}
                    baseColor={theme.text}
                  />
                </div>
              </div>
            </Sequence>
          )}
        </div>

        {/* Layer 6: Source & Footer */}
        {showSource && (
          <Sequence name="المصدر والتوقيع" from={timeline.footerStart} layout="none">
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                borderTop: `2px solid ${theme.cardBorder}`,
                paddingTop: 22,
                fontSize: isWide ? 24 : 28,
                color: theme.muted,
                opacity: footerOpacity,
              }}
            >
              <span>{source ? `📌 المصدر: ${source}` : '📌 معلومة يومية من زاد اليوم'}</span>
              <span style={{ color: theme.accent, fontWeight: 800 }}>#زاد_اليوم</span>
            </div>
          </Sequence>
        )}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
