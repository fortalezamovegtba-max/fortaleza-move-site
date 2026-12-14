import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const html = readFileSync(new URL('../../cartao/index.html', import.meta.url), 'utf8');

test('cartao publica uma CSP restritiva', () => {
  const match = html.match(/<meta\s+http-equiv=["']Content-Security-Policy["']\s+content=["']([^"]+)["']/i);
  assert.ok(match, 'meta CSP deve existir');
  const policy = match[1];
  for (const directive of [
    "default-src 'self'", "script-src 'self'", "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data:", "font-src 'self'", "connect-src 'self'",
    "object-src 'none'", "frame-src 'none'", "base-uri 'self'", "form-action 'self'"
  ]) assert.ok(policy.includes(directive), 'diretiva ausente: ' + directive);
});

test('scripts da pagina sao externos e locais', () => {
  const tags = [...html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)];
  assert.ok(tags.length > 0, 'pagina deve ter scripts identificaveis');
  for (const [, attrs, body] of tags) {
    const src = attrs.match(/\bsrc=["']([^"']+)["']/i);
    assert.ok(src, 'script inline nao permitido');
    assert.ok(!/^(?:[a-z][a-z0-9+.-]*:|\/\/)/i.test(src[1]), 'script remoto nao permitido');
    assert.equal(body.trim(), '', 'script inline nao permitido');
  }
});

test('pagina impede envio de referenciador', () => {
  assert.match(html, /<meta\s+name=["']referrer["']\s+content=["']no-referrer["']/i);
});
