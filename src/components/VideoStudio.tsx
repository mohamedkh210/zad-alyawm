import React, { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react';
import { Player, type PlayerRef } from '@remotion/player';
import {
  Canvas,
  getEditorSelectionItemKey,
  getEditorSequenceNodePathInfo,
  useEditorController,
  useEditorSelection,
  useEditorSequenceHover,
  type EditorLayer,
  type EditorSelectionItem,
} from '@remotion/sdk';
import { KnowledgeVideo, computeVideoTimeline } from '../remotion/KnowledgeVideo';
import type { Category, KnowledgeNote, MotionPreset, VideoFormat, VideoThemeId } from '../types';

interface VideoStudioProps {
  notes: KnowledgeNote[];
  categories: Category[];
  selectedNoteId: string | null;
  onSelectNote: (id: string) => void;
}

const FORMAT_CONFIG: Record<VideoFormat, { label: string; width: number; height: number; aspect: string }> = {
  reel: { label: '9:16 ريلز / ستوري', width: 1080, height: 1920, aspect: '9 / 16' },
  square: { label: '1:1 منشور مربع', width: 1080, height: 1080, aspect: '1 / 1' },
  wide: { label: '16:9 شاشة عرضية', width: 1920, height: 1080, aspect: '16 / 9' },
};

const THEME_OPTIONS: { id: VideoThemeId; label: string; swatch: string }[] = [
  { id: 'emerald', label: 'زمردي', swatch: '#165c4b' },
  { id: 'midnight', label: 'ليلي ذهبي', swatch: '#1c2430' },
  { id: 'parchment', label: 'ورقي دافئ', swatch: '#e8dec8' },
  { id: 'cobalt', label: 'أزرق عصري', swatch: '#1d4273' },
];

const MOTION_OPTIONS: { id: MotionPreset; label: string }[] = [
  { id: 'kinetic', label: '⚡ حركي كلمة كلمة' },
  { id: 'karaoke', label: '🎤 كاراوكي متوهج' },
  { id: 'cinematic', label: '🎞️ سينمائي انسيابي' },
  { id: 'wave', label: '🌊 موجة ونبض' },
];

const LayerRow: React.FC<{
  track: EditorLayer;
  controller: ReturnType<typeof useEditorController>;
  items: EditorSelectionItem[];
  selectedKeys: Set<string>;
}> = ({ track, controller, items, selectedKeys }) => {
  const nodePathInfo = getEditorSequenceNodePathInfo(track);
  const item: EditorSelectionItem = { type: 'sequence', nodePathInfo };
  const key = getEditorSelectionItemKey(item);
  const isSelected = selectedKeys.has(key);

  const { hovered, onPointerEnter, onPointerLeave } = useEditorSequenceHover({
    controller: controller.hover,
    nodePathInfo,
    source: 'timeline',
  });

  const label = track.sequence.displayName ?? track.sequence.type;

  return (
    <button
      type="button"
      className={`layer-row ${isSelected ? 'selected' : ''} ${hovered ? 'hovered' : ''}`}
      aria-pressed={isSelected}
      onPointerEnter={onPointerEnter}
      onPointerLeave={onPointerLeave}
      onClick={(event) => {
        const mode = event.shiftKey
          ? 'range'
          : event.metaKey || event.ctrlKey
            ? 'toggle'
            : 'replace';
        controller.selection.select({ item, mode, allSelectableItems: items });
      }}
    >
      <span className="layer-dot">{isSelected ? '◆' : hovered ? '●' : '○'}</span>
      <span className="layer-name">{label}</span>
      <span className="layer-timing">إطار {track.sequence.from}</span>
    </button>
  );
};

export const VideoStudio: React.FC<VideoStudioProps> = ({
  notes,
  categories,
  selectedNoteId,
  onSelectNote,
}) => {
  const [format, setFormat] = useState<VideoFormat>('reel');
  const [themeId, setThemeId] = useState<VideoThemeId>('emerald');
  const [motionPreset, setMotionPreset] = useState<MotionPreset>('kinetic');
  const [showTakeaway, setShowTakeaway] = useState<boolean>(true);
  const [showSource, setShowSource] = useState<boolean>(true);

  // Arabic Voiceover state
  const [voiceEnabled, setVoiceEnabled] = useState<boolean>(true);
  const [voiceRate, setVoiceRate] = useState<number>(1.0);
  const [arabicVoices, setArabicVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [selectedVoiceURI, setSelectedVoiceURI] = useState<string>('');
  const [isSpeaking, setIsSpeaking] = useState<boolean>(false);

  const playerRef = useRef<PlayerRef>(null);

  const controller = useEditorController();
  const tracks = useSyncExternalStore(
    controller.layers.subscribe,
    controller.layers.getSnapshot,
    controller.layers.getSnapshot
  );
  const selection = useEditorSelection(controller.selection);

  const items = useMemo<EditorSelectionItem[]>(
    () =>
      tracks.map((track) => ({
        type: 'sequence' as const,
        nodePathInfo: getEditorSequenceNodePathInfo(track),
      })),
    [tracks]
  );

  const selectedKeys = useMemo(
    () => new Set(selection.selectedItems.map(getEditorSelectionItemKey)),
    [selection.selectedItems]
  );

  const activeNote = useMemo(() => {
    if (selectedNoteId) {
      const found = notes.find((n) => n.id === selectedNoteId);
      if (found) return found;
    }
    return notes[0] ?? null;
  }, [notes, selectedNoteId]);

  const activeCategory = useMemo(() => {
    if (!activeNote) return { id: 'other', name: 'عام', emoji: '💡', color: '#165c4b' };
    return (
      categories.find((c) => c.id === activeNote.categoryId) ?? {
        id: 'other',
        name: 'عام',
        emoji: '💡',
        color: '#165c4b',
      }
    );
  }, [activeNote, categories]);

  // Discover Arabic voices on the user's device
  useEffect(() => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    const loadVoices = () => {
      const all = window.speechSynthesis.getVoices();
      const ar = all.filter((v) => v.lang.toLowerCase().startsWith('ar'));
      setArabicVoices(ar);
      if (ar.length > 0 && !selectedVoiceURI) {
        const preferred =
          ar.find((v) => v.lang.toLowerCase().includes('eg')) ||
          ar.find((v) => v.lang.toLowerCase().includes('sa')) ||
          ar[0];
        if (preferred) setSelectedVoiceURI(preferred.voiceURI);
      }
    };
    loadVoices();
    window.speechSynthesis.addEventListener?.('voiceschanged', loadVoices);
    return () => {
      window.speechSynthesis.removeEventListener?.('voiceschanged', loadVoices);
      window.speechSynthesis.cancel();
    };
  }, [selectedVoiceURI]);

  const stopVoice = useCallback(() => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setIsSpeaking(false);
  }, []);

  const speakCurrentNote = useCallback(() => {
    if (!activeNote || typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();

    const parts = [activeNote.title, activeNote.body];
    if (showTakeaway && activeNote.takeaway) {
      parts.push(`تطبيق اليوم: ${activeNote.takeaway}`);
    }
    const fullText = parts.join('. ');

    const utterance = new SpeechSynthesisUtterance(fullText);
    utterance.lang = 'ar-EG';
    utterance.rate = voiceRate;
    utterance.pitch = 1.0;

    if (selectedVoiceURI) {
      const chosen = arabicVoices.find((v) => v.voiceURI === selectedVoiceURI);
      if (chosen) {
        utterance.voice = chosen;
        utterance.lang = chosen.lang;
      }
    }

    utterance.onstart = () => setIsSpeaking(true);
    utterance.onend = () => setIsSpeaking(false);
    utterance.onerror = () => setIsSpeaking(false);

    window.speechSynthesis.speak(utterance);
  }, [activeNote, showTakeaway, voiceRate, selectedVoiceURI, arabicVoices]);

  // Stop voice when switching note
  useEffect(() => {
    stopVoice();
  }, [activeNote?.id, stopVoice]);

  // Sync voice with Player pause / end events
  useEffect(() => {
    const p = playerRef.current;
    if (!p) return;
    const onPause = () => stopVoice();
    const onEnded = () => stopVoice();
    p.addEventListener('pause', onPause);
    p.addEventListener('ended', onEnded);
    return () => {
      p.removeEventListener('pause', onPause);
      p.removeEventListener('ended', onEnded);
    };
  }, [stopVoice, activeNote?.id, format]);

  const handlePlayWithVoice = () => {
    if (playerRef.current) {
      playerRef.current.seekTo(0);
      playerRef.current.play();
    }
    if (voiceEnabled) {
      speakCurrentNote();
    }
  };

  const handleStopAll = () => {
    playerRef.current?.pause();
    stopVoice();
  };

  const dim = FORMAT_CONFIG[format];
  const fps = 30;
  const durationInFrames = useMemo(() => {
    if (!activeNote) return fps * 7;
    return computeVideoTimeline(
      activeNote.title,
      activeNote.body,
      activeNote.takeaway ?? '',
      showTakeaway,
      fps,
      1
    ).totalFrames;
  }, [activeNote, showTakeaway]);

  if (!activeNote) {
    return (
      <div className="done-card">
        <div className="done-icon">🎬</div>
        <h2>لا توجد معلومات بعد</h2>
        <p>أضف أول معلومة في «زاد اليوم» لتحويلها فوراً إلى فيديو قصير.</p>
      </div>
    );
  }

  const speechSupported = typeof window !== 'undefined' && 'speechSynthesis' in window;

  return (
    <div className="studio-wrap">
      <div className="studio-header-card">
        <div className="studio-header-top">
          <div>
            <h2 className="studio-title">🎬 استوديو فيديو المعلومة</h2>
            <p className="studio-sub">
              حركة كلمة كلمة + صوت عربي + طبقات <code>@remotion/sdk</code>
            </p>
          </div>
        </div>

        <div className="field" style={{ marginBottom: 10 }}>
          <label htmlFor="studioNoteSelect">اختر المعلومة لتحويلها لفيديو</label>
          <select
            id="studioNoteSelect"
            value={activeNote.id}
            onChange={(e) => onSelectNote(e.target.value)}
          >
            {notes.map((n) => {
              const c = categories.find((x) => x.id === n.categoryId);
              return (
                <option key={n.id} value={n.id}>
                  {c?.emoji ?? '💡'} {n.title}
                </option>
              );
            })}
          </select>
        </div>

        {/* Play with Arabic Voice CTA */}
        <div className="voice-play-bar">
          <button
            type="button"
            className="btn-primary voice-main-btn"
            onClick={handlePlayWithVoice}
          >
            <span>{isSpeaking ? '🔊 جارٍ القراءة...' : '▶️ تشغيل الفيديو بالصوت العربي'}</span>
          </button>
          <button
            type="button"
            className="btn-outline"
            onClick={handleStopAll}
            title="إيقاف"
          >
            ⏹️ إيقاف
          </button>
        </div>

        {/* Motion Presets */}
        <div className="studio-section-label">نمط الحركة (Motion)</div>
        <div className="studio-control-row">
          {MOTION_OPTIONS.map((m) => (
            <button
              key={m.id}
              type="button"
              className={`studio-pill ${motionPreset === m.id ? 'active' : ''}`}
              onClick={() => setMotionPreset(m.id)}
            >
              {m.label}
            </button>
          ))}
        </div>

        {/* Format Switcher */}
        <div className="studio-section-label">مقاس الفيديو</div>
        <div className="studio-control-row">
          {(Object.keys(FORMAT_CONFIG) as VideoFormat[]).map((f) => (
            <button
              key={f}
              type="button"
              className={`studio-pill ${format === f ? 'active' : ''}`}
              onClick={() => setFormat(f)}
            >
              {FORMAT_CONFIG[f].label}
            </button>
          ))}
        </div>

        {/* Theme Switcher */}
        <div className="studio-section-label">ألوان القالب</div>
        <div className="studio-theme-row">
          {THEME_OPTIONS.map((t) => (
            <button
              key={t.id}
              type="button"
              className={`theme-chip ${themeId === t.id ? 'active' : ''}`}
              onClick={() => setThemeId(t.id)}
            >
              <span className="theme-swatch" style={{ background: t.swatch }} />
              <span>{t.label}</span>
            </button>
          ))}
        </div>

        {/* Voice & Visibility Controls */}
        <div className="studio-toggles">
          {speechSupported && (
            <label className="toggle-label">
              <input
                type="checkbox"
                checked={voiceEnabled}
                onChange={(e) => {
                  setVoiceEnabled(e.target.checked);
                  if (!e.target.checked) stopVoice();
                }}
              />
              <span>🔊 صوت عربي</span>
            </label>
          )}
          <label className="toggle-label">
            <input
              type="checkbox"
              checked={showTakeaway}
              onChange={(e) => setShowTakeaway(e.target.checked)}
            />
            <span>الخلاصة</span>
          </label>
          <label className="toggle-label">
            <input
              type="checkbox"
              checked={showSource}
              onChange={(e) => setShowSource(e.target.checked)}
            />
            <span>المصدر</span>
          </label>
          {speechSupported && (
            <select
              aria-label="سرعة الصوت"
              className="duration-select"
              value={voiceRate}
              onChange={(e) => setVoiceRate(Number(e.target.value))}
            >
              <option value={0.85}>صوت بطيء (0.85x)</option>
              <option value={1}>صوت عادي (1x)</option>
              <option value={1.15}>صوت سريع (1.15x)</option>
            </select>
          )}
        </div>

        {arabicVoices.length > 1 && (
          <div className="field" style={{ marginTop: 10, marginBottom: 0 }}>
            <label htmlFor="arabicVoiceSelect">اختر الصوت العربي المتاح على جهازك</label>
            <select
              id="arabicVoiceSelect"
              value={selectedVoiceURI}
              onChange={(e) => setSelectedVoiceURI(e.target.value)}
            >
              {arabicVoices.map((v) => (
                <option key={v.voiceURI} value={v.voiceURI}>
                  {v.name} ({v.lang})
                </option>
              ))}
            </select>
          </div>
        )}
      </div>

      {/* Remotion SDK Canvas + Player */}
      <div className="canvas-stage">
        <div
          className={`canvas-frame format-${format}`}
          style={{ aspectRatio: dim.aspect }}
        >
          <Canvas controller={controller}>
            <Player
              ref={playerRef}
              component={KnowledgeVideo}
              inputProps={{
                categoryName: activeCategory.name,
                categoryEmoji: activeCategory.emoji,
                categoryColor: activeCategory.color,
                title: activeNote.title,
                body: activeNote.body,
                takeaway: activeNote.takeaway ?? '',
                source: activeNote.source ?? '',
                themeId,
                motionPreset,
                showTakeaway,
                showSource,
                format,
                voiceActive: isSpeaking,
              }}
              compositionWidth={dim.width}
              compositionHeight={dim.height}
              durationInFrames={durationInFrames}
              fps={fps}
              controls
              loop={false}
              style={{ width: '100%', height: '100%' }}
            />
          </Canvas>
        </div>
      </div>

      {/* Synchronized Layers Panel from @remotion/sdk */}
      <div className="layers-card">
        <div className="layers-head">
          <h3>طبقات الفيديو (Layers)</h3>
          <span>
            {tracks.length} طبقات • المحدد: {selectedKeys.size}
          </span>
        </div>
        <p className="layers-hint">
          اضغط أو مرّر على أي طبقة لتحديدها ومزامنتها مباشرة على الـ Canvas.
        </p>
        <div className="layers-list">
          {tracks.length === 0 ? (
            <div className="layers-empty">جارٍ تحميل طبقات الفيديو...</div>
          ) : (
            tracks.map((track) => (
              <LayerRow
                key={track.sequence.id}
                track={track}
                controller={controller}
                items={items}
                selectedKeys={selectedKeys}
              />
            ))
          )}
        </div>
      </div>
    </div>
  );
};
