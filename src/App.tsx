import { useEffect, useMemo, useRef, useState } from 'react';
import {
  BookOpen,
  CheckCircle2,
  Coffee,
  FileCode2,
  Flame,
  Gem,
  Heart,
  Infinity as InfinityIcon,
  Lock,
  Moon,
  Play,
  Sparkles,
  Sun,
  Swords,
  Volume2,
  VolumeX,
  Zap,
} from 'lucide-react';
import { BANTER_LINES, type LessonData, type UnitData } from './data/curriculum';
import { KIT_ASSETS, resolveSpriteForMode, type FaceIconKey, type SpriteId } from './data/sprites';
import {
  applyCheatCode,
  buyOrEquipSkin,
  completeLesson,
  createInitialState,
  evaluateTeaRecipe,
  getBondLevel,
  getCurriculum,
  getPlayerLevel,
  getXpProgressInLevel,
  isLessonUnlocked,
  loadState,
  saveState,
  shouldUseDarkSpriteSheet,
  type GameState,
  type SkinId,
  type TeaBrewResult,
  type TeaIngredientId,
} from './game/engine';
import { audioEngine } from './game/audio';
import { TitleScreen } from './components/TitleScreen';
import { CharacterStage } from './components/CharacterStage';
import { QuizStage } from './components/QuizStage';
import { TeaPartyRoom } from './components/TeaPartyRoom';
import { StudyLibraryModal } from './components/StudyLibraryModal';
import { ShopAndProfileModal } from './components/ShopAndProfileModal';
import { CheatModal } from './components/CheatModal';
import { LessonEditorModal } from './components/LessonEditorModal';

type Screen = 'title' | 'hub' | 'quiz' | 'tea';

const KONAMI_SEQUENCE = [
  'arrowup',
  'arrowup',
  'arrowdown',
  'arrowdown',
  'arrowleft',
  'arrowright',
  'arrowleft',
  'arrowright',
  'b',
  'a',
];

export default function App() {
  const [state, setState] = useState<GameState>(() => loadState());
  const [screen, setScreen] = useState<Screen>(() => {
    if (typeof window !== 'undefined' && window.location.search.includes('autostart=1')) {
      return 'hub';
    }
    return 'title';
  });
  const [activeLessonId, setActiveLessonId] = useState<string | null>(null);
  const [selectedUnitId, setSelectedUnitId] = useState<string>('u1');

  const [hubSprite, setHubSprite] = useState<SpriteId>('EXP_GENTLE');
  const [hubDialogue, setHubDialogue] = useState(
    'مرحباً بعودتك! اختر درساً من الفصل الثاني، أو تعال إلى غرفة الشاي للاستراحة.',
  );

  const [libraryOpen, setLibraryOpen] = useState(false);
  const [shopOpen, setShopOpen] = useState(false);
  const [cheatOpen, setCheatOpen] = useState(false);
  const [editorOpen, setEditorOpen] = useState(false);
  const [cheatFeedback, setCheatFeedback] = useState<{ valid: boolean; message: string } | null>(null);
  const [toast, setToast] = useState<{ text: string; face?: FaceIconKey } | null>(null);

  const konamiRef = useRef<string[]>([]);
  const curriculum = useMemo(() => getCurriculum(state), [state]);

  const activeLesson: LessonData | null = useMemo(() => {
    if (!activeLessonId) return null;
    for (const unit of curriculum) {
      const found = unit.lessons.find((l) => l.id === activeLessonId);
      if (found) return found;
    }
    return null;
  }, [activeLessonId, curriculum]);

  const activeUnit: UnitData = useMemo(
    () => curriculum.find((u) => u.id === selectedUnitId) ?? curriculum[0],
    [curriculum, selectedUnitId],
  );

  // Persist to localStorage on every state update
  useEffect(() => {
    saveState(state);
  }, [state]);

  // Sync Tailwind dark class + skin + chaos theme onto root element
  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle('dark', state.darkMode || state.cheats.blackTeaTheme);
    root.setAttribute('data-skin', state.activeSkin);
    root.setAttribute('data-chaos', state.cheats.blackTeaTheme ? 'true' : 'false');
  }, [state.darkMode, state.activeSkin, state.cheats.blackTeaTheme]);

  // Sync body dataset state for accessibility & verification
  useEffect(() => {
    document.body.dataset.state = screen === 'title' ? 'title' : 'playing';
  }, [screen]);

  // Title keyboard Enter/Space start + global Konami secret listener
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement || e.target instanceof HTMLSelectElement) {
        return;
      }
      if (screen === 'title' && (e.key === 'Enter' || e.key === ' ')) {
        e.preventDefault();
        audioEngine.click(state.soundEnabled);
        setScreen('hub');
        return;
      }
      const key = e.key.toLowerCase();
      konamiRef.current = [...konamiRef.current, key].slice(-KONAMI_SEQUENCE.length);
      if (KONAMI_SEQUENCE.every((k, idx) => konamiRef.current[idx] === k)) {
        e.preventDefault();
        konamiRef.current = [];
        openSecretCheatDoor();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  const showToast = (text: string, face?: FaceIconKey) => {
    setToast({ text, face });
    window.setTimeout(() => {
      setToast((prev) => (prev?.text === text ? null : prev));
    }, 2800);
  };

  const openSecretCheatDoor = () => {
    audioEngine.secretOpen(state.soundEnabled);
    setHubSprite('EXP_SMUG');
    setHubDialogue('أوه؟ وجدتَ الباب السري؟ أرني ما عندك...');
    setCheatFeedback(null);
    setCheatOpen(true);
  };

  const handleHeadTap = () => {
    const line = BANTER_LINES.headTap[Math.floor(Math.random() * BANTER_LINES.headTap.length)];
    audioEngine.click(state.soundEnabled);
    setHubSprite(Math.random() > 0.5 ? 'EXP_PANIC' : 'EXP_POUT');
    setHubDialogue(line);
  };

  const handleSubmitCheat = (code: string) => {
    const res = applyCheatCode(state, code);
    setState(res.nextState);
    setCheatFeedback({ valid: res.valid, message: res.message });
    setHubSprite(res.sprite);
    setHubDialogue(res.message);
    if (res.valid) {
      if (res.sprite === 'TEA_SPILL') {
        audioEngine.spill(state.soundEnabled);
      } else {
        audioEngine.levelUp(state.soundEnabled);
      }
      showToast(`تم تفعيل ${res.code}`, res.sprite === 'TEA_SPILL' ? 'surprise' : 'smirk');
    } else {
      audioEngine.wrong(state.soundEnabled);
    }
  };

  const handleStartLesson = (lesson: LessonData) => {
    if (!isLessonUnlocked(state, curriculum, lesson.id)) {
      audioEngine.wrong(state.soundEnabled);
      showToast('أكمل الدرس السابق أولاً لفتح هذه المرحلة!', 'worry');
      return;
    }
    audioEngine.click(state.soundEnabled);
    if (state.hearts === 0 && !state.cheats.immortal) {
      setState((prev) => ({ ...prev, hearts: prev.maxHearts }));
      showToast('تم تجديد قلوبك للاستمرار!', 'smile');
    }
    setActiveLessonId(lesson.id);
    setScreen('quiz');
  };

  const handleCompleteLesson = (accuracyPct: number) => {
    if (!activeLesson) return;
    setState((prev) =>
      completeLesson(
        prev,
        activeLesson.id,
        activeLesson.xpReward,
        activeLesson.gemReward,
        Boolean(activeLesson.isBoss),
        accuracyPct,
      ),
    );
  };

  const handleBrewComplete = (result: TeaBrewResult) => {
    setState(result.nextState);
    setHubSprite(result.finalSprite);
    setHubDialogue(result.comment);
    const teaFace: FaceIconKey =
      result.finalSprite === 'TEA_BLISS'
        ? 'blush'
        : result.finalSprite === 'TEA_CHAOS'
        ? 'smirk'
        : result.finalSprite === 'TEA_SPILL'
        ? 'surprise'
        : 'smile';
    showToast(`${result.title} (+${result.xpBonus} XP)`, teaFace);
  };

  const handleSelectSkin = (skinId: SkinId) => {
    const res = buyOrEquipSkin(state, skinId);
    setState(res.nextState);
    if (res.ok) {
      audioEngine.correct(state.soundEnabled, 2);
      setHubSprite('EXP_EXCITED');
      setHubDialogue(res.message);
      showToast(res.message, 'smile');
    } else {
      audioEngine.wrong(state.soundEnabled);
      showToast(res.message, 'pout');
    }
  };

  const handleOpenLibrary = () => {
    audioEngine.click(state.soundEnabled);
    setHubSprite('TEA_SIP');
    setHubDialogue('خذ وقتك في قراءة المخطوطات... سأرتشف الشاي بهدوء بانتظارك.');
    setLibraryOpen(true);
  };

  const level = getPlayerLevel(state.xp);
  const xpProgress = getXpProgressInLevel(state.xp);
  const bondLevel = getBondLevel(state.bondXp);
  const useDarkOnHub = shouldUseDarkSpriteSheet(state, false);
  const resolvedHubSprite = resolveSpriteForMode(hubSprite, useDarkOnHub);
  const totalLessonsCount = curriculum.reduce((acc, u) => acc + u.lessons.length, 0);

  if (screen === 'title') {
    return (
      <>
        <TitleScreen
          skin={state.activeSkin}
          darkMode={state.darkMode || state.cheats.blackTeaTheme}
          hasProgress={state.xp > 0 || state.completedLessons.length > 0}
          onStart={() => {
            audioEngine.click(state.soundEnabled);
            setScreen('hub');
          }}
          onOpenTea={() => {
            audioEngine.click(state.soundEnabled);
            setScreen('tea');
          }}
          onHairpinTrigger={openSecretCheatDoor}
        />
        <CheatModal
          open={cheatOpen}
          cheats={state.cheats}
          lastFeedback={cheatFeedback}
          onClose={() => setCheatOpen(false)}
          onSubmitCode={handleSubmitCheat}
        />
      </>
    );
  }

  return (
    <div className="min-h-screen vn-backdrop flex flex-col">
      {/* Top Glassmorphism Status HUD */}
      <header className="sticky top-0 z-30 glass-panel border-b border-[var(--surface-border)] px-3 sm:px-6 py-2.5">
        <div className="max-w-6xl mx-auto flex items-center justify-between gap-2 sm:gap-4">
          {/* Academy Title (Click returns to Hub) */}
          <button
            type="button"
            onClick={() => {
              audioEngine.click(state.soundEnabled);
              setScreen('hub');
              setActiveLessonId(null);
            }}
            className="font-display font-bold text-base sm:text-lg text-[var(--text-primary)] whitespace-nowrap shrink-0 cursor-pointer hover:text-[var(--accent-primary)] transition-colors"
          >
            أكاديمية الفراشة
          </button>

          {/* Compact Resource Stats */}
          <div className="flex items-center gap-3 sm:gap-5 text-xs sm:text-sm font-mono-num">
            <span
              className="inline-flex items-center gap-1 font-bold text-rose-500"
              title="القلوب"
            >
              <Heart className="w-4 h-4 fill-rose-500" />
              {state.cheats.immortal ? <InfinityIcon className="w-4 h-4" /> : state.hearts}
            </span>

            <span
              className="hidden xs:inline-flex inline-flex items-center gap-1 font-bold text-amber-500"
              title="السلسلة"
            >
              <Flame className="w-4 h-4 fill-amber-500" />
              {state.streak}
            </span>

            <span
              className="inline-flex items-center gap-1 font-bold text-[var(--accent-primary)]"
              title="نقاط الخبرة والمستوى"
            >
              <Zap className="w-4 h-4 fill-current" />
              {state.xp}
              <span className="hidden sm:inline text-[11px] font-normal text-[var(--text-secondary)]">
                (Lv.{level})
              </span>
            </span>

            <span
              className="inline-flex items-center gap-1 font-bold text-sky-500"
              title="الجواهر"
            >
              <Gem className="w-4 h-4" />
              {state.gems}
            </span>
          </div>

          {/* Utility Icon Buttons */}
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => {
                audioEngine.click(state.soundEnabled);
                setState((p) => ({ ...p, darkMode: !p.darkMode }));
              }}
              aria-label={state.darkMode ? 'التبديل للوضع النهاري' : 'التبديل للوضع الليلي'}
              className="w-9 h-9 rounded-xl flex items-center justify-center hover:bg-[var(--accent-soft)] text-[var(--text-primary)] cursor-pointer transition-colors"
            >
              {state.darkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
            <button
              type="button"
              onClick={() => setState((p) => ({ ...p, soundEnabled: !p.soundEnabled }))}
              aria-label={state.soundEnabled ? 'كتم الصوت' : 'تشغيل الصوت'}
              className="w-9 h-9 rounded-xl flex items-center justify-center hover:bg-[var(--accent-soft)] text-[var(--text-primary)] cursor-pointer transition-colors"
            >
              {state.soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
            </button>
          </div>
        </div>
      </header>

      {/* Main Dynamic Workspace */}
      <main className="flex-1 flex flex-col">
        {screen === 'hub' && (
          <div className="w-full max-w-6xl mx-auto px-4 py-5 sm:py-7 flex flex-col gap-6">
            {/* Hero Stage + Quick Actions Row */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
              {/* Interactive Character Stage */}
              <div className="lg:col-span-5 flex flex-col items-center">
                <CharacterStage
                  spriteId={resolvedHubSprite}
                  skin={state.activeSkin}
                  isFever={state.combo >= 3 || state.cheats.fireMode}
                  chaosMode={state.cheats.blackTeaTheme}
                  size="stage"
                  onHairpinTrigger={openSecretCheatDoor}
                  onHeadTap={handleHeadTap}
                  dialogueText={hubDialogue}
                  speakerName="معلمة الفراشة"
                  reactionTag={`مودة Lv.${bondLevel}/10${state.xpMultiplier > 1 ? ' · مضاعف ×2' : ''}`}
                />
              </div>

              {/* Progress Overview + 4 Action Buttons */}
              <div className="lg:col-span-7 flex flex-col gap-4">
                <div className="glass-panel rounded-3xl p-5 sm:p-6 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <p className="text-xs font-semibold text-[var(--accent-primary)] mb-0.5">
                        الخامس العلمي · الفصل الثاني
                      </p>
                      <h1 className="font-display font-extrabold text-2xl sm:text-3xl text-[var(--text-primary)]">
                        التنفس والتبادل الغازي
                      </h1>
                    </div>
                    <div className="text-left font-mono-num">
                      <div className="text-xl font-bold text-[var(--text-primary)]">
                        {state.completedLessons.length}/{totalLessonsCount}
                      </div>
                      <div className="text-[11px] text-[var(--text-secondary)]">درس مكتمل</div>
                    </div>
                  </div>

                  {/* Level XP Bar */}
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs text-[var(--text-secondary)]">
                      <span>التقدم للمستوى {level + 1}</span>
                      <span className="font-mono-num">
                        {xpProgress.current} / {xpProgress.needed} XP
                      </span>
                    </div>
                    <div className="h-2.5 rounded-full bg-[var(--canvas-bg)] overflow-hidden border border-[var(--surface-border)]">
                      <div
                        className="h-full bg-[var(--accent-primary)] transition-all duration-500"
                        style={{ width: `${xpProgress.pct}%` }}
                      />
                    </div>
                  </div>

                  {/* 4 Clean Action Cards */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 pt-1">
                    <button
                      type="button"
                      onClick={() => {
                        audioEngine.click(state.soundEnabled);
                        setScreen('tea');
                      }}
                      className="rounded-2xl p-3 border border-[var(--surface-border)] bg-[var(--canvas-bg)]/70 hover:bg-[var(--accent-soft)] transition-colors cursor-pointer flex flex-col items-center gap-1.5 text-center"
                    >
                      <Coffee className="w-5 h-5 text-[var(--accent-primary)]" />
                      <span className="text-xs font-bold text-[var(--text-primary)] whitespace-nowrap">
                        غرفة الشاي
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={handleOpenLibrary}
                      className="rounded-2xl p-3 border border-[var(--surface-border)] bg-[var(--canvas-bg)]/70 hover:bg-[var(--accent-soft)] transition-colors cursor-pointer flex flex-col items-center gap-1.5 text-center"
                    >
                      <BookOpen className="w-5 h-5 text-[var(--accent-primary)]" />
                      <span className="text-xs font-bold text-[var(--text-primary)] whitespace-nowrap">
                        الملزمة الكاملة
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        audioEngine.click(state.soundEnabled);
                        setShopOpen(true);
                      }}
                      className="rounded-2xl p-3 border border-[var(--surface-border)] bg-[var(--canvas-bg)]/70 hover:bg-[var(--accent-soft)] transition-colors cursor-pointer flex flex-col items-center gap-1.5 text-center"
                    >
                      <Sparkles className="w-5 h-5 text-[var(--accent-primary)]" />
                      <span className="text-xs font-bold text-[var(--text-primary)] whitespace-nowrap">
                        المتجر والملف
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        audioEngine.click(state.soundEnabled);
                        setEditorOpen(true);
                      }}
                      className="rounded-2xl p-3 border border-[var(--surface-border)] bg-[var(--canvas-bg)]/70 hover:bg-[var(--accent-soft)] transition-colors cursor-pointer flex flex-col items-center gap-1.5 text-center"
                    >
                      <FileCode2 className="w-5 h-5 text-[var(--accent-primary)]" />
                      <span className="text-xs font-bold text-[var(--text-primary)] whitespace-nowrap">
                        محرر الدروس
                      </span>
                    </button>
                  </div>
                </div>

                {state.completedLessons.length >= totalLessonsCount && totalLessonsCount > 0 && (
                  <div className="glass-panel rounded-3xl px-5 py-3 border border-emerald-500/35 bg-emerald-500/10 flex items-center justify-between gap-4">
                    <div className="space-y-0.5">
                      <div className="font-display font-bold text-base text-emerald-700 dark:text-emerald-300">
                        مبارك! أتممت الفصل الثاني بالكامل
                      </div>
                      <p className="text-xs text-[var(--text-secondary)]">
                        فخورة بك يا بطل الأكاديمية — يمكنك مراجعة الملزمة أو الاحتفال في غرفة الشاي.
                      </p>
                    </div>
                    <img
                      src={KIT_ASSETS.fullStand}
                      alt="شعار التخرج"
                      className="h-20 w-auto object-contain shrink-0 drop-shadow-sm"
                      draggable={false}
                    />
                  </div>
                )}
              </div>
            </div>

            {/* Unit Selector Tabs + Lessons Path */}
            <section className="space-y-4">
              <div className="flex flex-wrap items-center gap-2">
                {curriculum.map((unit) => {
                  const isActive = unit.id === activeUnit.id;
                  const doneInUnit = unit.lessons.filter((l) =>
                    state.completedLessons.includes(l.id),
                  ).length;
                  return (
                    <button
                      key={unit.id}
                      type="button"
                      onClick={() => {
                        audioEngine.click(state.soundEnabled);
                        setSelectedUnitId(unit.id);
                      }}
                      className={`px-4 py-2.5 rounded-2xl text-sm font-semibold border transition-all cursor-pointer flex items-center gap-2 whitespace-nowrap ${
                        isActive
                          ? 'bg-[var(--accent-primary)] text-white border-[var(--accent-primary)] shadow-sm'
                          : 'glass-panel text-[var(--text-primary)] hover:bg-[var(--accent-soft)]'
                      }`}
                    >
                      <span className="font-mono-num text-xs opacity-80">{unit.number}</span>
                      <span>{unit.title}</span>
                      <span className="font-mono-num text-[11px] opacity-80">
                        {doneInUnit}/{unit.lessons.length}
                      </span>
                    </button>
                  );
                })}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                {activeUnit.lessons.map((lesson) => {
                  const unlocked = isLessonUnlocked(state, curriculum, lesson.id);
                  const done = state.completedLessons.includes(lesson.id);
                  const isBoss = Boolean(lesson.isBoss);
                  return (
                    <button
                      key={lesson.id}
                      type="button"
                      disabled={!unlocked}
                      onClick={() => handleStartLesson(lesson)}
                      className={`text-right glass-panel rounded-3xl p-5 border transition-all flex items-center justify-between gap-4 cursor-pointer disabled:opacity-55 disabled:cursor-not-allowed ${
                        isBoss
                          ? 'border-rose-500/35 hover:bg-rose-500/10'
                          : 'hover:bg-[var(--accent-soft)]/70'
                      }`}
                    >
                      <div className="space-y-1">
                        <div className="flex items-center gap-2 text-xs text-[var(--text-secondary)]">
                          <span>{isBoss ? 'مناظرة زعيم' : 'درس تفاعلي'}</span>
                          <span aria-hidden="true">·</span>
                          <span className="font-mono-num">{lesson.questions.length} أسئلة</span>
                          <span aria-hidden="true">·</span>
                          <span className="font-mono-num text-[var(--accent-primary)]">
                            +{lesson.xpReward} XP
                          </span>
                        </div>
                        <h3 className="font-display font-bold text-lg text-[var(--text-primary)]">
                          {lesson.title}
                        </h3>
                        <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
                          {lesson.subtitle}
                        </p>
                      </div>

                      <div
                        className={`w-11 h-11 rounded-2xl shrink-0 flex items-center justify-center ${
                          done
                            ? 'bg-emerald-500/18 text-emerald-600 dark:text-emerald-400'
                            : !unlocked
                            ? 'bg-slate-500/15 text-[var(--text-secondary)]'
                            : isBoss
                            ? 'bg-rose-500 text-white'
                            : 'bg-[var(--accent-primary)] text-white'
                        }`}
                      >
                        {done ? (
                          <CheckCircle2 className="w-5 h-5" />
                        ) : !unlocked ? (
                          <Lock className="w-5 h-5" />
                        ) : isBoss ? (
                          <Swords className="w-5 h-5" />
                        ) : (
                          <Play className="w-5 h-5 fill-current" />
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
            </section>
          </div>
        )}

        {screen === 'quiz' && activeLesson && (
          <QuizStage
            lesson={activeLesson}
            state={state}
            onUpdateState={(updater) => setState(updater)}
            onCompleteLesson={handleCompleteLesson}
            onExit={() => {
              setScreen('hub');
              setActiveLessonId(null);
            }}
            onHairpinTrigger={openSecretCheatDoor}
          />
        )}

        {screen === 'tea' && (
          <TeaPartyRoom
            state={state}
            onBack={() => setScreen('hub')}
            onEvaluateRecipe={(sel: TeaIngredientId[]) => evaluateTeaRecipe(state, sel)}
            onBrewComplete={handleBrewComplete}
            onHairpinTrigger={openSecretCheatDoor}
          />
        )}
      </main>

      {/* Modals */}
      <StudyLibraryModal
        open={libraryOpen}
        curriculum={curriculum}
        onClose={() => setLibraryOpen(false)}
      />

      <ShopAndProfileModal
        open={shopOpen}
        state={state}
        onClose={() => setShopOpen(false)}
        onSelectSkin={handleSelectSkin}
        onToggleDark={() => setState((p) => ({ ...p, darkMode: !p.darkMode }))}
        onToggleSound={() => setState((p) => ({ ...p, soundEnabled: !p.soundEnabled }))}
        onToggleSpeech={() => setState((p) => ({ ...p, speechEnabled: !p.speechEnabled }))}
        onCleanReset={() => {
          setState(createInitialState());
          setHubSprite('EXP_POUT');
          setHubDialogue('أعدنا عقارب الساعة للخلف... لنبدأ بنزاهة!');
          setShopOpen(false);
          showToast('تمت إعادة ضبط التقدم بنجاح.', 'pout');
        }}
        onSecretLongPress={() => {
          setShopOpen(false);
          openSecretCheatDoor();
        }}
      />

      <CheatModal
        open={cheatOpen}
        cheats={state.cheats}
        lastFeedback={cheatFeedback}
        onClose={() => setCheatOpen(false)}
        onSubmitCode={handleSubmitCheat}
      />

      <LessonEditorModal
        open={editorOpen}
        curriculum={curriculum}
        onClose={() => setEditorOpen(false)}
        onSaveCurriculum={(next) => {
          setState((p) => ({ ...p, customCurriculum: next }));
          showToast('تم حفظ الأسئلة المخصصة محلياً.', 'smile');
        }}
        onResetDefault={() => {
          setState((p) => ({ ...p, customCurriculum: null }));
        }}
      />

      {/* Lightweight Toast with Mini Face Icon */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 left-1/2 -translate-x-1/2 z-50 pl-5 pr-2.5 py-2 rounded-2xl glass-panel bg-[var(--surface-solid)]/95 shadow-xl text-sm font-semibold text-[var(--text-primary)] whitespace-nowrap flex items-center gap-2.5"
        >
          {toast.face && (
            <img
              src={KIT_ASSETS.faces[toast.face]}
              alt=""
              aria-hidden="true"
              className="w-8 h-8 rounded-xl object-contain bg-[var(--accent-soft)] shrink-0"
              draggable={false}
            />
          )}
          <span>{toast.text}</span>
        </div>
      )}
    </div>
  );
}
