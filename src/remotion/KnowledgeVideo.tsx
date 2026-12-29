import React from 'react';
import {
  AbsoluteFill,
  Sequence,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import type { KnowledgeVideoProps, VideoThemeId } from '../types';

const THEMES: Record<
  VideoThemeId,
  {
    bg: string;
    cardBg: string;
    cardBorder: string;
    text: string;
    muted: string;
    accent: string;
    takeawayBg: string;
  }
> = {
  emerald: {
    bg: 'linear-gradient(155deg, #0d3b30 0%, #165c4b 55%, #0f2923 100%)',
    cardBg: 'rgba(255, 255, 255, 0.08)',
    cardBorder: 'rgba(255, 255, 255, 0.16)',
    text: '#f8faf9',
    muted: 'rgba(240, 247, 244, 0.78)',
    accent: '#e8b954',
    takeawayBg: 'rgba(232, 185, 84, 0.16)',
  },
  midnight: {
    bg: 'linear-gradient(155deg, #0f1419 0%, #1c2430 60%, #10151c 100%)',
    cardBg: 'rgba(255, 255, 255, 0.06)',
    cardBorder: 'rgba(229, 173, 73, 0.28)',
    text: '#f5f5f2',
    muted: 'rgba(225, 230, 236, 0.78)',
    accent: '#e5ad49',
    takeawayBg: 'rgba(229, 173, 73, 0.15)',
  },
  parchment: {
    bg: 'linear-gradient(155deg, #f6f2e8 0%, #ece4d3 100%)',
    cardBg: 'rgba(255, 255, 255, 0.85)',
    cardBorder: 'rgba(22, 92, 75, 0.2)',
    text: '#1c2421',
    muted: '#4d5b56',
    accent: '#165c4b',
    takeawayBg: 'rgba(22, 92, 75, 0.1)',
  },
  cobalt: {
    bg: 'linear-gradient(155deg, #0f2544 0%, #1d4273 55%, #0e1e36 100%)',
    cardBg: 'rgba(255, 255, 255, 0.08)',
    cardBorder: 'rgba(255, 255, 255, 0.18)',
    text: '#f7faff',
    muted: 'rgba(224, 236, 255, 0.8)',
    accent: '#63b3ed',
    takeawayBg: 'rgba(99, 179, 237, 0.16)',
  },
};

export const KnowledgeVideo: React.FC<KnowledgeVideoProps> = ({
  categoryName,
  categoryEmoji,
  title,
  body,
  takeaway,
  source,
  themeId,
  showTakeaway,
  showSource,
  format,
}) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const theme = THEMES[themeId] || THEMES.emerald;

  const isWide = format === 'wide';
  const isSquare = format === 'square';
  const padX = isWide ? 120 : 84;
  const padY = isWide ? 72 : isSquare ? 82 : 120;

  const badgeSpring = spring({ frame, fps, config: { damping: 14, stiffness: 120 } });
  const titleSpring = spring({ frame: Math.max(0, frame - 12), fps, config: { damping: 16 } });
  const bodySpring = spring({ frame: Math.max(0, frame - 26), fps, config: { damping: 18 } });
  const takeawaySpring = spring({ frame: Math.max(0, frame - 46), fps, config: { damping: 16 } });
  const footerOpacity = interpolate(frame, [58, 76], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const progressPct = interpolate(frame, [0, durationInFrames - 1], [0, 100], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <AbsoluteFill
      style={{
        direction: 'rtl',
        fontFamily: "'Segoe UI', 'Tahoma', 'Geeza Pro', 'Noto Naskh Arabic', system-ui, sans-serif",
        background: theme.bg,
        color: theme.text,
      }}
    >
      {/* Layer 1: Decorative Background */}
      <Sequence name="الخلفية والإطار" from={0}>
        <AbsoluteFill style={{ pointerEvents: 'none' }}>
          <div
            style={{
              position: 'absolute',
              top: -120,
              left: -120,
              width: 460,
              height: 460,
              borderRadius: '50%',
              background: theme.accent,
              opacity: 0.1,
              filter: 'blur(70px)',
            }}
          />
          <div
            style={{
              position: 'absolute',
              bottom: -140,
              right: -100,
              width: 520,
              height: 520,
              borderRadius: '50%',
              background: theme.accent,
              opacity: 0.08,
              filter: 'blur(90px)',
            }}
          />
          {/* Top Progress Bar */}
          <div
            style={{
              position: 'absolute',
              top: 32,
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
        {/* Layer 2: Header & Category Badge */}
        <Sequence name="شارة القسم والعلامة" from={0} layout="none">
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
                padding: '14px 28px',
                borderRadius: 999,
                background: theme.cardBg,
                border: `2px solid ${theme.cardBorder}`,
                fontSize: isWide ? 30 : 34,
                fontWeight: 800,
              }}
            >
              <span>{categoryEmoji}</span>
              <span>{categoryName}</span>
            </div>
            <div
              style={{
                fontSize: isWide ? 28 : 30,
                fontWeight: 800,
                color: theme.accent,
                display: 'flex',
                alignItems: 'center',
                gap: 10,
              }}
            >
              <span>📖</span>
              <span>زاد اليوم</span>
            </div>
          </div>
        </Sequence>

        {/* Center Card Content */}
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            gap: isWide ? 28 : 38,
            my: 'auto',
          } as React.CSSProperties}
        >
          {/* Layer 3: Title */}
          <Sequence name="عنوان المعلومة" from={10} layout="none">
            <h1
              style={{
                margin: 0,
                fontSize: isWide ? 58 : isSquare ? 54 : 66,
                fontWeight: 900,
                lineHeight: 1.35,
                color: theme.text,
                opacity: titleSpring,
                transform: `translateY(${interpolate(titleSpring, [0, 1], [34, 0])}px)`,
              }}
            >
              {title}
            </h1>
          </Sequence>

          {/* Layer 4: Body */}
          <Sequence name="نص المعلومة" from={22} layout="none">
            <div
              style={{
                background: theme.cardBg,
                border: `2px solid ${theme.cardBorder}`,
                borderRadius: 34,
                padding: isWide ? '34px 42px' : '42px 44px',
                fontSize: isWide ? 34 : isSquare ? 34 : 42,
                lineHeight: 1.75,
                color: theme.text,
                opacity: bodySpring,
                transform: `translateY(${interpolate(bodySpring, [0, 1], [32, 0])}px)`,
              }}
            >
              {body}
            </div>
          </Sequence>

          {/* Layer 5: Practical Takeaway */}
          {showTakeaway && takeaway.trim().length > 0 && (
            <Sequence name="الخلاصة وتطبيق اليوم" from={42} layout="none">
              <div
                style={{
                  background: theme.takeawayBg,
                  borderRight: `8px solid ${theme.accent}`,
                  borderRadius: 24,
                  padding: isWide ? '24px 32px' : '30px 36px',
                  opacity: takeawaySpring,
                  transform: `translateY(${interpolate(takeawaySpring, [0, 1], [28, 0])}px)`,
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
                    fontSize: isWide ? 28 : 34,
                    lineHeight: 1.6,
                    color: theme.text,
                  }}
                >
                  {takeaway}
                </div>
              </div>
            </Sequence>
          )}
        </div>

        {/* Layer 6: Source & Footer */}
        {showSource && (
          <Sequence name="المصدر والتوقيع" from={54} layout="none">
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                borderTop: `2px solid ${theme.cardBorder}`,
                paddingTop: 24,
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
