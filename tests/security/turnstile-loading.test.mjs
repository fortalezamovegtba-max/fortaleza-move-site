import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const html = await readFile(new URL('../../index.html', import.meta.url), 'utf8');
const loader = await readFile(new URL('../../turnstile-loader.js', import.meta.url), 'utf8');
const head = html.match(/<head\b[^>]*>([\s\S]*?)<\/head>/i)?.[1] || '';
const api = 'https://challenges.cloudflare.com/turnstile/v0/api.js';

test('Turnstile é carregado sob demanda fora da prévia isolada', () => {
  assert.ok(head, 'head do documento não encontrado');
  assert.match(head, /<link\\s+rel="preconnect"\\s+href="https:\\/\\/challenges\\.cloudflare\\.com"\\s+crossorigin>/i);
  assert.match(head, /<link\\s+rel="dns-prefetch"\\s+href="\\/\\/challenges\\.cloudflare\\.com">/i);
  assert.ok(head.includes('src="turnstile-loader.js"'));
  assert.ok(loader.includes("painel-preview"));
  assert.ok(loader.includes("script.src = \"https://challenges.cloudflare.com/turnstile/v0/api.js\""));
});
test('scripts locais mantêm a ordem de dependência e defer dentro do head', () => {
  const nomes = ["supabase.js","config.js","site.js","banner.js"];
  let anterior = -1;
  for (const nome of nomes) {
    const pos = head.indexOf('src="' + nome + '"');
    assert.ok(pos > anterior, nome + ' ausente ou fora da ordem no head');
    const inicio = head.lastIndexOf('<script', pos);
    const fim = head.indexOf('>', pos);
    assert.match(head.slice(inicio, fim), /\bdefer\b/, nome + ' precisa usar defer');
    anterior = pos;
  }
  const corpo = html.slice(html.indexOf('</head>') + 7);
  for (const src of [api, ...nomes]) {
    assert.equal(corpo.includes('src="' + src + '"'), false, src + ' não deve ser carregado no fim do body');
  }
});
