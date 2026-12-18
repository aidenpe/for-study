import { useEffect, useRef, useState } from 'react';
import {
  KIT_ASSETS,
  SPRITE_FRAMES,
  SPRITE_SHEETS,
  getSpriteBackgroundStyle,
  type SpriteId,
} from '../data/sprites';
import type { SkinId } from '../game/engine';

interface CharacterStageProps {
  spriteId: SpriteId;
  skin: SkinId;
  isFever?: boolean;
  isBoss?: boolean;
  chaosMode?: boolean;
  size?: 'hero' | 'stage' | 'compact';
  onHairpinTrigger?: () => void;
  onHeadTap?: () => void;
  flash?: 'none' | 'red' | 'gold';
  dialogueText?: string;
  speakerName?: string;
  reactionTag?: string;
}

const SKIN_PARTICLE_COLOR: Record<SkinId, string> = {
  emerald: '#10b981',
  sakura: '#f472b6',
  lightning: '#fbbf24',
  mystery: '#a78bfa',
};

export function CharacterStage({
  spriteId,
  skin,
  isFever = false,
  isBoss = false,
  chaosMode = false,
  size = 'stage',
  onHairpinTrigger,
  onHeadTap,
  dialogueText,
  speakerName = 'معلمة الفراشة',
  reactionTag,
}: CharacterStageProps) {
  const [activeSprite, setActiveSprite] = useState<SpriteId>(spriteId);
  const [prevSprite, setPrevSprite] = useState<SpriteId | null>(null);
  const [animKey, setAnimKey] = useState(0);
  const hairpinTapsRef = useRef<number[]>([]);
  const [tapHint, setTapHint] = useState<number>(0);

  useEffect(() => {
    if (spriteId === activeSprite) return;
    setPrevSprite(activeSprite);
    setActiveSprite(spriteId);
    setAnimKey((k) => k + 1);
    const t = window.setTimeout(() => setPrevSprite(null), 220);
    return () => window.clearTimeout(t);
  }, [spriteId, activeSprite]);

  const frame = SPRITE_FRAMES[activeSprite];
  const sheet = SPRITE_SHEETS[frame.sheet];
  const isDarkSheet = sheet.isDarkSheet;

  // Exact ratios: light/tea = 336x378 (8:9), dark = 360x360 (1:1)
  const sizeClass =
    size === 'hero'
      ? isDarkSheet
        ? 'h-[320px] w-[320px] sm:h-[390px] sm:w-[390px]'
        : 'h-[340px] w-[302px] sm:h-[405px] sm:w-[360px]'
      : size === 'compact'
      ? isDarkSheet
        ? 'h-[205px] w-[205px] sm:h-[235px] sm:w-[235px]'
        : 'h-[225px] w-[200px] sm:h-[260px] sm:w-[231px]'
      : isDarkSheet
      ? 'h-[235px] w-[235px] sm:h-[290px] sm:w-[290px]'
      : 'h-[265px] w-[235px] sm:h-[324px] sm:w-[288px]';

  const animClass =
    frame.animation === 'bounce'
      ? 'anim-bounce'
      : frame.animation === 'shake'
      ? 'anim-shake'
      : frame.animation === 'lean'
      ? 'anim-lean'
      : frame.animation === 'lift'
      ? 'anim-lift'
      : '';

  const handleHairpinClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    const now = Date.now();
    const recent = [...hairpinTapsRef.current, now].filter((t) => now - t < 2400);
    hairpinTapsRef.current = recent;
    setTapHint(recent.length);
    if (recent.length >= 5) {
      hairpinTapsRef.current = [];
      setTapHint(0);
      onHairpinTrigger?.();
    } else if (onHeadTap && recent.length === 1) {
      onHeadTap();
    }
  };

  const particleColor = chaosMode ? '#c084fc' : isBoss ? '#fb7185' : SKIN_PARTICLE_COLOR[skin];

  return (
    <div className="relative flex flex-col items-center justify-center select-none w-full">
      {/* Ambient Aura Glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full transition-all duration-500"
        style={{
          width: isFever || isBoss ? '380px' : '310px',
          height: isFever || isBoss ? '380px' : '310px',
          background: isBoss
            ? 'radial-gradient(circle, rgba(225,29,72,0.34) 0%, rgba(124,58,237,0.22) 45%, transparent 72%)'
            : isFever
            ? 'radial-gradient(circle, rgba(56,189,248,0.34) 0%, rgba(16,185,129,0.2) 48%, transparent 72%)'
            : chaosMode
            ? 'radial-gradient(circle, rgba(168,85,247,0.44) 0%, rgba(15,23,42,0.2) 52%, transparent 74%)'
            : `radial-gradient(circle, var(--aura-color-a) 0%, var(--aura-color-b) 50%, transparent 74%)`,
          filter: 'blur(26px)',
        }}
      />

      {/* Ambient Floating Real Emerald Butterflies / Skin Petals */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        {[0, 1, 2, 3].map((i) =>
          skin === 'emerald' && !chaosMode && !isBoss ? (
            <img
              key={`bf-${i}`}
              src={KIT_ASSETS.butterflyPin}
              alt=""
              className="absolute w-6 h-8 object-contain opacity-75"
              style={{
                left: `${16 + i * 21}%`,
                top: `${4 + (i % 2) * 12}%`,
                animation: `floatPetal ${6 + i * 1.2}s ease-in-out ${i * 1.1}s infinite`,
              }}
            />
          ) : (
            <svg
              key={`${skin}-${i}`}
              viewBox="0 0 24 24"
              className="absolute w-4 h-4 opacity-70"
              style={{
                left: `${18 + i * 19}%`,
                top: `${4 + (i % 2) * 10}%`,
                fill: particleColor,
                animation: `floatPetal ${5.5 + i * 1.1}s ease-in-out ${i * 0.9}s infinite`,
              }}
            >
              {skin === 'sakura' ? (
                <path d="M12 2C9 6 5 8 5 13a7 7 0 0 0 14 0c0-5-4-7-7-11Z" />
              ) : skin === 'lightning' ? (
                <path d="M13 2 4 14h6l-1 8 9-12h-6l1-8Z" />
              ) : (
                <path d="M12 12C9 6 3 4 3 9c0 3 3 5 6 4-2 2-3 5-1 7 2 1 4-1 4-4 0 3 2 5 4 4 2-2 1-5-1-7 3 1 6-1 6-4 0-5-6-3-9 3Z" />
              )}
            </svg>
          ),
        )}
      </div>

      {/* Pseudo-Live2D Character Sprite Wrapper */}
      <div className="relative z-10 flex items-center justify-center">
        <div
          key={animKey}
          className={`relative anim-breath transition-all duration-300 ${sizeClass}`}
        >
          <div className={`relative w-full h-full ${animClass}`}>
            {/* Previous Frame (crossfade out) */}
            {prevSprite && (
              <div
                aria-hidden="true"
                className={`absolute inset-0 bg-no-repeat transition-opacity duration-200 opacity-0 ${
                  SPRITE_SHEETS[SPRITE_FRAMES[prevSprite].sheet].isDarkSheet ? 'dark-sprite-blend' : ''
                }`}
                style={getSpriteBackgroundStyle(prevSprite)}
              />
            )}

            {/* Active Frame */}
            <div
              role="img"
              aria-label={`شخصية معلمة الفراشة - ${frame.labelAr}`}
              className={`absolute inset-0 bg-no-repeat transition-transform duration-200 ${
                isDarkSheet ? 'dark-sprite-blend' : ''
              }`}
              style={{
                ...getSpriteBackgroundStyle(activeSprite),
                filter:
                  skin === 'sakura'
                    ? 'drop-shadow(0 8px 22px rgba(244,114,182,0.34))'
                    : skin === 'lightning'
                    ? 'drop-shadow(0 8px 24px rgba(245,158,11,0.36))'
                    : skin === 'mystery'
                    ? 'drop-shadow(0 8px 24px rgba(139,92,246,0.4))'
                    : 'drop-shadow(0 10px 22px rgba(16,185,129,0.22))',
              }}
            />

            {/* Animated Steam Puffs for TEA_BLOW / TEA_POUR */}
            {frame.hasSteam && (
              <div aria-hidden="true" className="pointer-events-none absolute left-[8%] top-[44%] w-16 h-12">
                {[0, 1, 2].map((idx) => (
                  <svg
                    key={idx}
                    viewBox="0 0 40 24"
                    className="absolute w-10 h-6"
                    style={{
                      left: idx * 8,
                      top: idx * 4,
                      animation: `steamDrift ${1.7 + idx * 0.35}s ease-out ${idx * 0.45}s infinite`,
                    }}
                  >
                    <path
                      d="M6 16c0-5 5-8 10-7 2-5 10-6 13-1 5 0 8 4 6 8-1 4-6 5-10 4H11c-3 0-5-2-5-4Z"
                      fill="rgba(255,255,255,0.72)"
                    />
                  </svg>
                ))}
              </div>
            )}

            {/* Sparkles on Excited / Joy / Bliss / Chaos */}
            {frame.hasSparkles && (
              <div aria-hidden="true" className="pointer-events-none absolute inset-0">
                {[
                  { x: '16%', y: '22%', tx: '-28px', ty: '-38px', d: '0s' },
                  { x: '82%', y: '26%', tx: '30px', ty: '-42px', d: '0.15s' },
                  { x: '24%', y: '56%', tx: '-34px', ty: '-22px', d: '0.3s' },
                  { x: '78%', y: '58%', tx: '26px', ty: '-28px', d: '0.45s' },
                ].map((s, i) => (
                  <svg
                    key={i}
                    viewBox="0 0 24 24"
                    className="absolute w-5 h-5"
                    style={{
                      left: s.x,
                      top: s.y,
                      fill: activeSprite === 'TEA_CHAOS' ? '#c084fc' : isDarkSheet ? '#38bdf8' : '#fbbf24',
                      ['--tx' as string]: s.tx,
                      ['--ty' as string]: s.ty,
                      animation: `sparklePop 0.9s ease-out ${s.d} both`,
                    }}
                  >
                    <path d="M12 2l2.2 6.8L21 11l-6.8 2.2L12 20l-2.2-6.8L3 11l6.8-2.2L12 2z" />
                  </svg>
                ))}
              </div>
            )}

            {/* Secret Clickable Butterfly Hairpin Zone (5 taps unlocks Cheat Modal) */}
            {onHairpinTrigger && (
              <button
                type="button"
                onClick={handleHairpinClick}
                aria-label="دبوس الفراشة السري"
                title="دبوس الفراشة"
                className="absolute top-[10%] right-[10%] sm:right-[12%] w-[24%] h-[21%] rounded-full cursor-pointer focus-visible:outline-2 focus-visible:outline-emerald-400 bg-transparent hover:bg-emerald-400/10 transition-colors"
              />
            )}

            {/* Tap Head Reaction Button */}
            {onHeadTap && (
              <button
                type="button"
                onClick={onHeadTap}
                aria-label="التفاعل مع معلمة الفراشة"
                className="absolute top-[4%] left-[26%] w-[40%] h-[22%] rounded-full cursor-pointer bg-transparent focus-visible:outline-2 focus-visible:outline-emerald-400"
              />
            )}
          </div>
        </div>

        {/* Hairpin subtle tap counter cue only once user starts tapping */}
        {tapHint >= 2 && (
          <div className="pointer-events-none absolute top-2 right-2 glass-panel px-2.5 py-1 rounded-full text-xs font-mono-num text-[var(--accent-primary)]">
            {tapHint}/5
          </div>
        )}
      </div>

      {/* Optional Visual Novel Dialogue Bubble seamlessly anchoring bottom edge */}
      {dialogueText && (
        <div className="relative z-20 w-full max-w-2xl glass-panel rounded-2xl px-4 py-3 sm:px-5 sm:py-3.5 shadow-sm -mt-4 sm:-mt-5">
          <div className="flex items-center justify-between gap-2 mb-1">
            <span className="font-display font-bold text-sm text-[var(--accent-primary)]">
              {speakerName}
            </span>
            {reactionTag && (
              <span className="text-xs text-[var(--text-secondary)]">
                {reactionTag}
              </span>
            )}
          </div>
          <p className="text-sm sm:text-[15px] leading-relaxed text-[var(--text-primary)]">
            {dialogueText}
          </p>
        </div>
      )}
    </div>
  );
}
