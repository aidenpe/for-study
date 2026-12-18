import { useRef } from 'react';
import {
  Check,
  Heart,
  Lock,
  Moon,
  RotateCcw,
  ShieldAlert,
  Sparkles,
  Sun,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import {
  SHOP_SKINS,
  getBondLevel,
  getBondTitle,
  getPlayerLevel,
  type GameState,
  type SkinId,
} from '../game/engine';
import { KIT_ASSETS } from '../data/sprites';

interface ShopAndProfileModalProps {
  open: boolean;
  state: GameState;
  onClose: () => void;
  onSelectSkin: (id: SkinId) => void;
  onToggleDark: () => void;
  onToggleSound: () => void;
  onToggleSpeech: () => void;
  onCleanReset: () => void;
  onSecretLongPress: () => void;
}

export function ShopAndProfileModal({
  open,
  state,
  onClose,
  onSelectSkin,
  onToggleDark,
  onToggleSound,
  onToggleSpeech,
  onCleanReset,
  onSecretLongPress,
}: ShopAndProfileModalProps) {
  const pressTimerRef = useRef<number | null>(null);

  if (!open) return null;

  const bondLv = getBondLevel(state.bondXp);
  const bondTitle = getBondTitle(bondLv);
  const accuracy =
    state.totalAnswered > 0
      ? Math.round((state.totalCorrect / state.totalAnswered) * 100)
      : 0;

  const startLongPress = () => {
    pressTimerRef.current = window.setTimeout(() => {
      onSecretLongPress();
    }, 1800);
  };
  const cancelLongPress = () => {
    if (pressTimerRef.current !== null) {
      window.clearTimeout(pressTimerRef.current);
      pressTimerRef.current = null;
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/55 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="shop-modal-title"
    >
      <div className="w-full max-w-3xl max-h-[88vh] overflow-y-auto glass-panel bg-[var(--surface-solid)]/95 rounded-3xl p-5 sm:p-6 shadow-2xl space-y-6">
        {/* Header */}
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-[var(--accent-soft)] flex items-center justify-center text-[var(--accent-primary)]">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <h2 id="shop-modal-title" className="font-display font-bold text-xl text-[var(--text-primary)]">
                المتجر والملف والإعدادات
              </h2>
              <p className="text-xs text-[var(--text-secondary)]">
                خصّص هالة الفراشة وتابع مستوى المودة وإحصائياتك
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="إغلاق المتجر والإعدادات"
            className="w-9 h-9 rounded-xl flex items-center justify-center text-[var(--text-secondary)] hover:bg-[var(--accent-soft)] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Profile Stats & Bond */}
        <div className="rounded-2xl bg-[var(--canvas-bg)] border border-[var(--surface-border)] p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl overflow-hidden bg-[var(--accent-soft)] border border-[var(--surface-border)] shrink-0">
                <img
                  src={KIT_ASSETS.faces.smile}
                  alt="صورة الملف الشخصي"
                  className="w-full h-full object-contain pt-0.5"
                  draggable={false}
                />
              </div>
              <div>
                <div className="font-display font-bold text-lg text-[var(--text-primary)]">
                  المستوى {getPlayerLevel(state.xp)} · {bondTitle}
                </div>
                <div className="text-xs text-[var(--text-secondary)] flex items-center gap-2 mt-0.5">
                  <span className="inline-flex items-center gap-1">
                    <Heart className="w-3.5 h-3.5 text-rose-500 fill-rose-500" />
                    مودة Lv.{bondLv}/10
                  </span>
                  <span>·</span>
                  <span className="font-mono-num">الدقة {accuracy}%</span>
                  <span>·</span>
                  <span className="font-mono-num">أفضل كومبو ×{state.bestCombo}</span>
                </div>
              </div>
            </div>

            {state.usedCheat && (
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-amber-500/15 border border-amber-500/35 text-xs font-bold text-amber-700 dark:text-amber-300">
                <ShieldAlert className="w-3.5 h-3.5" />
                <span>طالب مشاغب (استخدم كود غش)</span>
              </div>
            )}
          </div>

          <div className="h-2 rounded-full bg-[var(--surface-solid)] overflow-hidden">
            <div
              className="h-full bg-rose-500 transition-all duration-300"
              style={{ width: `${Math.min(100, (bondLv / 10) * 100)}%` }}
            />
          </div>
        </div>

        {/* Butterfly Skins Shop */}
        <section>
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-display font-bold text-base text-[var(--text-primary)] inline-flex items-center gap-2">
              <img
                src={KIT_ASSETS.blazerIcon}
                alt=""
                aria-hidden="true"
                className="w-7 h-7 object-contain shrink-0"
                draggable={false}
              />
              <span>أزياء وهالات فراشة المعرفة</span>
            </h3>
            <span className="font-mono-num text-xs font-bold text-sky-600 dark:text-sky-400">
              رصيدك: {state.gems} جوهرة
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {SHOP_SKINS.map((skin) => {
              const unlocked = state.unlockedSkins.includes(skin.id);
              const active = state.activeSkin === skin.id;
              return (
                <button
                  key={skin.id}
                  type="button"
                  onClick={() => onSelectSkin(skin.id)}
                  className={`text-right rounded-2xl p-4 border transition-all cursor-pointer flex items-center justify-between gap-3 ${
                    active
                      ? 'border-[var(--accent-primary)] bg-[var(--accent-soft)]'
                      : 'border-[var(--surface-border)] bg-[var(--canvas-bg)]/60 hover:bg-[var(--accent-soft)]/50'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <span
                      className="w-9 h-9 rounded-full shrink-0 border-2 border-white shadow-sm"
                      style={{ backgroundColor: skin.swatch }}
                      aria-hidden="true"
                    />
                    <div>
                      <div className="font-bold text-sm text-[var(--text-primary)]">{skin.name}</div>
                      <div className="text-xs text-[var(--text-secondary)]">{skin.description}</div>
                    </div>
                  </div>
                  <div className="shrink-0 text-xs font-bold font-mono-num">
                    {active ? (
                      <span className="inline-flex items-center gap-1 text-[var(--accent-primary)]">
                        <Check className="w-4 h-4" />
                        مفعّل
                      </span>
                    ) : unlocked ? (
                      <span className="text-[var(--text-secondary)]">تفعيل</span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-sky-600 dark:text-sky-400">
                        <Lock className="w-3.5 h-3.5" />
                        {skin.cost}
                      </span>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        {/* Settings */}
        <section className="border-t border-[var(--surface-border)] pt-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={onToggleDark}
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border border-[var(--surface-border)] text-xs font-semibold hover:bg-[var(--accent-soft)] cursor-pointer"
            >
              {state.darkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
              <span>{state.darkMode ? 'الوضع النهاري' : 'الوضع الليلي'}</span>
            </button>

            <button
              type="button"
              onClick={onToggleSound}
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border border-[var(--surface-border)] text-xs font-semibold hover:bg-[var(--accent-soft)] cursor-pointer"
            >
              {state.soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
              <span>المؤثرات الصوتية: {state.soundEnabled ? 'تشغيل' : 'إيقاف'}</span>
            </button>

            <button
              type="button"
              onClick={onToggleSpeech}
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border border-[var(--surface-border)] text-xs font-semibold hover:bg-[var(--accent-soft)] cursor-pointer"
            >
              <span>نطق الحوار: {state.speechEnabled ? 'تشغيل' : 'إيقاف'}</span>
            </button>
          </div>

          <button
            type="button"
            onClick={onCleanReset}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-rose-500/35 text-xs font-semibold text-rose-600 dark:text-rose-400 hover:bg-rose-500/10 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>{state.usedCheat ? 'لعب بنزاهة (إعادة ضبط)' : 'إعادة ضبط التقدم'}</span>
          </button>
        </section>

        {/* Subtle Hidden Version Trigger (long-press 2 seconds) */}
        <div className="flex justify-center pt-1">
          <button
            type="button"
            onMouseDown={startLongPress}
            onMouseUp={cancelLongPress}
            onMouseLeave={cancelLongPress}
            onTouchStart={startLongPress}
            onTouchEnd={cancelLongPress}
            className="text-[11px] font-mono-num text-[var(--text-secondary)]/60 hover:text-[var(--text-secondary)] cursor-pointer select-none"
            title="اضغط مطوّلاً ثانيتين"
          >
            v1.0
          </button>
        </div>
      </div>
    </div>
  );
}
