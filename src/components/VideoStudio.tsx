import React, { useMemo, useState, useSyncExternalStore } from 'react';
import { Player } from '@remotion/player';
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
import { KnowledgeVideo } from '../remotion/KnowledgeVideo';
import type { Category, KnowledgeNote, VideoFormat, VideoThemeId } from '../types';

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
      <span className="layer-timing">
        إطار {track.sequence.from}
      </span>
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
  const [durationSec, setDurationSec] = useState<number>(7);
  const [showTakeaway, setShowTakeaway] = useState<boolean>(true);
  const [showSource, setShowSource] = useState<boolean>(true);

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

  const dim = FORMAT_CONFIG[format];
  const fps = 30;
  const durationInFrames = durationSec * fps;

  if (!activeNote) {
    return (
      <div className="done-card">
        <div className="done-icon">🎬</div>
        <h2>لا توجد معلومات بعد</h2>
        <p>أضف أول معلومة في «زاد اليوم» لتحويلها فوراً إلى فيديو قصير.</p>
      </div>
    );
  }

  return (
    <div className="studio-wrap">
      <div className="studio-header-card">
        <div className="studio-header-top">
          <div>
            <h2 className="studio-title">🎬 استوديو فيديو المعلومة</h2>
            <p className="studio-sub">
              معاينة حية وتحديد الطبقات عبر <code>@remotion/sdk</code>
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

        {/* Format Switcher */}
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

        {/* Toggles & Duration */}
        <div className="studio-toggles">
          <label className="toggle-label">
            <input
              type="checkbox"
              checked={showTakeaway}
              onChange={(e) => setShowTakeaway(e.target.checked)}
            />
            <span>إظهار الخلاصة</span>
          </label>
          <label className="toggle-label">
            <input
              type="checkbox"
              checked={showSource}
              onChange={(e) => setShowSource(e.target.checked)}
            />
            <span>إظهار المصدر</span>
          </label>
          <select
            aria-label="مدة الفيديو"
            className="duration-select"
            value={durationSec}
            onChange={(e) => setDurationSec(Number(e.target.value))}
          >
            <option value={5}>5 ثوانٍ</option>
            <option value={7}>7 ثوانٍ</option>
            <option value={10}>10 ثوانٍ</option>
          </select>
        </div>
      </div>

      {/* Remotion SDK Canvas + Player */}
      <div className="canvas-stage">
        <div
          className={`canvas-frame format-${format}`}
          style={{ aspectRatio: dim.aspect }}
        >
          <Canvas controller={controller}>
            <Player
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
                showTakeaway,
                showSource,
                format,
              }}
              compositionWidth={dim.width}
              compositionHeight={dim.height}
              durationInFrames={durationInFrames}
              fps={fps}
              controls
              loop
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
