import { readFileSync } from 'node:fs';
import path from 'node:path';
import { imageSize } from 'image-size';

export interface ImageBox {
  width: number;
  height: number;
}

const cache = new Map<string, ImageBox | undefined>();

export function imageBox(src?: string | null): ImageBox | undefined {
  if (!src || /^https?:\/\//.test(src)) return undefined;
  if (cache.has(src)) return cache.get(src);

  let box: ImageBox | undefined;
  try {
    const file = path.join(process.cwd(), 'public', src.replace(/^\/+/, ''));
    const { width, height } = imageSize(readFileSync(file));
    if (width && height) box = { width, height };
  } catch {}

  cache.set(src, box);
  return box;
}
