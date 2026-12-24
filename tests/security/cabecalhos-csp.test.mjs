import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";

// Pontos ZAP 8 e 9 (relatório Auto XDR 24/12/2026): diretivas CSP faltantes
// e style-src 'unsafe-inline' nas páginas públicas.
const paginas = [
  "index.html", "passageiro.html", "motorista.html", "comercio.html",
  "novidades.html", "404.html", "cartao/index.html", "painel/index.html"
];

function cspDe(arquivo) {
  const html = readFileSync(new URL("../../" + arquivo, import.meta.url), "utf8");
  const m = html.match(/<meta\s+http-equiv=["']Content-Security-Policy["']\s+content="([^"]+)"/i);
  assert.ok(m, "CSP ausente em " + arquivo);
  const dirs = {};
  for (const parte of m[1].split(";")) {
    const palavras = parte.trim().split(/\s+/).filter(Boolean);
    if (palavras.length) dirs[palavras[0].toLowerCase()] = palavras.slice(1).join(" ");
  }
  return { html, dirs };
}

test("CSP completa: font/manifest/worker/media/object/base/form em todas as páginas", () => {
  for (const pagina of paginas) {
    const { dirs } = cspDe(pagina);
    for (const d of ["default-src", "script-src", "style-src", "img-src", "font-src",
      "connect-src", "manifest-src", "worker-src", "media-src", "object-src",
      "frame-src", "base-uri", "form-action"]) {
      assert.ok(d in dirs, pagina + " sem diretiva " + d);
    }
  }
});

test("nenhuma página usa 'unsafe-inline' na CSP", () => {
  for (const pagina of paginas) {
    const { dirs } = cspDe(pagina);
    for (const [nome, valor] of Object.entries(dirs)) {
      assert.ok(!valor.includes("'unsafe-inline'"), pagina + " " + nome + " com unsafe-inline");
      assert.ok(!valor.includes("'unsafe-eval'"), pagina + " " + nome + " com unsafe-eval");
    }
  }
});

test("sem atributo style= nas páginas públicas e nos templates do site.js", () => {
  for (const pagina of paginas) {
    const { html } = cspDe(pagina);
    assert.ok(!/\sstyle="/.test(html), pagina + " ainda tem atributo style=");
  }
  const siteJs = readFileSync(new URL("../../site.js", import.meta.url), "utf8");
  assert.ok(!/style="/.test(siteJs), "site.js ainda monta style= em template");
});

test("bloco <style> do cartão tem hash correspondente na CSP", () => {
  const { html, dirs } = cspDe("cartao/index.html");
  const blocos = [...html.matchAll(/<style>([\s\S]*?)<\/style>/gi)].map((m) => m[1]);
  assert.ok(blocos.length > 0, "cartão sem bloco de estilo");
  for (const bloco of blocos) {
    const hash = createHash("sha256").update(bloco, "utf8").digest("base64");
    assert.ok(dirs["style-src"].includes("'sha256-" + hash + "'"),
      "hash do <style> do cartão ausente na CSP");
  }
});

test("Turnstile e Supabase continuam permitidos na página principal", () => {
  const { dirs } = cspDe("index.html");
  assert.match(dirs["script-src"], /https:\/\/challenges\.cloudflare\.com/);
  assert.match(dirs["frame-src"], /https:\/\/challenges\.cloudflare\.com/);
  assert.match(dirs["connect-src"], /https:\/\/challenges\.cloudflare\.com/);
  assert.match(dirs["connect-src"], /supabase\.co/);
  assert.match(dirs["img-src"], /supabase\.co/);
});
