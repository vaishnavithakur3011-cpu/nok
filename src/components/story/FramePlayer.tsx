import { AnimatePresence, motion } from 'framer-motion';
import { useEffect, useRef, useState } from 'react';
import { CLIP, COLORS, NEXT_LABEL, NEXT_MS, NEXT_ROUTE } from '@/components/story/config';

type FramePlayerProps = {
  visible: boolean;
  onEnded: () => void;
};

type Fit = { width: number; height: number; left: number; top: number; rounded: boolean };

type Layout = { fit: Fit; dpr: number };

const getLayout = (): Layout => {
  const viewW = window.innerWidth;
  const viewH = window.innerHeight;
  const aspect = viewW / viewH;
  const scaleCover = Math.max(viewW / CLIP.frameW, viewH / CLIP.frameH);
  const scaleContain = Math.min(viewW / CLIP.frameW, viewH / CLIP.frameH);
  const scale = aspect >= 1.2 ? scaleCover : scaleContain;
  const width = CLIP.frameW * scale;
  const height = CLIP.frameH * scale;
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
  sheets: (HTMLImageElement | undefined)[],
  frame: number,
  fit: Fit,
  dpr: number,
): void => {
  const sheetIndex = Math.min(Math.floor(frame / CLIP.framesPerSheet), CLIP.sheets.length - 1);
  const sheet = sheets[sheetIndex];
  if (!sheet || !sheet.complete || sheet.naturalWidth === 0) return;
  const frameInSheet = frame - sheetIndex * CLIP.framesPerSheet;
  const column = frameInSheet % CLIP.cols;
  const row = Math.floor(frameInSheet / CLIP.cols);
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(
    sheet,
    column * CLIP.frameW,
    row * CLIP.frameH,
    CLIP.frameW,
    CLIP.frameH,
    0,
    0,
    Math.round(fit.width * dpr),
    Math.round(fit.height * dpr),
  );
};

export default function FramePlayer({ visible, onEnded }: FramePlayerProps): JSX.Element | null {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const sheetsRef = useRef<(HTMLImageElement | undefined)[]>([]);
  const layoutRef = useRef<Layout>(getLayout());
  const startedRef = useRef(false);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const [layout, setLayout] = useState<Layout>(getLayout);
  const [ended, setEnded] = useState(false);

  useEffect(() => {
    let active = true;
    let loaded = 0;
    sheetsRef.current = CLIP.sheets.map(() => undefined);
    CLIP.sheets.forEach((source, index) => {
      const image = new Image();
      image.decoding = 'async';
      image.onload = (): void => {
        void image.decode()
          .then(() => {
            if (!active) return;
            sheetsRef.current[index] = image;
            loaded += 1;
            if (loaded === CLIP.sheets.length) setReady(true);
          })
          .catch(() => {
            if (active) setFailed(true);
          });
      };
      image.onerror = (): void => {
        if (active) setFailed(true);
      };
      image.src = source;
    });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    const updateLayout = (): void => {
      layoutRef.current = getLayout();
      setLayout(layoutRef.current);
    };
    updateLayout();
    const observer = new ResizeObserver(updateLayout);
    observer.observe(document.documentElement);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!visible || !ready || failed) return;
    if (startedRef.current) return;
    startedRef.current = true;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const frameDuration = 1000 / CLIP.fps;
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
      const frame = Math.min(CLIP.totalFrames - 1, Math.floor((elapsed * CLIP.fps) / 1000));
      if (frame !== lastDrawn) {
        drawFrame(ctx, sheetsRef.current, frame, fit, dpr);
        lastDrawn = frame;
      }
      if (frame >= CLIP.totalFrames - 1 && elapsed >= frameDuration * CLIP.totalFrames) {
        setEnded(true);
        onEnded();
        return;
      }
      animationFrame = window.requestAnimationFrame(tick);
    };

    animationFrame = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(animationFrame);
  }, [failed, onEnded, ready, visible]);

  if (!visible || failed) return null;

  const { fit } = layout;

  return (
    <motion.div
      className="pointer-events-none fixed inset-0 z-10"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.6, ease: 'easeOut' }}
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
          borderRadius: fit.rounded ? '18px' : 0,
          boxShadow: fit.rounded ? '0 18px 50px rgba(159, 63, 97, 0.22)' : 'none',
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
      <AnimatePresence>
        {ended && <NextButton />}
      </AnimatePresence>
    </motion.div>
  );
}

const NextButton = (): JSX.Element => {
  const nextButtonRef = useRef<HTMLButtonElement>(null);
  const [isWiping, setIsWiping] = useState(false);
  const [wipeOrigin, setWipeOrigin] = useState({ x: 0, y: 0 });

  const handleNext = (): void => {
    if (isWiping) return;
    const button = nextButtonRef.current;
    if (!button) return;
    const rect = button.getBoundingClientRect();
    setWipeOrigin({ x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 });
    setIsWiping(true);
  };

  const navigateToNextMemory = (): void => {
    window.history.pushState({}, '', NEXT_ROUTE);
    window.dispatchEvent(new PopStateEvent('popstate'));
  };

  const wipeSize = Math.max(window.innerWidth, window.innerHeight) * 3;

  return (
    <>
      <motion.button
        ref={nextButtonRef}
        type="button"
        className="pointer-events-auto fixed left-1/2 z-20 min-h-[56px] min-w-[160px] -translate-x-1/2 rounded-full bg-gradient-to-r from-[#f58eae] to-[#e46f98] px-8 font-semibold text-white shadow-[0_12px_32px_rgba(184,70,112,0.3)] outline-none ring-[#fff9fb]/60 transition-shadow hover:shadow-[0_16px_42px_rgba(184,70,112,0.42)] focus-visible:ring-4"
        style={{ bottom: 'calc(env(safe-area-inset-bottom) + 24px)' }}
        initial={{ opacity: 0, y: 14, scale: 0.96 }}
        animate={{ opacity: 1, y: 0, scale: [1, 1.03, 1] }}
        transition={{
          opacity: { duration: 0.5, delay: NEXT_MS / 1000 },
          y: { duration: 0.5, delay: NEXT_MS / 1000 },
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
};
