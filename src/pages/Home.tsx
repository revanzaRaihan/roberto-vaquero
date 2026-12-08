import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type MouseEvent,
} from 'react';
import {
  AnimatePresence,
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
  type MotionValue,
} from 'framer-motion';
import {
  CaptionArrowIcon,
  StarburstIcon,
  WaveformIcon,
} from '../components/EditorialIcons';
import {
  EDITORIAL_STATEMENT,
  GALLERY_ITEMS,
  HERO_RELEASE,
  SOCIAL_LINKS,
  STREAMING_LINKS,
  type GalleryItem,
  type StatementToken,
} from '../data/roberto';

const EXPO_OUT = [0.16, 1, 0.3, 1] as const;

const AMP_FLICKER_DELAYS = [
  0.04, 0.18, 0.1, 0.26, 0.08, 0.22, 0.14, 0.3, 0.06,
] as const;

const ROW_HEIGHT_CLASSES: Record<GalleryItem['row'], string> = {
  1: 'h-40 sm:h-52 md:h-64 lg:h-80',
  2: 'h-40 sm:h-64 md:h-72 lg:h-96',
  3: 'h-40 sm:h-36 md:h-44 lg:h-52',
};

const FOOTER_SOCIAL_STEPS = [
  'pr-0',
  'pr-[1.25em]',
  'pr-[2.2em]',
  'pr-[3.6em]',
] as const;

interface OrbitalMetrics {
  w: number;
  h: number;
  sx: number;
  sy: number;
  heroTop: number;
  heroBottom: number;
  heroLeft: number;
  heroWidth: number;
  galTop: number;
  galBottom: number;
}

const DEFAULT_METRICS: OrbitalMetrics = {
  w: 1000,
  h: 2200,
  sx: 505,
  sy: 880,
  heroTop: 115,
  heroBottom: 560,
  heroLeft: 160,
  heroWidth: 680,
  galTop: 1250,
  galBottom: 1740,
};

function buildOrbitalPaths(m: OrbitalMetrics): string[] {
  const { w, h, sx, sy, heroBottom, heroLeft, heroWidth, galTop, galBottom } = m;
  const upperSpan = Math.max(120, sy - heroBottom);
  const lowerSpan = Math.max(140, galTop - sy);
  const footerSpan = Math.max(120, h - galBottom);
  const heroExitLeftX = heroLeft + 0.075 * heroWidth;
  const heroExitRightX = heroLeft + 0.85 * heroWidth;

  const arc1 = [
    `M ${(heroLeft + 0.42 * heroWidth).toFixed(1)} 0`,
    `C ${(heroLeft + 0.14 * heroWidth).toFixed(1)} ${(heroBottom * 0.26).toFixed(1)}, ${(heroExitLeftX - 0.04 * heroWidth).toFixed(1)} ${(heroBottom * 0.68).toFixed(1)}, ${heroExitLeftX.toFixed(1)} ${heroBottom.toFixed(1)}`,
    `C ${(heroExitLeftX + (sx - heroExitLeftX) * 0.18).toFixed(1)} ${(heroBottom + upperSpan * 0.38).toFixed(1)}, ${(heroExitLeftX + (sx - heroExitLeftX) * 0.52).toFixed(1)} ${(sy - upperSpan * 0.28).toFixed(1)}, ${sx.toFixed(1)} ${sy.toFixed(1)}`,
    `C ${(0.655 * w).toFixed(1)} ${(sy + lowerSpan * 0.3).toFixed(1)}, ${(0.775 * w).toFixed(1)} ${(galTop - lowerSpan * 0.28).toFixed(1)}, ${(0.842 * w).toFixed(1)} ${galTop.toFixed(1)}`,
    `C ${(0.885 * w).toFixed(1)} ${((galTop + galBottom) * 0.5).toFixed(1)}, ${(0.865 * w).toFixed(1)} ${(galBottom - 20).toFixed(1)}, ${(0.843 * w).toFixed(1)} ${galBottom.toFixed(1)}`,
    `C ${(0.815 * w).toFixed(1)} ${(galBottom + footerSpan * 0.38).toFixed(1)}, ${(0.775 * w).toFixed(1)} ${(galBottom + footerSpan * 0.72).toFixed(1)}, ${(0.742 * w).toFixed(1)} ${h.toFixed(1)}`,
  ].join(' ');

  const arc2StartY = heroBottom + upperSpan * 0.08;
  const arc2 = [
    `M ${w.toFixed(1)} ${arc2StartY.toFixed(1)}`,
    `C ${(0.835 * w).toFixed(1)} ${(heroBottom + upperSpan * 0.34).toFixed(1)}, ${(0.655 * w).toFixed(1)} ${(sy - upperSpan * 0.24).toFixed(1)}, ${sx.toFixed(1)} ${sy.toFixed(1)}`,
    `C ${(0.345 * w).toFixed(1)} ${(sy + lowerSpan * 0.26).toFixed(1)}, ${(0.215 * w).toFixed(1)} ${(galTop - lowerSpan * 0.28).toFixed(1)}, ${(0.148 * w).toFixed(1)} ${galTop.toFixed(1)}`,
    `C ${(0.095 * w).toFixed(1)} ${((galTop + galBottom) * 0.5).toFixed(1)}, ${(0.092 * w).toFixed(1)} ${(galBottom - 20).toFixed(1)}, ${(0.089 * w).toFixed(1)} ${galBottom.toFixed(1)}`,
    `C ${(0.076 * w).toFixed(1)} ${(galBottom + footerSpan * 0.35).toFixed(1)}, ${(0.045 * w).toFixed(1)} ${(galBottom + footerSpan * 0.68).toFixed(1)}, ${(0.008 * w).toFixed(1)} ${(h - footerSpan * 0.04).toFixed(1)}`,
  ].join(' ');

  const arc3StartY = sy - upperSpan * 0.14;
  const arc3EndY = sy + lowerSpan * 0.72;
  const arc3 = [
    `M 0 ${arc3StartY.toFixed(1)}`,
    `C ${(0.18 * w).toFixed(1)} ${(sy - upperSpan * 0.11).toFixed(1)}, ${(0.35 * w).toFixed(1)} ${(sy - upperSpan * 0.055).toFixed(1)}, ${sx.toFixed(1)} ${sy.toFixed(1)}`,
    `C ${(0.665 * w).toFixed(1)} ${(sy + lowerSpan * 0.09).toFixed(1)}, ${(0.84 * w).toFixed(1)} ${(sy + lowerSpan * 0.36).toFixed(1)}, ${w.toFixed(1)} ${arc3EndY.toFixed(1)}`,
  ].join(' ');

  const arc4 = `M ${heroExitRightX.toFixed(1)} ${heroBottom.toFixed(1)} Q ${((heroExitRightX + w) * 0.5).toFixed(1)} ${(heroBottom + upperSpan * 0.15).toFixed(1)} ${w.toFixed(1)} ${(heroBottom + upperSpan * 0.32).toFixed(1)}`;

  const arc5 = `M 0 ${(h - footerSpan * 0.04).toFixed(1)} C ${(0.14 * w).toFixed(1)} ${(galBottom + footerSpan * 0.76).toFixed(1)}, ${(0.34 * w).toFixed(1)} ${(galBottom + footerSpan * 0.62).toFixed(1)}, ${(0.62 * w).toFixed(1)} ${(galBottom + footerSpan * 0.78).toFixed(1)}`;

  return [arc1, arc2, arc3, arc4, arc5];
}

function splitTokensIntoWords(tokens: readonly StatementToken[]) {
  const words: { word: string; highlighted?: boolean }[] = [];
  for (const token of tokens) {
    const parts = token.text.trim().split(/\s+/).filter(Boolean);
    for (const part of parts) {
      words.push({ word: part, highlighted: token.highlighted });
    }
  }
  return words;
}

function StarburstDivider({ className = '' }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={`flex w-full items-center justify-center gap-3.5 sm:gap-4 text-ink ${className}`}
    >
      {[
        { cls: 'h-3.5 w-3.5 sm:h-5 sm:w-5', endRotate: 0 },
        { cls: 'h-6 w-6 sm:h-9 sm:w-9', endRotate: -3 },
        { cls: 'h-3.5 w-3.5 sm:h-5 sm:w-5', endRotate: 0 },
      ].map((star, idx) => (
        <motion.div
          key={idx}
          initial={{ opacity: 0, scale: 0.55, rotate: -20 }}
          whileInView={{ opacity: 1, scale: 1, rotate: star.endRotate }}
          viewport={{ once: true, amount: 0.5 }}
          transition={{
            duration: 0.45,
            delay: idx * 0.06,
            ease: EXPO_OUT,
          }}
        >
          <StarburstIcon className={star.cls} />
        </motion.div>
      ))}
    </div>
  );
}

interface HeroWingCardProps {
  side: 'left' | 'right';
  heroReady: boolean;
  heroMissing: boolean;
  parallaxY: MotionValue<number>;
  onHeroError: () => void;
  onSelect: () => void;
}

function HeroWingCard({
  side,
  heroReady,
  heroMissing,
  parallaxY,
  onHeroError,
  onSelect,
}: HeroWingCardProps) {
  const isLeft = side === 'left';
  const positionClass = isLeft ? 'left-[-21.5%]' : 'right-[-21.5%]';

  return (
    <motion.div
      aria-hidden="true"
      onClick={onSelect}
      style={{ y: parallaxY }}
      initial={{
        x: isLeft ? '38%' : '-38%',
        rotate: 0,
        scale: 0.92,
        opacity: 0,
      }}
      animate={
        heroReady
          ? {
              x: '0%',
              rotate: isLeft ? -11 : 11,
              scale: 1,
              opacity: 1,
            }
          : {
              x: isLeft ? '38%' : '-38%',
              rotate: 0,
              scale: 0.92,
              opacity: 0,
            }
      }
      transition={{ duration: 0.78, delay: 0.16, ease: EXPO_OUT }}
      className={`hidden sm:block absolute bottom-[3.2%] z-10 w-[57.8%] origin-center cursor-pointer rounded-[1.1vw] border-b-[2.5px] sm:border-b-[3.5px] border-ink bg-cobalt pt-[0.9vw] px-[0.9vw] pb-0 select-none brightness-[0.9] transition-opacity hover:opacity-95 ${positionClass}`}
    >
      <div className="relative aspect-[16/10.3] w-full overflow-hidden rounded-[0.85vw] bg-[#0a0c16]">
        {!heroMissing ? (
          <img
            src={HERO_RELEASE.heroImage}
            alt=""
            onError={onHeroError}
            className="h-full w-full object-cover object-[center_52%]"
          />
        ) : (
          <div className="h-full w-full bg-[radial-gradient(circle_at_45%_38%,#1b1542_0%,#090812_72%)]" />
        )}

        <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-black/30 via-black/5 to-black/35" />

        <div className="pointer-events-none absolute inset-x-0 top-[6.5%] flex justify-center px-2">
          <span className="font-vortigra whitespace-nowrap text-center text-[clamp(0.75rem,2.15vw,3.1rem)] font-normal uppercase tracking-wide text-ink leading-none drop-shadow-[0_2px_8px_rgba(0,0,0,0.5)]">
            {HERO_RELEASE.title}
          </span>
        </div>

        <div className="pointer-events-none absolute inset-x-0 bottom-[5.5%] flex justify-center px-2">
          <span className="font-vortigra whitespace-nowrap text-center text-[clamp(0.62rem,1.55vw,2.2rem)] font-normal text-ink leading-none drop-shadow-[0_2px_6px_rgba(0,0,0,0.55)]">
            {HERO_RELEASE.status}
          </span>
        </div>
      </div>

      <div className="flex items-center justify-between py-[0.85vw] px-[0.5vw] font-vortigra text-[clamp(0.72rem,1.85vw,2.5rem)] leading-none text-ink">
        <span>roberto</span>
        <span>vaquero</span>
      </div>
    </motion.div>
  );
}

interface GalleryCellProps {
  item: GalleryItem;
  index: number;
  galleryProgress: MotionValue<number>;
  reducedMotion: boolean;
}

function GalleryCell({
  item,
  index,
  galleryProgress,
  reducedMotion,
}: GalleryCellProps) {
  const [imageMissing, setImageMissing] = useState(false);
  const imgY = useTransform(
    galleryProgress,
    [0, 1],
    reducedMotion ? ['0%', '0%'] : ['-4%', '4%']
  );

  return (
    <motion.figure
      initial={{ opacity: 0 }}
      whileInView={{ opacity: [0, 0.9, 0.15, 1, 0.55, 1] }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{
        duration: 0.38,
        delay: AMP_FLICKER_DELAYS[index] ?? 0,
        times: [0, 0.2, 0.4, 0.65, 0.82, 1],
      }}
      className={`group relative w-full cursor-pointer overflow-hidden bg-[#0e1017] ${
        ROW_HEIGHT_CLASSES[item.row]
      } ${index === 8 ? 'hidden sm:block' : ''}`}
    >
      {!imageMissing ? (
        <div className="h-full w-full transform-gpu transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] will-change-transform group-hover:scale-[1.04]">
          <motion.img
            src={item.image}
            alt={item.alt}
            loading="lazy"
            onError={() => setImageMissing(true)}
            style={{
              y: imgY,
              objectPosition: item.objectPosition ?? '50% 50%',
            }}
            className="h-full w-full scale-[1.09] object-cover"
          />
        </div>
      ) : (
        <div
          aria-hidden="true"
          className="h-full w-full bg-[radial-gradient(circle_at_50%_35%,#13254a_0%,#090a0f_75%)]"
        />
      )}

      {/* Pure GPU-composited dim scrim (hover-capable devices only) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-black/15 [@media(hover:hover)]:bg-black/45 transition-opacity duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:opacity-0"
      />

      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-14 bg-gradient-to-t from-black/65 via-black/20 to-transparent"
      />

      <figcaption
        className={`pointer-events-none absolute bottom-1.5 sm:bottom-2.5 flex items-center gap-1 font-vortigra text-[11px] sm:text-sm md:text-[15px] leading-none tracking-wide text-ink/85 [@media(hover:hover)]:text-ink/75 select-none drop-shadow-[0_1px_2px_rgba(0,0,0,0.9)] transition-colors duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:text-ink ${
          item.labelAlign === 'left' ? 'left-2 sm:left-3' : 'right-2 sm:right-3'
        }`}
      >
        <span>{item.label}</span>
        <CaptionArrowIcon className="h-1.5 w-2 sm:h-2 sm:w-2.5 shrink-0 translate-y-[0.5px] transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
      </figcaption>
    </motion.figure>
  );
}

export function Home() {
  const prefersReducedMotion = Boolean(useReducedMotion());
  const [showLinks, setShowLinks] = useState(false);
  const [heroMissing, setHeroMissing] = useState(false);
  const [heroReady, setHeroReady] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [metrics, setMetrics] = useState<OrbitalMetrics>(DEFAULT_METRICS);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const rootRef = useRef<HTMLDivElement | null>(null);
  const heroSectionRef = useRef<HTMLElement | null>(null);
  const heroCardRef = useRef<HTMLDivElement | null>(null);
  const heroImgRef = useRef<HTMLImageElement | null>(null);
  const statementRef = useRef<HTMLElement | null>(null);
  const starburstRef = useRef<HTMLDivElement | null>(null);
  const galleryRef = useRef<HTMLElement | null>(null);
  const footerRef = useRef<HTMLElement | null>(null);

  const { scrollYProgress: heroProgress } = useScroll({
    target: heroSectionRef,
    offset: ['start start', 'end start'],
  });
  const heroImgY = useTransform(
    heroProgress,
    [0, 1],
    prefersReducedMotion ? ['0%', '0%'] : ['0%', '7%']
  );
  const heroWingY = useTransform(
    heroProgress,
    [0, 1],
    prefersReducedMotion ? [0, 0] : [0, 32]
  );

  const { scrollYProgress: statementProgress } = useScroll({
    target: statementRef,
    offset: ['start end', 'end start'],
  });
  const statementLeftY = useTransform(
    statementProgress,
    [0, 1],
    prefersReducedMotion ? [0, 0] : [18, -18]
  );
  const statementRightY = useTransform(
    statementProgress,
    [0, 1],
    prefersReducedMotion ? [0, 0] : [30, -30]
  );
  const statementStarRotate = useTransform(
    statementProgress,
    [0, 1],
    prefersReducedMotion ? [0, 0] : [-14, 14]
  );

  const { scrollYProgress: galleryProgress } = useScroll({
    target: galleryRef,
    offset: ['start end', 'end start'],
  });

  const { scrollYProgress: footerProgress } = useScroll({
    target: footerRef,
    offset: ['start end', 'end end'],
  });
  const footerWordmarkY = useTransform(
    footerProgress,
    [0, 1],
    prefersReducedMotion ? [0, 0] : [22, 0]
  );
  const footerStarY = useTransform(
    footerProgress,
    [0, 1],
    prefersReducedMotion ? [0, 0] : [34, -8]
  );

  useEffect(() => {
    const img = heroImgRef.current;
    if (img?.complete) {
      setHeroReady(true);
    }
  }, []);

  const handleHeroImageLoad = () => {
    const img = heroImgRef.current;
    if (img && typeof img.decode === 'function') {
      img
        .decode()
        .catch(() => {})
        .finally(() => setHeroReady(true));
      return;
    }
    setHeroReady(true);
  };

  const handleHeroImageError = () => {
    setHeroMissing(true);
    setHeroReady(true);
  };

  const measureLayout = useCallback(() => {
    const root = rootRef.current;
    const hero = heroCardRef.current;
    const star = starburstRef.current;
    const gal = galleryRef.current;
    if (!root || !hero || !star || !gal) return;

    const rootRect = root.getBoundingClientRect();
    if (rootRect.width <= 0 || rootRect.height <= 0) return;

    const heroRect = hero.getBoundingClientRect();
    const starRect = star.getBoundingClientRect();
    const galRect = gal.getBoundingClientRect();

    const next: OrbitalMetrics = {
      w: Math.round(rootRect.width),
      h: Math.round(rootRect.height),
      sx: starRect.left - rootRect.left + starRect.width / 2,
      sy: starRect.top - rootRect.top + starRect.height / 2,
      heroTop: heroRect.top - rootRect.top,
      heroBottom: heroRect.bottom - rootRect.top,
      heroLeft: heroRect.left - rootRect.left,
      heroWidth: heroRect.width,
      galTop: galRect.top - rootRect.top,
      galBottom: galRect.bottom - rootRect.top,
    };

    setMetrics((prev) => {
      if (
        Math.abs(prev.w - next.w) < 1 &&
        Math.abs(prev.h - next.h) < 1 &&
        Math.abs(prev.sx - next.sx) < 0.5 &&
        Math.abs(prev.sy - next.sy) < 0.5 &&
        Math.abs(prev.heroBottom - next.heroBottom) < 1 &&
        Math.abs(prev.heroLeft - next.heroLeft) < 1 &&
        Math.abs(prev.galTop - next.galTop) < 1
      ) {
        return prev;
      }
      return next;
    });
  }, []);

  useEffect(() => {
    measureLayout();

    const observer = new ResizeObserver(() => {
      measureLayout();
    });

    if (rootRef.current) observer.observe(rootRef.current);
    if (heroCardRef.current) observer.observe(heroCardRef.current);
    if (galleryRef.current) observer.observe(galleryRef.current);

    if (document.fonts?.ready) {
      document.fonts.ready.then(() => {
        measureLayout();
      });
    }

    window.addEventListener('resize', measureLayout);
    return () => {
      observer.disconnect();
      window.removeEventListener('resize', measureLayout);
    };
  }, [measureLayout]);

  useEffect(() => {
    const audio = new Audio(HERO_RELEASE.audioSrc);
    audio.preload = 'none';

    const handleEnded = () => setIsPlaying(false);
    audio.addEventListener('ended', handleEnded);
    audioRef.current = audio;

    return () => {
      audio.removeEventListener('ended', handleEnded);
      audio.pause();
      audioRef.current = null;
    };
  }, []);

  const handleStageToggle = () => {
    setShowLinks((prev) => !prev);
  };

  const handleStageKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.target !== e.currentTarget) return;
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      setShowLinks((prev) => !prev);
    }
  };

  const handleWaveformClick = (e: MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    const audio = audioRef.current;

    if (isPlaying) {
      audio?.pause();
      setIsPlaying(false);
      return;
    }

    setIsPlaying(true);
    if (audio) {
      audio.play().catch(() => {
        // Fails silently when optional /audio/out-of-the-blue.mp3 snippet is not yet present
      });
    }
  };

  const orbitalPaths = buildOrbitalPaths(metrics);
  const leftStatementLines = EDITORIAL_STATEMENT.leftLines.map(splitTokensIntoWords);
  const rightStatementLines = EDITORIAL_STATEMENT.rightLines.map(splitTokensIntoWords);
  const leftWordCount = leftStatementLines.reduce((sum, line) => sum + line.length, 0);

  const mobileStatementLines = [
    [...leftStatementLines[0], ...leftStatementLines[1]],
    [...rightStatementLines[0], ...rightStatementLines[1]],
    rightStatementLines[2],
  ];

  let runningMobileIdx = 0;
  let runningLeftIdx = 0;
  let runningRightIdx = leftWordCount;

  return (
    <div
      ref={rootRef}
      className="relative min-h-screen w-full bg-canvas text-ink selection:bg-cobalt selection:text-ink overflow-x-clip"
    >
      {/* Unified full-page orbital hairlines locked precisely through the statement starburst */}
      <motion.div
        aria-hidden="true"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.9, delay: 0.2, ease: EXPO_OUT }}
        className="pointer-events-none absolute inset-0 z-0 overflow-hidden"
      >
        <svg
          viewBox={`0 0 ${metrics.w} ${metrics.h}`}
          preserveAspectRatio="none"
          fill="none"
          className="statement-hairlines h-full w-full"
        >
          <g className="text-ink/25">
            {orbitalPaths.map((d, idx) => (
              <path
                key={`base-${idx}`}
                d={d}
                stroke="currentColor"
                strokeWidth="1"
                vectorEffect="non-scaling-stroke"
              />
            ))}
          </g>

          <g className="text-ink/55">
            {orbitalPaths.slice(0, 3).map((d, idx) => (
              <path
                key={`glow-${idx}`}
                d={d}
                pathLength={100}
                stroke="currentColor"
                strokeWidth="1.25"
                vectorEffect="non-scaling-stroke"
                className={
                  idx % 2 === 0
                    ? 'page-hairline-glow'
                    : 'page-hairline-glow-reverse'
                }
              />
            ))}
          </g>
        </svg>
      </motion.div>

      <div className="relative z-10 w-full">
        {/* 1. Sticky Top Header (Dafora) */}
        <motion.header
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: EXPO_OUT }}
          className="sticky top-0 z-40 flex w-full justify-center bg-canvas py-2.5 sm:py-3 md:py-3.5"
        >
          <a
            href="#top"
            onClick={(e) => {
              e.preventDefault();
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            aria-label="Roberto Vaquero — back to top"
            className="font-dafora inline-flex flex-col items-start text-[1.15rem] sm:text-[1.35rem] md:text-[1.5rem] font-normal tracking-[-0.01em] text-ink select-none transition-opacity hover:opacity-80 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ink"
          >
            <span className="leading-[0.85]">{HERO_RELEASE.artistFirst}</span>
            <span className="leading-[0.85] pl-[1.73em] -mt-[0.05em]">
              {HERO_RELEASE.artistLast}
            </span>
          </a>
        </motion.header>

        <main>
          {/* 2. Interactive Hero Banner (Full-bleed proportional on mobile, Fanned 3-Card Cobalt on sm+) */}
          <section
            ref={heroSectionRef}
            aria-label="Out Of The Blue single release"
            className="relative w-full overflow-x-clip py-0 sm:py-3"
          >
            {/* Left & Right Tilted Wing Cards (Desktop / Tablet only) */}
            <HeroWingCard
              side="left"
              heroReady={heroReady}
              heroMissing={heroMissing}
              parallaxY={heroWingY}
              onHeroError={handleHeroImageError}
              onSelect={handleStageToggle}
            />

            <HeroWingCard
              side="right"
              heroReady={heroReady}
              heroMissing={heroMissing}
              parallaxY={heroWingY}
              onHeroError={handleHeroImageError}
              onSelect={handleStageToggle}
            />

            {/* Center Main Interactive Card */}
            <motion.div
              ref={heroCardRef}
              initial={{ opacity: 0, scale: 0.96 }}
              animate={
                heroReady
                  ? { opacity: 1, scale: 1 }
                  : { opacity: 0, scale: 0.96 }
              }
              transition={{ duration: 0.55, ease: EXPO_OUT }}
              className="relative z-20 w-full bg-transparent p-0 sm:mx-auto sm:w-[71.43%] sm:rounded-[1.3vw] sm:border-b-[3px] md:border-b-[4px] sm:border-ink sm:bg-cobalt sm:pt-[1.1vw] sm:px-[1.1vw] sm:pb-0 sm:shadow-[0_24px_64px_rgba(0,0,0,0.88)]"
            >
              {/* Inner Media Stage */}
              <div
                role="button"
                tabIndex={0}
                aria-expanded={showLinks}
                aria-label="Toggle Out Of The Blue streaming platforms"
                onClick={handleStageToggle}
                onKeyDown={handleStageKeyDown}
                className="relative aspect-[4/3.6] sm:aspect-[16/10.3] w-full cursor-pointer overflow-hidden rounded-none sm:rounded-[1vw] bg-[#0a0c16] select-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
              >
                {!heroMissing ? (
                  <motion.img
                    ref={heroImgRef}
                    src={HERO_RELEASE.heroImage}
                    alt={HERO_RELEASE.heroAlt}
                    onLoad={handleHeroImageLoad}
                    onError={handleHeroImageError}
                    style={{ y: heroImgY }}
                    animate={{ scale: showLinks ? 1.12 : 1.08 }}
                    transition={{ duration: 0.65, ease: EXPO_OUT }}
                    className="h-full w-full object-cover object-[center_52%]"
                  />
                ) : (
                  <div
                    aria-hidden="true"
                    className="h-full w-full bg-[radial-gradient(circle_at_45%_38%,#1b1542_0%,#090812_72%)]"
                  />
                )}

                {/* Continuous smooth dim scrim */}
                <motion.div
                  aria-hidden="true"
                  animate={{ opacity: showLinks ? 0.78 : 0 }}
                  transition={{ duration: 0.5, ease: EXPO_OUT }}
                  className="pointer-events-none absolute inset-0 bg-black"
                />

                <AnimatePresence initial={false}>
                  {!showLinks ? (
                    <motion.div
                      key="default-hero-overlay"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.35, ease: EXPO_OUT }}
                      className="pointer-events-none absolute inset-0"
                    >
                      <div
                        aria-hidden="true"
                        className="absolute inset-0 bg-gradient-to-b from-black/25 via-transparent to-black/45 sm:to-black/30"
                      />

                      {/* Single Title: bottom-left on mobile, top-center on sm+ */}
                      <div className="absolute bottom-3.5 left-4 sm:inset-x-0 sm:bottom-auto sm:left-auto sm:top-[6.5%] flex justify-start sm:justify-center sm:px-4">
                        <h2 className="font-vortigra flex flex-wrap justify-start sm:justify-center gap-x-[0.26em] text-left sm:text-center text-[clamp(1.2rem,5.4vw,1.8rem)] sm:text-[clamp(0.95rem,2.66vw,3.8rem)] font-normal uppercase tracking-wide text-ink leading-none drop-shadow-[0_2px_10px_rgba(0,0,0,0.45)]">
                          {HERO_RELEASE.title.split(' ').map((word, idx) => (
                            <span
                              key={`${word}-${idx}`}
                              className="inline-block overflow-hidden py-[0.06em]"
                            >
                              <motion.span
                                initial={{ y: '110%', opacity: 0 }}
                                animate={{ y: '0%', opacity: 1 }}
                                exit={{ y: '-80%', opacity: 0 }}
                                transition={{
                                  duration: 0.48,
                                  delay: idx * 0.045,
                                  ease: EXPO_OUT,
                                }}
                                className="inline-block"
                              >
                                {word}
                              </motion.span>
                            </span>
                          ))}
                        </h2>
                      </div>

                      {/* Release Tag: bottom-right on mobile, bottom-center on sm+ */}
                      <div className="absolute bottom-3.5 right-4 sm:inset-x-0 sm:right-auto sm:bottom-[5.5%] flex justify-end sm:justify-center sm:px-4">
                        <p className="font-vortigra overflow-hidden py-[0.06em] text-right sm:text-center text-[clamp(1rem,4.5vw,1.4rem)] sm:text-[clamp(0.75rem,1.92vw,2.75rem)] font-normal text-ink leading-none drop-shadow-[0_2px_8px_rgba(0,0,0,0.5)]">
                          <motion.span
                            initial={{ y: '110%', opacity: 0 }}
                            animate={{ y: '0%', opacity: 1 }}
                            exit={{ y: '80%', opacity: 0 }}
                            transition={{
                              duration: 0.45,
                              delay: 0.08,
                              ease: EXPO_OUT,
                            }}
                            className="inline-block"
                          >
                            {HERO_RELEASE.status}
                          </motion.span>
                        </p>
                      </div>
                    </motion.div>
                  ) : (
                    <motion.div
                      key="streaming-links-overlay"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.35, ease: EXPO_OUT }}
                      className="absolute inset-0"
                    >
                      <div className="relative z-10 flex flex-col items-start p-6 sm:p-[4.5%]">
                        <h2 className="font-vortigra mb-4 sm:mb-[3%] flex flex-wrap gap-x-[0.26em] text-2xl sm:text-[clamp(0.95rem,2.75vw,3.9rem)] font-normal uppercase tracking-wide text-ink leading-none">
                          {HERO_RELEASE.availableHeading
                            .split(' ')
                            .map((word, idx) => (
                              <span
                                key={`${word}-${idx}`}
                                className="inline-block overflow-hidden py-[0.06em]"
                              >
                                <motion.span
                                  initial={{ y: '110%', opacity: 0 }}
                                  animate={{ y: '0%', opacity: 1 }}
                                  exit={{ y: '-70%', opacity: 0 }}
                                  transition={{
                                    duration: 0.45,
                                    delay: 0.04 + idx * 0.05,
                                    ease: EXPO_OUT,
                                  }}
                                  className="inline-block"
                                >
                                  {word}
                                </motion.span>
                              </span>
                            ))}
                        </h2>

                        <ul className="flex flex-col gap-2 sm:gap-[0.55vw]">
                          {STREAMING_LINKS.map((platform, idx) => (
                            <li
                              key={platform.id}
                              className={
                                platform.indented
                                  ? 'pl-8 sm:pl-[3.2vw]'
                                  : 'pl-1.5 sm:pl-[0.8vw]'
                              }
                            >
                              <span className="inline-block overflow-hidden align-bottom">
                                <motion.a
                                  href={platform.url}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  onClick={(e) => e.stopPropagation()}
                                  onKeyDown={(e) => e.stopPropagation()}
                                  initial={{ y: '110%', opacity: 0 }}
                                  animate={{ y: '0%', opacity: 1 }}
                                  exit={{ y: '-60%', opacity: 0 }}
                                  transition={{
                                    duration: 0.42,
                                    delay: 0.1 + idx * 0.045,
                                    ease: EXPO_OUT,
                                  }}
                                  className="font-vortigra inline-block text-xl sm:text-[clamp(0.75rem,1.8vw,2.6rem)] leading-[1.2] text-ink underline-offset-4 transition-opacity hover:underline hover:opacity-75 focus-visible:underline focus-visible:outline-none"
                                >
                                  {platform.label}
                                </motion.a>
                              </span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* Waveform Audio Trigger: top-right on mobile, bottom-right on sm+ */}
                <button
                  type="button"
                  onClick={handleWaveformClick}
                  onKeyDown={(e) => e.stopPropagation()}
                  aria-label={
                    isPlaying
                      ? 'Pause Out Of The Blue audio snippet'
                      : 'Play Out Of The Blue audio snippet'
                  }
                  aria-pressed={isPlaying}
                  className={`absolute top-3.5 right-3.5 sm:top-auto sm:right-[2.2%] sm:bottom-[3.8%] z-20 flex items-center justify-center rounded-lg p-1.5 sm:p-[0.4vw] text-ink transition-opacity cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink ${
                    isPlaying
                      ? 'bg-cobalt/65 ring-1 ring-ink/80 shadow-[0_0_16px_rgba(4,72,173,0.8)]'
                      : 'hover:opacity-80'
                  }`}
                >
                  <WaveformIcon
                    active={isPlaying}
                    className="h-6 w-8 sm:h-[clamp(1rem,2.6vw,3.6rem)] sm:w-[clamp(1.35rem,3.5vw,4.8rem)]"
                  />
                </button>
              </div>

              {/* Cobalt Blue Bottom Bar (sm+ only) */}
              <div className="hidden sm:flex items-center justify-between py-[1.05vw] px-[0.6vw] font-vortigra text-[clamp(0.85rem,2.3vw,3.3rem)] leading-none text-ink select-none">
                <span>roberto</span>
                <span>vaquero</span>
              </div>
            </motion.div>
          </section>

          {/* 3. First Three-Starburst Divider */}
          <StarburstDivider className="mt-6 sm:mt-10 md:mt-12" />

          {/* 3b. Editorial Artist Statement — Centered on mobile, Split 2-col on sm+ */}
          <motion.section
            ref={statementRef}
            aria-label="Artist statement"
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.2 }}
            className="relative w-full pt-10 pb-14 sm:pt-24 sm:pb-40 md:pt-32 md:pb-52 lg:pt-40 lg:pb-64"
          >
            <div className="relative flex flex-col items-center px-[6%] sm:block sm:px-[4%]">
              {/* Mobile Centered Copy */}
              <motion.div
                style={{ y: statementLeftY }}
                className="flex flex-col items-center text-center font-vortigra text-[clamp(1.65rem,7.4vw,2.5rem)] leading-[1.16] tracking-[-0.01em] text-ink sm:hidden"
              >
                {mobileStatementLines.map((words, lineIdx) => (
                  <p
                    key={`mobile-${lineIdx}`}
                    className="flex flex-wrap justify-center gap-x-[0.26em]"
                  >
                    {words.map((item, wordIdx) => {
                      const delay = runningMobileIdx++ * 0.05;
                      return (
                        <span
                          key={`mobile-${lineIdx}-${wordIdx}`}
                          className="inline-block overflow-hidden align-bottom"
                        >
                          <motion.span
                            variants={{
                              hidden: { y: '105%', opacity: 0 },
                              visible: {
                                y: '0%',
                                opacity: 1,
                                transition: { duration: 0.55, delay, ease: EXPO_OUT },
                              },
                            }}
                            className={`inline-block ${
                              item.highlighted ? 'text-accent' : ''
                            }`}
                          >
                            {item.word}
                          </motion.span>
                        </span>
                      );
                    })}
                  </p>
                ))}
              </motion.div>

              {/* Desktop Split 2-Column Copy */}
              <div className="hidden sm:grid w-full grid-cols-2 items-center gap-10">
                <motion.div
                  style={{ y: statementLeftY }}
                  className="text-left font-vortigra text-[clamp(1.45rem,5.6vw,5.4rem)] leading-[1.14] tracking-[-0.01em] text-ink"
                >
                  {leftStatementLines.map((words, lineIdx) => (
                    <p
                      key={`left-${lineIdx}`}
                      className="flex flex-wrap justify-start gap-x-[0.26em]"
                    >
                      {words.map((item, wordIdx) => {
                        const delay = runningLeftIdx++ * 0.05;
                        return (
                          <span
                            key={`left-${lineIdx}-${wordIdx}`}
                            className="inline-block overflow-hidden align-bottom"
                          >
                            <motion.span
                              variants={{
                                hidden: { y: '105%', opacity: 0 },
                                visible: {
                                  y: '0%',
                                  opacity: 1,
                                  transition: { duration: 0.55, delay, ease: EXPO_OUT },
                                },
                              }}
                              className={`inline-block ${
                                item.highlighted ? 'text-accent' : ''
                              }`}
                            >
                              {item.word}
                            </motion.span>
                          </span>
                        );
                      })}
                    </p>
                  ))}
                </motion.div>

                <motion.div
                  style={{ y: statementRightY }}
                  className="text-right font-vortigra text-[clamp(1.45rem,5.6vw,5.4rem)] leading-[1.14] tracking-[-0.01em] text-ink"
                >
                  {rightStatementLines.map((words, lineIdx) => (
                    <p
                      key={`right-${lineIdx}`}
                      className="flex flex-wrap justify-end gap-x-[0.26em]"
                    >
                      {words.map((item, wordIdx) => {
                        const delay = runningRightIdx++ * 0.05;
                        return (
                          <span
                            key={`right-${lineIdx}-${wordIdx}`}
                            className="inline-block overflow-hidden align-bottom"
                          >
                            <motion.span
                              variants={{
                                hidden: { y: '105%', opacity: 0 },
                                visible: {
                                  y: '0%',
                                  opacity: 1,
                                  transition: { duration: 0.55, delay, ease: EXPO_OUT },
                                },
                              }}
                              className={`inline-block ${
                                item.highlighted ? 'text-accent' : ''
                              }`}
                            >
                              {item.word}
                            </motion.span>
                          </span>
                        );
                      })}
                    </p>
                  ))}
                </motion.div>
              </div>

              {/* Center Starburst: below copy on mobile, dead center on sm+ */}
              <div
                ref={starburstRef}
                aria-hidden="true"
                className="pointer-events-none mt-9 sm:mt-0 sm:absolute sm:left-[50.5%] sm:top-1/2 z-10 sm:-translate-x-1/2 sm:-translate-y-1/2"
              >
                <motion.div
                  style={{ rotate: statementStarRotate }}
                  variants={{
                    hidden: { opacity: 0, scale: 0.4 },
                    visible: {
                      opacity: 1,
                      scale: 1,
                      transition: { duration: 0.55, delay: 0.22, ease: EXPO_OUT },
                    },
                  }}
                >
                  <StarburstIcon className="h-7 w-7 sm:h-[clamp(1.25rem,4.3vw,3.4rem)] sm:w-[clamp(1.25rem,4.3vw,3.4rem)] text-ink" />
                </motion.div>
              </div>
            </div>
          </motion.section>

          {/* 4. Editorial Contact Sheet Gallery — 4x2 on mobile, 3x3 asymmetric on sm+ */}
          <section
            ref={galleryRef}
            aria-label="Editorial contact sheet gallery"
            className="w-full px-3 sm:px-0"
          >
            <div className="grid w-full grid-cols-2 sm:grid-cols-[1.2fr_1.2fr_0.48fr] gap-[2px] overflow-hidden rounded-lg sm:rounded-none bg-ink">
              {GALLERY_ITEMS.map((item, index) => (
                <GalleryCell
                  key={item.id}
                  item={item}
                  index={index}
                  galleryProgress={galleryProgress}
                  reducedMotion={prefersReducedMotion}
                />
              ))}
            </div>
          </section>

          {/* 4b. Second Three-Starburst Divider */}
          <StarburstDivider className="mt-5 sm:mt-6 md:mt-7" />
        </main>

        {/* 5. Editorial Footer (Dafora) */}
        <motion.footer
          ref={footerRef}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.15 }}
          className="w-full pt-12 sm:pt-24 md:pt-32 lg:pt-40 pb-2"
        >
          {/* Upper-Right Staircase Social Links + Small Cobalt Starburst */}
          <div className="relative z-30 mb-4 sm:-mb-4 md:-mb-8 flex justify-end pr-4 sm:pr-10 md:pr-16">
            <nav
              aria-label="Roberto Vaquero social links"
              className="font-dafora relative inline-flex flex-col items-end gap-0.5 sm:gap-1 text-sm sm:text-xl md:text-2xl"
            >
              <motion.div
                aria-hidden="true"
                variants={{
                  hidden: { opacity: 0, scale: 0.5, rotate: -25 },
                  visible: {
                    opacity: 1,
                    scale: 1,
                    rotate: 0,
                    transition: { duration: 0.5, delay: 0.1, ease: EXPO_OUT },
                  },
                }}
                className="pointer-events-none absolute -top-[0.15em] right-[4.7em]"
              >
                <StarburstIcon className="h-[2.05em] w-[2.05em] text-cobalt" />
              </motion.div>

              {SOCIAL_LINKS.map((social, idx) => (
                <motion.a
                  key={social.id}
                  href={social.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  variants={{
                    hidden: { opacity: 0, x: 12 },
                    visible: {
                      opacity: 1,
                      x: 0,
                      transition: {
                        duration: 0.45,
                        delay: idx * 0.045,
                        ease: EXPO_OUT,
                      },
                    },
                  }}
                  className={`leading-[1.15] text-ink underline-offset-4 transition-opacity hover:underline hover:opacity-75 focus-visible:underline focus-visible:outline-none ${
                    FOOTER_SOCIAL_STEPS[idx] ?? 'pr-0'
                  }`}
                >
                  {social.label}
                </motion.a>
              ))}
            </nav>
          </div>

          {/* Left-Flush Giant Staggered Wordmark + Intersecting Cobalt Starburst */}
          <motion.div
            style={{ y: footerWordmarkY }}
            aria-label="Roberto Vaquero"
            className="relative -ml-[0.02em] font-dafora text-[clamp(3.15rem,17vw,19rem)] leading-[0.82] tracking-tight text-ink select-none"
          >
            {/* Layer 1: Roberto */}
            <div className="relative z-0 overflow-hidden leading-[0.82]">
              <motion.div
                variants={{
                  hidden: { y: '100%', opacity: 0 },
                  visible: {
                    y: '0%',
                    opacity: 1,
                    transition: { duration: 0.75, ease: EXPO_OUT },
                  },
                }}
              >
                {HERO_RELEASE.artistFirst}
              </motion.div>
            </div>

            {/* Layer 2: Large Cobalt Starburst */}
            <motion.div
              aria-hidden="true"
              style={{ y: footerStarY }}
              variants={{
                hidden: { opacity: 0, scale: 0.5, rotate: -25 },
                visible: {
                  opacity: 1,
                  scale: 1,
                  rotate: 0,
                  transition: { duration: 0.6, delay: 0.22, ease: EXPO_OUT },
                },
              }}
              className="pointer-events-none absolute top-[0.46em] left-[1.18em] z-10"
            >
              <StarburstIcon className="h-[1.05em] w-[1.05em] text-cobalt" />
            </motion.div>

            {/* Layer 3: Vaquero shifted right */}
            <div className="relative z-20 -mt-[0.04em] overflow-hidden pl-[1.82em] leading-[0.82]">
              <motion.div
                variants={{
                  hidden: { y: '100%', opacity: 0 },
                  visible: {
                    y: '0%',
                    opacity: 1,
                    transition: { duration: 0.75, delay: 0.12, ease: EXPO_OUT },
                  },
                }}
              >
                {HERO_RELEASE.artistLast}
              </motion.div>
            </div>
          </motion.div>
        </motion.footer>
      </div>
    </div>
  );
}