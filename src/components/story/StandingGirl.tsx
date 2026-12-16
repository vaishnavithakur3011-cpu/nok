import { useEffect, useRef } from 'react';
import { WALK } from '@/components/landing/config';

// The final frame of the walk animation is the girl standing with the heart cart.
const SHEET = '/characters/girl_walk_3.webp';
const LAST_FRAME = WALK.frames - 1;
const SHEET_INDEX = Math.min(Math.floor(LAST_FRAME / WALK.perSheet), 2);
const FRAME_IN_SHEET = LAST_FRAME - SHEET_INDEX * WALK.perSheet;
const FRAME_COL = FRAME_IN_SHEET % WALK.cols;
const FRAME_ROW = Math.floor(FRAME_IN_SHEET / WALK.cols);

type StandingGirlProps = { className?: string };

export default function StandingGirl({ className = '' }: StandingGirlProps): JSX.Element {
  const rootRef = useRef<HTMLDivElement>(null);
  const spriteRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    const sprite = spriteRef.current;
    if (!root || !sprite) return;

    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    let animationFrame = 0;

    const layout = (): void => {
      const scale = root.clientHeight / WALK.girlHeightPx;
      if (!scale || Number.isNaN(scale)) return;
      root.style.width = `${WALK.frameW * scale}px`;
      sprite.style.width = `${WALK.frameW * scale}px`;
      sprite.style.height = `${WALK.frameH * scale}px`;
      sprite.style.backgroundImage = `url(${SHEET})`;
      sprite.style.backgroundSize = `${WALK.cols * WALK.frameW * scale}px ${WALK.rows * WALK.frameH * scale}px`;
      sprite.style.backgroundPosition = `${-FRAME_COL * WALK.frameW * scale}px ${-FRAME_ROW * WALK.frameH * scale}px`;
    };

    layout();
    const observer = new ResizeObserver(layout);
    observer.observe(root);

    const tick = (now: number): void => {
      const breathing = mediaQuery.matches ? 0 : Math.sin(now / 620) * 0.5;
      const rotation = mediaQuery.matches ? 0 : Math.sin(now / 850) * 0.4;
      sprite.style.transform = `translateY(${breathing}%) rotate(${rotation}deg)`;
      animationFrame = window.requestAnimationFrame(tick);
    };
    animationFrame = window.requestAnimationFrame(tick);

    return () => {
      observer.disconnect();
      window.cancelAnimationFrame(animationFrame);
    };
  }, []);

  return (
    <div ref={rootRef} className={`relative ${className}`} aria-hidden="true">
      <div
        ref={spriteRef}
        className="pointer-events-none absolute bottom-0 left-0 bg-no-repeat will-change-transform"
      />
    </div>
  );
}
