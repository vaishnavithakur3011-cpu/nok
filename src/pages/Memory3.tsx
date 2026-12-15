import { motion } from 'framer-motion';
import { useCallback, useEffect, useState } from 'react';
import FramePlayer, { NextButton } from '@/components/story/FramePlayer';
import HeartNote from '@/components/story/HeartNote';
import SparkleBurst from '@/components/story/SparkleBurst';
import {
  CLIPS,
  MEMORY_ENTRY_MS,
  MEMORY_SPARKLE_COUNT,
  MEMORY_SPARKLE_MS,
  NEXT_MS,
} from '@/components/story/config';
import { preloadClip } from '@/components/story/preload';

type MemoryPhase = 'entering' | 'clip' | 'ended';

export default function Memory3(): JSX.Element {
  const clip = CLIPS[2];
  const [phase, setPhase] = useState<MemoryPhase>('entering');
  const [clipFailed, setClipFailed] = useState(false);
  const [showEndedUi, setShowEndedUi] = useState(false);

  const goToClip = useCallback((): void => setPhase('clip'), []);
  const handleClipEnded = useCallback((): void => setPhase('ended'), []);
  const handleClipFailed = useCallback((): void => {
    setClipFailed(true);
    setPhase('ended');
  }, []);

  useEffect(() => {
    if (phase !== 'ended') return undefined;
    const timer = window.setTimeout(() => setShowEndedUi(true), NEXT_MS);
    return () => window.clearTimeout(timer);
  }, [phase]);

  useEffect(() => {
    if (phase !== 'clip') return;
    void preloadClip(CLIPS[3]).catch(() => undefined);
  }, [phase]);

  return (
    <motion.main
      className="story-shell"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: MEMORY_ENTRY_MS / 1000, ease: 'easeOut' }}
    >
      <FramePlayer
        visible={phase === 'clip' || phase === 'ended'}
        clip={clip}
        onEnded={handleClipEnded}
        onFailed={handleClipFailed}
        presentation="side"
        compact={phase === 'ended'}
        showNext={false}
      />

      {!clipFailed && (
        <HeartNote
          visible={showEndedUi}
          text={clip.NOTE_TEXT}
          layout={clip.NOTE_LAYOUT}
          width={clip.NOTE_WIDTH}
          maxHeightScale={clip.NOTE_MAX_HEIGHT_SCALE}
          minimumFontSize={clip.NOTE_MIN_FONT_SIZE}
        />
      )}

      <NextButton visible={showEndedUi} nextRoute={clip.NEXT_ROUTE} delayMs={0} />

      <SparkleBurst
        active={phase === 'entering'}
        durationMs={MEMORY_SPARKLE_MS}
        count={MEMORY_SPARKLE_COUNT}
        hideOnReducedMotion
        onComplete={goToClip}
      />
    </motion.main>
  );
}
