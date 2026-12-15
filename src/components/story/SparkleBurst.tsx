import { useReducedMotion } from 'framer-motion';
import { motion } from 'framer-motion';
import { useEffect, useMemo, useState } from 'react';
import { COLORS } from '@/components/story/config';

type SparkleBurstProps = {
  active: boolean;
  durationMs: number;
  onComplete: () => void;
  count?: number;
  hideOnReducedMotion?: boolean;
};

type Sparkle = {
  x: number;
  y: number;
  size: number;
  delay: number;
  duration: number;
  drift: number;
  color: string;
};

const sparkleColors = [COLORS.gold, COLORS.white, COLORS.brightPink];

const createSparkle = (index: number): Sparkle => {
  const seed = (index * 47 + 19) % 101;
  const secondSeed = (index * 71 + 31) % 101;
  const size = 6 + ((index * 13) % 23);
  return {
    x: (seed * 1.03) % 100,
    y: (secondSeed * 0.96) % 100,
    size,
    delay: (index % 12) * 0.055,
    duration: 0.9 + (index % 8) * 0.12,
    drift: -8 - (index % 7) * 3,
    color: sparkleColors[index % sparkleColors.length],
  };
};

export default function SparkleBurst({
  active,
  durationMs,
  onComplete,
  count = 60,
  hideOnReducedMotion = false,
}: SparkleBurstProps): JSX.Element | null {
  const reducedMotion = useReducedMotion();
  const [isMobile, setIsMobile] = useState(() => window.innerWidth < 768);
  const sparkles = useMemo(() => Array.from({ length: count }, (_, index) => createSparkle(index)), [count]);

  useEffect(() => {
    const handleResize = (): void => setIsMobile(window.innerWidth < 768);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  useEffect(() => {
    if (!active) return undefined;
    const timer = window.setTimeout(onComplete, durationMs);
    return () => window.clearTimeout(timer);
  }, [active, durationMs, onComplete]);

  if (!active || (reducedMotion && hideOnReducedMotion)) return null;

  if (reducedMotion) {
    return (
      <motion.div
        className="pointer-events-none fixed inset-0 z-20 bg-[#fff0c2]"
        initial={{ opacity: 0 }}
        animate={{ opacity: [0, 0.72, 0] }}
        transition={{ duration: durationMs / 1000, ease: 'easeInOut' }}
      />
    );
  }

  const visibleSparkles = isMobile ? sparkles.slice(0, Math.min(30, count)) : sparkles;

  return (
    <motion.div
      className="pointer-events-none fixed inset-0 z-20 overflow-hidden"
      initial={{ opacity: 0 }}
      animate={{ opacity: [0, 1, 1, 0] }}
      transition={{ duration: durationMs / 1000, ease: 'easeInOut' }}
      aria-hidden="true"
    >
      {visibleSparkles.map((sparkle, index) => (
        <motion.span
          key={index}
          className="absolute block"
          style={{
            left: `${sparkle.x}%`,
            top: `${sparkle.y}%`,
            width: `${sparkle.size}px`,
            height: `${sparkle.size}px`,
            backgroundColor: sparkle.color,
            clipPath: 'polygon(50% 0%, 63% 37%, 100% 50%, 63% 63%, 50% 100%, 37% 63%, 0% 50%, 37% 37%)',
            filter: 'drop-shadow(0 0 10px rgba(255, 240, 194, 0.72))',
          }}
          initial={{ opacity: 0, scale: 0.25, y: 12 }}
          animate={{ opacity: [0, 0.95, 0.2], scale: [0.35, 1, 0.62], y: [12, sparkle.drift, sparkle.drift - 10] }}
          transition={{
            duration: sparkle.duration,
            delay: sparkle.delay,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
        />
      ))}
      <motion.div
        className="absolute inset-0 bg-[#fff9fb]"
        initial={{ opacity: 0 }}
        animate={{ opacity: [0, 0, 0.7, 0] }}
        transition={{ duration: durationMs / 1000, times: [0, 0.54, 0.72, 1], ease: 'easeOut' }}
      />
    </motion.div>
  );
}
