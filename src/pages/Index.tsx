import { useEffect, useState } from 'react';
import SpriteGirl from '@/components/landing/SpriteGirl';

const SPRITE_SHEETS = [
  '/characters/girl_walk_1.webp',
  '/characters/girl_walk_2.webp',
  '/characters/girl_walk_3.webp',
  '/characters/girl_peek_1.webp',
] as const;

type LoadStatus = 'loading' | 'ready' | 'failed';

const preloadSheets = (onStatus: (status: LoadStatus) => void): (() => void) => {
  let completed = 0;
  let settled = false;
  let active = true;

  const fail = (): void => {
    if (!active || settled) return;
    settled = true;
    onStatus('failed');
  };

  const complete = (): void => {
    if (!active || settled) return;
    completed += 1;
    if (completed === SPRITE_SHEETS.length) {
      settled = true;
      onStatus('ready');
    }
  };

  SPRITE_SHEETS.forEach((source) => {
    const image = new Image();
    image.decoding = 'async';
    image.onload = (): void => {
      if (typeof image.decode === 'function') {
        void image.decode().then(complete).catch(fail);
      } else {
        complete();
      }
    };
    image.onerror = fail;
    image.src = source;
  });

  return () => {
    active = false;
  };
};

export default function Index(): JSX.Element {
  const [loadStatus, setLoadStatus] = useState<LoadStatus>('loading');

  useEffect(() => preloadSheets(setLoadStatus), []);

  if (loadStatus === 'loading') {
    return <main className="landing-shell loading-shell" aria-label="Loading Vaishu's Heart" />;
  }

  if (loadStatus === 'failed') {
    return (
      <main className="landing-shell fallback-shell">
        <a className="fallback-heart-button" href="/story">
          Vaishu's Heart <span>♡</span>
        </a>
      </main>
    );
  }

  return <SpriteGirl />;
}
