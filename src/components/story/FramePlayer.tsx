import { AnimatePresence, motion } from 'framer-motion';
import { useEffect, useRef, useState } from 'react';
import type { ClipConfig } from '@/components/story/config';
import { COLORS, FRAME_CROSSFADE_MS, NEXT_LABEL, NEXT_MS, SIDE_LAYOUT_MS } from '@/components/story/config';
import { preloadClip } from '@/components/story/preload';

type FramePlayerProps = {
  visible: boolean;
  clip: ClipConfig;
  onEnded: () => void;
  onFailed?: () => void;
  presentation?: 'fullscreen' | 'side';
  compact?: boolean;
  portraitCompact?: boolean;
  showNext?: boolean;
};

type Fit = { width: number; height: number; left: number; top: number; rounded: boolean };
type Layout = { fit: Fit; dpr: number };

type NextButtonProps = {
  visible: boolean;
  nextRoute: string;
  delayMs?: number;
};

const getLayout = (clip: ClipConfig): Layout => {
  const viewW = window.innerWidth;
  const viewH = window.innerHeight;
  const aspect = viewW / viewH;
  const scaleCover = Math.max(viewW / clip.frameW, viewH / clip.frameH);
  const scaleContain = Math.min(viewW / clip.frameW, viewH / clip.frameH);
  const scale = aspect >= 1.2 ? scaleCover : scaleContain;
  const width = clip.frameW * scale;
  const height = clip.frameH * scale;

  return {
    fit: {
      width,
      height,
      left: (viewW - width) / 2,
      top: (viewH - height) / 2,
      rounded: aspect < 1.2,
    },
    dpr: Math.min(window.devicePixelRatio || 1, 2),
  };
};

const drawFrame = (
  ctx: CanvasRenderingContext2D,
  sheets: HTMLImageElement[],
  clip: ClipConfig,
  frame: number,
  fit: Fit,
  dpr: number,
): void => {
  const sheetIndex = Math.min(Math.floor(frame / clip.framesPerSheet), clip.sheets.length - 1);
  const sheet = sheets[sheetIndex];
  if (!sheet || !sheet.complete || sheet.naturalWidth === 0) return;
  const frameInSheet = frame - sheetIndex * clip.framesPerSheet;
  const column = frameInSheet % clip.cols;
  const row = Math.floor(frameInSheet / clip.cols);
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(
    sheet,
    column * clip.frameW,
    row * clip.frameH,
    clip.frameW,
    clip.frameH,
    0,
    0,
    Math.round(fit.width * dpr),
    Math.round(fit.height * dpr),
  );
};

export default function FramePlayer({
  visible,
  clip,
  onEnded,
  onFailed,
  presentation = 'fullscreen',
  compact = false,
  portraitCompact = false,
  showNext = true,
}: FramePlayerProps): JSX.Element | null {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const sheetsRef = useRef<HTMLImageElement[]>([]);
  const layoutRef = useRef<Layout>(getLayout(clip));
  const startedRef = useRef(false);
  const endedRef = useRef(false);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const [layout, setLayout] = useState<Layout>(() => getLayout(clip));
  const [ended, setEnded] = useState(false);
  const clipKey = clip.sheets.join('|');

  useEffect(() => {
    let active = true;
    startedRef.current = false;
    endedRef.current = false;
    sheetsRef.current = [];
    setReady(false);
    setFailed(false);
    setEnded(false);

    void preloadClip(clip)
      .then((images) => {
        if (!active) return;
        sheetsRef.current = images;
        setReady(true);
      })
      .catch(() => {
        if (!active) return;
        setFailed(true);
        onFailed?.();
      });

    return () => {
      active = false;
    };
  }, [clip, clipKey, onFailed]);

  useEffect(() => {
    const updateLayout = (): void => {
      layoutRef.current = getLayout(clip);
      setLayout(layoutRef.current);
    };
    updateLayout();
    const observer = new ResizeObserver(updateLayout);
    observer.observe(document.documentElement);
    return () => observer.disconnect();
  }, [clip]);

  useEffect(() => {
    if (!visible || !ready || failed || startedRef.current) return;
    startedRef.current = true;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const frameDuration = 1000 / clip.fps;
    let animationFrame = 0;
    let lastDrawn = -1;
    const start = performance.now();

    const tick = (now: number): void => {
      const { fit, dpr } = layoutRef.current;
      const canvasWidth = Math.round(fit.width * dpr);
      const canvasHeight = Math.round(fit.height * dpr);
      if (canvas.width !== canvasWidth || canvas.height !== canvasHeight) {
        canvas.width = canvasWidth;
        canvas.height = canvasHeight;
      }
      const elapsed = now - start;
      const frame = Math.min(clip.totalFrames - 1, Math.floor((elapsed * clip.fps) / 1000));
      if (frame !== lastDrawn) {
        drawFrame(ctx, sheetsRef.current, clip, frame, fit, dpr);
        lastDrawn = frame;
      }
      if (frame >= clip.totalFrames - 1 && elapsed >= frameDuration * clip.totalFrames) {
        if (!endedRef.current) {
          endedRef.current = true;
          setEnded(true);
          onEnded();
        }
        return;
      }
      animationFrame = window.requestAnimationFrame(tick);
    };

    animationFrame = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(animationFrame);
  }, [clip, failed, onEnded, ready, visible]);

  if (!visible || failed) return null;

  const { fit } = layout;
  const isSidePresentation = presentation === 'side';
  const isCompact = isSidePresentation && compact && !fit.rounded;
  const isPortraitCompact = isSidePresentation && portraitCompact && fit.rounded;
  const portraitScale = isPortraitCompact
    ? Math.min(
        (window.innerHeight * (clip.PORTRAIT_CLIP_HEIGHT_RATIO ?? 0.4)) / fit.height,
        window.innerWidth / fit.width,
      )
    : 1;
  const portraitHeight = fit.height * portraitScale;
  const portraitTranslateY = isPortraitCompact
    ? 16 - (window.innerHeight / 2 - portraitHeight / 2)
    : 0;
  const transform = isCompact
    ? `translateX(-24%) scale(${clip.COMPACT_SCALE ?? 0.68})`
    : isPortraitCompact
      ? `translateY(${portraitTranslateY}px) scale(${portraitScale})`
      : 'translateX(0) scale(1)';

  return (
    <motion.div
      className="pointer-events-none fixed inset-0 z-10"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: FRAME_CROSSFADE_MS / 1000, ease: 'easeOut' }}
      style={{
        transform,
        transformOrigin: 'center center',
        transition: isSidePresentation ? `transform ${SIDE_LAYOUT_MS}ms ease-in-out` : undefined,
        willChange: isSidePresentation ? 'transform' : undefined,
      }}
      aria-label="A memory together"
    >
      <canvas
        ref={canvasRef}
        className={`absolute ${ready ? 'block' : 'hidden'}`}
        style={{
          left: fit.left,
          top: fit.top,
          width: fit.width,
          height: fit.height,
          borderRadius: isCompact || isPortraitCompact || fit.rounded ? '18px' : 0,
          boxShadow: isCompact || isPortraitCompact || fit.rounded ? '0 18px 50px rgba(159, 63, 97, 0.22)' : 'none',
        }}
      />
      {!ready && (
        <div className="absolute inset-0 flex items-center justify-center">
          <motion.span
            className="text-[clamp(15px,2.3vw,22px)] font-medium text-[#bd5478]"
            animate={{ opacity: [0.45, 1, 0.45] }}
            transition={{ duration: 1.4, repeat: Infinity, ease: 'easeInOut' }}
          >
            loading ♡
          </motion.span>
        </div>
      )}
      {showNext && (
        <AnimatePresence>
          {ended && <NextButton visible={ended} nextRoute={clip.NEXT_ROUTE} />}
        </AnimatePresence>
      )}
    </motion.div>
  );
}

export function NextButton({ visible, nextRoute, delayMs = NEXT_MS }: NextButtonProps): JSX.Element | null {
  const nextButtonRef = useRef<HTMLButtonElement>(null);
  const [isWiping, setIsWiping] = useState(false);
  const [wipeOrigin, setWipeOrigin] = useState({ x: 0, y: 0 });

  if (!visible) return null;

  const handleNext = (): void => {
    if (isWiping) return;
    const button = nextButtonRef.current;
    if (!button) return;
    const rect = button.getBoundingClientRect();
    setWipeOrigin({ x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 });
    setIsWiping(true);
  };

  const navigateToNextMemory = (): void => {
    window.history.pushState({}, '', nextRoute);
    window.dispatchEvent(new PopStateEvent('popstate'));
  };

  const wipeSize = Math.max(window.innerWidth, window.innerHeight) * 3;

  return (
    <>
      <motion.button
        ref={nextButtonRef}
        type="button"
        className="pointer-events-auto fixed bottom-0 left-1/2 z-30 min-h-[56px] min-w-[160px] -translate-x-1/2 rounded-full bg-gradient-to-r from-[#f58eae] to-[#e46f98] px-8 font-semibold text-white shadow-[0_12px_32px_rgba(184,70,112,0.3)] outline-none ring-[#fff9fb]/60 transition-shadow hover:shadow-[0_16px_42px_rgba(184,70,112,0.42)] focus-visible:ring-4"
        style={{ bottom: 'calc(env(safe-area-inset-bottom) + 24px)' }}
        initial={{ opacity: 0, y: 14, scale: 0.96 }}
        animate={{ opacity: 1, y: 0, scale: [1, 1.03, 1] }}
        transition={{
          opacity: { duration: 0.5, delay: delayMs / 1000 },
          y: { duration: 0.5, delay: delayMs / 1000 },
          scale: { duration: 1.8, repeat: Infinity, ease: 'easeInOut' },
        }}
        onClick={handleNext}
      >
        {NEXT_LABEL}
      </motion.button>
      {isWiping && (
        <motion.div
          className="pointer-events-none fixed z-40 rounded-full"
          style={{
            left: wipeOrigin.x,
            top: wipeOrigin.y,
            width: wipeSize,
            height: wipeSize,
            backgroundColor: COLORS.pink,
            transform: 'translate(-50%, -50%)',
          }}
          initial={{ scale: 0, opacity: 0.9 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
          onAnimationComplete={navigateToNextMemory}
        />
      )}
    </>
  );
}
