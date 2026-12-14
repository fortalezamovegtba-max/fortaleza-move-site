(function () {
  var C = window.MOV_CONFIG;
  var D = C.DEFAULTS;
  var PREVIEW = new URLSearchParams(location.search).get("painel-preview") === "1";
  var sb = !PREVIEW && window.supabase ? window.supabase.createClient(C.SUPABASE_URL, C.SUPABASE_ANON_KEY) : null;
  var cfg = Object.assign({}, D);

  // Cópia local (só dados públicos) para o site continuar útil se o Supabase ou a internet falharem.
  var CHAVE_CACHE = "fm-dados-v4";
  function lerCache() { try { return JSON.parse(localStorage.getItem(CHAVE_CACHE) || "{}") || {}; } catch (e) { return {}; } }
  function gravarCache(parte) { try { var c = lerCache(); Object.assign(c, parte); localStorage.setItem(CHAVE_CACHE, JSON.stringify(c)); } catch (e) {} }
  function mesclar(lista) { (lista || []).forEach(function (row) { if (row && row.value != null && row.value !== "") cfg[row.key] = row.value; }); }

  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function wa(texto) {
    var n = String(cfg.whatsapp || D.whatsapp).replace(/\D/g, "");
    return "https://wa.me/" + n + (texto ? "?text=" + encodeURIComponent(texto) : "");
  }
  function safeImg(u) { return C.fotoOficial(u); }   // só foto guardada na pasta deste site no depósito de fotos
  function dataBR(iso) {
    try { return new Date(iso).toLocaleDateString("pt-BR", { day: "2-digit", month: "long", year: "numeric" }); }
    catch (e) { return ""; }
  }
  function paragrafos(t) {
    return String(t || "").split(/\n+/).filter(Boolean).map(function (p) { return "<p>" + esc(p) + "</p>"; }).join("");
  }

  // E-mails de contato: sem endereço válido, o botão e o link do rodapé ficam escondidos.
  function aplicarEmails() {
    var algum = false;
    document.querySelectorAll("[data-email]").forEach(function (a) {
      var e = C.emailValido(cfg["email_" + a.getAttribute("data-email")]);
      if (e) { algum = true; a.href = "mailto:" + e; a.title = e; } else a.removeAttribute("href");
      if (a.hasAttribute("data-email-texto")) a.textContent = e;
      a.hidden = !e;
    });
    document.querySelectorAll("[data-emails]").forEach(function (el) { el.hidden = !algum; });
  }

  function aplicarTextos() {
    aplicarApps();
    aplicarEmails();
    var set = function (id, v) { var el = document.getElementById(id); if (el) el.textContent = v; };
    set("hero-titulo", cfg.hero_titulo);
    set("hero-sub", cfg.hero_subtitulo);
    set("cta-texto", cfg.cta_texto);
    set("form-titulo", cfg.form_titulo);
    set("form-texto", cfg.form_texto);
    document.querySelectorAll("[data-wa]").forEach(function (a) {
      a.href = wa(a.getAttribute("data-wa"));
      a.target = "_blank"; a.rel = "noopener";
    });
    var av = document.getElementById("aviso");
    if (av) {
      if (cfg.aviso_topo && cfg.aviso_topo.trim()) { av.textContent = cfg.aviso_topo; av.style.display = "block"; }
      else av.style.display = "none";
    }
    var ci = document.getElementById("cidades-lista");
    if (ci) {
      var lista = String(cfg.cidades || "").split(",").map(function (c) { return c.trim(); }).filter(Boolean);
      var sec = ci.closest("section");
      ci.innerHTML = lista.map(function (c) { return "<span>" + esc(c) + "</span>"; }).join("");
      if (sec) sec.style.display = lista.length ? "" : "none";   // sem cidades cadastradas, a seção some
    }
  }

  // Área "Baixe os aplicativos": só vira botão o link do aplicativo oficial na Google Play,
  // e só aparece foto que esteja no depósito do próprio site.
  function aplicarApps() {
    var set = function (id, v) { var el = document.getElementById(id); if (el) el.textContent = v; };
    set("apps-titulo", cfg.apps_titulo);
    set("apps-texto", cfg.apps_texto);
    var algum = false;
    Object.keys(C.APPS).forEach(function (k) {
      var link = C.linkOficial(k, cfg["app_" + k + "_link"]);
      if (link) algum = true;
      set("app-" + k + "-texto", cfg["app_" + k + "_texto"]);
      var a = document.querySelector('[data-app="' + k + '"]');
      if (!a) return;
      var cartao = a.parentNode;
      if (link) a.href = link; else a.removeAttribute("href");
      a.hidden = !link;
      cartao.querySelector(".app-breve").hidden = !!link;
      var quadro = cartao.querySelector("[data-app-foto]"), img = quadro.querySelector("img");
      var foto = C.fotoOficial(cfg["app_" + k + "_foto"]);
      var mostrar = function (sim) { quadro.hidden = !sim; cartao.classList.toggle("tem-foto", sim); };
      if (!foto) { img.removeAttribute("src"); mostrar(false); return; }
      img.onerror = function () { mostrar(false); };       // foto que não carrega: volta o ícone
      if (img.getAttribute("src") !== foto) img.src = foto;
      mostrar(true);
    });
    document.querySelectorAll("[data-apps-aviso]").forEach(function (el) {
      el.textContent = algum ? "📱 Baixe os aplicativos na Google Play" : "📱 Aplicativos em breve na Google Play";
    });
  }

  var SITE = "move";
  // Aplica os dados do banco (textos, ordem das seções, cidades, aplicativos e galeria) na página.
  function aplicarDados(d) {
    cfg = Object.assign({}, D);
    mesclar(d.textos);
    var itens = (d.itens || []).filter(function (i) { return i.live === true; });
    var fotos = (d.fotos || []).filter(function (f) { return f.live === true; });
    cfg.cidades = itens.filter(function (i) { return i.colecao === "cidades"; })
      .map(function (i) { return String(i.titulo || "").replace(/,/g, " ").trim(); }).filter(Boolean).join(",");
    itens.filter(function (i) { return i.colecao === "apps"; }).forEach(function (it) {
      var k = it.extra && it.extra.app;
      if (!k || !C.APPS[k]) return;
      if (it.texto) cfg["app_" + k + "_texto"] = it.texto;
      cfg["app_" + k + "_link"] = it.link || "";
      var f = fotos.filter(function (x) { return x.live === true && x.grupo === "item-apps" && x.ref === it.id; })[0];
      cfg["app_" + k + "_foto"] = f ? f.url : "";
    });
    aplicarTextos();
    aplicarSecoes(d.settings, fotos);
  }
  // Ordem e visibilidade das seções (definidas no painel) e galeria de fotos.
  function aplicarSecoes(s, fotos) {
    var lista = (fotos || []).filter(function (f) { return f.live === true && f.grupo === "galeria" && C.fotoOficial(f.url); });
    var box = document.getElementById("galeria");
    if (box) {
      box.textContent = "";
      lista.forEach(function (f) {
        var figura = document.createElement("figure");
        figura.className = "galeria-foto";
        var im = document.createElement("img");
        im.src = f.url; im.alt = f.alt || ""; im.loading = "lazy"; im.decoding = "async";
        figura.appendChild(im);
        if (f.legenda) {
          var legenda = document.createElement("figcaption");
          legenda.className = "foto-legenda";
          legenda.textContent = f.legenda;
          figura.appendChild(legenda);
        }
        box.appendChild(figura);
      });
    }
    var main = document.getElementById("conteudo");
    if (!main) return;
    var secs = {};
    main.querySelectorAll(":scope > [data-sec]").forEach(function (el) { secs[el.getAttribute("data-sec")] = el; });
    var off = String((s && s.sections_off) || "").split(",");
    var ord = String((s && s.sections_order) || "").split(",").filter(function (x) { return secs[x]; });
    // A seção Contato fica fixa: mover seu iframe reinicia a caixa anti-robô do Turnstile.
    var fixa = secs.contato, i = ord.indexOf('contato');
    if (fixa) {
      if (i < 0) i = ord.length;
      var depois = fixa.nextSibling;
      ord.slice(0, i).forEach(function (id) { if (id !== 'contato') main.insertBefore(secs[id], fixa); });
      ord.slice(i + 1).reverse().forEach(function (id) { if (id !== 'contato') main.insertBefore(secs[id], depois); });
    } else {
      ord.forEach(function (id) { main.appendChild(secs[id]); });
    }
    Object.keys(secs).forEach(function (id) {
      secs[id].hidden = (id !== "contato" && off.indexOf(id) >= 0) || (id === "galeria" && !lista.length);
    });
  }

  async function carregarTextos() {
    if (!sb) return;
    try {
      var r = await Promise.all([
        sb.from("site_texts").select("key,value").eq("site", SITE),
        sb.from("site_settings").select("sections_order,sections_off").eq("site", SITE).maybeSingle(),
        sb.from("site_itens").select("id,colecao,titulo,texto,link,extra,position,live").eq("site", SITE).eq("live", true).in("colecao", ["cidades", "apps"]).order("position"),
        sb.from("site_fotos").select("id,grupo,ref,url,alt,legenda,position,live").eq("site", SITE).eq("live", true).in("grupo", ["galeria", "item-apps"]).order("position")
      ]);
      r.forEach(function (x) { if (x.error) throw x.error; });
      var d = { textos: r[0].data || [], settings: r[1].data || null, itens: r[2].data || [], fotos: r[3].data || [] };
      gravarCache({ dados: d });
      aplicarDados(d);
    } catch (e) { /* mantém a última cópia salva ou os textos padrão */ }
  }

  // Formulário "Prefere que a gente te chame?": grava em site_leads (o painel avisa quem recebeu).
  function iniciarFormulario() {
    var form = document.getElementById("form-contato");
    if (!form) return;
    var ret = document.getElementById("fc-retorno"), btn = document.getElementById("fc-enviar"), enviando = false, espera = 0;
    function dizer(txt, erro) { ret.textContent = txt; ret.className = "fc-retorno" + (erro ? " erro" : " ok"); }
    form.addEventListener("submit", async function (e) {
      e.preventDefault();
      if (enviando) return;
      var armadilha = document.getElementById("fc-site").value;
      var nome = document.getElementById("fc-nome").value.trim(), contato = document.getElementById("fc-contato").value.trim(), msg = document.getElementById("fc-msg").value.trim();
      var digitos = contato.replace(/\D/g, "");
      var contatoOk = /^[A-Za-z0-9._%+-]+@[A-Za-z0-9-]+(\.[A-Za-z0-9-]+)*\.[A-Za-z]{2,}$/.test(contato) || (digitos.length >= 10 && digitos.length <= 13 && contato.length <= 30);
      if (nome.length < 2) return dizer("Digite o seu nome.", true);
      if (!contatoOk) return dizer("Digite um telefone com DDD ou um e-mail válido.", true);
      if (msg.length > 2000) return dizer("A mensagem passou de 2000 caracteres.", true);
      if (Date.now() < espera) return dizer("Sua mensagem já foi enviada. Aguarde um instante para enviar outra.", true);
      if (!navigator.onLine || !sb) return dizer("Sem internet agora. Tente de novo ou fale pelo WhatsApp.", true);
      enviando = true; btn.disabled = true; dizer("Enviando…");
      try {
        if (!window.turnstile || typeof window.turnstile.getResponse !== "function") {
          throw new Error("verificacao indisponivel");
        }
        var token = window.turnstile.getResponse();
        if (typeof token !== "string" || !token) {
          throw new Error("verificacao obrigatoria");
        }
        var r = await fetch(C.SUPABASE_URL + "/functions/v1/contato-publico-move", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "apikey": C.SUPABASE_ANON_KEY,
          },
          body: JSON.stringify({ nome: nome, contato: contato, mensagem: msg, token: token, armadilha: armadilha })
        });
        if (!r.ok) throw new Error("envio recusado");
        var resposta = await r.json();
        if (!resposta || resposta.ok !== true) throw new Error("envio recusado");
        form.reset(); espera = Date.now() + 20000; dizer("Recebemos! Em breve a equipe fala com você.");
      } catch (err) {
        dizer(/Muitos envios/i.test(String(err && err.message)) ? "Muitos envios agora. Tente em alguns minutos ou fale pelo WhatsApp." : "Não foi possível enviar agora. Tente de novo ou fale pelo WhatsApp.", true);
      } finally {
        if (window.turnstile && typeof window.turnstile.reset === "function") {
          try { window.turnstile.reset(); } catch (e) {}
        }
        enviando = false; btn.disabled = false;
      }
    });
  }

  var postsCache = [];
  async function carregarPosts(dadosPrevia) {
    var box = document.getElementById("posts");
    if (!box) return;
    var limite = parseInt(box.getAttribute("data-limit"), 10) || 12;
    var falhou = false, daCopia = false;
    if (PREVIEW) {
      postsCache = Array.isArray(dadosPrevia) ? dadosPrevia.slice(0, limite) : [];
    } else try {
      if (!sb) throw new Error("sem biblioteca");
      var r = await sb.from("site_posts").select("*").eq("site", SITE).eq("publicado", true)
        .order("destaque", { ascending: false }).order("criado_em", { ascending: false }).limit(limite);
      if (r.error) throw r.error;
      postsCache = r.data || [];
      var guarda = {}; guarda["posts_" + limite] = postsCache; gravarCache(guarda);
    } catch (e) {
      falhou = true;
      var c = lerCache(), copia = c["posts_" + limite] || c.posts_24 || c.posts_3 || null;
      postsCache = copia ? copia.slice(0, limite) : [];
      daCopia = !!(copia && copia.length);
    }

    var tentar = function (txt) {
      return '<div class="vazio aviso-copia" style="grid-column:1/-1">' + txt +
        ' <button class="btn btn-sm btn-navy" type="button" id="tentar-de-novo">Tentar de novo</button></div>';
    };
    if (falhou && !daCopia) {
      box.innerHTML = tentar("Não foi possível carregar as novidades agora.<br>");
      var b = document.getElementById("tentar-de-novo");
      if (b) b.addEventListener("click", function () { box.innerHTML = ""; carregarPosts(); });
      return;
    }
    if (!postsCache.length) {
      box.innerHTML = '<div class="vazio" style="grid-column:1/-1">Em breve, novidades da Fortaleza Move por aqui.</div>';
      return;
    }
    box.innerHTML = postsCache.map(function (p, i) {
      var img = safeImg(p.imagem_url);
      return '<article class="post' + (p.destaque ? " destaque" : "") + '" data-i="' + i + '" tabindex="0" role="button" aria-label="Abrir: ' + esc(p.titulo) + '">' +
        // foto inteira (sem cortar): a imagem fica "contida" no quadro e uma cópia desfocada preenche as sobras
        '<div class="img' + (img ? " tem-foto" : "") + '">' + (img ? '<img class="fundo" aria-hidden="true" loading="lazy" decoding="async" alt="" src="' + esc(img) + '">' +
          '<img class="foto" loading="lazy" decoding="async" alt="" src="' + esc(img) + '">' : "") + "</div>" +
        '<div class="body"><span class="tag">' + esc(p.categoria) + "</span>" +
        "<h3>" + esc(p.titulo) + "</h3><p>" + esc(p.resumo) + "</p>" +
        "<time>" + esc(dataBR(p.criado_em)) + "</time></div></article>";
    }).join("") + (daCopia ? tentar("Sem conexão no momento: mostrando as últimas novidades salvas neste aparelho.") : "");
    if (daCopia) document.getElementById("tentar-de-novo").addEventListener("click", function () { box.innerHTML = ""; carregarPosts(); });
    box.querySelectorAll(".post img.foto").forEach(function (im) {
      im.addEventListener("error", function () {                    // foto que não carrega: volta o logo no fundo azul
        var q = im.parentNode; if (!q) return;
        q.classList.remove("tem-foto"); q.innerHTML = "";
      });
    });
    box.querySelectorAll(".post").forEach(function (el) {
      var abrirEste = function () { abrir(postsCache[Number(el.getAttribute("data-i"))]); };
      el.addEventListener("click", abrirEste);
      el.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); abrirEste(); } });
    });
  }

  var modal = document.getElementById("modal");
  function fechar() { if (modal) modal.classList.remove("on"); }
  function abrir(p) {
    if (!p || !modal) return;
    var img = safeImg(p.imagem_url);
    modal.querySelector(".box").innerHTML =
      (img ? '<div class="img"><img alt="" src="' + esc(img) + '"></div>' : "") +   // na janela, a foto aparece inteira
      '<div class="in"><button class="x" type="button" aria-label="Fechar">×</button>' +
      '<span class="tag">' + esc(p.categoria) + "</span><h3>" + esc(p.titulo) + "</h3>" +
      '<p class="data">' + esc(dataBR(p.criado_em)) + "</p>" +
      paragrafos(p.corpo || p.resumo) + "</div>";
    modal.classList.add("on");
    var foto = modal.querySelector(".box .img img");
    if (foto) foto.addEventListener("error", function () { this.parentNode.remove(); });
    var x = modal.querySelector(".x");
    x.addEventListener("click", fechar);
    x.focus();
  }
  if (modal) modal.addEventListener("click", function (e) { if (e.target === modal) fechar(); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") fechar(); });

  var ano = document.getElementById("ano");
  if (ano) ano.textContent = new Date().getFullYear();

  // ---- aplicativo instalável (PWA) ----
  if ("serviceWorker" in navigator && (location.protocol === "https:" || location.hostname === "localhost")) {
    window.addEventListener("load", function () { navigator.serviceWorker.register("sw.js").catch(function () {}); });
  }
  // Faixa "Instalar o aplicativo" logo abaixo do topo (mesma ideia do botão do painel).
  // Android/computador: aparece quando o navegador libera a instalação. iPhone (Safari): mostra como adicionar.
  // Some quando o app já está instalado/aberto como app, e o "×" esconde por 14 dias.
  var btnInst = document.getElementById("btn-instalar");
  var eventoInstalar = null, faixa = null;
  var noApp = (window.matchMedia && matchMedia("(display-mode: standalone)").matches) || navigator.standalone === true;
  var CHAVE_FX = "fm-faixa-instalar";
  function fechadaRecente() { try { return Date.now() < Number(localStorage.getItem(CHAVE_FX) || 0); } catch (e) { return false; } }
  function esconderFaixa(lembrar) {
    if (faixa) { faixa.remove(); faixa = null; }
    if (lembrar) { try { localStorage.setItem(CHAVE_FX, String(Date.now() + 14 * 864e5)); } catch (e) {} }
  }
  function mostrarFaixa(ios) {
    if (noApp || faixa || fechadaRecente()) return;
    var topo = document.querySelector("header.top");
    if (!topo) return;
    faixa = document.createElement("div");
    faixa.className = "faixa-instalar";
    faixa.setAttribute("role", "region");
    faixa.setAttribute("aria-label", "Instalar o aplicativo");
    faixa.innerHTML = '<div class="wrap"><img src="icon-192.png" alt="" width="36" height="36">' +
      '<p><b>App Fortaleza Move</b><span>' + (ios ? "Toque em Compartilhar <span aria-hidden=\"true\">⬆︎</span> e depois em “Adicionar à Tela de Início”." : "Instale no seu celular e abra com um toque.") + "</span></p>" +
      (ios ? "" : '<button type="button" class="btn btn-sm btn-gold" data-fx="instalar">Instalar</button>') +
      '<button type="button" class="fx-x" data-fx="fechar" aria-label="Fechar aviso de instalação">×</button></div>';
    topo.insertAdjacentElement("afterend", faixa);
    faixa.addEventListener("click", function (e) {
      var a = e.target.closest("[data-fx]"); if (!a) return;
      if (a.getAttribute("data-fx") === "fechar") esconderFaixa(true); else instalar();
    });
  }
  async function instalar() {
    if (!eventoInstalar) return;
    var ev = eventoInstalar; eventoInstalar = null;            // o pedido do navegador só pode ser usado uma vez
    ev.prompt();
    var escolha = null; try { escolha = await ev.userChoice; } catch (e) {}
    esconderFaixa(!(escolha && escolha.outcome === "accepted"));
    if (btnInst) btnInst.hidden = true;
  }
  window.addEventListener("beforeinstallprompt", function (e) {
    e.preventDefault(); eventoInstalar = e;
    if (btnInst) btnInst.hidden = false;
    mostrarFaixa(false);
  });
  if (btnInst) btnInst.addEventListener("click", instalar);
  window.addEventListener("appinstalled", function () { esconderFaixa(false); if (btnInst) btnInst.hidden = true; });
  // iPhone/iPad no Safari não tem botão de instalar: mostra a instrução (não aparece em navegadores embutidos nem em outros navegadores do iPhone).
  (function () {
    var ua = navigator.userAgent;
    var iosSafari = /iPhone|iPad|iPod/.test(ua) && /Safari/.test(ua) && !/CriOS|FxiOS|EdgiOS|OPiOS|FBAN|FBAV|Instagram|Line\//.test(ua);
    if (iosSafari) mostrarFaixa(true);
  })();

  if (PREVIEW) {
    window.addEventListener("message", function (ev) {
      if (ev.source !== parent || !ev.data || ev.data.type !== "fortaleza-preview-data" || ev.data.site !== SITE || !ev.data.dados) return;
      var dados = ev.data.dados;
      aplicarDados(dados);
      carregarPosts(dados.posts || []);
      var banner = (dados.fotos || []).filter(function (f) { return f.live === true && f.grupo === "banner" && C.fotoOficial(f.url); }).sort(function (a, b) { return a.position - b.position; })[0];
      var area = document.getElementById("banner-area"), img = document.getElementById("banner-img"), legenda = document.getElementById("banner-legenda");
      if (area && img) {
        if (banner) { img.src = banner.url; img.alt = banner.alt || ""; area.hidden = false; if (legenda) { legenda.textContent = banner.legenda || ""; legenda.hidden = !banner.legenda; } }
        else area.hidden = true;
      }
      var form = document.getElementById("form-contato");
      if (form) {
        form.querySelectorAll("input,textarea,button").forEach(function (campo) { campo.disabled = true; });
        var widget = form.querySelector(".cf-turnstile");
        if (widget) widget.textContent = "Verificação Cloudflare ativa no site público. O desafio não é executado na prévia isolada.";
        var enviar = document.getElementById("fc-enviar");
        if (enviar) enviar.textContent = "Envio desativado na prévia";
      }
      window.parent.postMessage({ type: "fortaleza-preview-ready", site: SITE }, "*");
    });
    document.addEventListener("click", function (ev) {
      var a = ev.target.closest && ev.target.closest("a");
      if (a) { ev.preventDefault(); ev.stopImmediatePropagation(); }
    }, true);
  } else {
    var guardado = lerCache().dados;
    if (guardado) aplicarDados(guardado); else aplicarTextos();
    iniciarFormulario();
    carregarTextos();
    carregarPosts();
  }
})();

// WhatsApp: abre o aplicativo sem passar pela página intermediária do wa.me (que deixava a tela em branco).
//  - Android (Chrome e similares): "intent" SEM fixar o aplicativo. Se o celular tem WhatsApp e WhatsApp Business,
//    o Android pergunta qual usar (o botão "Sempre" guarda a escolha). Sem o aplicativo, o Android abre o wa.me.
//    Vale também para o Chrome em "site para computador" (o navegador diz Linux, mas a tela é de toque).
//  - Aplicativo instalado (PWA) no Android ou iPhone: esquema whatsapp://; se nada acontecer em 2 s, abre o wa.me.
//  - Outros celulares (Safari, navegadores embutidos do Instagram/Facebook): wa.me na MESMA aba, nunca em aba nova em branco.
//  - Computador: link normal do wa.me em aba nova.
(function () {
  var ua = navigator.userAgent, ios = /iPhone|iPad|iPod/i.test(ua);
  var toque = !!(window.matchMedia && matchMedia("(pointer: coarse)").matches);
  var android = /Android/i.test(ua) || (/Linux/.test(ua) && toque);
  var instalado = (window.matchMedia && matchMedia("(display-mode: standalone)").matches) || navigator.standalone === true;
  var webview = /; wv\)|FBAN|FBAV|Instagram|Line\//i.test(ua);   // navegador embutido em outros apps: "intent" pode não funcionar
  var ocupado = false;
  function disparar(url) {
    var l = document.createElement("a");
    l.href = url; l.style.display = "none";
    document.body.appendChild(l); l.click();
    setTimeout(function () { l.remove(); }, 500);
  }
  document.addEventListener("click", function (e) {
    var a = e.target.closest && e.target.closest("a[href*='wa.me/']");
    if (!a || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey) return;
    var m = a.href.match(/wa\.me\/(\d+)(?:\?text=([^&#]*))?/);
    var atalho = !!m && !webview && (android || (ios && instalado));
    if (!atalho) { if (toque) a.target = "_self"; return; }   // sem atalho: celular abre na mesma aba; computador segue o link normal
    e.preventDefault();
    if (ocupado) return;                                  // evita toque duplo abrir duas vezes
    ocupado = true; setTimeout(function () { ocupado = false; }, 2500);
    var q = "phone=" + m[1] + (m[2] ? "&text=" + m[2] : "");
    if (android && !instalado) {
      location.href = "intent://send?" + q + "#Intent;scheme=whatsapp;S.browser_fallback_url=" + encodeURIComponent(a.href) + ";end";
      return;
    }
    // aplicativo instalado: só cai para o wa.me se a página continuar à vista e em primeiro plano
    var saiu = false, marca = function () { saiu = true; };
    window.addEventListener("pagehide", marca, { once: true });
    window.addEventListener("blur", marca, { once: true });
    document.addEventListener("visibilitychange", marca, { once: true });
    disparar("whatsapp://send?" + q);
    setTimeout(function () {
      window.removeEventListener("pagehide", marca); window.removeEventListener("blur", marca); document.removeEventListener("visibilitychange", marca);
      if (!saiu && !document.hidden && document.hasFocus()) location.href = a.href;
    }, 2000);
  });
})();
