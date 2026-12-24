import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const base = 'https://move.fortalezadigitalsecurity.com.br/';
const ler = (f) => readFileSync(new URL(`../../${f}`, import.meta.url));

test('prévia do link: imagem 1200x630 declarada e existente', () => {
  const html = ler('index.html').toString();
  assert.ok(html.includes(`property="og:image" content="${base}og-image.png"`));
  assert.ok(html.includes(`property="og:url" content="${base}"`));
  assert.ok(html.includes(`rel="canonical" href="${base}"`));
  const png = ler('og-image.png');
  assert.equal(png.readUInt32BE(16), 1200);
  assert.equal(png.readUInt32BE(20), 630);
  assert.ok(png.length < 300 * 1024);
});

test('Google: robots.txt aponta para o sitemap', () => {
  assert.ok(ler('robots.txt').toString().includes(`Sitemap: ${base}sitemap.xml`));
  assert.ok(ler('sitemap.xml').toString().includes(`<loc>${base}</loc>`));
});
