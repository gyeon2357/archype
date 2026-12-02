import { readFileSync } from 'node:fs';
import path from 'node:path';
import { imageSize } from 'image-size';

export interface ImageBox {
  width: number;
  height: number;
}

/* 같은 파일을 여러 페이지에서 쓰므로 한 번만 읽는다 */
const cache = new Map<string, ImageBox | undefined>();

/**
 * public 폴더에 올라온 이미지의 가로세로를 빌드할 때 읽어 둔다.
 *
 * 이 값을 img의 width/height로 내보내면 브라우저가 파일을 받기 전에
 * 자리를 미리 비워 둔다. 그래야 사진이 늦게 떠도 아래 글이 밀리지
 * 않는다. 파일을 못 찾거나 형식을 모르면 치수 없이 지나간다.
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
    /* CMS에서 막 올려 아직 파일이 없는 경우도 있다 */
  }

  cache.set(src, box);
  return box;
}
