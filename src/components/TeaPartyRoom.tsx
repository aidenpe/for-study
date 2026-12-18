import { useEffect, useRef, useState } from 'react';
import { ArrowRight, Coffee, Sparkles, Check } from 'lucide-react';
import { CharacterStage } from './CharacterStage';
import {
  TEA_INGREDIENTS,
  type GameState,
  type TeaBrewResult,
  type TeaIngredientId,
} from '../game/engine';
import type { SpriteId } from '../data/sprites';
import { audioEngine } from '../game/audio';

interface TeaPartyRoomProps {
  state: GameState;
  onBack: () => void;
  onBrewComplete: (result: TeaBrewResult) => void;
  onEvaluateRecipe: (selected: TeaIngredientId[]) => TeaBrewResult | null;
  onHairpinTrigger: () => void;
}

const SEQUENCE_STEPS = [
  { ms: 0, sprite: 'TEA_IDLE' as SpriteId, text: 'لنُجهّز طقم الشاي بهدوء...' },
  { ms: 800, sprite: 'TEA_READY' as SpriteId, text: 'ها هو الإبريق جاهز للسكب!' },
  { ms: 1500, sprite: 'TEA_POUR' as SpriteId, text: 'أسمع صوت الشاي الدافئ ينسكب بتوهج...' },
  { ms: 3000, sprite: 'TEA_BLOW' as SpriteId, text: 'أوفف... لنبرّد البخار الساخن قليلاً.' },
  { ms: 4200, sprite: 'TEA_SIP' as SpriteId, text: 'بسم الله... دعني أتذوق الوصفة...' },
];

export function TeaPartyRoom({
  state,
  onBack,
  onBrewComplete,
  onEvaluateRecipe,
  onHairpinTrigger,
}: TeaPartyRoomProps) {
  const [selected, setSelected] = useState<TeaIngredientId[]>([]);
  const [brewing, setBrewing] = useState(false);
  const [sprite, setSprite] = useState<SpriteId>('TEA_IDLE');
  const [dialogue, setDialogue] = useState('اختر مكونات الكوب من الأسفل… جرّب مزيج (أوراق شاي + عسل + ليمون) لتحصل على مضاعف XP ×2!');
  const [stepIndex, setStepIndex] = useState(-1);
  const [lastResult, setLastResult] = useState<TeaBrewResult | null>(null);
  const timersRef = useRef<number[]>([]);

  useEffect(() => {
    return () => {
      timersRef.current.forEach((t) => window.clearTimeout(t));
    };
  }, []);

  const toggleIngredient = (id: TeaIngredientId) => {
    if (brewing) return;
    if (state.ingredients[id] <= 0) return;
    audioEngine.click(state.soundEnabled);
    setSelected((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
    setLastResult(null);
  };

  const startBrewing = () => {
    if (brewing || selected.length === 0) return;
    const result = onEvaluateRecipe(selected);
    if (!result) return;

    setBrewing(true);
    setLastResult(null);
    timersRef.current.forEach((t) => window.clearTimeout(t));
    timersRef.current = [];

    // Schedule exact sprite sequence: 0s -> 0.8s -> 1.5s -> 3.0s -> 4.2s -> 5.2s
    SEQUENCE_STEPS.forEach((step, idx) => {
      const t = window.setTimeout(() => {
        setSprite(step.sprite);
        setDialogue(step.text);
        setStepIndex(idx);
        if (step.sprite === 'TEA_POUR') {
          audioEngine.teaPour(state.soundEnabled);
        } else if (step.sprite === 'TEA_BLOW') {
          audioEngine.steamBlow(state.soundEnabled);
        }
      }, step.ms);
      timersRef.current.push(t);
    });

    const finalTimer = window.setTimeout(() => {
      setSprite(result.finalSprite);
      setDialogue(result.comment);
      setLastResult(result);
      setStepIndex(SEQUENCE_STEPS.length);
      setBrewing(false);
      setSelected([]);
      if (result.quality === 'perfect') {
        audioEngine.levelUp(state.soundEnabled);
      } else if (result.quality === 'chaos') {
        audioEngine.spill(state.soundEnabled);
      } else {
        audioEngine.correct(state.soundEnabled, 1);
      }
      audioEngine.speak(result.comment, state.speechEnabled);
      onBrewComplete(result);
    }, 5200);
    timersRef.current.push(finalTimer);
  };

  return (
    <div className="w-full max-w-5xl mx-auto px-4 py-4 sm:py-6 flex flex-col gap-5">
      {/* Header Row */}
      <div className="flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl glass-panel text-xs sm:text-sm font-semibold text-[var(--text-primary)] hover:bg-[var(--accent-soft)] cursor-pointer transition-colors whitespace-nowrap shrink-0"
        >
          <ArrowRight className="w-4 h-4 shrink-0" />
          <span>العودة</span>
        </button>

        <div className="text-right">
          <h2 className="font-display font-bold text-xl text-[var(--text-primary)]">
            غرفة طقوس الشاي
          </h2>
          <p className="text-xs text-[var(--text-secondary)]">
            حضّر كوباً لرفع المودة ومضاعفة نقاط الدرس القادم
          </p>
        </div>
      </div>

      {/* Main Split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
        {/* Character Tea Stage */}
        <div className="lg:col-span-6 flex flex-col items-center">
          <CharacterStage
            spriteId={sprite}
            skin={state.activeSkin}
            chaosMode={state.cheats.blackTeaTheme || sprite === 'TEA_CHAOS'}
            size="hero"
            onHairpinTrigger={onHairpinTrigger}
            dialogueText={dialogue}
            speakerName="معلمة الفراشة"
            reactionTag={
              brewing
                ? `خطوة ${Math.max(1, stepIndex + 1)} / 6`
                : lastResult
                ? lastResult.title
                : 'استراحة الشاي'
            }
          />
        </div>

        {/* Ingredients Mixing Deck */}
        <div className="lg:col-span-6 glass-panel rounded-3xl p-5 sm:p-6 space-y-5">
          <div>
            <h3 className="font-display font-bold text-lg text-[var(--text-primary)] mb-1">
              مكونات التحضير المتاحة
            </h3>
            <p className="text-xs text-[var(--text-secondary)]">
              تكسب مكوناً جديداً مع كل إجابة صحيحة في الدروس.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3">
            {TEA_INGREDIENTS.map((ing) => {
              const count = state.ingredients[ing.id];
              const isSelected = selected.includes(ing.id);
              const disabled = brewing || count <= 0;
              return (
                <button
                  key={ing.id}
                  type="button"
                  disabled={disabled}
                  onClick={() => toggleIngredient(ing.id)}
                  className={`relative rounded-2xl p-4 border text-right transition-all cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed ${
                    isSelected
                      ? 'border-[var(--accent-primary)] bg-[var(--accent-soft)] shadow-sm'
                      : 'border-[var(--surface-border)] bg-[var(--canvas-bg)]/60 hover:bg-[var(--accent-soft)]/50'
                  }`}
                >
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-2xl" aria-hidden="true">
                      {ing.emoji}
                    </span>
                    <span className="font-mono-num text-xs font-bold text-[var(--text-secondary)]">
                      ×{count}
                    </span>
                  </div>
                  <div className="font-bold text-sm text-[var(--text-primary)]">{ing.name}</div>
                  {isSelected && (
                    <span className="absolute top-2.5 left-2.5 w-5 h-5 rounded-full bg-[var(--accent-primary)] text-white flex items-center justify-center">
                      <Check className="w-3 h-3" />
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {/* Recipe Hint Strip */}
          <div className="rounded-xl bg-[var(--canvas-bg)]/70 border border-[var(--surface-border)] px-3.5 py-2.5 text-xs text-[var(--text-secondary)] flex flex-wrap items-center justify-between gap-2">
            <span>الوصفة المثالية: 🌿 + 🍯 + 🍋</span>
            <span className="text-[var(--accent-primary)] font-semibold">+50 XP · مضاعف ×2</span>
          </div>

          {/* Sequence Timeline Indicator */}
          {brewing && (
            <div className="space-y-1.5">
              <div className="h-2 rounded-full bg-[var(--canvas-bg)] overflow-hidden">
                <div
                  className="h-full bg-[var(--accent-primary)] transition-all duration-700"
                  style={{ width: `${Math.min(100, ((stepIndex + 1) / 6) * 100)}%` }}
                />
              </div>
              <div className="flex justify-between text-[11px] text-[var(--text-secondary)]">
                <span>تجهيز</span>
                <span>سكب</span>
                <span>تبريد</span>
                <span>رشفة</span>
                <span>النتيجة</span>
              </div>
            </div>
          )}

          {/* Result Summary */}
          {lastResult && !brewing && (
            <div
              className={`rounded-2xl p-3.5 border text-sm flex items-center justify-between gap-3 ${
                lastResult.quality === 'perfect'
                  ? 'border-emerald-500/40 bg-emerald-500/12 text-emerald-800 dark:text-emerald-200'
                  : lastResult.quality === 'chaos'
                  ? 'border-purple-500/40 bg-purple-500/14 text-purple-800 dark:text-purple-200'
                  : 'border-[var(--surface-border)] bg-[var(--accent-soft)] text-[var(--text-primary)]'
              }`}
            >
              <div className="flex items-center gap-2 font-bold">
                <Sparkles className="w-4 h-4 shrink-0" />
                <span>{lastResult.title}</span>
              </div>
              <span className="font-mono-num text-xs font-bold">
                +{lastResult.xpBonus} XP · +{lastResult.bondBonus} مودة
                {lastResult.multiplier > 1 ? ' · ×2 XP' : ''}
              </span>
            </div>
          )}

          <button
            type="button"
            disabled={brewing || selected.length === 0}
            onClick={startBrewing}
            className="w-full py-3.5 rounded-2xl bg-[var(--accent-primary)] hover:bg-[var(--accent-hover)] disabled:opacity-45 disabled:cursor-not-allowed text-white font-display font-bold text-base inline-flex items-center justify-center gap-2 shadow-md shadow-[var(--accent-glow)] transition-transform active:scale-[0.98] cursor-pointer"
          >
            <Coffee className="w-5 h-5" />
            <span>{brewing ? 'جارٍ تحضير الشاي...' : 'اسكب الشاي الآن'}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
