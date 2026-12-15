import type { ClipConfig } from '@/components/story/config';

type LoadedSheets = HTMLImageElement[];

const loadedClipCache = new Map<string, Promise<LoadedSheets>>();

const loadSheet = (source: string): Promise<HTMLImageElement> =>
  new Promise((resolve, reject) => {
    const image = new Image();
    image.decoding = 'async';
    image.onload = (): void => {
      void image.decode().then(() => resolve(image)).catch(reject);
    };
    image.onerror = (): void => reject(new Error(`Unable to load ${source}`));
    image.src = source;
  });

export const preloadClip = (clip: ClipConfig): Promise<LoadedSheets> => {
  const key = clip.sheets.join('|');
  const cached = loadedClipCache.get(key);
  if (cached) return cached;

  const promise = Promise.all(clip.sheets.map(loadSheet));
  loadedClipCache.set(key, promise);
  return promise;
};
