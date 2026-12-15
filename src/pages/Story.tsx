import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { useCallback, useEffect, useRef, useState } from 'react';
import FramePlayer from '@/components/story/FramePlayer';
import HeartNote from '@/components/story/HeartNote';
import SparkleBurst from '@/components/story/SparkleBurst';
import { CLIPS, SPARKLE_MS, TEXT_1, TEXT_1_MS, TEXT_2, TEXT_2_MS } from '@/components/story/config';
import { preloadClip } from '@/components/story/preload';

type StoryPhase = 'text1' | 'text2' | 'sparkles' | 'clip' | 'ended';

type TextStageProps = {
  text: string;
  holdMs: number;
  onDone: () => void;
};

function TextStage({ text, holdMs, onDone }: TextStageProps): JSX.Element {
  const reducedMotion = useReducedMotion();
  const onDoneRef = useRef(onDone);
  onDoneRef.current = onDone;

  useEffect(() => {
    const timer = window.setTimeout(() => onDoneRef.current(), holdMs);
    return () => window.clearTimeout(timer);
  }, [holdMs]);

  return (
    <motion.div
      className="story-card z-10"
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -18 }}
      transition={{ duration: reducedMotion ? 0.01 : 0.55, ease: 'easeOut' }}
    >
      <h1 className="!text-[clamp(2.25rem,7vw,4.1rem)] !leading-[1.12]">
        {text}{' '}
        <motion.span
          aria-hidden="true"
          animate={reducedMotion ? undefined : { opacity: [0.5, 1, 0.5], scale: [0.92, 1.08, 0.92] }}
          transition={{ duration: 1.6, repeat: Infinity, ease: 'easeInOut' }}
        >
          ♡
        </motion.span>
      </h1>
    </motion.div>
  );
}

export default function Story(): JSX.Element {
  const [phase, setPhase] = useState<StoryPhase>('text1');

  const goToText2 = useCallback((): void => setPhase('text2'), []);
  const goToSparkles = useCallback((): void => setPhase('sparkles'), []);
  const goToClip = useCallback((): void => setPhase('clip'), []);
  const handleClipEnded = useCallback((): void => setPhase('ended'), []);

  useEffect(() => {
    if (phase !== 'clip') return;
    void preloadClip(CLIPS[1]).catch(() => undefined);
  }, [phase]);

  const isTextPhase = phase === 'text1' || phase === 'text2';
  const clip = CLIPS[0];

  return (
    <main className="story-shell">
      <FramePlayer
        visible={phase === 'clip' || phase === 'ended'}
        clip={clip}
        onEnded={handleClipEnded}
      />

      <HeartNote visible={phase === 'ended'} text={clip.NOTE_TEXT} layout={clip.NOTE_LAYOUT} />

      <AnimatePresence mode="wait">
        {phase === 'text1' && <TextStage key="text1" text={TEXT_1} holdMs={TEXT_1_MS} onDone={goToText2} />}
        {phase === 'text2' && <TextStage key="text2" text={TEXT_2} holdMs={TEXT_2_MS} onDone={goToSparkles} />}
      </AnimatePresence>

      {isTextPhase && (
        <a className="story-back fixed bottom-7 left-1/2 z-20 -translate-x-1/2" href="/">
          back
        </a>
      )}

      <SparkleBurst active={phase === 'sparkles'} durationMs={SPARKLE_MS} onComplete={goToClip} />
    </main>
  );
}
