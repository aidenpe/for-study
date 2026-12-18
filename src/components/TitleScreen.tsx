import { useRef, useState } from 'react';
import { Coffee, Play, Sparkles } from 'lucide-react';
import { KIT_ASSETS } from '../data/sprites';
import type { SkinId } from '../game/engine';

interface TitleScreenProps {
  skin: SkinId;
  darkMode: boolean;
  hasProgress: boolean;
  onStart: () => void;
  onOpenTea: () => void;
  onHairpinTrigger: () => void;
}

export function TitleScreen({
  skin,
  hasProgress,
  onStart,
  onOpenTea,
  onHairpinTrigger,
}: TitleScreenProps) {
  const tapsRef = useRef<number[]>([]);
  const [tapCount, setTapCount] = useState(0);

  const handleButterflyClick = () => {
    const now = Date.now();
    const recent = [...tapsRef.current, now].filter((t) => now - t < 2400);
    tapsRef.current = recent;
    setTapCount(recent.length);
    if (recent.length >= 5) {
      tapsRef.current = [];
      setTapCount(0);
      onHairpinTrigger();
    }
  };

  return (
    <div className="relative min-h-screen vn-backdrop flex flex-col justify-between px-5 py-6 sm:px-10 sm:py-8 overflow-hidden">
      {/* Main Split Showcase */}
      <div className="flex-1 w-full max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-12 items-center gap-6 lg:gap-8">
        {/* Title & CTA Zone */}
        <div className="lg:col-span-6 flex flex-col items-center lg:items-start text-center lg:text-right order-2 lg:order-1">
          {/* Real Extracted Emerald Butterfly Crest (Also 5-tap secret trigger!) */}
          <div className="mb-4 inline-flex items-center gap-3">
            <button
              type="button"
              onClick={handleButterflyClick}
              aria-label="دبوس الفراشة الزمردية السري"
              title="دبوس الفراشة"
              className="relative cursor-pointer hover:scale-110 transition-transform active:scale-95 focus-visible:outline-2 focus-visible:outline-emerald-400 rounded-xl p-0.5"
            >
              <img
                src={KIT_ASSETS.butterflyPin}
                alt="الفراشة الزمردية"
                className="w-10 h-14 object-contain drop-shadow-md"
              />
              {tapCount >= 2 && (
                <span className="absolute -top-1 -left-1 px-1.5 py-0.5 rounded-full bg-[var(--accent-primary)] text-white text-[10px] font-mono-num font-bold">
                  {tapCount}/5
                </span>
              )}
            </button>
            <span className="text-sm font-semibold text-[var(--text-secondary)]">
              الخامس العلمي · الفصل الثاني
            </span>
          </div>

          <h1
            className="font-display font-extrabold text-[clamp(2.25rem,4.4vw,3.75rem)] leading-[1.18] tracking-tight text-[var(--text-primary)] mb-4"
            style={{ textWrap: 'balance' }}
          >
            أكاديمية الفراشة وحفلة الشاي
          </h1>

          <p className="text-base sm:text-lg leading-relaxed text-[var(--text-secondary)] max-w-xl mb-8">
            رحلة فيجوال نوفل تفاعلية لمادة الأحياء:{' '}
            <strong className="text-[var(--text-primary)] font-bold">
              التنفس والتبادل الغازي
            </strong>
            . رافق معلمتك ذات التعابير الحية، حضّر لها الشاي لتضاعف نقاطك، وخُض مناظرات الزعماء.
          </p>

          <div className="flex flex-wrap items-center justify-center lg:justify-start gap-3">
            <button
              type="button"
              data-start="true"
              onClick={onStart}
              className="inline-flex items-center justify-center gap-2.5 px-8 py-3.5 rounded-2xl bg-[var(--accent-primary)] hover:bg-[var(--accent-hover)] text-white font-display font-bold text-lg shadow-lg shadow-[var(--accent-glow)] transition-transform active:scale-[0.98] cursor-pointer whitespace-nowrap"
            >
              <Play className="w-5 h-5 fill-current" />
              <span>{hasProgress ? 'متابعة الدراسة' : 'ابدأ الرحلة الآن'}</span>
            </button>

            <button
              type="button"
              onClick={onOpenTea}
              className="inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-2xl glass-panel text-[var(--text-primary)] font-semibold text-base hover:bg-[var(--accent-soft)] transition-colors cursor-pointer whitespace-nowrap"
            >
              <Coffee className="w-5 h-5 text-[var(--accent-primary)]" />
              <span>غرفة الشاي</span>
            </button>
          </div>
        </div>

        {/* Full-Body Character Showcase (from Kit Sheet!) */}
        <div className="lg:col-span-6 relative flex flex-col items-center justify-center order-1 lg:order-2 select-none">
          {/* Aura behind full-body stand */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[360px] h-[360px] rounded-full blur-3xl opacity-80"
            style={{
              background:
                'radial-gradient(circle, var(--aura-color-a) 0%, var(--aura-color-b) 52%, transparent 74%)',
            }}
          />

          {/* Floating real butterflies */}
          <img
            src={KIT_ASSETS.butterflyPin}
            alt=""
            aria-hidden="true"
            className="pointer-events-none absolute top-[12%] right-[18%] w-7 h-10 object-contain opacity-80"
            style={{ animation: 'floatPetal 6.5s ease-in-out infinite' }}
          />
          <img
            src={KIT_ASSETS.butterflyPin}
            alt=""
            aria-hidden="true"
            className="pointer-events-none absolute top-[28%] left-[16%] w-5 h-8 object-contain opacity-65"
            style={{ animation: 'floatPetal 7.2s ease-in-out 1.4s infinite' }}
          />

          <div className="relative z-10 anim-breath flex flex-col items-center">
            <img
              src={KIT_ASSETS.fullStand}
              alt="معلمة الفراشة — الوقفة الكاملة"
              className="h-[340px] sm:h-[470px] w-auto object-contain"
              style={{
                filter:
                  skin === 'sakura'
                    ? 'drop-shadow(0 12px 26px rgba(244,114,182,0.34))'
                    : skin === 'lightning'
                    ? 'drop-shadow(0 12px 28px rgba(245,158,11,0.36))'
                    : skin === 'mystery'
                    ? 'drop-shadow(0 12px 28px rgba(139,92,246,0.4))'
                    : 'drop-shadow(0 14px 26px rgba(16,185,129,0.26))',
              }}
            />
          </div>

          <div className="relative z-20 -mt-5 w-full max-w-md glass-panel rounded-2xl px-4 py-3 shadow-sm flex items-center gap-3">
            <img
              src={KIT_ASSETS.faces.smile}
              alt=""
              aria-hidden="true"
              className="w-11 h-11 rounded-full object-cover object-top border border-[var(--surface-border)] bg-[var(--canvas-bg)] shrink-0"
            />
            <div className="min-w-0">
              <div className="font-display font-bold text-sm text-[var(--accent-primary)]">
                معلمة الفراشة
              </div>
              <p className="text-xs sm:text-sm text-[var(--text-primary)] leading-snug">
                أهلاً بك! هل أنت مستعد لإتقان التنفس والتبادل الغازي… أم جئت للشاي فقط؟
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Subtle borderless bottom hint */}
      <footer className="w-full max-w-6xl mx-auto pt-4 flex flex-wrap items-center justify-center sm:justify-between gap-2 text-xs text-[var(--text-secondary)]">
        <div className="flex items-center gap-2">
          <span>يعمل محلياً 100%</span>
          <span aria-hidden="true">·</span>
          <span>4 وحدات دراسية</span>
          <span aria-hidden="true">·</span>
          <span>الملزمة كاملة (ص 34–50)</span>
          <span aria-hidden="true">·</span>
          <span>بطاقات مراجعة 3D</span>
        </div>
        <div className="inline-flex items-center gap-1.5 opacity-80">
          <Sparkles className="w-3.5 h-3.5 text-[var(--accent-primary)]" />
          <span>Enter للبدء السريع</span>
        </div>
      </footer>
    </div>
  );
}
