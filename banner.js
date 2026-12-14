// Carrega um único banner publicado, sem misturar com a galeria.
(function () {
  "use strict";

  // A prévia recebe o banner pelo painel e não deve consultar o Supabase.
  if (new URLSearchParams(location.search).get("painel-preview") === "1") return;

  var C = window.MOV_CONFIG;
  var area = document.getElementById("banner-area");
  var img = document.getElementById("banner-img");
  if (!C || !area || !img || !window.supabase) return;

  // Cliente público sem persistir sessão; o banner é somente leitura.
  var sb = window.supabase.createClient(C.SUPABASE_URL, C.SUPABASE_ANON_KEY, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false, storageKey: "fm-banner-public" }
  });

  async function carregar() {
    try {
      var r = await sb.from("site_fotos").select("url,alt,legenda,position")
        .eq("site", "move").eq("grupo", "banner").eq("live", true)
        .order("position").limit(1);
      if (r.error) throw r.error;
      var f = (r.data || [])[0];
      var url = f && C.fotoOficial(f.url);
      if (!url) {
        img.removeAttribute("src");
        area.hidden = true;
        return;
      }
      img.alt = String(f.alt || "Banner da Fortaleza Move").slice(0, 200);
      var legenda = document.getElementById("banner-legenda");
      if (legenda) { legenda.textContent = f.legenda || ""; legenda.hidden = !f.legenda; }
      img.onerror = function () { area.hidden = true; };
      img.src = url;
      area.hidden = false;
    } catch (e) {
      // Falha fechada: se não for possível confirmar um banner publicado, não mostra nenhum.
      img.removeAttribute("src");
      area.hidden = true;
    }
  }

  carregar();
})();
