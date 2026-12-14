import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const banner = readFileSync(new URL('../../banner.js', import.meta.url), 'utf8');
const painel = readFileSync(new URL('../../painel/config.js', import.meta.url), 'utf8');
const index = readFileSync(new URL('../../index.html', import.meta.url), 'utf8');

test('banner público só carrega registro publicado do grupo banner da Move', () => {
  assert.match(banner, /eq\("site", "move"\)/);
  assert.match(banner, /eq\("grupo", "banner"\)/);
  assert.match(banner, /eq\("live", true\)/);
  assert.match(banner, /C\.fotoOficial\(f\.url\)/);
});

test('painel encaminha a opção substituir ao componente de fotos', () => {
  const conteudo = readFileSync(new URL('../../painel/abas-conteudo.js', import.meta.url), 'utf8');
  assert.match(conteudo, /PN\.fotos\(\{ grupo: g\.grupo, max: g\.max, substituir: g\.substituir/);
});

test('banner tem gerenciador separado e limite de uma imagem substituível', () => {
  assert.match(painel, /grupo: "banner"[^\n]*max: 1, substituir: true/);
  assert.match(painel, /grupo: "galeria"/);
});

test('a página inicial possui área independente para o banner', () => {
  assert.match(index, /id="banner-area"[^>]*data-sec="banner"/);
  assert.match(index, /id="banner-img"/);
  assert.match(index, /<script src="banner\.js" defer><\/script>/);
});

test('o banner fica acima do bloco de apresentação', () => {
  assert.ok(index.indexOf('id="banner-area"') < index.indexOf('class="hero"'));
});
