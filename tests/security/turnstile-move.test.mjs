import test from 'node:test';
import assert from 'node:assert/strict';
import { criarHandler } from '../../supabase/functions/contato-publico-move/handler.mjs';

const ORIGIN = 'https://move.fortalezadigitalsecurity.com.br';
const HOST = 'move.fortalezadigitalsecurity.com.br';
const ENV = {
  turnstileSecret: 'test-secret',
  supabaseUrl: 'https://example.supabase.co',
  serviceKey: 'sb_secret_test'
};
const payload = {
  nome: 'Pessoa Teste',
  contato: '64999999999',
  mensagem: 'Mensagem de teste',
  token: 'token-unico'
};

function requisicao(dados = payload, opcoes = {}) {
  const metodo = opcoes.method || 'POST';
  const init = {
    method: metodo,
    headers: {
      Origin: opcoes.origin === undefined ? ORIGIN : opcoes.origin,
      'Content-Type': opcoes.contentType || 'application/json'
    }
  };
  if (metodo !== 'GET' && metodo !== 'HEAD') {
    init.body = opcoes.body === undefined ? JSON.stringify(dados) : opcoes.body;
  }
  return new Request('https://example.supabase.co/functions/v1/contato-publico-move', init);
}

function mockBuscar(verificacao = { success: true, action: 'contato', hostname: HOST }, gravacao = new Response(null, { status: 201 })) {
  const chamadas = [];
  const buscar = async (url, opcoes) => {
    chamadas.push({ url, opcoes });
    if (url.includes('/siteverify')) return Response.json(verificacao);
    if (url.endsWith('/rest/v1/site_leads')) return gravacao;
    throw new Error('Destino inesperado');
  };
  return { buscar, chamadas };
}

test('rejeita origem diferente do domínio oficial', async () => {
  const { buscar, chamadas } = mockBuscar();
  const resposta = await criarHandler(ENV, buscar)(requisicao(payload, { origin: 'https://outro.example' }));
  assert.equal(resposta.status, 403);
  assert.equal(chamadas.length, 0);
});

test('responde ao preflight CORS sem gravar', async () => {
  const { buscar, chamadas } = mockBuscar();
  const resposta = await criarHandler(ENV, buscar)(requisicao(null, { method: 'OPTIONS' }));
  assert.equal(resposta.status, 204);
  assert.equal(resposta.headers.get('Access-Control-Allow-Origin'), ORIGIN);
  assert.doesNotMatch(resposta.headers.get('Access-Control-Allow-Headers'), /authorization/i);
  assert.match(resposta.headers.get('Access-Control-Allow-Headers'), /apikey/i);
  assert.equal(chamadas.length, 0);
});

test('rejeita método diferente de POST', async () => {
  const resposta = await criarHandler(ENV)(requisicao(null, { method: 'GET' }));
  assert.equal(resposta.status, 405);
});

test('falha fechada quando não há token Turnstile', async () => {
  const dados = { ...payload, token: '' };
  const { buscar, chamadas } = mockBuscar();
  const resposta = await criarHandler(ENV, buscar)(requisicao(dados));
  assert.equal(resposta.status, 403);
  assert.equal(chamadas.length, 0);
});

test('falha fechada se a Siteverify rejeitar o token', async () => {
  const { buscar, chamadas } = mockBuscar({ success: false, 'error-codes': ['invalid-input-response'] });
  const resposta = await criarHandler(ENV, buscar)(requisicao());
  assert.equal(resposta.status, 403);
  assert.equal(chamadas.filter((c) => c.url.endsWith('/site_leads')).length, 0);
});

test('rejeita ação diferente de contato', async () => {
  const { buscar, chamadas } = mockBuscar({ success: true, action: 'login', hostname: HOST });
  const resposta = await criarHandler(ENV, buscar)(requisicao());
  assert.equal(resposta.status, 403);
  assert.equal(chamadas.filter((c) => c.url.endsWith('/site_leads')).length, 0);
});

test('rejeita hostname diferente do domínio Move', async () => {
  const { buscar, chamadas } = mockBuscar({ success: true, action: 'contato', hostname: 'fortalezadigitalsecurity.com.br' });
  const resposta = await criarHandler(ENV, buscar)(requisicao());
  assert.equal(resposta.status, 403);
  assert.equal(chamadas.filter((c) => c.url.endsWith('/site_leads')).length, 0);
});

test('falha fechada quando Cloudflare está indisponível', async () => {
  const buscar = async () => { throw new Error('offline'); };
  const resposta = await criarHandler(ENV, buscar)(requisicao());
  assert.equal(resposta.status, 503);
});

test('grava somente no namespace move após validação válida', async () => {
  const { buscar, chamadas } = mockBuscar();
  const resposta = await criarHandler(ENV, buscar)(requisicao());
  assert.equal(resposta.status, 200);
  const chamadaSiteverify = chamadas.find((c) => c.url.endsWith('/siteverify'));
  assert.ok(chamadaSiteverify);
  assert.equal(new URLSearchParams(chamadaSiteverify.opcoes.body).get('response'), payload.token);
  const chamadaBanco = chamadas.find((c) => c.url.endsWith('/site_leads'));
  assert.ok(chamadaBanco);
  assert.equal(JSON.parse(chamadaBanco.opcoes.body).site, 'move');
  assert.equal(JSON.parse(chamadaBanco.opcoes.body).origem, 'site');
  assert.equal(chamadaBanco.opcoes.headers.apikey, ENV.serviceKey);
});

test('honeypot retorna sucesso falso sem consultar Cloudflare ou banco', async () => {
  const { buscar, chamadas } = mockBuscar();
  const resposta = await criarHandler(ENV, buscar)(requisicao({ armadilha: 'preenchida' }));
  assert.equal(resposta.status, 200);
  assert.equal(chamadas.length, 0);
});

test('rejeita a repetição do mesmo token quando a Siteverify o marca como usado', async () => {
  let verificacoes = 0, gravacoes = 0;
  const buscar = async (url) => {
    if (url.endsWith('/siteverify')) {
      verificacoes += 1;
      return Response.json(verificacoes === 1
        ? { success: true, action: 'contato', hostname: HOST }
        : { success: false, 'error-codes': ['timeout-or-duplicate'] });
    }
    if (url.endsWith('/rest/v1/site_leads')) {
      gravacoes += 1;
      return new Response(null, { status: 201 });
    }
    throw new Error('Destino inesperado');
  };
  const handler = criarHandler(ENV, buscar);
  const primeira = await handler(requisicao());
  const repetida = await handler(requisicao());
  assert.equal(primeira.status, 200);
  assert.equal(repetida.status, 403);
  assert.equal(verificacoes, 2);
  assert.equal(gravacoes, 1);
});

test('recusa configuração incompleta sem tentar gravar', async () => {
  const { buscar, chamadas } = mockBuscar();
  const resposta = await criarHandler({ ...ENV, turnstileSecret: '' }, buscar)(requisicao());
  assert.equal(resposta.status, 503);
  assert.equal(chamadas.length, 0);
});

test('rejeita corpo acima do limite', async () => {
  const corpo = JSON.stringify({ ...payload, mensagem: 'x'.repeat(17000) });
  const resposta = await criarHandler(ENV)(requisicao(null, { body: corpo }));
  assert.equal(resposta.status, 413);
});
