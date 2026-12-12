// Configuração pública do site (a chave "anon" é pública por padrão; a segurança fica nas regras RLS do banco).
window.MOV_CONFIG = {
  SUPABASE_URL: "https://xefeimjmvofeujcqlnuv.supabase.co",
  SUPABASE_ANON_KEY: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InhlZmVpbWptdm9mZXVqY3FsbnV2Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTM5MTc3MjEsImV4cCI6MjEwOTQ5MzcyMX0.tUG3lRZ2QpOUTvnNl7zN-qbRCjlpv-y0VBz-uK1fEvA",
  BUCKET: "site-fotos",
  // Aplicativos oficiais (nome do pacote na Google Play). Só o link destes pacotes é aceito.
  APPS: {
    passageiro: "br.com.fortalezadigitalsecurity.move.passageiro",
    motorista: "br.com.fortalezadigitalsecurity.move.motorista"
  },
  // Aceita o link copiado da loja (com ou sem "&hl=...") e devolve o endereço oficial limpo.
  // Outro site, outro aplicativo ou endereço adulterado devolve "".
  linkOficial: function (app, texto) {
    var pacote = this.APPS[app];
    try {
      var u = new URL(String(texto || "").trim());
      var ids = u.searchParams.getAll("id");
      if (!pacote || u.protocol !== "https:" || u.host !== "play.google.com" || u.username || u.password) return "";
      if (u.pathname !== "/store/apps/details" || ids.length !== 1 || ids[0] !== pacote) return "";
      return "https://play.google.com/store/apps/details?id=" + pacote;
    } catch (e) { return ""; }
  },
  // Foto só vale se estiver na pasta do próprio site (move/) no depósito de fotos.
  fotoOficial: function (url) {
    var base = this.SUPABASE_URL + "/storage/v1/object/public/" + this.BUCKET + "/move/";
    url = String(url || "");
    return url.indexOf(base) === 0 && /^[A-Za-z0-9._-]+\/[A-Za-z0-9._-]+\.(jpe?g|png|webp)$/.test(url.slice(base.length)) ? url : "";
  },
  // E-mail de contato: só um endereço simples (nada de "?assunto=", espaços ou dois endereços). Inválido devolve "".
  emailValido: function (texto) {
    var e = String(texto || "").trim();
    if (e.length > 120 || e.indexOf("..") >= 0) return "";
    return /^[A-Za-z0-9._%+-]+@[A-Za-z0-9-]+(\.[A-Za-z0-9-]+)*\.[A-Za-z]{2,}$/.test(e) ? e : "";
  },
  // Textos padrão: usados enquanto o painel não tiver salvo nada.
  DEFAULTS: {
    hero_titulo: "Corridas e encomendas, do jeito da nossa cidade",
    hero_subtitulo: "Transporte de passageiros por aplicativo, mototáxi e entrega de encomendas por moto ou carro. Rápido, seguro e feito para quem mora aqui.",
    whatsapp: "5564992660010",
    aviso_topo: "",
    cta_texto: "Dúvidas, parcerias ou cadastro de motorista: fale com a gente pelo WhatsApp ou por e-mail.",
    form_titulo: "Prefere que a gente te chame?",
    form_texto: "Deixe seu nome e um telefone ou e-mail. A equipe responde pelo WhatsApp ou e-mail.",
    email_gmail: "",
    email_hotmail: "",
    cidades: "",
    apps_titulo: "Baixe os aplicativos",
    apps_texto: "Baixe somente pelos botões oficiais desta página, direto da Google Play.",
    app_passageiro_texto: "Peça corridas e envie encomendas.",
    app_passageiro_link: "",
    app_passageiro_foto: "",
    app_motorista_texto: "Receba corridas e entregas.",
    app_motorista_link: "",
    app_motorista_foto: ""
  }
};
