import React, { useEffect, useMemo, useRef, useState } from 'react';
import { VideoStudio } from './components/VideoStudio';
import {
  STORAGE_KEY,
  formatArabicDate,
  loadState,
  todayStr,
} from './data/seed';
import type { AppState, Category, KnowledgeNote } from './types';

type TabView = 'today' | 'library' | 'studio' | 'settings';
type LibraryFilter = 'all' | 'user' | 'due' | 'fav';

export const App: React.FC = () => {
  const [state, setState] = useState<AppState>(() => loadState());
  const [activeView, setActiveView] = useState<TabView>('today');
  const [selectedCategoryId, setSelectedCategoryId] = useState<string | null>(null);
  const [activeFilter, setActiveFilter] = useState<LibraryFilter>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [extraExploreNoteId, setExtraExploreNoteId] = useState<string | null>(null);
  const [studioNoteId, setStudioNoteId] = useState<string | null>(null);
  const [customNextDate, setCustomNextDate] = useState<string>(() => todayStr(14));
  const [toast, setToast] = useState<string | null>(null);

  // Note modal state
  const [noteModalOpen, setNoteModalOpen] = useState(false);
  const [editingNote, setEditingNote] = useState<KnowledgeNote | null>(null);
  const [formCategory, setFormCategory] = useState('work');
  const [formTitle, setFormTitle] = useState('');
  const [formBody, setFormBody] = useState('');
  const [formTakeaway, setFormTakeaway] = useState('');
  const [formSource, setFormSource] = useState('');
  const [formDueDate, setFormDueDate] = useState(() => todayStr(1));
  const [formDaysChip, setFormDaysChip] = useState<number | null>(1);

  // Category modal state
  const [catModalOpen, setCatModalOpen] = useState(false);
  const [newCatName, setNewCatName] = useState('');
  const [newCatEmoji, setNewCatEmoji] = useState('💡');
  const [newCatColor, setNewCatColor] = useState('#165c4b');

  const importInputRef = useRef<HTMLInputElement | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore storage quota errors
    }
  }, [state]);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', state.settings.theme);
  }, [state.settings.theme]);

  const showToast = (msg: string) => {
    setToast(msg);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToast(null), 2600);
  };

  const getCategory = (id: string): Category =>
    state.categories.find((c) => c.id === id) ?? {
      id: 'other',
      name: 'عام',
      emoji: '💡',
      color: '#165c4b',
    };

  const today = todayStr(0);

  const dueNotes = useMemo(() => {
    return state.notes
      .filter((n) => !n.nextReviewDate || n.nextReviewDate <= today)
      .sort((a, b) => {
        if (a.isUserAdded !== b.isUserAdded) return a.isUserAdded ? -1 : 1;
        return (a.nextReviewDate || '').localeCompare(b.nextReviewDate || '');
      });
  }, [state.notes, today]);

  const activeDailyNote = useMemo(() => {
    if (dueNotes[0]) return dueNotes[0];
    if (extraExploreNoteId) {
      return state.notes.find((n) => n.id === extraExploreNoteId) ?? null;
    }
    return null;
  }, [dueNotes, extraExploreNoteId, state.notes]);

  const upcomingNotes = useMemo(
    () =>
      state.notes
        .filter((n) => n.nextReviewDate && n.nextReviewDate > today)
        .sort((a, b) => a.nextReviewDate.localeCompare(b.nextReviewDate))
        .slice(0, 5),
    [state.notes, today]
  );

  const filteredNotes = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return state.notes.filter((n) => {
      if (selectedCategoryId && n.categoryId !== selectedCategoryId) return false;
      if (activeFilter === 'user' && !n.isUserAdded) return false;
      if (activeFilter === 'due' && n.nextReviewDate > today) return false;
      if (activeFilter === 'fav' && !n.favorite) return false;
      if (q) {
        const hay = `${n.title} ${n.body} ${n.takeaway ?? ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [state.notes, selectedCategoryId, activeFilter, searchQuery, today]);

  const openNoteModal = (note: KnowledgeNote | null) => {
    setEditingNote(note);
    setFormCategory(note ? note.categoryId : selectedCategoryId || state.categories[0]?.id || 'work');
    setFormTitle(note ? note.title : '');
    setFormBody(note ? note.body : '');
    setFormTakeaway(note?.takeaway ?? '');
    setFormSource(note?.source ?? '');
    setFormDueDate(note ? note.nextReviewDate : todayStr(1));
    setFormDaysChip(note ? null : 1);
    setNoteModalOpen(true);
  };

  const handleSaveNote = (e: React.FormEvent) => {
    e.preventDefault();
    const title = formTitle.trim();
    const body = formBody.trim();
    if (!title || !body) return;

    if (editingNote) {
      setState((prev) => ({
        ...prev,
        notes: prev.notes.map((n) =>
          n.id === editingNote.id
            ? {
                ...n,
                categoryId: formCategory,
                title,
                body,
                takeaway: formTakeaway.trim(),
                source: formSource.trim(),
                nextReviewDate: formDueDate || todayStr(1),
              }
            : n
        ),
      }));
      showToast('تم تحديث المعلومة ✓');
    } else {
      const created: KnowledgeNote = {
        id: `user-${Date.now()}`,
        categoryId: formCategory,
        title,
        body,
        takeaway: formTakeaway.trim(),
        source: formSource.trim(),
        isUserAdded: true,
        favorite: false,
        reviewCount: 0,
        intervalDays: 1,
        nextReviewDate: formDueDate || todayStr(1),
        createdAt: today,
      };
      setState((prev) => ({ ...prev, notes: [created, ...prev.notes] }));
      showToast(`تمت الإضافة — ستظهر ${formatArabicDate(created.nextReviewDate)} ✓`);
    }
    setNoteModalOpen(false);
  };

  const handleCompleteReview = (noteId: string, days: number | null, explicitDate?: string) => {
    const nextDate = explicitDate || todayStr(days ?? 1);
    setState((prev) => {
      const yesterday = todayStr(-1);
      const streak =
        prev.stats.lastActiveDate !== today
          ? prev.stats.lastActiveDate === yesterday
            ? prev.stats.streak + 1
            : 1
          : prev.stats.streak;

      return {
        ...prev,
        notes: prev.notes.map((n) =>
          n.id === noteId
            ? {
                ...n,
                reviewCount: (n.reviewCount || 0) + 1,
                intervalDays: days ?? n.intervalDays ?? 1,
                nextReviewDate: nextDate,
              }
            : n
        ),
        stats: {
          streak,
          lastActiveDate: today,
          totalReviews: (prev.stats.totalReviews || 0) + 1,
          reviewedTodayDate: today,
          reviewedTodayCount: (prev.stats.reviewedTodayCount || 0) + 1,
        },
      };
    });
    setExtraExploreNoteId(null);
    showToast(`تمت الجدولة: ${formatArabicDate(nextDate)} ✓`);
  };

  const handleToggleFavorite = (noteId: string) => {
    let nextFav = false;
    setState((prev) => ({
      ...prev,
      notes: prev.notes.map((n) => {
        if (n.id !== noteId) return n;
        nextFav = !n.favorite;
        return { ...n, favorite: nextFav };
      }),
    }));
    showToast(nextFav ? 'تمت الإضافة للمفضلة ⭐' : 'تمت الإزالة من المفضلة');
  };

  const handleDeleteNote = (noteId: string) => {
    if (!window.confirm('هل تريد حذف هذه المعلومة نهائياً؟')) return;
    setState((prev) => ({
      ...prev,
      notes: prev.notes.filter((n) => n.id !== noteId),
    }));
    showToast('تم حذف المعلومة');
  };

  const handleAddCategory = (e: React.FormEvent) => {
    e.preventDefault();
    const name = newCatName.trim();
    if (!name) return;
    setState((prev) => ({
      ...prev,
      categories: [
        ...prev.categories,
        { id: `cat-${Date.now()}`, name, emoji: newCatEmoji.trim() || '📌', color: newCatColor },
      ],
    }));
    setNewCatName('');
    setNewCatEmoji('💡');
    setCatModalOpen(false);
    showToast(`تمت إضافة قسم "${name}" ✓`);
  };

  const openInStudio = (noteId: string) => {
    setStudioNoteId(noteId);
    setActiveView('studio');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDownloadIcs = () => {
    const [hh, mm] = (state.settings.reminderTime || '09:00').split(':');
    const now = new Date();
    const pad = (n: number) => String(n).padStart(2, '0');
    const dp = `${now.getFullYear()}${pad(now.getMonth() + 1)}${pad(now.getDate())}`;
    const ics = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//ZadAlYawm//DailyKnowledge//AR',
      'BEGIN:VEVENT',
      `DTSTART:${dp}T${hh}${mm}00`,
      'RRULE:FREQ=DAILY',
      'SUMMARY:📖 زاد اليوم — معلومة اليوم',
      'DESCRIPTION:افتح تطبيق زاد اليوم لقراءة معلومتك اليومية ومراجعة معلوماتك المجدولة.',
      'BEGIN:VALARM',
      'TRIGGER:-PT0M',
      'ACTION:DISPLAY',
      'DESCRIPTION:حان موعد معلومة اليوم في زاد اليوم',
      'END:VALARM',
      'END:VEVENT',
      'END:VCALENDAR',
    ].join('\r\n');
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([ics], { type: 'text/calendar;charset=utf-8' }));
    a.download = 'zad-alyawm-reminder.ics';
    a.click();
    showToast('تم تحميل ملف التذكير للتقويم 📅');
  };

  const handleExportJson = () => {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(
      new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' })
    );
    a.download = `zad-alyawm-backup-${today}.json`;
    a.click();
    showToast('تم حفظ النسخة الاحتياطية ✓');
  };

  const handleImportJson = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const imported = JSON.parse(String(reader.result)) as AppState;
        if (!Array.isArray(imported.notes) || !Array.isArray(imported.categories)) {
          throw new Error('invalid');
        }
        setState(imported);
        showToast('تمت استعادة النسخة الاحتياطية بنجاح ✓');
      } catch {
        showToast('ملف النسخة الاحتياطية غير صالح');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const goal = state.settings.dailyGoal || 3;
  const doneToday = state.stats.reviewedTodayCount || 0;
  const progressPct = Math.min(100, Math.round((doneToday / goal) * 100));
  const userAddedCount = state.notes.filter((n) => n.isUserAdded).length;
  const masteredCount = state.notes.filter((n) => (n.intervalDays || 0) >= 30).length;

  const formattedToday = new Date().toLocaleDateString('ar-EG', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  });

  return (
    <>
      <header className="topbar">
        <div className="topbar-inner">
          <div className="brand">
            <div className="brand-logo" aria-hidden="true">📖</div>
            <div>
              <h1 className="brand-title">زاد اليوم</h1>
              <div className="brand-sub">{formattedToday}</div>
            </div>
          </div>
          <div className="topbar-actions">
            <div className="streak-pill" title="أيام الالتزام المتتالية">
              <span>🔥</span>
              <span>{state.stats.streak || 0}</span>
              <span>يوم</span>
            </div>
            <button
              type="button"
              className="icon-btn"
              title="تبديل الوضع الليلي"
              onClick={() =>
                setState((prev) => ({
                  ...prev,
                  settings: {
                    ...prev.settings,
                    theme: prev.settings.theme === 'dark' ? 'light' : 'dark',
                  },
                }))
              }
            >
              {state.settings.theme === 'dark' ? '☀️' : '🌙'}
            </button>
          </div>
        </div>
      </header>

      <main className="app-shell">
        {/* VIEW 1: TODAY */}
        {activeView === 'today' && (
          <section>
            <div className="daily-progress">
              <div className="progress-top">
                <span>
                  هدف اليوم: <strong>{doneToday} / {goal}</strong> معلومات
                </span>
                <span>المستحق اليوم: {dueNotes.length}</span>
              </div>
              <div className="progress-track">
                <div className="progress-fill" style={{ width: `${progressPct}%` }} />
              </div>
            </div>

            {activeDailyNote ? (
              (() => {
                const cat = getCategory(activeDailyNote.categoryId);
                return (
                  <article className="focus-card">
                    <div className="card-meta">
                      <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                        <span
                          className="cat-chip"
                          style={{ background: `${cat.color}1a`, color: cat.color }}
                        >
                          <span>{cat.emoji}</span>
                          <span>{cat.name}</span>
                        </span>
                        {activeDailyNote.isUserAdded && (
                          <span className="user-badge">إضافتك الخاصة</span>
                        )}
                      </div>
                      <div className="card-tools">
                        <button
                          type="button"
                          className={`mini-btn ${activeDailyNote.favorite ? 'fav-active' : ''}`}
                          onClick={() => handleToggleFavorite(activeDailyNote.id)}
                          title="المفضلة"
                        >
                          {activeDailyNote.favorite ? '⭐' : '☆'}
                        </button>
                        <button
                          type="button"
                          className="mini-btn"
                          onClick={() => openNoteModal(activeDailyNote)}
                          title="تعديل"
                        >
                          ✏️
                        </button>
                      </div>
                    </div>

                    <h2 className="card-title">{activeDailyNote.title}</h2>
                    <p className="card-body">{activeDailyNote.body}</p>

                    {activeDailyNote.takeaway && (
                      <div className="takeaway-box">
                        <span className="takeaway-label">✨ الخلاصة وتطبيق اليوم</span>
                        {activeDailyNote.takeaway}
                      </div>
                    )}

                    {activeDailyNote.source && (
                      <div className="card-source">📌 المصدر: {activeDailyNote.source}</div>
                    )}

                    <button
                      type="button"
                      className="video-cta-btn"
                      onClick={() => openInStudio(activeDailyNote.id)}
                    >
                      <span>🎬</span>
                      <span>حوّل هذه المعلومة إلى فيديو قصير في الاستوديو</span>
                    </button>

                    <div className="srs-section">
                      <div className="srs-prompt">
                        <span>متى تحب أن تظهر لك مجدداً؟</span>
                        <span>مرات المراجعة: {activeDailyNote.reviewCount || 0}</span>
                      </div>
                      <div className="srs-grid">
                        <button
                          type="button"
                          className="srs-btn"
                          onClick={() => handleCompleteReview(activeDailyNote.id, 1)}
                        >
                          <span className="srs-main">🔁 أعدها غداً</span>
                          <span className="srs-sub">بعد 1 يوم</span>
                        </button>
                        <button
                          type="button"
                          className="srs-btn"
                          onClick={() => handleCompleteReview(activeDailyNote.id, 3)}
                        >
                          <span className="srs-main">👍 جيدة</span>
                          <span className="srs-sub">بعد 3 أيام</span>
                        </button>
                        <button
                          type="button"
                          className="srs-btn"
                          onClick={() => handleCompleteReview(activeDailyNote.id, 7)}
                        >
                          <span className="srs-main">💡 ثابتة</span>
                          <span className="srs-sub">بعد أسبوع</span>
                        </button>
                        <button
                          type="button"
                          className="srs-btn primary-srs"
                          onClick={() => handleCompleteReview(activeDailyNote.id, 30)}
                        >
                          <span className="srs-main">✅ أتقنتها</span>
                          <span className="srs-sub">بعد شهر</span>
                        </button>
                      </div>
                      <div className="custom-reschedule">
                        <input
                          type="date"
                          min={todayStr(1)}
                          value={customNextDate}
                          onChange={(e) => setCustomNextDate(e.target.value)}
                          aria-label="تاريخ مخصص"
                        />
                        <button
                          type="button"
                          className="btn-outline"
                          onClick={() =>
                            handleCompleteReview(activeDailyNote.id, null, customNextDate)
                          }
                        >
                          تحديد الموعد
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })()
            ) : (
              <div className="done-card">
                <div className="done-icon">🎉</div>
                <h2>أحسنت! أتممت مراجعة اليوم</h2>
                <p>ستظهر لك معلومات جديدة ومراجعات مجدولة تلقائياً غداً.</p>
                <div className="done-actions">
                  <button
                    type="button"
                    className="btn-primary"
                    onClick={() => {
                      const pick = state.notes[Math.floor(Math.random() * state.notes.length)];
                      if (pick) setExtraExploreNoteId(pick.id);
                    }}
                  >
                    ✨ اقرأ معلومة إضافية الآن
                  </button>
                  <button
                    type="button"
                    className="btn-outline"
                    onClick={() => openNoteModal(null)}
                  >
                    ＋ أضف معلومة جديدة
                  </button>
                </div>
              </div>
            )}

            <div className="section-head">
              <h3>المجدولة قريباً</h3>
              <span>تظهر تلقائياً في موعدها</span>
            </div>
            <div className="upcoming-list">
              {upcomingNotes.map((n) => {
                const cat = getCategory(n.categoryId);
                return (
                  <button
                    key={n.id}
                    type="button"
                    className="upcoming-item"
                    onClick={() => {
                      setExtraExploreNoteId(n.id);
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                  >
                    <div>
                      <div className="upcoming-title">{n.title}</div>
                      <div className="upcoming-meta">
                        {cat.emoji} {cat.name} {n.isUserAdded ? '• إضافتك' : ''}
                      </div>
                    </div>
                    <span className="due-pill">{formatArabicDate(n.nextReviewDate)}</span>
                  </button>
                );
              })}
            </div>
          </section>
        )}

        {/* VIEW 2: LIBRARY */}
        {activeView === 'library' && (
          <section>
            <div className="section-head" style={{ marginTop: 10 }}>
              <h3>الأقسام المعرفية</h3>
              <button type="button" className="text-btn" onClick={() => setCatModalOpen(true)}>
                + قسم جديد
              </button>
            </div>
            <div className="cat-grid">
              {state.categories.map((cat) => {
                const items = state.notes.filter((n) => n.categoryId === cat.id);
                const due = items.filter((n) => !n.nextReviewDate || n.nextReviewDate <= today).length;
                const isSelected = selectedCategoryId === cat.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    className="cat-card"
                    style={
                      isSelected
                        ? { borderColor: cat.color, background: `${cat.color}10` }
                        : undefined
                    }
                    onClick={() => setSelectedCategoryId(isSelected ? null : cat.id)}
                  >
                    <div className="cat-card-top">
                      <div className="cat-emoji" style={{ background: `${cat.color}1a` }}>
                        {cat.emoji}
                      </div>
                      {due > 0 && <span className="due-pill today">{due} اليوم</span>}
                    </div>
                    <div className="cat-name">{cat.name}</div>
                    <div className="cat-count">{items.length} معلومة</div>
                  </button>
                );
              })}
            </div>

            <div className="section-head">
              <h3>{selectedCategoryId ? `قسم: ${getCategory(selectedCategoryId).name}` : 'كل المعلومات'}</h3>
              <span>{filteredNotes.length} معلومة</span>
            </div>

            <input
              type="search"
              className="search-input"
              placeholder="ابحث في معلوماتك أو الأقسام..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />

            <div className="filter-row">
              {(
                [
                  ['all', 'الكل'],
                  ['user', 'إضافاتي الخاصة'],
                  ['due', 'مستحقة اليوم'],
                  ['fav', 'المفضلة ⭐'],
                ] as const
              ).map(([key, label]) => (
                <button
                  key={key}
                  type="button"
                  className={`filter-pill ${activeFilter === key ? 'active' : ''}`}
                  onClick={() => setActiveFilter(key)}
                >
                  {label}
                </button>
              ))}
            </div>

            <div className="note-list">
              {filteredNotes.map((n) => {
                const cat = getCategory(n.categoryId);
                return (
                  <div key={n.id} className="note-item">
                    <div className="note-item-head">
                      <span
                        className="cat-chip"
                        style={{
                          background: `${cat.color}1a`,
                          color: cat.color,
                          fontSize: 11.5,
                          padding: '3px 10px',
                        }}
                      >
                        {cat.emoji} {cat.name}
                      </span>
                      <span className={`due-pill ${n.nextReviewDate <= today ? 'today' : ''}`}>
                        {formatArabicDate(n.nextReviewDate)}
                      </span>
                    </div>
                    <h4>{n.title}</h4>
                    <p>{n.body}</p>
                    <div className="note-item-foot">
                      <span>
                        {n.isUserAdded ? 'إضافتك' : 'مكتبة زاد اليوم'} {n.favorite ? '• ⭐' : ''}
                      </span>
                      <div className="note-actions">
                        <button
                          type="button"
                          className="text-btn video"
                          onClick={() => openInStudio(n.id)}
                        >
                          🎬 فيديو
                        </button>
                        <button
                          type="button"
                          className="text-btn"
                          onClick={() => openNoteModal(n)}
                        >
                          تعديل
                        </button>
                        <button
                          type="button"
                          className="text-btn danger"
                          onClick={() => handleDeleteNote(n.id)}
                        >
                          حذف
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {/* VIEW 3: REMOTION VIDEO STUDIO */}
        {activeView === 'studio' && (
          <VideoStudio
            notes={state.notes}
            categories={state.categories}
            selectedNoteId={studioNoteId}
            onSelectNote={setStudioNoteId}
          />
        )}

        {/* VIEW 4: SETTINGS */}
        {activeView === 'settings' && (
          <section>
            <div className="stats-grid">
              <div className="stat-box">
                <div className="stat-num">{state.notes.length}</div>
                <div className="stat-label">إجمالي المعلومات</div>
              </div>
              <div className="stat-box">
                <div className="stat-num">{userAddedCount}</div>
                <div className="stat-label">معلومات أضفتها بنفسك</div>
              </div>
              <div className="stat-box">
                <div className="stat-num">{state.stats.totalReviews || 0}</div>
                <div className="stat-label">مراجعات مكتملة</div>
              </div>
              <div className="stat-box">
                <div className="stat-num">{masteredCount}</div>
                <div className="stat-label">معلومات متقنة</div>
              </div>
            </div>

            <div className="settings-card">
              <h4>إعدادات المراجعة اليومية</h4>
              <div className="setting-row">
                <span>عدد المعلومات اليومية</span>
                <select
                  value={state.settings.dailyGoal}
                  onChange={(e) => {
                    const val = Number(e.target.value);
                    setState((prev) => ({
                      ...prev,
                      settings: { ...prev.settings, dailyGoal: val },
                    }));
                    showToast('تم حفظ الهدف اليومي ✓');
                  }}
                >
                  <option value={1}>معلومة واحدة يومياً</option>
                  <option value={2}>معلومتان يومياً</option>
                  <option value={3}>3 معلومات يومياً</option>
                  <option value={5}>5 معلومات يومياً</option>
                  <option value={10}>10 معلومات يومياً</option>
                </select>
              </div>
              <div className="setting-row">
                <span>وقت التذكير المفضل</span>
                <input
                  type="time"
                  value={state.settings.reminderTime}
                  onChange={(e) => {
                    const val = e.target.value;
                    setState((prev) => ({
                      ...prev,
                      settings: { ...prev.settings, reminderTime: val },
                    }));
                    showToast('تم حفظ وقت التذكير ✓');
                  }}
                />
              </div>
              <div className="setting-row">
                <span>تذكير يومي في تقويم تليفونك</span>
                <button type="button" className="btn-outline" onClick={handleDownloadIcs}>
                  📅 حفظ (.ics)
                </button>
              </div>
            </div>

            <div className="settings-card">
              <h4>النسخ الاحتياطي</h4>
              <div className="backup-actions">
                <button type="button" className="btn-primary" onClick={handleExportJson}>
                  ⬇️ تصدير نسخة احتياطية
                </button>
                <button
                  type="button"
                  className="btn-outline"
                  onClick={() => importInputRef.current?.click()}
                >
                  ⬆️ استعادة نسخة
                </button>
                <input
                  ref={importInputRef}
                  type="file"
                  accept="application/json"
                  style={{ display: 'none' }}
                  onChange={handleImportJson}
                />
              </div>
            </div>
          </section>
        )}
      </main>

      {/* BOTTOM NAV */}
      <nav className="bottom-nav" aria-label="التنقل الرئيسي">
        <div className="bottom-nav-inner">
          <button
            type="button"
            className={`nav-btn ${activeView === 'today' ? 'active' : ''}`}
            onClick={() => setActiveView('today')}
          >
            <span className="nav-ico">☀️</span>
            <span>اليوم</span>
          </button>
          <button
            type="button"
            className={`nav-btn ${activeView === 'library' ? 'active' : ''}`}
            onClick={() => setActiveView('library')}
          >
            <span className="nav-ico">📚</span>
            <span>الأقسام</span>
          </button>
          <button
            type="button"
            className="nav-btn add-fab"
            onClick={() => openNoteModal(null)}
          >
            <span className="nav-ico">＋</span>
            <span>أضف</span>
          </button>
          <button
            type="button"
            className={`nav-btn ${activeView === 'studio' ? 'active' : ''}`}
            onClick={() => setActiveView('studio')}
          >
            <span className="nav-ico">🎬</span>
            <span>استوديو</span>
          </button>
          <button
            type="button"
            className={`nav-btn ${activeView === 'settings' ? 'active' : ''}`}
            onClick={() => setActiveView('settings')}
          >
            <span className="nav-ico">⚙️</span>
            <span>إحصائياتي</span>
          </button>
        </div>
      </nav>

      {/* ADD / EDIT NOTE MODAL */}
      {noteModalOpen && (
        <div
          className="modal-backdrop"
          onClick={(e) => {
            if (e.target === e.currentTarget) setNoteModalOpen(false);
          }}
        >
          <div className="modal-sheet">
            <div className="modal-head">
              <h3>{editingNote ? 'تعديل المعلومة' : 'إضافة معلومة جديدة'}</h3>
              <button type="button" className="mini-btn" onClick={() => setNoteModalOpen(false)}>
                ✕
              </button>
            </div>
            <form onSubmit={handleSaveNote}>
              <div className="field">
                <label htmlFor="noteCategory">القسم</label>
                <select
                  id="noteCategory"
                  value={formCategory}
                  onChange={(e) => setFormCategory(e.target.value)}
                >
                  {state.categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.emoji} {c.name}
                    </option>
                  ))}
                </select>
              </div>
              <div className="field">
                <label htmlFor="noteTitle">عنوان المعلومة</label>
                <input
                  id="noteTitle"
                  type="text"
                  required
                  maxLength={140}
                  value={formTitle}
                  onChange={(e) => setFormTitle(e.target.value)}
                />
              </div>
              <div className="field">
                <label htmlFor="noteBody">نص المعلومة</label>
                <textarea
                  id="noteBody"
                  required
                  maxLength={2000}
                  value={formBody}
                  onChange={(e) => setFormBody(e.target.value)}
                />
              </div>
              <div className="field">
                <label htmlFor="noteTakeaway">الخلاصة العملية (اختياري)</label>
                <input
                  id="noteTakeaway"
                  type="text"
                  maxLength={300}
                  value={formTakeaway}
                  onChange={(e) => setFormTakeaway(e.target.value)}
                />
              </div>
              <div className="field">
                <label htmlFor="noteSource">المصدر (اختياري)</label>
                <input
                  id="noteSource"
                  type="text"
                  maxLength={160}
                  value={formSource}
                  onChange={(e) => setFormSource(e.target.value)}
                />
              </div>
              <div className="field">
                <label>متى تظهر لك هذه المعلومة؟</label>
                <div className="schedule-chips">
                  {[
                    [0, 'اليوم فوراً'],
                    [1, 'غداً'],
                    [3, 'بعد 3 أيام'],
                    [7, 'بعد أسبوع'],
                    [14, 'بعد أسبوعين'],
                    [30, 'بعد شهر'],
                  ].map(([d, label]) => (
                    <button
                      key={d}
                      type="button"
                      className={`sched-chip ${formDaysChip === d ? 'active' : ''}`}
                      onClick={() => {
                        setFormDaysChip(Number(d));
                        setFormDueDate(todayStr(Number(d)));
                      }}
                    >
                      {label}
                    </button>
                  ))}
                </div>
                <input
                  type="date"
                  required
                  value={formDueDate}
                  onChange={(e) => {
                    setFormDaysChip(null);
                    setFormDueDate(e.target.value);
                  }}
                />
              </div>
              <div style={{ display: 'flex', gap: 8, marginTop: 14 }}>
                <button type="submit" className="btn-primary" style={{ flex: 1 }}>
                  حفظ المعلومة
                </button>
                <button
                  type="button"
                  className="btn-outline"
                  onClick={() => setNoteModalOpen(false)}
                >
                  إلغاء
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* NEW CATEGORY MODAL */}
      {catModalOpen && (
        <div
          className="modal-backdrop"
          onClick={(e) => {
            if (e.target === e.currentTarget) setCatModalOpen(false);
          }}
        >
          <div className="modal-sheet">
            <div className="modal-head">
              <h3>إضافة قسم جديد</h3>
              <button type="button" className="mini-btn" onClick={() => setCatModalOpen(false)}>
                ✕
              </button>
            </div>
            <form onSubmit={handleAddCategory}>
              <div className="field">
                <label htmlFor="catNameInput">اسم القسم</label>
                <input
                  id="catNameInput"
                  type="text"
                  required
                  maxLength={40}
                  value={newCatName}
                  onChange={(e) => setNewCatName(e.target.value)}
                  placeholder="مثلاً: الصحة والرياضة، البرمجة..."
                />
              </div>
              <div className="field">
                <label htmlFor="catEmojiInput">أيقونة القسم</label>
                <input
                  id="catEmojiInput"
                  type="text"
                  maxLength={4}
                  value={newCatEmoji}
                  onChange={(e) => setNewCatEmoji(e.target.value)}
                />
              </div>
              <div className="field">
                <label htmlFor="catColorInput">لون القسم</label>
                <select
                  id="catColorInput"
                  value={newCatColor}
                  onChange={(e) => setNewCatColor(e.target.value)}
                >
                  <option value="#165c4b">أخضر زمردي</option>
                  <option value="#2563eb">أزرق عملي</option>
                  <option value="#b87d1a">ذهبي دافئ</option>
                  <option value="#be4b68">وردي هادئ</option>
                  <option value="#0f766e">تركواز</option>
                  <option value="#9a4d22">برونزي</option>
                </select>
              </div>
              <div style={{ display: 'flex', gap: 8, marginTop: 14 }}>
                <button type="submit" className="btn-primary" style={{ flex: 1 }}>
                  إضافة القسم
                </button>
                <button
                  type="button"
                  className="btn-outline"
                  onClick={() => setCatModalOpen(false)}
                >
                  إلغاء
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {toast && <div className="toast" role="status">{toast}</div>}
    </>
  );
};
