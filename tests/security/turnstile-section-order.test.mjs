import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const source = await readFile(new URL('../../site.js', import.meta.url), 'utf8');
const inicio = source.indexOf('function aplicarSecoes(s, fotos)');
const fim = source.indexOf('\n  async function carregarTextos()', inicio);
assert.ok(inicio >= 0 && fim > inicio, 'função aplicarSecoes precisa existir');
const funcao = source.slice(inicio, fim);

test('a seção Contato permanece fixa para não reiniciar o iframe do Turnstile', () => {
  assert.match(funcao, /var fixa = secs\.contato/);
  assert.match(funcao, /main\.insertBefore\(secs\[id\], fixa\)/);
  assert.match(funcao, /main\.insertBefore\(secs\[id\], depois\)/);
  assert.doesNotMatch(funcao, /ord\.forEach\(function \(id\) \{ main\.appendChild\(secs\[id\]\); \}\);/);
});
