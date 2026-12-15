import { AnimatePresence, motion } from 'framer-motion';
import { useEffect, useRef, useState, type CSSProperties, type PointerEvent as ReactPointerEvent } from 'react';
import {
  CART_HIT,
  COLORS,
  GIRL_HEIGHT_VH,
  GROUND_Y,
  PEEK,
  PEEK_SCALE_RATIO,
  WALK,
} from '@/components/landing/config';

const WALK_SHEETS = [
  '/characters/girl_walk_1.webp',
  '/characters/girl_walk_2.webp',
  '/characters/girl_walk_3.webp',
] as const;
const PEEK_SHEET = '/characters/girl_peek_1.webp';

type Phase = 'peeking' | 'walking' | 'ended';
type Point = { x: number; y: number };
type LayoutMetrics = {
  scale: number;
  walkWidth: number;
  walkHeight: number;
  walkTop: number;
  ground: number;
};

type SpriteElement = HTMLDivElement;

const getSheetAndFrame = (frame: number) => {
  const sheetIndex = Math.min(Math.floor(frame / WALK.perSheet), WALK_SHEETS.length - 1);
  return {
    frameInSheet: frame - sheetIndex * WALK.perSheet,
    sheet: WALK_SHEETS[sheetIndex],
  };
};

const setSpriteFrame = (
  element: SpriteElement,
  frame: number,
  frameW: number,
  frameH: number,
  cols: number,
  rows: number,
  scale: number,
  sheet: string,
): void => {
  const column = frame % cols;
  const row = Math.floor(frame / cols);
  element.style.backgroundImage = `url(${sheet})`;
  element.style.backgroundSize = `${cols * frameW * scale}px ${rows * frameH * scale}px`;
  element.style.backgroundPosition = `${-column * frameW * scale}px ${-row * frameH * scale}px`;
};

const setWalkFrame = (element: SpriteElement, frame: number, scale: number): void => {
  const { frameInSheet, sheet } = getSheetAndFrame(frame);
  setSpriteFrame(element, frameInSheet, WALK.frameW, WALK.frameH, WALK.cols, WALK.rows, scale, sheet);
};

const setPeekFrame = (element: SpriteElement, frame: number, scale: number): void => {
  setSpriteFrame(element, frame, PEEK.frameW, PEEK.frameH, PEEK.cols, PEEK.rows, scale, PEEK_SHEET);
};

const getWalkFrame = (elapsed: number): number => {
  const frameDuration = 1000 / WALK.fps;
  const easingWindow = frameDuration * 4;
  const walkDuration = frameDuration * WALK.frames;

  if (elapsed < easingWindow) {
    const progress = Math.min(elapsed / easingWindow, 1);
    return Math.min(3, Math.floor(Math.pow(progress, 1.25) * 4));
  }

  const progress = Math.min((elapsed - easingWindow) / (walkDuration - easingWindow), 1);
  return Math.min(WALK.frames - 1, 4 + Math.floor(progress * (WALK.frames - 4)));
};

const isReducedMotion = (): boolean => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const HEARTS = [
  { left: '10%', bottom: '38%', delay: '0ms', size: '14px' },
  { left: '24%', bottom: '50%', delay: '180ms', size: '18px' },
  { left: '41%', bottom: '42%', delay: '320ms', size: '12px' },
  { left: '58%', bottom: '56%', delay: '80ms', size: '16px' },
  { left: '72%', bottom: '40%', delay: '420ms', size: '13px' },
  { left: '82%', bottom: '58%', delay: '240ms', size: '17px' },
  { left: '92%', bottom: '45%', delay: '520ms', size: '12px' },
] as const;

export default function SpriteGirl(): JSX.Element {
  const viewportRef = useRef<HTMLDivElement>(null);
  const walkRef = useRef<SpriteElement>(null);
  const peekRef = useRef<SpriteElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const captionRef = useRef<HTMLDivElement>(null);
  const groundRef = useRef<HTMLDivElement>(null);
  const debugFrameRef = useRef<HTMLSpanElement>(null);
  const phaseRef = useRef<Phase>('peeking');
  const walkStartRef = useRef<number | null>(null);
  const reducedMotionRef = useRef(false);
  const metricsRef = useRef<LayoutMetrics>({
    scale: 1,
    walkWidth: WALK.frameW,
    walkHeight: WALK.frameH,
    walkTop: 0,
    ground: 0,
  });
  const [phase, setPhase] = useState<Phase>('peeking');
  const [hintVisible, setHintVisible] = useState(false);
  const [wipeOrigin, setWipeOrigin] = useState<Point>({ x: 0, y: 0 });
  const [isWiping, setIsWiping] = useState(false);
  const isDebug = new URLSearchParams(window.location.search).get('debug') === '1';

  useEffect(() => {
    reducedMotionRef.current = isReducedMotion();
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const handleMotionPreference = (event: MediaQueryListEvent): void => {
      reducedMotionRef.current = event.matches;
    };
    mediaQuery.addEventListener('change', handleMotionPreference);
    return () => mediaQuery.removeEventListener('change', handleMotionPreference);
  }, []);

  useEffect(() => {
    const viewport = viewportRef.current;
    const walk = walkRef.current;
    const peek = peekRef.current;
    const button = buttonRef.current;
    const caption = captionRef.current;
    const ground = groundRef.current;
    if (!viewport || !walk || !peek || !button) return;

    const updateLayout = (): void => {
      const viewportWidth = viewport.clientWidth;
      const viewportHeight = viewport.clientHeight;
      const portrait = viewportHeight >= viewportWidth;
      const girlHeightVh = portrait ? GIRL_HEIGHT_VH.portrait : GIRL_HEIGHT_VH.landscape;
      const groundPercent = portrait ? GROUND_Y.portrait : GROUND_Y.landscape;
      const scale = Math.min(
        (girlHeightVh / 100 * viewportHeight) / WALK.girlHeightPx,
        viewportWidth / WALK.frameW,
      );
      const walkWidth = WALK.frameW * scale;
      const walkHeight = WALK.frameH * scale;
      const groundPosition = groundPercent / 100 * viewportHeight;
      const walkTop = groundPosition - WALK.feetY * scale;
      const peekScale = scale * PEEK_SCALE_RATIO;
      const peekWidth = PEEK.frameW * peekScale;
      const peekHeight = PEEK.frameH * peekScale;

      metricsRef.current = { scale, walkWidth, walkHeight, walkTop, ground: groundPosition };
      walk.style.width = `${walkWidth}px`;
      walk.style.height = `${walkHeight}px`;
      walk.style.top = `${walkTop}px`;
      peek.style.width = `${peekWidth}px`;
      peek.style.height = `${peekHeight}px`;
      peek.style.top = `${groundPosition - peekHeight}px`;
      button.style.left = `${viewportWidth - walkWidth + CART_HIT.x * walkWidth}px`;
      button.style.top = `${walkTop + CART_HIT.y * walkHeight}px`;
      button.style.width = `${CART_HIT.w * walkWidth}px`;
      button.style.height = `${CART_HIT.h * walkHeight}px`;
      if (caption) {
        caption.style.left = `${viewportWidth - walkWidth + (CART_HIT.x + CART_HIT.w / 2) * walkWidth}px`;
        caption.style.top = `${walkTop + (CART_HIT.y + CART_HIT.h) * walkHeight + 10}px`;
      }
      if (ground) ground.style.top = `${groundPosition}px`;
      if (phaseRef.current === 'ended') setWalkFrame(walk, WALK.frames - 1, scale);
      else setWalkFrame(walk, 0, scale);
      setPeekFrame(peek, 0, peekScale);
    };

    updateLayout();
    const observer = new ResizeObserver(updateLayout);
    observer.observe(viewport);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const viewport = viewportRef.current;
    const walk = walkRef.current;
    const peek = peekRef.current;
    const debugFrame = debugFrameRef.current;
    if (!viewport || !walk || !peek) return;

    let animationFrame = 0;
    const tick = (now: number): void => {
      const { scale } = metricsRef.current;
      const currentPhase = phaseRef.current;

      if (currentPhase === 'peeking') {
        setPeekFrame(peek, Math.floor((now / 1000) * PEEK.fps) % PEEK.frames, scale * PEEK_SCALE_RATIO);
        peek.style.opacity = '1';
        walk.style.opacity = '0';
        walk.style.transform = 'translateY(0) rotate(0deg)';
        if (debugFrame) debugFrame.textContent = `peek ${Math.floor((now / 1000) * PEEK.fps) % PEEK.frames + 1}`;
      }

      if (currentPhase === 'walking') {
        const startedAt = walkStartRef.current ?? now;
        const elapsed = now - startedAt;
        const fadeProgress = Math.min(elapsed / 250, 1);
        const frame = reducedMotionRef.current ? WALK.frames - 1 : getWalkFrame(elapsed);
        setWalkFrame(walk, frame, scale);
        peek.style.opacity = `${1 - fadeProgress}`;
        walk.style.opacity = `${fadeProgress}`;
        walk.style.transform = 'translateY(0) rotate(0deg)';
        if (debugFrame) debugFrame.textContent = `walk ${frame + 1}`;

        if (reducedMotionRef.current || elapsed >= (1000 / WALK.fps) * WALK.frames) {
          phaseRef.current = 'ended';
          setPhase('ended');
        }
      }

      if (currentPhase === 'ended' || phaseRef.current === 'ended') {
        setWalkFrame(walk, WALK.frames - 1, scale);
        peek.style.opacity = '0';
        walk.style.opacity = '1';
        const breathing = reducedMotionRef.current ? 0 : Math.sin(now / 620) * 0.5;
        const rotation = reducedMotionRef.current ? 0 : Math.sin(now / 850) * 0.4;
        walk.style.transform = `translateY(${breathing}%) rotate(${rotation}deg)`;
        if (debugFrame) debugFrame.textContent = `walk ${WALK.frames}`;
      }

      animationFrame = window.requestAnimationFrame(tick);
    };

    animationFrame = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(animationFrame);
  }, []);

  useEffect(() => {
    const hintTimer = window.setTimeout(() => {
      if (phaseRef.current === 'peeking') setHintVisible(true);
    }, 2000);
    return () => window.clearTimeout(hintTimer);
  }, []);

  useEffect(() => {
    const handleTap = (): void => {
      if (phaseRef.current !== 'peeking') return;
      phaseRef.current = 'walking';
      walkStartRef.current = performance.now();
      setHintVisible(false);
      setPhase('walking');
    };

    window.addEventListener('pointerdown', handleTap, { passive: true });
    return () => window.removeEventListener('pointerdown', handleTap);
  }, []);

  const handleHeartClick = (event: ReactPointerEvent<HTMLButtonElement>): void => {
    event.stopPropagation();
    if (phaseRef.current !== 'ended' || isWiping) return;
    const button = buttonRef.current;
    const viewport = viewportRef.current;
    if (!button || !viewport) return;
    const buttonRect = button.getBoundingClientRect();
    const viewportRect = viewport.getBoundingClientRect();
    setWipeOrigin({
      x: buttonRect.left - viewportRect.left + buttonRect.width / 2,
      y: buttonRect.top - viewportRect.top + buttonRect.height / 2,
    });
    setIsWiping(true);
  };

  const navigateToStory = (): void => {
    window.history.pushState({}, '', '/story');
    window.dispatchEvent(new PopStateEvent('popstate'));
  };

  const wipeSize = Math.max(window.innerWidth, window.innerHeight) * 3;
  const wipeStyle = {
    left: wipeOrigin.x,
    top: wipeOrigin.y,
    width: wipeSize,
    height: wipeSize,
    backgroundColor: COLORS.button,
  };

  return (
    <main ref={viewportRef} className="landing-shell" aria-label="Vaishu's Heart">
      <div className="soft-orb soft-orb-one" aria-hidden="true" />
      <div className="soft-orb soft-orb-two" aria-hidden="true" />
      <div className="soft-orb soft-orb-three" aria-hidden="true" />
      <div className="soft-orb soft-orb-four" aria-hidden="true" />

      <div ref={groundRef} className={`ground-line ${isDebug ? 'ground-line-debug' : ''}`} aria-hidden="true" />
      <div ref={peekRef} className="sprite peek-sprite" aria-hidden="true" />
      <div ref={walkRef} className="sprite walk-sprite" aria-hidden="true" />

      <div className={`hint ${hintVisible ? 'hint-visible' : ''}`} aria-hidden="true">
        tap anywhere <span>♡</span>
      </div>

      <div className={`ending-effects ${phase === 'ended' ? 'ending-effects-visible' : ''}`} aria-hidden="true">
        <div className="sparkle sparkle-one" />
        <div className="sparkle sparkle-two" />
        <div className="sparkle sparkle-three" />
        {HEARTS.map((heart, index) => (
          <span
            key={index}
            className="floating-heart"
            style={
              {
                left: heart.left,
                bottom: heart.bottom,
                animationDelay: heart.delay,
                fontSize: heart.size,
              } as CSSProperties
            }
          >
            ♡
          </span>
        ))}
      </div>

      <button
        ref={buttonRef}
        type="button"
        className={`heart-hit-area ${phase === 'ended' ? 'heart-hit-area-active' : ''}`}
        aria-label="Vaishu's Heart, click here"
        disabled={phase !== 'ended' || isWiping}
        onPointerDown={handleHeartClick}
      />
      <div ref={captionRef} className={`ending-caption ${phase === 'ended' ? 'ending-caption-visible' : ''}`} aria-hidden="true">
        click here <span>♡</span>
      </div>

      {isDebug && (
        <div className="debug-panel" aria-hidden="true">
          frame <span ref={debugFrameRef}>peek 1</span>
        </div>
      )}

      <AnimatePresence>
        {isWiping && (
          <motion.div
            className="radial-wipe"
            style={wipeStyle}
            initial={{ scale: 0, opacity: 0.92 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: reducedMotionRef.current ? 0.01 : 0.85, ease: [0.22, 1, 0.36, 1] }}
            onAnimationComplete={navigateToStory}
          />
        )}
      </AnimatePresence>
    </main>
  );
}
