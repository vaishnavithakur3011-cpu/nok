import { motion, useReducedMotion } from 'framer-motion';
import { useEffect, useMemo, useRef, useState } from 'react';
import type { NoteLayout, NoteWidth } from '@/components/story/config';
import { HEART_CARD_POSITION, HEART_CARD_WIDTH } from '@/components/story/config';

type HeartNoteProps = {
  visible: boolean;
  text: string;
  layout?: NoteLayout;
  width?: NoteWidth;
  maxHeightScale?: number;
  minimumFontSize?: number;
};

const HEART_PATH =
  'M250 464C238 456 20 322 20 172 20 88 88 20 172 20c34 0 62 14 78 36 16-22 44-36 78-36 84 0 152 68 152 152 0 150-218 284-230 292z';

const useViewport = (): { isPortrait: boolean; isWide: boolean } => {
  const [viewport, setViewport] = useState(() => ({
    isPortrait: window.innerHeight >= window.innerWidth,
    isWide: window.innerWidth / window.innerHeight >= 1.2,
  }));

  useEffect(() => {
    const update = (): void =>
      setViewport({
        isPortrait: window.innerHeight >= window.innerWidth,
        isWide: window.innerWidth / window.innerHeight >= 1.2,
      });
    window.addEventListener('resize', update);
    return () => window.removeEventListener('resize', update);
  }, []);

  return viewport;
};

const FloatingHeart = ({
  left,
  delay,
  size,
  reducedMotion,
}: {
  left: string;
  delay: number;
  size: number;
  reducedMotion: boolean;
}): JSX.Element => (
  <motion.span
    className="absolute text-[#f188aa]"
    style={{ left, bottom: '58%', fontSize: `${size}px` }}
    initial={{ opacity: 0, y: 0, scale: 0.6 }}
    animate={reducedMotion ? undefined : { opacity: [0, 0.9, 0], y: [-8, -56], scale: [0.6, 1, 0.8] }}
    transition={reducedMotion ? undefined : { duration: 3.2, delay, repeat: Infinity, repeatDelay: 2.6, ease: 'easeOut' }}
  >
    ♡
  </motion.span>
);

export default function HeartNote({
  visible,
  text,
  layout = 'overlay',
  width: configuredWidth,
  maxHeightScale = 1.2,
  minimumFontSize = 10.5,
}: HeartNoteProps): JSX.Element | null {
  const reducedMotion = useReducedMotion();
  const { isPortrait, isWide } = useViewport();
  const textRef = useRef<HTMLDivElement>(null);
  const boxRef = useRef<HTMLDivElement>(null);
  const [textVisible, setTextVisible] = useState(false);
  const [heartHeightScale, setHeartHeightScale] = useState(1);
  const floatingHearts = useMemo(
    () => [
      { left: '12%', delay: 0.8, size: 14 },
      { left: '82%', delay: 2.1, size: 12 },
      { left: '30%', delay: 3.4, size: 11 },
      { left: '64%', delay: 4.6, size: 13 },
    ],
    [],
  );
  const isSide = layout === 'side';
  const position = isPortrait ? HEART_CARD_POSITION.portrait : HEART_CARD_POSITION.landscape;
  const configuredWidthValue = isWide ? configuredWidth?.landscape : configuredWidth?.portrait;
  const width = isSide
    ? isWide
      ? configuredWidthValue
        ? `min(${configuredWidthValue}, 42vw, 62vh)`
        : 'min(31vw, 320px, 62vh)'
      : configuredWidthValue
        ? maxHeightScale > 1.2
          ? configuredWidthValue
          : `min(${configuredWidthValue}, 18vh)`
        : 'min(88vw, 360px, 20vh)'
    : `min(${configuredWidthValue ?? (isPortrait ? HEART_CARD_WIDTH.phone : HEART_CARD_WIDTH.desktop)}, 70vh)`;
  const maximumHeartHeightScale = configuredWidth ? maxHeightScale : 1;
  const textBoxStyle = configuredWidth && maxHeightScale > 1.2
    ? { left: '11%', right: '11%', top: '12%', height: '76%' }
    : { left: '20%', right: '20%', top: '22%', height: '46%' };

  useEffect(() => {
    if (!visible) {
      setTextVisible(false);
      setHeartHeightScale(1);
      return undefined;
    }
    const timer = window.setTimeout(() => setTextVisible(true), reducedMotion || isSide ? 0 : 600);
    return () => window.clearTimeout(timer);
  }, [isSide, reducedMotion, visible]);

  useEffect(() => {
    if (!textVisible) return undefined;
    const textElement = textRef.current;
    const box = boxRef.current;
    if (!textElement || !box) return undefined;

    const fitText = (): void => {
      textElement.style.fontSize = 'clamp(12px, 3.4vw, 16px)';
      let size = parseFloat(window.getComputedStyle(textElement).fontSize);
      while (size > minimumFontSize && (textElement.scrollHeight > box.clientHeight || textElement.scrollWidth > box.clientWidth)) {
        size = Math.max(minimumFontSize, size - 0.5);
        textElement.style.fontSize = `${size}px`;
      }
      if (
        configuredWidth &&
        heartHeightScale < maximumHeartHeightScale &&
        (textElement.scrollHeight > box.clientHeight || textElement.scrollWidth > box.clientWidth)
      ) {
        setHeartHeightScale(Math.min(maximumHeartHeightScale, Number((heartHeightScale + 0.1).toFixed(2))));
      }
    };

    fitText();
    const observer = new ResizeObserver(fitText);
    observer.observe(box);
    observer.observe(textElement);
    return () => observer.disconnect();
  }, [configuredWidth, heartHeightScale, maximumHeartHeightScale, minimumFontSize, text, textVisible, width]);

  if (!visible) return null;

  const positionStyle = isSide
    ? isWide
      ? { left: '75%', top: '50%', bottom: 'auto' }
      : { left: '50%', bottom: 'calc(env(safe-area-inset-bottom) + 82px)' }
    : { left: '50%', bottom: position.bottom };

  return (
    <>
      {!isSide && (
        <motion.div
          className="pointer-events-none fixed inset-0 z-20"
          style={{ backgroundColor: 'rgba(255, 228, 238, 0.35)' }}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: reducedMotion ? 0.01 : 0.5 }}
          aria-hidden="true"
        />
      )}
      <div
        className={`pointer-events-none fixed z-20 -translate-x-1/2 ${isSide && isWide ? '-translate-y-1/2' : ''}`}
        style={{
          ...positionStyle,
          width,
          aspectRatio: 500 / (484 * heartHeightScale),
        }}
      >
        <motion.div
          initial={reducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.6 }}
          animate={reducedMotion ? { opacity: 1 } : { opacity: 1, scale: 1 }}
          transition={{ duration: 0.6, ease: 'easeOut' }}
        >
          <motion.div
            animate={reducedMotion ? undefined : { y: [0, -4, 4, 0] }}
            transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
          >
            <div className="relative" style={{ filter: 'drop-shadow(0 16px 34px rgba(247, 168, 196, 0.55))' }}>
              <svg viewBox="0 0 500 484" className="block h-full w-full" preserveAspectRatio="none" aria-hidden="true">
                <defs>
                  <linearGradient id={`heart-note-fill-${layout}`} x1="0" y1="0" x2="0.4" y2="1">
                    <stop offset="0%" stopColor="#fff5f8" />
                    <stop offset="100%" stopColor="#ffd9e6" />
                  </linearGradient>
                </defs>
                <path d={HEART_PATH} fill={`url(#heart-note-fill-${layout})`} stroke="#f7a8c4" strokeWidth="3" opacity="0.94" />
              </svg>
              <motion.div
                ref={boxRef}
                className="absolute flex items-center justify-center overflow-hidden"
                style={textBoxStyle}
                initial={{ opacity: 0 }}
                animate={{ opacity: textVisible ? 1 : 0 }}
                transition={{ duration: 0.6, ease: 'easeOut' }}
              >
                <div
                  ref={textRef}
                  className="text-center"
                  style={{ color: '#a8415f', fontFamily: "'Fredoka', sans-serif", lineHeight: 1.35, fontSize: 'clamp(12px, 3.4vw, 16px)' }}
                >
                  {text}
                </div>
              </motion.div>
            </div>
            {floatingHearts.map((heart) => (
              <FloatingHeart key={heart.left} {...heart} reducedMotion={Boolean(reducedMotion)} />
            ))}
          </motion.div>
        </motion.div>
      </div>
    </>
  );
}
