export type SpriteSheetId = 'tea' | 'light' | 'dark';

export type SpriteId =
  | 'TEA_IDLE'
  | 'TEA_READY'
  | 'TEA_CHAOS'
  | 'TEA_POUR'
  | 'TEA_SIP'
  | 'TEA_BLOW'
  | 'TEA_BLISS'
  | 'TEA_SPILL'
  | 'EXP_POUT'
  | 'EXP_SMUG'
  | 'EXP_EXCITED'
  | 'EXP_THINK'
  | 'EXP_GENTLE'
  | 'EXP_CONTENT'
  | 'EXP_JOY'
  | 'EXP_PANIC'
  | 'DARK_POUT'
  | 'DARK_SMUG'
  | 'DARK_EXCITED'
  | 'DARK_THINK'
  | 'DARK_GENTLE'
  | 'DARK_CONTENT'
  | 'DARK_JOY'
  | 'DARK_PANIC';

export type SpriteAnimationKind = 'breath' | 'bounce' | 'shake' | 'lean' | 'lift';

export interface SpriteSheetMeta {
  id: SpriteSheetId;
  url: string;
  cols: number;
  rows: number;
  cellWidth: number;
  cellHeight: number;
  isDarkSheet: boolean;
}

export const KIT_ASSETS = {
  fullStand: '/assets/kit/full_stand.png',
  fullTeacher: '/assets/kit/full_teacher.png',
  butterflyPin: '/assets/kit/butterfly_pin.png',
  blazerIcon: '/assets/kit/blazer_icon.png',
  collarIcon: '/assets/kit/collar_icon.png',
  bustThink: '/assets/kit/bust_think.png',
  bustWave: '/assets/kit/bust_wave.png',
  faces: {
    pout: '/assets/kit/face_pout.png',
    smile: '/assets/kit/face_smile.png',
    think: '/assets/kit/face_think.png',
    surprise: '/assets/kit/face_surprise.png',
    worry: '/assets/kit/face_worry.png',
    smirk: '/assets/kit/face_smirk.png',
    blush: '/assets/kit/face_blush.png',
    sleep: '/assets/kit/face_sleep.png',
  },
} as const;

export type FaceIconKey = keyof typeof KIT_ASSETS.faces;

export const SPRITE_SHEETS: Record<SpriteSheetId, SpriteSheetMeta> = {
  // Upgraded crisp transparent 1344x756 (4x2, cell 336x378) Tea Ritual sheet
  tea: {
    id: 'tea',
    url: '/assets/aistudio/image_380dda79.png',
    cols: 4,
    rows: 2,
    cellWidth: 336,
    cellHeight: 378,
    isDarkSheet: false,
  },
  // Upgraded crisp transparent 1344x756 (4x2, cell 336x378) Core Expressions sheet
  light: {
    id: 'light',
    url: '/assets/aistudio/image_dec4ea47.png',
    cols: 4,
    rows: 2,
    cellWidth: 336,
    cellHeight: 378,
    isDarkSheet: false,
  },
  // Dark / Fever / Boss Mode sheet (1440x720, 4x2, cell 360x360)
  dark: {
    id: 'dark',
    url: '/assets/aistudio/image_4f87882f.png',
    cols: 4,
    rows: 2,
    cellWidth: 360,
    cellHeight: 360,
    isDarkSheet: true,
  },
};

export interface SpriteFrameMeta {
  id: SpriteId;
  sheet: SpriteSheetId;
  row: 0 | 1;
  col: 0 | 1 | 2 | 3;
  animation: SpriteAnimationKind;
  hasSteam?: boolean;
  hasSparkles?: boolean;
  labelAr: string;
}

export const SPRITE_FRAMES: Record<SpriteId, SpriteFrameMeta> = {
  // Sheet 1: Tea Rituals (4 cols x 2 rows)
  TEA_IDLE: { id: 'TEA_IDLE', sheet: 'tea', row: 0, col: 0, animation: 'breath', labelAr: 'مسك الطقم' },
  TEA_READY: { id: 'TEA_READY', sheet: 'tea', row: 0, col: 1, animation: 'lift', labelAr: 'رفع الإبريق' },
  TEA_CHAOS: { id: 'TEA_CHAOS', sheet: 'tea', row: 0, col: 2, animation: 'shake', hasSparkles: true, labelAr: 'سكب حماسي ببريق' },
  TEA_POUR: { id: 'TEA_POUR', sheet: 'tea', row: 0, col: 3, animation: 'breath', hasSteam: true, labelAr: 'سكب هادئ' },
  TEA_SIP: { id: 'TEA_SIP', sheet: 'tea', row: 1, col: 0, animation: 'breath', labelAr: 'ارتشاف الشاي' },
  TEA_BLOW: { id: 'TEA_BLOW', sheet: 'tea', row: 1, col: 1, animation: 'lean', hasSteam: true, labelAr: 'استمتاع مغمض' },
  TEA_BLISS: { id: 'TEA_BLISS', sheet: 'tea', row: 1, col: 2, animation: 'bounce', hasSparkles: true, labelAr: 'سعادة غامرة!' },
  TEA_SPILL: { id: 'TEA_SPILL', sheet: 'tea', row: 1, col: 3, animation: 'shake', labelAr: 'صدمة وتطاير الشاي!' },

  // Sheet 2: Core Expressions (4 cols x 2 rows)
  EXP_POUT: { id: 'EXP_POUT', sheet: 'light', row: 0, col: 0, animation: 'breath', labelAr: 'عبوس انتظار' },
  EXP_SMUG: { id: 'EXP_SMUG', sheet: 'light', row: 0, col: 1, animation: 'lean', labelAr: 'شرح واثق' },
  EXP_EXCITED: { id: 'EXP_EXCITED', sheet: 'light', row: 0, col: 2, animation: 'bounce', hasSparkles: true, labelAr: 'ترحيب وإجابة صحيحة!' },
  EXP_THINK: { id: 'EXP_THINK', sheet: 'light', row: 0, col: 3, animation: 'lean', labelAr: 'تفكير وتلميح' },
  EXP_GENTLE: { id: 'EXP_GENTLE', sheet: 'light', row: 1, col: 0, animation: 'breath', labelAr: 'تعاطف ومواساة' },
  EXP_CONTENT: { id: 'EXP_CONTENT', sheet: 'light', row: 1, col: 1, animation: 'breath', labelAr: 'رضى هادئ' },
  EXP_JOY: { id: 'EXP_JOY', sheet: 'light', row: 1, col: 2, animation: 'bounce', hasSparkles: true, labelAr: 'فخر ومودة!' },
  EXP_PANIC: { id: 'EXP_PANIC', sheet: 'light', row: 1, col: 3, animation: 'shake', labelAr: 'صدمة وخطأ!' },

  // Sheet 3: Dark / Fever / Boss Mode Expressions (4 cols x 2 rows)
  DARK_POUT: { id: 'DARK_POUT', sheet: 'dark', row: 0, col: 0, animation: 'breath', labelAr: 'ترقب ليلي' },
  DARK_SMUG: { id: 'DARK_SMUG', sheet: 'dark', row: 0, col: 1, animation: 'lean', labelAr: 'تحدي الزعيم' },
  DARK_EXCITED: { id: 'DARK_EXCITED', sheet: 'dark', row: 0, col: 2, animation: 'bounce', hasSparkles: true, labelAr: 'اشتعال الكومبو!' },
  DARK_THINK: { id: 'DARK_THINK', sheet: 'dark', row: 0, col: 3, animation: 'lean', labelAr: 'تحليل ليلي' },
  DARK_GENTLE: { id: 'DARK_GENTLE', sheet: 'dark', row: 1, col: 0, animation: 'breath', labelAr: 'هدوء الليل' },
  DARK_CONTENT: { id: 'DARK_CONTENT', sheet: 'dark', row: 1, col: 1, animation: 'breath', labelAr: 'رضا ليلي' },
  DARK_JOY: { id: 'DARK_JOY', sheet: 'dark', row: 1, col: 2, animation: 'bounce', hasSparkles: true, labelAr: 'نصر متوهج!' },
  DARK_PANIC: { id: 'DARK_PANIC', sheet: 'dark', row: 1, col: 3, animation: 'shake', labelAr: 'خطر درامي!' },
};

const EXP_TO_DARK: Record<string, SpriteId> = {
  EXP_POUT: 'DARK_POUT',
  EXP_SMUG: 'DARK_SMUG',
  EXP_EXCITED: 'DARK_EXCITED',
  EXP_THINK: 'DARK_THINK',
  EXP_GENTLE: 'DARK_GENTLE',
  EXP_CONTENT: 'DARK_CONTENT',
  EXP_JOY: 'DARK_JOY',
  EXP_PANIC: 'DARK_PANIC',
};

const DARK_TO_EXP: Record<string, SpriteId> = {
  DARK_POUT: 'EXP_POUT',
  DARK_SMUG: 'EXP_SMUG',
  DARK_EXCITED: 'EXP_EXCITED',
  DARK_THINK: 'EXP_THINK',
  DARK_GENTLE: 'EXP_GENTLE',
  DARK_CONTENT: 'EXP_CONTENT',
  DARK_JOY: 'EXP_JOY',
  DARK_PANIC: 'EXP_PANIC',
};

export function resolveSpriteForMode(
  sprite: SpriteId,
  useDarkSheet: boolean,
): SpriteId {
  if (sprite.startsWith('TEA_')) return sprite;
  if (useDarkSheet && sprite in EXP_TO_DARK) return EXP_TO_DARK[sprite];
  if (!useDarkSheet && sprite in DARK_TO_EXP) return DARK_TO_EXP[sprite];
  return sprite;
}

export function getSpriteBackgroundStyle(spriteId: SpriteId): {
  backgroundImage: string;
  backgroundSize: string;
  backgroundPosition: string;
} {
  const frame = SPRITE_FRAMES[spriteId];
  const sheet = SPRITE_SHEETS[frame.sheet];
  const posX = (frame.col / (sheet.cols - 1)) * 100;
  const posY = (frame.row / (sheet.rows - 1)) * 100;
  return {
    backgroundImage: `url("${sheet.url}")`,
    backgroundSize: `${sheet.cols * 100}% ${sheet.rows * 100}%`,
    backgroundPosition: `${posX}% ${posY}%`,
  };
}
