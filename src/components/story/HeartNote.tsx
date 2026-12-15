import { motion, useReducedMotion } from 'framer-motion';
import { useEffect, useMemo, useRef, useState } from 'react';
import { HEART_CARD_POSITION, HEART_CARD_WIDTH, HEART_NOTE_TEXT } from '@/components/story/config';

type HeartNoteProps = { visible: boolean };

const HEART_PATH =
  'M250 464C238 456 20 322 20 172 20 88 88 20 172 20c34 0 62 14 78 36 16-22 44-36 78-36 84 0 152 68 152 152 0 150-218 284-230 292z';

const usePortrait = (): boolean => {
  const [isPortrait, setIsPortrait] = useState(() => window.innerHeight >= window.innerWidth);
  useEffect(() => {
    const update = (): void => setIsPortrait(window.innerHeight >= window.innerWidth);
    window.addEventListener('resize', update);
    return () => window.removeEventListener('resize', update);
  }, []);
  return isPortrait;
};

const FloatingHeart = ({ left, delay, size }: { left: string; delay: number; size: number }): JSX.Element => (
  <motion.span
    className="absolute text-[#f188aa]"
    style={{ left, bottom: '58%', fontSize: `${size}px` }}
    initial={{ opacity: 0, y: 0, scale: 0.6 }}
    animate={{ opacity: [0, 0.9, 0], y: [-8, -56], scale: [0.6, 1, 0.8] }}
    transition={{ duration: 3.2, delay, repeat: Infinity, repeatDelay: 2.6, ease: 'easeOut' }}
  >
    ♡
  </motion.span>
);

export default function HeartNote({ visible }: HeartNoteProps): JSX.Element | null {
  const reducedMotion = useReducedMotion();
  const isPortrait = usePortrait();
  const textRef = useRef<HTMLDivElement>(null);
  const boxRef = useRef<HTMLDivElement>(null);
  const [textVisible, setTextVisible] = useState(false);
  const position = isPortrait ? HEART_CARD_POSITION.portrait : HEART_CARD_POSITION.landscape;
  const floatingHearts = useMemo(
    () => [
      { left: '12%', delay: 0.8, size: 14 },
      { left: '82%', delay: 2.1, size: 12 },
      { left: '30%', delay: 3.4, size: 11 },
      { left: '64%', delay: 4.6, size: 13 },
    ],
    [],
  );

  useEffect(() => {
    if (!visible) return undefined;
    const timer = window.setTimeout(() => setTextVisible(true), reducedMotion ? 0 : 600);
    return () => window.clearTimeout(timer);
  }, [reducedMotion, visible]);

  useEffect(() => {
    if (!textVisible) return undefined;
    const text = textRef.current;
    const box = boxRef.current;
    if (!text || !box) return undefined;

    const fitText = (): void => {
      text.style.fontSize = 'clamp(12px, 3.4vw, 16px)';
      let size = parseFloat(window.getComputedStyle(text).fontSize);
      while (size > 10.5 && (text.scrollHeight > box.clientHeight || text.scrollWidth > box.clientWidth)) {
        size = Math.max(10.5, size - 0.5);
        text.style.fontSize = `${size}px`;
      }
    };

    fitText();
    const observer = new ResizeObserver(fitText);
    observer.observe(box);
    observer.observe(text);
    return () => observer.disconnect();
  }, [textVisible]);

  if (!visible) return null;

  const width = `min(${isPortrait ? HEART_CARD_WIDTH.phone : HEART_CARD_WIDTH.desktop}, 70vh)`;

  return (
    <>
      <motion.div
        className="pointer-events-none fixed inset-0 z-20"
        style={{ backgroundColor: 'rgba(255, 228, 238, 0.35)' }}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: reducedMotion ? 0.01 : 0.5 }}
        aria-hidden="true"
      />
      <motion.div
        className="pointer-events-none fixed left-1/2 z-20 w-fit -translate-x-1/2"
        style={{ bottom: position.bottom, width }}
        initial={reducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.6 }}
        animate={reducedMotion ? { opacity: 1 } : { opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.9 }}
        transition={{ duration: 0.6, ease: 'easeOut' }}
      >
        <motion.div
          animate={reducedMotion ? undefined : { y: [0, -4, 4, 0] }}
          transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
        >
          <div
            className="relative"
            style={{ filter: 'drop-shadow(0 16px 34px rgba(247, 168, 196, 0.55))' }}
          >
            <svg viewBox="0 0 500 484" className="block h-auto w-full" aria-hidden="true">
              <defs>
                <linearGradient id="heart-note-fill" x1="0" y1="0" x2="0.4" y2="1">
                  <stop offset="0%" stopColor="#fff5f8" />
                  <stop offset="100%" stopColor="#ffd9e6" />
                </linearGradient>
              </defs>
              <path d={HEART_PATH} fill="url(#heart-note-fill)" stroke="#f7a8c4" strokeWidth="3" opacity="0.94" />
            </svg>
            <motion.div
              ref={boxRef}
              className="absolute flex items-center justify-center overflow-hidden"
              style={{ left: '20%', right: '20%', top: '22%', height: '46%' }}
              initial={{ opacity: 0 }}
              animate={{ opacity: textVisible ? 1 : 0 }}
              transition={{ duration: 0.6, ease: 'easeOut' }}
            >
              <div
                ref={textRef}
                className="text-center"
                style={{
                  color: '#a8415f',
                  fontFamily: "'Fredoka', sans-serif",
                  lineHeight: 1.35,
                  fontSize: 'clamp(12px, 3.4vw, 16px)',
                }}
              >
                {HEART_NOTE_TEXT}
              </div>
            </motion.div>
          </div>
          {floatingHearts.map((heart) => (
            <FloatingHeart key={heart.left} {...heart} />
          ))}
        </motion.div>
      </motion.div>
    </>
  );
}
