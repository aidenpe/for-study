import { useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  Clock,
  Flame,
  Lightbulb,
  Shield,
  Snowflake,
  Sparkles,
  Trophy,
  RotateCcw,
} from 'lucide-react';
import { CharacterStage } from './CharacterStage';
import type { LessonData } from '../data/curriculum';
import { resolveSpriteForMode, type SpriteId } from '../data/sprites';
import {
  applyAnswerResult,
  shouldUseDarkSpriteSheet,
  type GameState,
} from '../game/engine';
import { audioEngine } from '../game/audio';

interface QuizStageProps {
  lesson: LessonData;
  state: GameState;
  onUpdateState: (updater: (prev: GameState) => GameState) => void;
  onCompleteLesson: (accuracyPct: number) => void;
  onExit: () => void;
  onHairpinTrigger: () => void;
}

export function QuizStage({
  lesson,
  state,
  onUpdateState,
  onCompleteLesson,
  onExit,
  onHairpinTrigger,
}: QuizStageProps) {
  const isBoss = Boolean(lesson.isBoss);
  const [qIndex, setQIndex] = useState(0);
  const [selectedIdx, setSelectedIdx] = useState<number | null>(null);
  const [showHint, setShowHint] = useState(false);
  const [consecutiveWrong, setConsecutiveWrong] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [finished, setFinished] = useState<'none' | 'victory' | 'defeat'>('none');
  const [bossTime, setBossTime] = useState(lesson.bossTimeSeconds ?? 60);
  const [flash, setFlash] = useState<'none' | 'red' | 'gold'>('none');
  const [rawSprite, setRawSprite] = useState<SpriteId>(
    isBoss ? 'DARK_SMUG' : 'EXP_SMUG',
  );
  const [dialogue, setDialogue] = useState(
    isBoss
      ? `بدأت مناظرة الشاي ضد «${lesson.bossTitle ?? lesson.title}»! أثبت جدارتك!`
      : `درس: ${lesson.title}. أجب بتركيز وسأكافئك بمكونات الشاي!`,
  );
  const questionStartRef = useRef<number>(Date.now());

  const currentQ = lesson.questions[qIndex];
  const useDark = shouldUseDarkSpriteSheet(state, isBoss);
  const activeSprite = resolveSpriteForMode(rawSprite, useDark);

  // Boss countdown timer (respects FREEZE cheat)
  useEffect(() => {
    if (!isBoss || finished !== 'none' || state.cheats.freezeTimer) return;
    const interval = window.setInterval(() => {
      setBossTime((t) => {
        if (t <= 1) {
          window.clearInterval(interval);
          setRawSprite('TEA_SPILL');
          setDialogue('انتهى الوقت وانسكب الشاي! لا تستسلم، أعد المحاولة.');
          audioEngine.spill(state.soundEnabled);
          setFinished('defeat');
          return 0;
        }
        if (t === 6) {
          setRawSprite('DARK_PANIC');
          setDialogue('تبقت 5 ثوانٍ فقط!! أسرع!');
        }
        return t - 1;
      });
    }, 1000);
    return () => window.clearInterval(interval);
  }, [isBoss, finished, state.cheats.freezeTimer, state.soundEnabled]);

  // Reset question timer when moving to next question
  useEffect(() => {
    questionStartRef.current = Date.now();
  }, [qIndex]);

  const handleChoose = (idx: number) => {
    if (selectedIdx !== null || finished !== 'none') return;
    setSelectedIdx(idx);
    const elapsed = Date.now() - questionStartRef.current;
    const isCorrect = idx === currentQ.correctIndex;

    const nextWrongStreak = isCorrect ? 0 : consecutiveWrong + 1;
    setConsecutiveWrong(nextWrongStreak);
    if (isCorrect) setCorrectCount((c) => c + 1);

    const outcome = applyAnswerResult(state, isCorrect, elapsed, nextWrongStreak);
    onUpdateState(() => outcome.nextState);
    setRawSprite(outcome.sprite);
    setDialogue(`${outcome.message} ${currentQ.explanation}`);
    audioEngine.speak(outcome.message, state.speechEnabled);

    if (isCorrect) {
      setFlash('gold');
      if (outcome.leveledUp) {
        audioEngine.levelUp(state.soundEnabled);
      } else {
        audioEngine.correct(state.soundEnabled, outcome.nextState.combo);
      }
    } else {
      setFlash('red');
      if (outcome.sprite === 'TEA_SPILL') {
        audioEngine.spill(state.soundEnabled);
      } else {
        audioEngine.wrong(state.soundEnabled);
      }
    }

    window.setTimeout(() => setFlash('none'), 500);

    if (!isCorrect && outcome.nextState.hearts === 0) {
      window.setTimeout(() => setFinished('defeat'), 900);
    }
  };

  const handleNext = () => {
    if (qIndex + 1 >= lesson.questions.length) {
      const accuracy = Math.round((correctCount / lesson.questions.length) * 100);
      setFinished('victory');
      setRawSprite(isBoss ? 'DARK_JOY' : accuracy === 100 ? 'TEA_BLISS' : 'EXP_JOY');
      setDialogue(
        accuracy === 100
          ? 'نتيجة مثالية 100%! هذا الإتقان يستحق أرقى كوب شاي!'
          : `أحسنت! أنهيت الدرس بدقة ${accuracy}%.`,
      );
      audioEngine.levelUp(state.soundEnabled);
      onCompleteLesson(accuracy);
      return;
    }
    setQIndex((i) => i + 1);
    setSelectedIdx(null);
    setShowHint(false);
    setRawSprite(isBoss ? 'DARK_SMUG' : 'EXP_POUT');
    setDialogue(
      lesson.questions[qIndex + 1].difficulty === 'hard'
        ? 'أتظن أنك تستطيع حل هذا السؤال الصعب؟'
        : 'سؤال جديد... خذ وقتك وفكر بذكاء.',
    );
  };

  const handleHint = () => {
    if (showHint) return;
    setShowHint(true);
    audioEngine.click(state.soundEnabled);
    setRawSprite('EXP_THINK');
    setDialogue(`تلميح مبسّط: ${currentQ.hint}`);
  };

  const handleRetry = () => {
    onUpdateState((prev) => ({ ...prev, hearts: prev.maxHearts }));
    setQIndex(0);
    setSelectedIdx(null);
    setShowHint(false);
    setConsecutiveWrong(0);
    setCorrectCount(0);
    setBossTime(lesson.bossTimeSeconds ?? 60);
    setFinished('none');
    setRawSprite(isBoss ? 'DARK_SMUG' : 'EXP_EXCITED');
    setDialogue('جولة جديدة! هذه المرة ستنجح بالتأكيد.');
  };

  const progressPct = Math.round(
    ((qIndex + (selectedIdx !== null ? 1 : 0)) / lesson.questions.length) * 100,
  );
  const accuracyPct = Math.round((correctCount / lesson.questions.length) * 100);
  const shieldsRemaining = Math.max(0, lesson.questions.length - correctCount);

  return (
    <div className="relative w-full max-w-4xl mx-auto px-4 py-3 sm:py-5 flex flex-col gap-3 min-h-[calc(100vh-76px)]">
      {/* Screen Edge Flash */}
      {flash === 'red' && (
        <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-40 flash-red-overlay" />
      )}
      {flash === 'gold' && (
        <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-40 flash-gold-overlay" />
      )}

      {/* Top Lesson Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={onExit}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl glass-panel text-xs sm:text-sm font-semibold text-[var(--text-primary)] hover:bg-[var(--accent-soft)] cursor-pointer"
        >
          <ArrowRight className="w-4 h-4" />
          <span>خروج</span>
        </button>

        {/* Progress Bar */}
        <div className="flex-1 min-w-[140px] max-w-sm">
          <div className="flex items-center justify-between text-[11px] text-[var(--text-secondary)] mb-1">
            <span className="font-semibold text-[var(--text-primary)]">
              {isBoss ? lesson.bossTitle ?? lesson.title : lesson.title}
            </span>
            <span className="font-mono-num">
              {Math.min(qIndex + 1, lesson.questions.length)} / {lesson.questions.length}
            </span>
          </div>
          <div className="h-2 rounded-full bg-[var(--surface-solid)] border border-[var(--surface-border)] overflow-hidden">
            <div
              className="h-full transition-all duration-300"
              style={{
                width: `${progressPct}%`,
                backgroundColor: isBoss ? '#e11d48' : 'var(--accent-primary)',
              }}
            />
          </div>
        </div>

        {/* Boss Timer / Shields */}
        {isBoss && (
          <div className="flex items-center gap-3 text-xs font-mono-num">
            <span className="inline-flex items-center gap-1 text-rose-500 font-bold">
              <Shield className="w-4 h-4" />
              {shieldsRemaining}
            </span>
            <span
              className={`inline-flex items-center gap-1 font-bold ${
                state.cheats.freezeTimer
                  ? 'text-sky-400'
                  : bossTime <= 10
                  ? 'text-rose-500 animate-pulse'
                  : 'text-[var(--text-primary)]'
              }`}
            >
              {state.cheats.freezeTimer ? (
                <Snowflake className="w-4 h-4" />
              ) : (
                <Clock className="w-4 h-4" />
              )}
              {state.cheats.freezeTimer ? 'مجمّد' : `${bossTime}ث`}
            </span>
          </div>
        )}

        {/* Combo Indicator when active */}
        {state.combo >= 2 && (
          <div className="inline-flex items-center gap-1 text-xs font-mono-num font-bold text-amber-500">
            <Flame className="w-4 h-4 fill-amber-500" />
            <span>×{state.combo}</span>
          </div>
        )}
      </div>

      {/* Character Stage */}
      <div className="flex-1 flex flex-col items-center justify-center py-1">
        <CharacterStage
          spriteId={activeSprite}
          skin={state.activeSkin}
          isFever={state.combo >= 3 || state.cheats.fireMode}
          isBoss={isBoss}
          chaosMode={state.cheats.blackTeaTheme}
          size="compact"
          onHairpinTrigger={onHairpinTrigger}
          dialogueText={dialogue}
          speakerName={isBoss ? lesson.bossTitle ?? 'أستاذة المناظرة' : 'معلمة الفراشة'}
          reactionTag={
            state.xpMultiplier > 1
              ? 'مضاعف الشاي ×2'
              : state.combo >= 3
              ? 'وضع النار'
              : undefined
          }
        />
      </div>

      {/* Bottom Glass Question Box OR Victory / Defeat Card */}
      {finished !== 'none' ? (
        <div className="glass-panel rounded-3xl p-6 text-center shadow-lg space-y-4">
          <div className="w-14 h-14 mx-auto rounded-2xl bg-[var(--accent-soft)] flex items-center justify-center text-[var(--accent-primary)]">
            <Trophy className="w-7 h-7" />
          </div>
          <h3 className="font-display font-bold text-2xl text-[var(--text-primary)]">
            {finished === 'victory'
              ? isBoss
                ? 'هزمت زعيم الوحدة بنجاح!'
                : 'أتممت الدرس بامتياز!'
              : 'انتهت المحاولة — لنحاول مجدداً'}
          </h3>
          <div className="flex items-center justify-center gap-6 text-sm text-[var(--text-secondary)]">
            <span>
              الدقة: <strong className="font-mono-num text-[var(--text-primary)]">{accuracyPct}%</strong>
            </span>
            <span>·</span>
            <span>
              الإجابات الصحيحة:{' '}
              <strong className="font-mono-num text-[var(--text-primary)]">
                {correctCount} / {lesson.questions.length}
              </strong>
            </span>
            <span>·</span>
            <span>
              المكافأة:{' '}
              <strong className="font-mono-num text-[var(--accent-primary)]">
                +{finished === 'victory' ? lesson.xpReward : 0} XP
              </strong>
            </span>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            {finished === 'defeat' ? (
              <button
                type="button"
                onClick={handleRetry}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-2xl bg-[var(--accent-primary)] text-white font-display font-bold cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
                <span>أعد المحاولة</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={onExit}
                className="inline-flex items-center gap-2 px-7 py-3 rounded-2xl bg-[var(--accent-primary)] text-white font-display font-bold cursor-pointer"
              >
                <Sparkles className="w-4 h-4" />
                <span>متابعة المسار</span>
              </button>
            )}
          </div>
        </div>
      ) : (
        <div className="glass-panel rounded-3xl p-4 sm:p-5 shadow-md space-y-4">
          <div className="flex items-start justify-between gap-3">
            <h3 className="font-display font-bold text-base sm:text-lg text-[var(--text-primary)] leading-snug">
              {currentQ.prompt}
            </h3>
            <button
              type="button"
              onClick={handleHint}
              className="shrink-0 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-[var(--surface-border)] text-xs font-semibold text-[var(--text-secondary)] hover:bg-[var(--accent-soft)] hover:text-[var(--accent-primary)] cursor-pointer whitespace-nowrap"
            >
              <Lightbulb className="w-3.5 h-3.5" />
              <span>اشرحي لي كمبتدئ</span>
            </button>
          </div>

          {showHint && (
            <div className="text-xs sm:text-sm px-3.5 py-2 rounded-xl bg-amber-500/12 border border-amber-500/30 text-amber-800 dark:text-amber-200">
              تلميح: {currentQ.hint}
            </div>
          )}

          {/* Answer Options */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {currentQ.options.map((opt, idx) => {
              const isSelected = selectedIdx === idx;
              const isRight = idx === currentQ.correctIndex;
              const reveal = selectedIdx !== null;
              const smartHighlight = state.cheats.smartCat && isRight && !reveal;

              let btnStyle =
                'border-[var(--surface-border)] bg-[var(--canvas-bg)]/65 text-[var(--text-primary)] hover:bg-[var(--accent-soft)] hover:border-[var(--accent-primary)]/40';
              if (smartHighlight) {
                btnStyle =
                  'border-emerald-500/70 bg-emerald-500/10 text-[var(--text-primary)] ring-1 ring-emerald-500/40';
              }
              if (reveal && isRight) {
                btnStyle =
                  'border-emerald-500 bg-emerald-500/18 text-emerald-900 dark:text-emerald-100 font-bold';
              } else if (reveal && isSelected && !isRight) {
                btnStyle =
                  'border-rose-500 bg-rose-500/18 text-rose-900 dark:text-rose-100';
              }

              return (
                <button
                  key={idx}
                  type="button"
                  disabled={reveal}
                  onClick={() => handleChoose(idx)}
                  className={`text-right px-4 py-3 rounded-2xl border text-sm sm:text-[15px] transition-all cursor-pointer disabled:cursor-default ${btnStyle}`}
                >
                  {opt}
                </button>
              );
            })}
          </div>

          {selectedIdx !== null && (
            <div className="flex justify-end pt-1">
              <button
                type="button"
                onClick={handleNext}
                className="px-6 py-2.5 rounded-xl bg-[var(--accent-primary)] hover:bg-[var(--accent-hover)] text-white font-display font-bold text-sm cursor-pointer transition-colors"
              >
                {qIndex + 1 >= lesson.questions.length ? 'عرض النتيجة' : 'السؤال التالي'}
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
