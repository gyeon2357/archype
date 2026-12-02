import { readFileSync } from 'node:fs';
import path from 'node:path';
import { imageSize } from 'image-size';

export interface ImageBox {
  width: number;
  height: number;
}

/* the same file is used across pages, so read it once */
const cache = new Map<string, ImageBox | undefined>();

/**
 * Read an uploaded image's dimensions from public at build time.
 *
 * Emitting these as the img's width/height lets the browser reserve
 * the slot before the file arrives, so a late image never pushes the
 * text below it. Missing file or unknown format: no dimensions.
 */
export function imageBox(src?: string | null): ImageBox | undefined {
  if (!src || /^https?:\/\//.test(src)) return undefined;
  if (cache.has(src)) return cache.get(src);

  let box: ImageBox | undefined;
  try {
    const file = path.join(process.cwd(), 'public', src.replace(/^\/+/, ''));
    const { width, height } = imageSize(readFileSync(file));
    if (width && height) box = { width, height };
  } catch {
    /* a file just uploaded through the CMS may not be here yet */
  }

  cache.set(src, box);
  return box;
}
