import { useEffect, useState } from 'react';
import { KeyRound, ShieldAlert, X } from 'lucide-react';
import { CHEAT_CODE_LIST, type ActiveCheats } from '../game/engine';

interface CheatModalProps {
  open: boolean;
  cheats: ActiveCheats;
  lastFeedback: { valid: boolean; message: string } | null;
  onClose: () => void;
  onSubmitCode: (code: string) => void;
}

export function CheatModal({
  open,
  cheats,
  lastFeedback,
  onClose,
  onSubmitCode,
}: CheatModalProps) {
  const [input, setInput] = useState('');

  useEffect(() => {
    if (open) setInput('');
  }, [open]);

  if (!open) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;
    onSubmitCode(input.trim());
    setInput('');
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/55 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="cheat-modal-title"
    >
      <div className="w-full max-w-2xl max-h-[88vh] overflow-y-auto glass-panel bg-[var(--surface-solid)]/95 rounded-3xl p-5 sm:p-6 shadow-2xl">
        <div className="flex items-start justify-between gap-4 mb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-[var(--accent-soft)] flex items-center justify-center text-[var(--accent-primary)]">
              <KeyRound className="w-5 h-5" />
            </div>
            <div>
              <h2 id="cheat-modal-title" className="font-display font-bold text-xl text-[var(--text-primary)]">
                جهاز الكود السري
              </h2>
              <p className="text-xs text-[var(--text-secondary)]">
                أوه؟ وجدتَ الباب السري! أدخل أي كود من القائمة لتفعيله فوراً.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="إغلاق نافذة الأكواد السرية"
            className="w-9 h-9 rounded-xl flex items-center justify-center text-[var(--text-secondary)] hover:bg-[var(--accent-soft)] hover:text-[var(--text-primary)] transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Code input form */}
        <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-2.5 mb-4">
          <label htmlFor="secret-code-input" className="sr-only">
            اكتب الكود السري
          </label>
          <input
            id="secret-code-input"
            type="text"
            dir="ltr"
            autoFocus
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="TEAPARTY / FIREMODE / BLACKTEA ..."
            className="flex-1 px-4 py-2.5 rounded-xl border border-[var(--surface-border)] bg-[var(--canvas-bg)] text-[var(--text-primary)] font-mono-num uppercase tracking-wider text-sm focus:outline-2 focus:outline-[var(--accent-primary)]"
          />
          <button
            type="submit"
            className="px-6 py-2.5 rounded-xl bg-[var(--accent-primary)] hover:bg-[var(--accent-hover)] text-white font-display font-bold text-sm cursor-pointer whitespace-nowrap transition-colors"
          >
            تفعيل الكود
          </button>
        </form>

        {/* Feedback */}
        {lastFeedback && (
          <div
            className={`mb-4 px-4 py-2.5 rounded-xl text-sm flex items-center gap-2 border ${
              lastFeedback.valid
                ? 'bg-emerald-500/12 border-emerald-500/30 text-emerald-700 dark:text-emerald-300'
                : 'bg-rose-500/12 border-rose-500/30 text-rose-700 dark:text-rose-300'
            }`}
          >
            <ShieldAlert className="w-4 h-4 shrink-0" />
            <span>{lastFeedback.message}</span>
          </div>
        )}

        {/* Active Cheats Strip */}
        <div className="mb-4 text-xs text-[var(--text-secondary)] flex flex-wrap gap-3">
          <span>
            خالد: <strong className="text-[var(--text-primary)]">{cheats.immortal ? 'مفعّل' : 'لا'}</strong>
          </span>
          <span>·</span>
          <span>
            وضع النار: <strong className="text-[var(--text-primary)]">{cheats.fireMode ? 'مفعّل' : 'لا'}</strong>
          </span>
          <span>·</span>
          <span>
            كشف الجواب: <strong className="text-[var(--text-primary)]">{cheats.smartCat ? 'مفعّل' : 'لا'}</strong>
          </span>
          <span>·</span>
          <span>
            تجميد الوقت: <strong className="text-[var(--text-primary)]">{cheats.freezeTimer ? 'مفعّل' : 'لا'}</strong>
          </span>
        </div>

        {/* All 11 codes quick reference table */}
        <div className="border-t border-[var(--surface-border)] pt-3">
          <h3 className="text-xs font-semibold text-[var(--text-secondary)] mb-2.5">
            قائمة الأكواد السرية (اضغط على أي كود لإرساله)
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {CHEAT_CODE_LIST.map((item) => (
              <button
                key={item.code}
                type="button"
                onClick={() => onSubmitCode(item.code)}
                className="text-right px-3 py-2 rounded-xl border border-[var(--surface-border)] hover:bg-[var(--accent-soft)] transition-colors cursor-pointer flex flex-col gap-0.5"
              >
                <div className="flex items-center justify-between gap-2 w-full">
                  <span dir="ltr" className="font-mono-num font-bold text-xs text-[var(--accent-primary)]">
                    {item.code}
                  </span>
                  <span className="text-[11px] text-[var(--text-secondary)]">
                    {item.category}
                  </span>
                </div>
                <span className="text-xs text-[var(--text-primary)] leading-snug">
                  {item.desc}
                </span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
