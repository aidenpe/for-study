import { useState } from 'react';
import { FileCode2, Plus, RotateCcw, X } from 'lucide-react';
import type { UnitData } from '../data/curriculum';

interface LessonEditorModalProps {
  open: boolean;
  curriculum: UnitData[];
  onClose: () => void;
  onSaveCurriculum: (next: UnitData[]) => void;
  onResetDefault: () => void;
}

export function LessonEditorModal({
  open,
  curriculum,
  onClose,
  onSaveCurriculum,
  onResetDefault,
}: LessonEditorModalProps) {
  const [unitId, setUnitId] = useState(curriculum[0]?.id ?? 'u1');
  const [prompt, setPrompt] = useState('');
  const [optA, setOptA] = useState('');
  const [optB, setOptB] = useState('');
  const [optC, setOptC] = useState('');
  const [optD, setOptD] = useState('');
  const [correctIndex, setCorrectIndex] = useState(0);
  const [hint, setHint] = useState('');
  const [feedback, setFeedback] = useState<string | null>(null);

  if (!open) return null;

  const handleAddQuestion = (e: React.FormEvent) => {
    e.preventDefault();
    if (!prompt.trim() || !optA.trim() || !optB.trim()) {
      setFeedback('يرجى كتابة السؤال وخيارين على الأقل.');
      return;
    }

    const options = [optA.trim(), optB.trim(), optC.trim(), optD.trim()].filter(Boolean);
    const safeCorrect = Math.min(correctIndex, options.length - 1);

    const updated = curriculum.map((unit) => {
      if (unit.id !== unitId) return unit;
      const targetLesson = unit.lessons[0];
      if (!targetLesson) return unit;
      const nextLessons = unit.lessons.map((l, idx) =>
        idx === 0
          ? {
              ...l,
              questions: [
                ...l.questions,
                {
                  id: `custom-${Date.now()}`,
                  difficulty: 'medium' as const,
                  prompt: prompt.trim(),
                  options,
                  correctIndex: safeCorrect,
                  hint: hint.trim() || 'راجع ملاحظات هذا الدرس جيداً.',
                  explanation: `الإجابة الصحيحة هي: ${options[safeCorrect]}`,
                },
              ],
            }
          : l,
      );
      return { ...unit, lessons: nextLessons };
    });

    onSaveCurriculum(updated);
    setPrompt('');
    setOptA('');
    setOptB('');
    setOptC('');
    setOptD('');
    setHint('');
    setFeedback('تمت إضافة سؤالك المخصص إلى الوحدة بنجاح!');
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/55 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="editor-modal-title"
    >
      <div className="w-full max-w-2xl max-h-[88vh] overflow-y-auto glass-panel bg-[var(--surface-solid)]/95 rounded-3xl p-5 sm:p-6 shadow-2xl space-y-5">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-[var(--accent-soft)] flex items-center justify-center text-[var(--accent-primary)]">
              <FileCode2 className="w-5 h-5" />
            </div>
            <div>
              <h2 id="editor-modal-title" className="font-display font-bold text-xl text-[var(--text-primary)]">
                محرر الدروس والأسئلة
              </h2>
              <p className="text-xs text-[var(--text-secondary)]">
                أضف أسئلتك الخاصة لأي مادة وتُحفظ محلياً داخل جهازك.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="إغلاق محرر الدروس"
            className="w-9 h-9 rounded-xl flex items-center justify-center text-[var(--text-secondary)] hover:bg-[var(--accent-soft)] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleAddQuestion} className="space-y-3.5">
          <div>
            <label htmlFor="ed-unit" className="block text-xs font-semibold text-[var(--text-secondary)] mb-1">
              الوحدة المستهدفة
            </label>
            <select
              id="ed-unit"
              value={unitId}
              onChange={(e) => setUnitId(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--surface-border)] bg-[var(--canvas-bg)] text-sm text-[var(--text-primary)]"
            >
              {curriculum.map((u) => (
                <option key={u.id} value={u.id}>
                  {u.number}. {u.title}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="ed-prompt" className="block text-xs font-semibold text-[var(--text-secondary)] mb-1">
              نص السؤال
            </label>
            <textarea
              id="ed-prompt"
              rows={2}
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="مثال: ما وظيفة المادة الزيتية في الحويصلات الهوائية؟"
              className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--surface-border)] bg-[var(--canvas-bg)] text-sm text-[var(--text-primary)]"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <input
              type="text"
              value={optA}
              onChange={(e) => setOptA(e.target.value)}
              placeholder="الخيار 1 (مطلوب)"
              className="px-3.5 py-2 rounded-xl border border-[var(--surface-border)] bg-[var(--canvas-bg)] text-sm"
            />
            <input
              type="text"
              value={optB}
              onChange={(e) => setOptB(e.target.value)}
              placeholder="الخيار 2 (مطلوب)"
              className="px-3.5 py-2 rounded-xl border border-[var(--surface-border)] bg-[var(--canvas-bg)] text-sm"
            />
            <input
              type="text"
              value={optC}
              onChange={(e) => setOptC(e.target.value)}
              placeholder="الخيار 3 (اختياري)"
              className="px-3.5 py-2 rounded-xl border border-[var(--surface-border)] bg-[var(--canvas-bg)] text-sm"
            />
            <input
              type="text"
              value={optD}
              onChange={(e) => setOptD(e.target.value)}
              placeholder="الخيار 4 (اختياري)"
              className="px-3.5 py-2 rounded-xl border border-[var(--surface-border)] bg-[var(--canvas-bg)] text-sm"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <div>
              <label htmlFor="ed-correct" className="block text-xs font-semibold text-[var(--text-secondary)] mb-1">
                رقم الخيار الصحيح
              </label>
              <select
                id="ed-correct"
                value={correctIndex}
                onChange={(e) => setCorrectIndex(Number(e.target.value))}
                className="w-full px-3.5 py-2 rounded-xl border border-[var(--surface-border)] bg-[var(--canvas-bg)] text-sm"
              >
                <option value={0}>الخيار 1</option>
                <option value={1}>الخيار 2</option>
                <option value={2}>الخيار 3</option>
                <option value={3}>الخيار 4</option>
              </select>
            </div>
            <div>
              <label htmlFor="ed-hint" className="block text-xs font-semibold text-[var(--text-secondary)] mb-1">
                تلميح اختياري
              </label>
              <input
                id="ed-hint"
                type="text"
                value={hint}
                onChange={(e) => setHint(e.target.value)}
                placeholder="تلميح سريع للطالب"
                className="w-full px-3.5 py-2 rounded-xl border border-[var(--surface-border)] bg-[var(--canvas-bg)] text-sm"
              />
            </div>
          </div>

          {feedback && (
            <div className="text-xs px-3.5 py-2 rounded-xl bg-[var(--accent-soft)] text-[var(--accent-primary)] font-semibold">
              {feedback}
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-2 pt-2">
            <button
              type="button"
              onClick={() => {
                onResetDefault();
                setFeedback('تم استرجاع منهج الأحياء الأصلي.');
              }}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-[var(--surface-border)] text-xs font-semibold text-[var(--text-secondary)] hover:bg-[var(--accent-soft)] cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>استعادة المنهج الأصلي</span>
            </button>

            <button
              type="submit"
              className="inline-flex items-center gap-1.5 px-6 py-2.5 rounded-xl bg-[var(--accent-primary)] text-white font-display font-bold text-sm cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>إضافة السؤال</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
