import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const { getImageProps } = require('next/image');
const source = readFileSync('app/gallery/page.tsx', 'utf8');

test('公開ギャラリーは元画像を直接配信せず、360pxカードに最適化した遅延画像を表示する', () => {
  assert.match(source, /import Image from "next\/image"/);
  assert.match(source, /<Image\s+src=\{imageUrl\}[\s\S]*?width=\{360\}[\s\S]*?height=\{270\}[\s\S]*?loading="lazy"/);
  assert.doesNotMatch(source, /<img\s+src=\{imageUrl\}/);
  assert.match(source, /objectFit: "contain"/);
  assert.match(source, /aspectRatio: "4 \/ 3"/);
});
test('標準・高解像度端末用の二つのサイズに限定し、写真の元URLを維持する', () => {
  const original = '/images/example.jpg';
  assert.match(readFileSync('next.config.ts', 'utf8'), /hostname: "\*\*\.supabase\.co"/);
  const { props } = getImageProps({src: original, alt: '舞台写真', width:360, height:270, loading:'lazy'});
  const candidates = props.srcSet.split(', ').map(s => new URL(s.split(' ')[0], 'https://example.com'));
  assert.deepEqual(candidates.map(u => Number(u.searchParams.get('w'))), [384, 750]);
  assert.ok(candidates.every(u => u.pathname === '/_next/image' && u.searchParams.get('url') === original));
  assert.equal(props.loading, 'lazy');
  assert.equal(props.alt, '舞台写真');
});
