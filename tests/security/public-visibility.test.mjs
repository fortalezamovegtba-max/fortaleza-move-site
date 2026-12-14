import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const source = readFileSync(new URL('../../site.js', import.meta.url), 'utf8');

test('site público consulta somente itens marcados como visíveis', () => {
  assert.match(source, /from\("site_itens"\)[\s\S]*?eq\("live", true\)/);
  assert.match(source, /filter\(function \(i\) \{ return i\.live === true; \}\)/);
});

test('site público consulta somente fotos marcadas como visíveis', () => {
  assert.match(source, /from\("site_fotos"\)\.select\("[^"]*legenda[^"]*"\)[\s\S]*?eq\("live", true\)/);
  assert.match(source, /createElement\("figcaption"\)/);
  assert.match(source, /filter\(function \(f\) \{ return f\.live === true; \}\)/);
});

test('publicações continuam limitadas às publicadas', () => {
  assert.match(source, /from\("site_posts"\)[\s\S]*?eq\("publicado", true\)/);
});

test('cache de conteúdo é invalidado após correção de visibilidade', () => {
  assert.match(source, /CHAVE_CACHE = "fm-dados-v3"/);
});
