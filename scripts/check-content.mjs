import { createReader } from '@keystatic/core/reader';
import config from '../keystatic.config.ts';
import fs from 'node:fs';

const reader = createReader(process.cwd(), config);
const problems = [];

function imageOk(path, where) {
  if (path === undefined || path === null) return;
  if (path === '') { problems.push(`${where}: 이미지 값이 빈 문자열`); return; }
  const file = 'public' + path;
  if (!fs.existsSync(file)) problems.push(`${where}: 파일 없음 ${path}`);
}

for (const slug of await reader.collections.artist.list()) {
  const a = await reader.collections.artist.read(slug);
  const w = `artist/${slug}`;
  if (a.order === undefined || a.order === null) problems.push(`${w}: 순서 없음`);
  if (!a.name) problems.push(`${w}: 이름 없음`);
  imageOk(a.profileImage, `${w} 프로필`);
  (a.gallery ?? []).forEach((g, i) => {
    if (!g.image) problems.push(`${w} 갤러리 ${i + 1}: 이미지 비어 있음`);
    else imageOk(g.image, `${w} 갤러리 ${i + 1}`);
  });
  (a.links ?? []).forEach((l, i) => {
    if (!l.url) problems.push(`${w} 링크 ${i + 1}: 주소 비어 있음`);
  });
}

const slugs = new Set(await reader.collections.artist.list());
for (const slug of await reader.collections.work.list()) {
  const k = await reader.collections.work.read(slug);
  const w = `work/${slug}`;
  if (!k.title) problems.push(`${w}: 제목 없음`);
  imageOk(k.image, `${w} 이미지`);
  (k.artists ?? []).forEach((ref, i) => {
    if (!ref) problems.push(`${w} 아티스트 ${i + 1}: 비어 있음`);
    else if (!slugs.has(ref)) problems.push(`${w}: 없는 아티스트 참조 "${ref}"`);
  });
}

const home = await reader.singletons.home.read();
imageOk(home?.image, 'home 이미지');
for (const key of ['home', 'contact', 'settings']) {
  if (!(await reader.singletons[key].read())) problems.push(`${key}: 읽기 실패`);
}

const orders = [];
for (const slug of await reader.collections.artist.list()) {
  orders.push((await reader.collections.artist.read(slug)).order);
}
const dup = orders.filter((v, i) => orders.indexOf(v) !== i);
if (dup.length) problems.push(`순서 중복: ${[...new Set(dup)].join(', ')}`);

console.log(problems.length ? problems.join('\n') : '문제 없음');
