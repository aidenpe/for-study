import { DEFAULT_CURRICULUM, type UnitData } from '../data/curriculum';
import type { SpriteId } from '../data/sprites';

export type SkinId = 'emerald' | 'sakura' | 'lightning' | 'mystery';

export interface ShopSkin {
  id: SkinId;
  name: string;
  cost: number;
  description: string;
  swatch: string;
}

export const SHOP_SKINS: ShopSkin[] = [
  {
    id: 'emerald',
    name: 'فراشة الزمرد',
    cost: 0,
    description: 'الهالة الأصلية الهادئة بأوراق الشاي والزمرد.',
    swatch: '#10b981',
  },
  {
    id: 'sakura',
    name: 'ثيم الساكورا',
    cost: 40,
    description: 'هالة وردية ناعمة مع بتلات متساقطة خلف المعلمة.',
    swatch: '#f472b6',
  },
  {
    id: 'lightning',
    name: 'ثيم البرق الذهبي',
    cost: 65,
    description: 'بريق ذهبي ملكي يشتعل عند الإجابات السريعة.',
    swatch: '#f59e0b',
  },
  {
    id: 'mystery',
    name: 'فراشة الغموض',
    cost: 90,
    description: 'هالة بنفسجية سماوية غامضة مناسبة لمعارك الزعماء.',
    swatch: '#8b5cf6',
  },
];

export type TeaIngredientId = 'tea' | 'honey' | 'lemon' | 'mysterySpice';

export interface TeaIngredientMeta {
  id: TeaIngredientId;
  name: string;
  emoji: string;
  costGems?: number;
}

export const TEA_INGREDIENTS: TeaIngredientMeta[] = [
  { id: 'tea', name: 'أوراق شاي', emoji: '🌿' },
  { id: 'honey', name: 'عسل', emoji: '🍯' },
  { id: 'lemon', name: 'ليمون', emoji: '🍋' },
  { id: 'mysterySpice', name: 'مسحوق غامض', emoji: '🫙' },
];

export interface TeaInventory {
  tea: number;
  honey: number;
  lemon: number;
  mysterySpice: number;
}

export interface ActiveCheats {
  immortal: boolean;
  fireMode: boolean;
  smartCat: boolean;
  freezeTimer: boolean;
  blackTeaTheme: boolean;
  unlockAllLessons: boolean;
}

export interface GameState {
  xp: number;
  gems: number;
  hearts: number;
  maxHearts: number;
  streak: number;
  combo: number;
  bestCombo: number;
  bondXp: number;
  xpMultiplier: number;
  darkMode: boolean;
  activeSkin: SkinId;
  unlockedSkins: SkinId[];
  completedLessons: string[];
  defeatedBosses: string[];
  ingredients: TeaInventory;
  usedCheat: boolean;
  cheats: ActiveCheats;
  soundEnabled: boolean;
  speechEnabled: boolean;
  totalCorrect: number;
  totalAnswered: number;
  customCurriculum: UnitData[] | null;
}

export const STORAGE_KEY = 'butterfly_tea_academy_v1';

export function createInitialState(): GameState {
  return {
    xp: 0,
    gems: 20,
    hearts: 5,
    maxHearts: 5,
    streak: 0,
    combo: 0,
    bestCombo: 0,
    bondXp: 0,
    xpMultiplier: 1,
    darkMode: false,
    activeSkin: 'emerald',
    unlockedSkins: ['emerald'],
    completedLessons: [],
    defeatedBosses: [],
    ingredients: {
      tea: 3,
      honey: 2,
      lemon: 2,
      mysterySpice: 2,
    },
    usedCheat: false,
    cheats: {
      immortal: false,
      fireMode: false,
      smartCat: false,
      freezeTimer: false,
      blackTeaTheme: false,
      unlockAllLessons: false,
    },
    soundEnabled: true,
    speechEnabled: false,
    totalCorrect: 0,
    totalAnswered: 0,
    customCurriculum: null,
  };
}

export function loadState(): GameState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createInitialState();
    const parsed = JSON.parse(raw) as Partial<GameState>;
    const base = createInitialState();
    return {
      ...base,
      ...parsed,
      ingredients: { ...base.ingredients, ...(parsed.ingredients ?? {}) },
      cheats: { ...base.cheats, ...(parsed.cheats ?? {}) },
      unlockedSkins: Array.isArray(parsed.unlockedSkins) && parsed.unlockedSkins.length
        ? parsed.unlockedSkins
        : base.unlockedSkins,
      completedLessons: Array.isArray(parsed.completedLessons) ? parsed.completedLessons : [],
      defeatedBosses: Array.isArray(parsed.defeatedBosses) ? parsed.defeatedBosses : [],
    };
  } catch {
    return createInitialState();
  }
}

export function saveState(state: GameState): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // ignore storage quota errors
  }
}

export function getCurriculum(state: GameState): UnitData[] {
  return state.customCurriculum && state.customCurriculum.length > 0
    ? state.customCurriculum
    : DEFAULT_CURRICULUM;
}

export function getPlayerLevel(xp: number): number {
  return Math.max(1, Math.floor(xp / 120) + 1);
}

export function getXpProgressInLevel(xp: number): { current: number; needed: number; pct: number } {
  const current = xp % 120;
  const needed = 120;
  return { current, needed, pct: Math.min(100, Math.round((current / needed) * 100)) };
}

export function getBondLevel(bondXp: number): number {
  return Math.min(10, Math.max(1, Math.floor(bondXp / 45) + 1));
}

export function getBondTitle(level: number): string {
  if (level >= 10) return 'رفيقة الشاي الأبدية';
  if (level >= 8) return 'ثقة تامة';
  if (level >= 6) return 'صديقة مقربة';
  if (level >= 4) return 'طالبة مجتهدة';
  if (level >= 2) return 'بداية الألفة';
  return 'لقاء رسمي';
}

export function isFeverActive(state: GameState): boolean {
  return state.cheats.fireMode || state.combo >= 3;
}

export function shouldUseDarkSpriteSheet(state: GameState, inBossBattle: boolean): boolean {
  return state.darkMode || state.cheats.blackTeaTheme || inBossBattle || isFeverActive(state);
}

export function isLessonUnlocked(
  state: GameState,
  curriculum: UnitData[],
  lessonId: string,
): boolean {
  if (state.cheats.unlockAllLessons) return true;
  const flatLessons = curriculum.flatMap((u) => u.lessons);
  const idx = flatLessons.findIndex((l) => l.id === lessonId);
  if (idx <= 0) return true;
  const prev = flatLessons[idx - 1];
  return state.completedLessons.includes(prev.id) || state.defeatedBosses.includes(prev.id);
}

export interface AnswerOutcome {
  nextState: GameState;
  xpGained: number;
  gemsGained: number;
  ingredientEarned: TeaIngredientId | null;
  leveledUp: boolean;
  sprite: SpriteId;
  message: string;
}

export function applyAnswerResult(
  state: GameState,
  isCorrect: boolean,
  responseTimeMs: number,
  consecutiveWrong: number,
): AnswerOutcome {
  const prevLevel = getPlayerLevel(state.xp);

  if (isCorrect) {
    const newCombo = state.cheats.fireMode ? Math.max(7, state.combo + 1) : state.combo + 1;
    const speedBonus = responseTimeMs > 0 && responseTimeMs < 3000 ? 5 : 0;
    const comboBonus = Math.min(20, newCombo * 2);
    const baseXp = 15 + speedBonus + comboBonus;
    const xpGained = Math.round(baseXp * state.xpMultiplier);
    const gemsGained = newCombo >= 3 ? 3 : 1;

    // Rotate earned tea ingredients
    const pool: TeaIngredientId[] = ['tea', 'honey', 'lemon', 'mysterySpice'];
    const earned = pool[state.totalCorrect % pool.length];

    const nextState: GameState = {
      ...state,
      xp: state.xp + xpGained,
      gems: state.gems + gemsGained,
      streak: state.streak + 1,
      combo: newCombo,
      bestCombo: Math.max(state.bestCombo, newCombo),
      bondXp: state.bondXp + 6,
      totalCorrect: state.totalCorrect + 1,
      totalAnswered: state.totalAnswered + 1,
      ingredients: {
        ...state.ingredients,
        [earned]: state.ingredients[earned] + 1,
      },
    };

    const leveledUp = getPlayerLevel(nextState.xp) > prevLevel;
    const sprite: SpriteId = leveledUp
      ? 'EXP_JOY'
      : newCombo >= 3
      ? 'DARK_EXCITED'
      : speedBonus > 0
      ? 'EXP_SMUG'
      : 'EXP_EXCITED';

    const message = leveledUp
      ? `مبروك! ارتقيت إلى المستوى ${getPlayerLevel(nextState.xp)}!`
      : newCombo >= 3
      ? `كومبو ×${newCombo}! الهالة تشتعل من أجلك!`
      : speedBonus > 0
      ? 'أوه؟ سرعة مثيرة للإعجاب... لكن هل ستصمد أمام السؤال القادم؟'
      : 'إجابة صحيحة! أحسنت يا بطل.';

    return { nextState, xpGained, gemsGained, ingredientEarned: earned, leveledUp, sprite, message };
  }

  // Wrong answer
  const newHearts = state.cheats.immortal ? state.maxHearts : Math.max(0, state.hearts - 1);
  const brokenHighCombo = state.combo >= 3;
  const nextState: GameState = {
    ...state,
    hearts: newHearts,
    combo: state.cheats.fireMode ? 7 : 0,
    totalAnswered: state.totalAnswered + 1,
  };

  const sprite: SpriteId =
    brokenHighCombo || consecutiveWrong >= 3 || newHearts === 0
      ? 'TEA_SPILL'
      : consecutiveWrong >= 2
      ? 'EXP_PANIC'
      : 'EXP_GENTLE';

  const message =
    newHearts === 0
      ? 'وااااه!! نفدت القلوب وانسكب الشاي! لا تقلق، سنعيد المحاولة بعد استراحة.'
      : brokenHighCombo || consecutiveWrong >= 3
      ? 'وااااه!! انسكب الشاي من الصدمة! لنهدأ ونراجع السؤال.'
      : 'لا بأس، هذه المرة سأشجعك... راجع الملاحظة وحاول مرة أخرى.';

  return {
    nextState,
    xpGained: 0,
    gemsGained: 0,
    ingredientEarned: null,
    leveledUp: false,
    sprite,
    message,
  };
}

export function completeLesson(
  state: GameState,
  lessonId: string,
  xpReward: number,
  gemReward: number,
  isBoss: boolean,
  accuracyPct: number,
): GameState {
  const alreadyDone = state.completedLessons.includes(lessonId);
  const bonusXp = accuracyPct === 100 ? 25 : 0;
  const totalXp = Math.round(((alreadyDone ? Math.round(xpReward * 0.4) : xpReward) + bonusXp) * state.xpMultiplier);
  const totalGems = alreadyDone ? Math.max(2, Math.round(gemReward * 0.3)) : gemReward;

  return {
    ...state,
    xp: state.xp + totalXp,
    gems: state.gems + totalGems,
    bondXp: state.bondXp + (isBoss ? 25 : 12),
    xpMultiplier: 1, // consume tea x2 multiplier after finishing one lesson
    completedLessons: alreadyDone ? state.completedLessons : [...state.completedLessons, lessonId],
    defeatedBosses: isBoss && !state.defeatedBosses.includes(lessonId)
      ? [...state.defeatedBosses, lessonId]
      : state.defeatedBosses,
  };
}

export interface TeaBrewResult {
  quality: 'perfect' | 'chaos' | 'warm';
  xpBonus: number;
  bondBonus: number;
  multiplier: number;
  finalSprite: SpriteId;
  title: string;
  comment: string;
  nextState: GameState;
}

export function evaluateTeaRecipe(
  state: GameState,
  selected: TeaIngredientId[],
): TeaBrewResult | null {
  if (selected.length === 0) return null;
  // Check availability
  const counts: Record<TeaIngredientId, number> = { tea: 0, honey: 0, lemon: 0, mysterySpice: 0 };
  for (const id of selected) counts[id] += 1;
  for (const key of Object.keys(counts) as TeaIngredientId[]) {
    if (counts[key] > state.ingredients[key]) return null;
  }

  const nextIngredients: TeaInventory = {
    tea: state.ingredients.tea - counts.tea,
    honey: state.ingredients.honey - counts.honey,
    lemon: state.ingredients.lemon - counts.lemon,
    mysterySpice: state.ingredients.mysterySpice - counts.mysterySpice,
  };

  const hasMystery = counts.mysterySpice > 0;
  const isPerfect = !hasMystery && counts.tea >= 1 && counts.honey >= 1 && counts.lemon >= 1;

  if (hasMystery) {
    return {
      quality: 'chaos',
      xpBonus: 30,
      bondBonus: 10,
      multiplier: 1,
      finalSprite: 'TEA_CHAOS',
      title: 'شاي الفوضى الأسود!',
      comment: 'ما هذا الشيء الأسود الذي طبخته؟! سأشربه من أجلك فقط...',
      nextState: {
        ...state,
        ingredients: nextIngredients,
        xp: state.xp + 30,
        bondXp: state.bondXp + 10,
        hearts: Math.min(state.maxHearts, state.hearts + 1),
      },
    };
  }

  if (isPerfect) {
    return {
      quality: 'perfect',
      xpBonus: 50,
      bondBonus: 20,
      multiplier: 2,
      finalSprite: 'TEA_BLISS',
      title: 'شاي الفراشة المثالي!',
      comment: 'يا إلهي! هذا ألذ كوب شاي تذوقته! خذ مضاعف XP ×2 للدرس القادم.',
      nextState: {
        ...state,
        ingredients: nextIngredients,
        xp: state.xp + 50,
        bondXp: state.bondXp + 20,
        xpMultiplier: 2,
        hearts: state.maxHearts,
      },
    };
  }

  return {
    quality: 'warm',
    xpBonus: 25,
    bondBonus: 12,
    multiplier: 1,
    finalSprite: 'TEA_SIP',
    title: 'شاي استراحة دافئ',
    comment: 'كوب لطيف يريح الأعصاب ويجدد قلبك قبل مواصلة المذاكرة.',
    nextState: {
      ...state,
      ingredients: nextIngredients,
      xp: state.xp + 25,
      bondXp: state.bondXp + 12,
      hearts: Math.min(state.maxHearts, state.hearts + 1),
    },
  };
}

export interface CheatResult {
  valid: boolean;
  code: string;
  sprite: SpriteId;
  message: string;
  nextState: GameState;
}

export const CHEAT_CODE_LIST = [
  { code: 'TEAPARTY', category: 'موارد', desc: '+5000 XP و +100 جوهرة فوراً' },
  { code: 'IMMORTAL', category: 'حماية', desc: 'قلوب لا نهائية (∞)' },
  { code: 'FIREMODE', category: 'حماس', desc: 'تفعيل وضع النار (Combo ×7) طوال الدرس' },
  { code: 'SKIPBOSS', category: 'تقدم', desc: 'فتح جميع الدروس والوحدات وهزيمة الزعماء' },
  { code: 'SMARTCAT', category: 'مساعدة', desc: 'تمييز الإجابة الصحيحة بإطار أخضر خفيف' },
  { code: 'FREEZE', category: 'وقت', desc: 'إيقاف مؤقت معركة الزعيم' },
  { code: 'BLACKTEA', category: 'تسلية', desc: 'تحويل الواجهة لثيم الشاي الأسود الغامض!' },
  { code: 'SPILLIT', category: 'تسلية', desc: 'مقلب انسكاب الشاي الدرامي!' },
  { code: 'MAXBOND', category: 'علاقة', desc: 'رفع مستوى المودة إلى Lv.10 فوراً' },
  { code: 'UNLOCKALL', category: 'متجر', desc: 'فتح جميع الثيمات في المتجر مجاناً' },
  { code: 'CLEARALL', category: 'مطوّر', desc: 'إعادة ضبط كل الغش وبدء اللعب بنزاهة' },
] as const;

export function applyCheatCode(state: GameState, rawCode: string): CheatResult {
  const code = rawCode.trim().toUpperCase();
  const curriculum = getCurriculum(state);

  switch (code) {
    case 'TEAPARTY':
      return {
        valid: true,
        code,
        sprite: 'TEA_BLISS',
        message: 'يبدو أن شاي اليوم فاخر جداً! تفضل +5000 XP و +100 جوهرة.',
        nextState: {
          ...state,
          xp: state.xp + 5000,
          gems: state.gems + 100,
          usedCheat: true,
        },
      };
    case 'IMMORTAL':
      return {
        valid: true,
        code,
        sprite: 'EXP_SMUG',
        message: 'حسناً أيها الخالد، لنرى إن كنت تحتاجها أصلاً!',
        nextState: {
          ...state,
          hearts: state.maxHearts,
          cheats: { ...state.cheats, immortal: true },
          usedCheat: true,
        },
      };
    case 'FIREMODE':
      return {
        valid: true,
        code,
        sprite: 'DARK_EXCITED',
        message: 'توهج! دعنا نحرق الأسئلة معاً بوضع النار (Combo ×7)!',
        nextState: {
          ...state,
          combo: Math.max(7, state.combo),
          bestCombo: Math.max(7, state.bestCombo),
          cheats: { ...state.cheats, fireMode: true },
          usedCheat: true,
        },
      };
    case 'SKIPBOSS': {
      const allLessons = curriculum.flatMap((u) => u.lessons);
      const allIds = allLessons.map((l) => l.id);
      const bossIds = allLessons.filter((l) => l.isBoss).map((l) => l.id);
      return {
        valid: true,
        code,
        sprite: 'DARK_JOY',
        message: 'مستحيل! كيف تخطيت الاختبارات بهذه السرعة؟!',
        nextState: {
          ...state,
          completedLessons: Array.from(new Set([...state.completedLessons, ...allIds])),
          defeatedBosses: Array.from(new Set([...state.defeatedBosses, ...bossIds])),
          cheats: { ...state.cheats, unlockAllLessons: true },
          usedCheat: true,
        },
      };
    }
    case 'SMARTCAT':
      return {
        valid: true,
        code,
        sprite: 'EXP_THINK',
        message: 'همم... هذه المرة فقط سأهمس لك بالجواب بإطار أخضر خفيف.',
        nextState: {
          ...state,
          cheats: { ...state.cheats, smartCat: true },
          usedCheat: true,
        },
      };
    case 'FREEZE':
      return {
        valid: true,
        code,
        sprite: 'TEA_BLOW',
        message: 'حتى الوقت تجمّد مع نفخة الشاي...',
        nextState: {
          ...state,
          cheats: { ...state.cheats, freezeTimer: true },
          usedCheat: true,
        },
      };
    case 'BLACKTEA': {
      const nextChaos = !state.cheats.blackTeaTheme;
      return {
        valid: true,
        code,
        sprite: 'TEA_CHAOS',
        message: nextChaos
          ? 'ههههه! هذا شاي القوة المحظورة... اشربه على مسؤوليتك!'
          : 'أعدنا الشاي إلى طبيعته الزمردية الهادئة.',
        nextState: {
          ...state,
          cheats: { ...state.cheats, blackTeaTheme: nextChaos },
          usedCheat: true,
        },
      };
    }
    case 'SPILLIT':
      return {
        valid: true,
        code,
        sprite: 'TEA_SPILL',
        message: 'وااااه!! لقد أفزعتني!! انسكب الشاي كله!',
        nextState: { ...state },
      };
    case 'MAXBOND':
      return {
        valid: true,
        code,
        sprite: 'EXP_CONTENT',
        message: 'أشعر أننا ندرس معاً منذ زمن طويل...',
        nextState: {
          ...state,
          bondXp: Math.max(state.bondXp, 450),
          usedCheat: true,
        },
      };
    case 'UNLOCKALL':
      return {
        valid: true,
        code,
        sprite: 'EXP_EXCITED',
        message: 'التسوق المجاني؟ يا لها من صفقة رائعة! تم فتح كل الثيمات.',
        nextState: {
          ...state,
          unlockedSkins: SHOP_SKINS.map((s) => s.id),
          usedCheat: true,
        },
      };
    case 'CLEARALL':
      return {
        valid: true,
        code,
        sprite: 'EXP_POUT',
        message: 'أعدنا عقارب الساعة للخلف... لنبدأ بنزاهة!',
        nextState: {
          ...createInitialState(),
          soundEnabled: state.soundEnabled,
          speechEnabled: state.speechEnabled,
          darkMode: state.darkMode,
        },
      };
    default:
      return {
        valid: false,
        code,
        sprite: 'EXP_POUT',
        message: 'كود غير معروف... تأكد من الحروف الإنجليزية (مثلاً TEAPARTY).',
        nextState: state,
      };
  }
}

export function buyOrEquipSkin(state: GameState, skinId: SkinId): { ok: boolean; nextState: GameState; message: string } {
  const skin = SHOP_SKINS.find((s) => s.id === skinId);
  if (!skin) return { ok: false, nextState: state, message: 'ثيم غير موجود.' };

  if (state.unlockedSkins.includes(skinId)) {
    return {
      ok: true,
      nextState: { ...state, activeSkin: skinId },
      message: `تم تفعيل ${skin.name}.`,
    };
  }

  if (state.gems < skin.cost) {
    return {
      ok: false,
      nextState: state,
      message: `تحتاج إلى ${skin.cost} جوهرة لفتح ${skin.name}.`,
    };
  }

  return {
    ok: true,
    nextState: {
      ...state,
      gems: state.gems - skin.cost,
      unlockedSkins: [...state.unlockedSkins, skinId],
      activeSkin: skinId,
    },
    message: `تم شراء وتفعيل ${skin.name}!`,
  };
}
