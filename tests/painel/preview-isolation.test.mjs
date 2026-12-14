import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";

const gestao = readFileSync("painel/abas-gestao.js", "utf8");
const site = readFileSync("site.js", "utf8");
const banner = readFileSync("banner.js", "utf8");
const turnstile = readFileSync("turnstile-loader.js", "utf8");

test("prévia usa sandbox sem permitir same-origin e domínio fixo", () => {
  assert.match(gestao, /sandbox:\s*"allow-scripts"/);
  const consulta = gestao.slice(gestao.indexOf("async function dadosPublicosPrevia"), gestao.indexOf("function enviarDadosPrevia"));
  assert.doesNotMatch(consulta, /site_leads|site_perfis|auth\.getSession/);
  assert.match(gestao, /https:\/\/move\.fortalezadigitalsecurity\.com\.br/);
});

test("painel envia somente conteúdo publicado", () => {
  assert.match(gestao, /\.eq\("live", true\)/);
  assert.match(gestao, /\.eq\("publicado", true\)/);
  assert.match(gestao, /fortaleza-preview-data/);
});

test("site recebe dados apenas do pai e evita consultas diretas na prévia", () => {
  assert.match(site, /ev\.source !== parent/);
  assert.match(site, /fortaleza-preview-data/);
  assert.match(site, /if \(PREVIEW\)/);
  assert.match(site, /fortaleza-preview-ready/);
});

test("prévia não executa Turnstile nem envio do formulário", () => {
  assert.match(site, /Verificação Cloudflare ativa no site público/);
  assert.match(site, /campo\.disabled = true/);
  assert.match(banner, /painel-preview/);
  assert.match(turnstile, /painel-preview/);
});


test("banner público tem sintaxe válida e ignora consultas durante a prévia", () => {
  assert.doesNotThrow(() => new vm.Script(banner), "banner.js precisa ser JavaScript válido");
  assert.match(banner, /\(function \(\) \{[\s\S]*painel-preview[\s\S]*return;/);
});
