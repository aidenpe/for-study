import { useMemo, useState } from 'react';
import {
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Layers,
  RotateCw,
  Search,
  TableProperties,
  X,
} from 'lucide-react';
import { FLASHCARDS, GAS_COMPOSITION_TABLE, type UnitData } from '../data/curriculum';
import {
  CHAPTER_TWO_FULL_PAGES,
  type FullTextBlock,
} from '../data/chapterTwoFullText';
import { KIT_ASSETS } from '../data/sprites';

interface StudyLibraryModalProps {
  open: boolean;
  curriculum: UnitData[];
  onClose: () => void;
}

type TabKey = 'fulltext' | 'flashcards' | 'table';
type UnitFilter = 'all' | 'u1' | 'u2' | 'u3' | 'u4';

function blockMatches(block: FullTextBlock, q: string): boolean {
  if (!q) return true;
  const hay = (s?: string) => (s ?? '').toLowerCase().includes(q);
  switch (block.type) {
    case 'paragraph':
    case 'subheading':
      return hay(block.text);
    case 'definition':
      return hay(block.term) || hay(block.text);
    case 'qa':
      return (
        hay(block.kind) ||
        hay(block.question) ||
        hay(block.answer) ||
        (block.points ?? []).some((p) => hay(p))
      );
    case 'list':
      return hay(block.title) || block.items.some((i) => hay(i));
    case 'note':
      return hay(block.label) || hay(block.text);
    case 'equation':
      return hay(block.formula) || hay(block.caption) || hay(block.extra);
    case 'diagram':
      return hay(block.title) || block.items.some((i) => hay(i));
    case 'table':
      return (
        hay(block.title) ||
        block.headers.some((h) => hay(h)) ||
        block.rows.some((r) => r.some((c) => hay(c)))
      );
  }
}

export function StudyLibraryModal({ open, onClose }: StudyLibraryModalProps) {
  const [tab, setTab] = useState<TabKey>('fulltext');
  const [unitFilter, setUnitFilter] = useState<UnitFilter>('all');
  const [query, setQuery] = useState('');
  const [cardIndex, setCardIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);

  const filteredPages = useMemo(() => {
    const q = query.trim().toLowerCase();
    return CHAPTER_TWO_FULL_PAGES.filter((page) =>
      unitFilter === 'all' ? true : page.unitId === unitFilter,
    )
      .map((page) => {
        if (!q) return page;
        const pageHeaderMatch =
          page.sectionTitle.toLowerCase().includes(q) ||
          page.pageLabel.toLowerCase().includes(q);
        const matchingBlocks = pageHeaderMatch
          ? page.blocks
          : page.blocks.filter((b) => blockMatches(b, q));
        return matchingBlocks.length > 0 ? { ...page, blocks: matchingBlocks } : null;
      })
      .filter((p): p is NonNullable<typeof p> => p !== null);
  }, [unitFilter, query]);

  if (!open) return null;

  const card = FLASHCARDS[cardIndex] ?? FLASHCARDS[0];

  const moveCard = (delta: number) => {
    setFlipped(false);
    setCardIndex((i) => (i + delta + FLASHCARDS.length) % FLASHCARDS.length);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/55 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="library-title"
    >
      <div className="w-full max-w-5xl h-[90vh] flex flex-col glass-panel bg-[var(--surface-solid)]/96 rounded-3xl p-4 sm:p-6 shadow-2xl">
        {/* Header */}
        <div className="flex items-start justify-between gap-4 mb-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-[var(--accent-soft)] flex items-center justify-center text-[var(--accent-primary)] shrink-0">
              <BookOpen className="w-5 h-5" />
            </div>
            <div>
              <h2 id="library-title" className="font-display font-bold text-lg sm:text-xl text-[var(--text-primary)]">
                الملزمة الكاملة للفصل الثاني
              </h2>
              <p className="text-xs text-[var(--text-secondary)]">
                التنفس والتبادل الغازي · الصفحات 34 إلى 50 كاملةً مع التعاليل والمخططات والجداول
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="إغلاق المخطوطات الدراسية"
            className="w-9 h-9 rounded-xl flex items-center justify-center text-[var(--text-secondary)] hover:bg-[var(--accent-soft)] cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Segmented Control Tabs */}
        <div className="flex flex-wrap items-center justify-between gap-2.5 mb-3">
          <div className="flex items-center gap-1 p-1 rounded-xl bg-[var(--canvas-bg)] border border-[var(--surface-border)]">
            <button
              type="button"
              onClick={() => setTab('fulltext')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 sm:px-3.5 sm:py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                tab === 'fulltext'
                  ? 'bg-[var(--surface-solid)] text-[var(--accent-primary)] shadow-sm'
                  : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              <BookOpen className="w-3.5 h-3.5" />
              <span>النص الكامل (ص 34–50)</span>
            </button>
            <button
              type="button"
              onClick={() => setTab('flashcards')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 sm:px-3.5 sm:py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                tab === 'flashcards'
                  ? 'bg-[var(--surface-solid)] text-[var(--accent-primary)] shadow-sm'
                  : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              <Layers className="w-3.5 h-3.5" />
              <span>بطاقات الحفظ 3D</span>
            </button>
            <button
              type="button"
              onClick={() => setTab('table')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 sm:px-3.5 sm:py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                tab === 'table'
                  ? 'bg-[var(--surface-solid)] text-[var(--accent-primary)] shadow-sm'
                  : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              <TableProperties className="w-3.5 h-3.5" />
              <span>جدول الغازات (2-1)</span>
            </button>
          </div>

          {tab === 'fulltext' && (
            <div className="relative flex-1 min-w-[200px] max-w-xs">
              <Search className="w-4 h-4 text-[var(--text-secondary)] absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <label htmlFor="library-search" className="sr-only">
                ابحث في الملزمة
              </label>
              <input
                id="library-search"
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="ابحث (علل، هيموغلوبين، عديسات...)"
                className="w-full pr-9 pl-3 py-1.5 rounded-xl border border-[var(--surface-border)] bg-[var(--canvas-bg)] text-xs sm:text-sm text-[var(--text-primary)] focus:outline-2 focus:outline-[var(--accent-primary)]"
              />
            </div>
          )}
        </div>

        {/* Unit Filter Strip for Full Text */}
        {tab === 'fulltext' && (
          <div className="flex flex-wrap items-center gap-1.5 mb-3 pb-2 border-b border-[var(--surface-border)]">
            {(
              [
                { id: 'all', label: 'كل الصفحات (17)' },
                { id: 'u1', label: '1. المقدمة والتنفس الخلوي' },
                { id: 'u2', label: '2. النباتات' },
                { id: 'u3', label: '3. الحيوانات والطيور' },
                { id: 'u4', label: '4. الإنسان والدم' },
              ] as const
            ).map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setUnitFilter(f.id)}
                className={`px-3 py-1 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                  unitFilter === f.id
                    ? 'bg-[var(--accent-primary)] text-white'
                    : 'bg-[var(--canvas-bg)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
        )}

        {/* Body: Teacher Side Panel (desktop) + Scrollable Content */}
        <div className="flex-1 min-h-0 flex gap-4">
          {tab === 'fulltext' && (
            <aside className="hidden lg:flex flex-col items-center justify-center gap-3 w-48 shrink-0 rounded-2xl bg-[var(--canvas-bg)]/55 border border-[var(--surface-border)] p-3 text-center">
              <div className="w-full rounded-xl bg-[var(--surface-solid)] border border-[var(--surface-border)] px-3 py-2 text-[11px] leading-relaxed text-[var(--text-primary)] shadow-sm">
                {filteredPages.length > 0
                  ? `نعرض ${filteredPages.length} صفحة — ابحث عن «علل» أو أي مصطلح.`
                  : 'لم أجد نتائج، جرّب كلمة بحث أخرى.'}
              </div>
              <img
                src={KIT_ASSETS.fullTeacher}
                alt="معلمة الفراشة تشرح الملزمة"
                className="w-full max-h-[420px] object-contain drop-shadow-[0_10px_20px_rgba(16,185,129,0.22)] select-none"
                draggable={false}
              />
            </aside>
          )}
          <div className="flex-1 min-w-0 overflow-y-auto pl-1">
          {tab === 'fulltext' && (
            <div className="space-y-5 pb-4">
              {filteredPages.length === 0 ? (
                <div className="text-center py-12 text-sm text-[var(--text-secondary)]">
                  لا توجد نتائج مطابقة للبحث «{query}». جرّب كلمة أخرى مثل: الثغور، الضفدع، ATP، الهيموسيانين.
                </div>
              ) : (
                filteredPages.map((page) => (
                  <article
                    key={page.id}
                    className="rounded-2xl bg-[var(--canvas-bg)]/65 border border-[var(--surface-border)] p-4 sm:p-5 space-y-3.5"
                  >
                    {/* Page Header */}
                    <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-[var(--surface-border)]">
                      <h3 className="font-display font-bold text-base sm:text-lg text-[var(--accent-primary)]">
                        {page.sectionTitle}
                      </h3>
                      <span className="font-mono-num text-xs font-semibold text-[var(--text-secondary)]">
                        {page.pageLabel}
                      </span>
                    </div>

                    {/* Blocks */}
                    <div className="space-y-3 text-sm leading-relaxed text-[var(--text-primary)]">
                      {page.blocks.map((block, idx) => {
                        if (block.type === 'paragraph') {
                          return <p key={idx}>{block.text}</p>;
                        }
                        if (block.type === 'subheading') {
                          return (
                            <h4
                              key={idx}
                              className="font-display font-bold text-base text-[var(--text-primary)] pt-1"
                            >
                              {block.text}
                            </h4>
                          );
                        }
                        if (block.type === 'definition') {
                          return (
                            <div
                              key={idx}
                              className="rounded-xl bg-[var(--surface-solid)] border border-[var(--surface-border)] p-3"
                            >
                              <span className="font-bold text-[var(--accent-primary)]">
                                {block.term}:{' '}
                              </span>
                              <span>{block.text}</span>
                            </div>
                          );
                        }
                        if (block.type === 'note') {
                          return (
                            <div
                              key={idx}
                              className="rounded-xl bg-amber-500/10 border border-amber-500/30 p-3 text-amber-900 dark:text-amber-100"
                            >
                              <span className="font-bold">{block.label}: </span>
                              <span>{block.text}</span>
                            </div>
                          );
                        }
                        if (block.type === 'equation') {
                          return (
                            <div
                              key={idx}
                              className="rounded-xl bg-[var(--surface-solid)] border border-[var(--accent-primary)]/35 p-3.5 text-center space-y-1.5"
                            >
                              <div dir="ltr" className="font-mono-num font-bold text-sm sm:text-base text-[var(--accent-primary)]">
                                {block.formula}
                              </div>
                              {block.caption && (
                                <p className="text-xs text-[var(--text-secondary)]">
                                  {block.caption}
                                </p>
                              )}
                              {block.extra && (
                                <p dir="ltr" className="font-mono-num text-xs text-[var(--text-primary)] pt-1">
                                  {block.extra}
                                </p>
                              )}
                            </div>
                          );
                        }
                        if (block.type === 'diagram') {
                          return (
                            <div
                              key={idx}
                              className="rounded-xl bg-sky-500/8 border border-sky-500/25 p-3 space-y-1.5"
                            >
                              <div className="font-bold text-xs text-sky-700 dark:text-sky-300">
                                {block.title}
                              </div>
                              <ul className="list-disc pr-5 space-y-0.5 text-xs sm:text-sm text-[var(--text-primary)]">
                                {block.items.map((item, i) => (
                                  <li key={i}>{item}</li>
                                ))}
                              </ul>
                            </div>
                          );
                        }
                        if (block.type === 'list') {
                          return (
                            <div key={idx} className="space-y-1">
                              {block.title && (
                                <div className="font-bold text-sm text-[var(--text-primary)]">
                                  {block.title}
                                </div>
                              )}
                              <ul className="list-disc pr-5 space-y-1">
                                {block.items.map((item, i) => (
                                  <li key={i}>{item}</li>
                                ))}
                              </ul>
                            </div>
                          );
                        }
                        if (block.type === 'table') {
                          return (
                            <div key={idx} className="space-y-1.5">
                              {block.title && (
                                <div className="font-bold text-sm text-[var(--text-primary)]">
                                  {block.title}
                                </div>
                              )}
                              <div className="overflow-x-auto rounded-xl border border-[var(--surface-border)] bg-[var(--surface-solid)]">
                                <table className="w-full text-xs sm:text-sm text-right">
                                  <thead className="bg-[var(--canvas-bg)] border-b border-[var(--surface-border)] text-[var(--text-secondary)]">
                                    <tr>
                                      {block.headers.map((h, i) => (
                                        <th key={i} className="px-3 py-2 font-semibold">
                                          {h}
                                        </th>
                                      ))}
                                    </tr>
                                  </thead>
                                  <tbody className="divide-y divide-[var(--surface-border)]">
                                    {block.rows.map((row, ri) => (
                                      <tr key={ri}>
                                        {row.map((cell, ci) => (
                                          <td key={ci} className="px-3 py-2 align-top leading-relaxed">
                                            {cell}
                                          </td>
                                        ))}
                                      </tr>
                                    ))}
                                  </tbody>
                                </table>
                              </div>
                            </div>
                          );
                        }
                        // qa block
                        return (
                          <div
                            key={idx}
                            className="rounded-xl bg-[var(--surface-solid)] border border-[var(--surface-border)] p-3.5 space-y-1.5"
                          >
                            <div className="font-bold text-[var(--text-primary)]">
                              <span
                                className={
                                  block.kind === 'علل'
                                    ? 'text-rose-600 dark:text-rose-400'
                                    : block.kind === 'ماذا يحدث'
                                    ? 'text-amber-600 dark:text-amber-400'
                                    : 'text-[var(--accent-primary)]'
                                }
                              >
                                {block.kind} :{' '}
                              </span>
                              {block.question}
                            </div>
                            {block.answer && (
                              <p className="text-[var(--text-secondary)] dark:text-slate-200 leading-relaxed">
                                <strong className="text-[var(--text-primary)]">الجواب: </strong>
                                {block.answer}
                              </p>
                            )}
                            {block.points && block.points.length > 0 && (
                              <ul className="list-disc pr-5 space-y-1 text-[var(--text-secondary)] dark:text-slate-200">
                                {block.points.map((pt, i) => (
                                  <li key={i}>{pt}</li>
                                ))}
                              </ul>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </article>
                ))
              )}
            </div>
          )}

          {tab === 'flashcards' && (
            <div className="flex flex-col items-center py-6">
              <div className="text-xs text-[var(--text-secondary)] mb-3 font-mono-num">
                بطاقة {cardIndex + 1} / {FLASHCARDS.length} · {card.category}
              </div>

              <button
                type="button"
                onClick={() => setFlipped((f) => !f)}
                className="w-full max-w-xl h-64 perspective-1000 cursor-pointer focus-visible:outline-2 focus-visible:outline-[var(--accent-primary)] rounded-3xl"
                aria-label="قلب بطاقة الحفظ"
              >
                <div
                  className={`relative w-full h-full preserve-3d transition-transform duration-500 ${
                    flipped ? 'rotate-y-180' : ''
                  }`}
                >
                  <div className="absolute inset-0 backface-hidden rounded-3xl border border-[var(--surface-border)] bg-[var(--canvas-bg)] p-6 flex flex-col items-center justify-center text-center shadow-sm">
                    <span className="text-xs font-semibold text-[var(--accent-primary)] mb-3">
                      السؤال · اضغط لقلب البطاقة
                    </span>
                    <p className="font-display font-bold text-xl sm:text-2xl text-[var(--text-primary)] leading-snug">
                      {card.front}
                    </p>
                  </div>
                  <div className="absolute inset-0 backface-hidden rotate-y-180 rounded-3xl border border-[var(--accent-primary)]/40 bg-[var(--accent-soft)] p-6 flex flex-col items-center justify-center text-center shadow-sm">
                    <span className="text-xs font-semibold text-[var(--accent-primary)] mb-3">
                      الجواب النموذجي
                    </span>
                    <p className="text-base sm:text-lg leading-relaxed text-[var(--text-primary)]">
                      {card.back}
                    </p>
                  </div>
                </div>
              </button>

              <div className="flex items-center gap-3 mt-6">
                <button
                  type="button"
                  onClick={() => moveCard(-1)}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-[var(--surface-border)] hover:bg-[var(--accent-soft)] text-sm font-semibold cursor-pointer"
                >
                  <ChevronRight className="w-4 h-4" />
                  <span>السابقة</span>
                </button>
                <button
                  type="button"
                  onClick={() => setFlipped((f) => !f)}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[var(--accent-primary)] text-white text-sm font-semibold cursor-pointer"
                >
                  <RotateCw className="w-4 h-4" />
                  <span>اقلب البطاقة</span>
                </button>
                <button
                  type="button"
                  onClick={() => moveCard(1)}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-[var(--surface-border)] hover:bg-[var(--accent-soft)] text-sm font-semibold cursor-pointer"
                >
                  <span>التالية</span>
                  <ChevronLeft className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

          {tab === 'table' && (
            <div className="space-y-5">
              <div className="overflow-x-auto rounded-2xl border border-[var(--surface-border)]">
                <table className="w-full text-sm text-right">
                  <thead className="bg-[var(--canvas-bg)] text-[var(--text-secondary)] border-b border-[var(--surface-border)]">
                    <tr>
                      <th className="px-4 py-3 font-semibold">نوع الهواء</th>
                      <th className="px-4 py-3 font-semibold">النتروجين (N₂)</th>
                      <th className="px-4 py-3 font-semibold">الأوكسجين (O₂)</th>
                      <th className="px-4 py-3 font-semibold">ثنائي أوكسيد الكاربون (CO₂)</th>
                      <th className="px-4 py-3 font-semibold">بخار الماء (H₂O)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--surface-border)]">
                    {GAS_COMPOSITION_TABLE.map((row) => (
                      <tr key={row.label} className="hover:bg-[var(--accent-soft)]/40 transition-colors">
                        <td className="px-4 py-3.5 font-semibold text-[var(--text-primary)]">{row.label}</td>
                        <td className="px-4 py-3.5 font-mono-num">{row.n2}%</td>
                        <td className="px-4 py-3.5 font-mono-num font-bold text-sky-600 dark:text-sky-400">{row.o2}%</td>
                        <td className="px-4 py-3.5 font-mono-num font-bold text-rose-600 dark:text-rose-400">{row.co2}%</td>
                        <td className="px-4 py-3.5 font-mono-num">{row.h2o === null ? '—' : `${row.h2o}%`}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="rounded-2xl bg-[var(--canvas-bg)] border border-[var(--surface-border)] p-4 space-y-4">
                <h4 className="font-bold text-sm text-[var(--text-primary)]">
                  مقارنة بصرية لنسبة الأوكسجين (O₂) و ثنائي أوكسيد الكاربون (CO₂)
                </h4>
                {GAS_COMPOSITION_TABLE.map((row) => (
                  <div key={row.label} className="space-y-1.5">
                    <div className="flex justify-between text-xs text-[var(--text-secondary)]">
                      <span className="font-semibold text-[var(--text-primary)]">{row.label}</span>
                      <span className="font-mono-num">O₂: {row.o2}% · CO₂: {row.co2}%</span>
                    </div>
                    <div className="h-3 rounded-full bg-[var(--surface-solid)] border border-[var(--surface-border)] overflow-hidden flex">
                      <div
                        className="h-full bg-sky-500 transition-all duration-500"
                        style={{ width: `${(row.o2 / 25) * 100}%` }}
                        title={`O₂ ${row.o2}%`}
                      />
                      <div
                        className="h-full bg-rose-500 transition-all duration-500"
                        style={{ width: `${Math.max(1.2, (row.co2 / 25) * 100)}%` }}
                        title={`CO₂ ${row.co2}%`}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
          </div>
        </div>
      </div>
    </div>
  );
}
