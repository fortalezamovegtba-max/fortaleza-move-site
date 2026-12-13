/* Configuração do painel da Fortaleza Move. A chave abaixo é a chave PÚBLICA (anon); a segurança está nas regras do banco. */
(function () {
  var PACOTES = { passageiro: "br.com.fortalezadigitalsecurity.move.passageiro", motorista: "br.com.fortalezadigitalsecurity.move.motorista" };
  function linkPlay(v, nome, campo) {
    var app = campo.item && campo.item.extra && campo.item.extra.app, pacote = PACOTES[app];
    var erro = { erro: nome + ": cole o link da página deste aplicativo na Google Play (play.google.com)." };
    try {
      var u = new URL(v), ids = u.searchParams.getAll("id");
      if (!pacote || u.protocol !== "https:" || u.host !== "play.google.com" || u.username || u.password || u.pathname !== "/store/apps/details" || ids.length !== 1 || ids[0] !== pacote) return erro;
      return { valor: "https://play.google.com/store/apps/details?id=" + pacote };
    } catch (e) { return erro; }
  }
  window.PAINEL = {
    site: "move", nome: "Fortaleza Move",
    supabaseUrl: "https://xefeimjmvofeujcqlnuv.supabase.co", anonKey: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InhlZmVpbWptdm9mZXVqY3FsbnV2Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTM5MTc3MjEsImV4cCI6MjEwOTQ5MzcyMX0.tUG3lRZ2QpOUTvnNl7zN-qbRCjlpv-y0VBz-uK1fEvA", bucket: "site-fotos",
    siteUrl: "https://move.fortalezadigitalsecurity.com.br/",
    cores: { cor: "#061a4a", destaque: "#f2a911", "sobre-cor": "#ffffff" },
    textos: [
      { grupo: "Topo da página", campos: [
        { k: "aviso_topo", rotulo: "Faixa de aviso no topo", opcional: true, max: 160, padrao: "", dica: "Aparece acima do menu em todas as páginas. Em branco, a faixa some." },
        { k: "hero_titulo", rotulo: "Título principal", max: 120, padrao: "Corridas e encomendas, do jeito da nossa cidade" },
        { k: "hero_subtitulo", rotulo: "Frase de apoio", linhas: 3, max: 300, padrao: "Transporte de passageiros por aplicativo, mototáxi e entrega de encomendas por moto ou carro. Rápido, seguro e feito para quem mora aqui." }
      ] },
      { grupo: "Contato e atendimento", campos: [
        { k: "whatsapp", rotulo: "WhatsApp da empresa", tipo: "telefone", max: 22, padrao: "5564992660010", dica: "Digite com DDD. Todos os botões de WhatsApp do site usam este número." },
        { k: "email_gmail", rotulo: "E-mail de contato (Gmail)", tipo: "email", opcional: true, max: 120, padrao: "" },
        { k: "email_hotmail", rotulo: "E-mail de contato (Hotmail)", tipo: "email", opcional: true, max: 120, padrao: "" },
        { k: "cta_texto", rotulo: "Frase da parte “Vamos conversar?”", linhas: 2, max: 200, padrao: "Dúvidas, parcerias ou cadastro de motorista: fale com a gente pelo WhatsApp ou por e-mail." },
        { k: "form_titulo", rotulo: "Título do formulário de contato", max: 80, padrao: "Prefere que a gente te chame?" },
        { k: "form_texto", rotulo: "Frase do formulário de contato", linhas: 2, max: 200, padrao: "Deixe seu nome e um telefone ou e-mail. A equipe responde pelo WhatsApp ou e-mail." }
      ] },
      { grupo: "Aplicativos (textos gerais)", campos: [
        { k: "apps_titulo", rotulo: "Título da área de aplicativos", max: 80, padrao: "Baixe os aplicativos" },
        { k: "apps_texto", rotulo: "Frase da área de aplicativos", linhas: 2, max: 200, padrao: "Baixe somente pelos botões oficiais desta página, direto da Google Play." }
      ] }
    ],
    fotos: [
      { grupo: "banner", rotulo: "Banner principal", max: 1, substituir: true, maxLado: 1800, dica: "Uma imagem larga no topo do site. Trocar substitui somente este banner; esconder tira do site sem apagar." },
      { grupo: "galeria", rotulo: "Galeria de fotos (página inicial)", max: 12, dica: "Aparecem na seção “Galeria”. Sem fotos, a seção some sozinha." }
    ],
    colecoes: [
      { id: "apps", rotulo: "Aplicativos", singular: "aplicativo", fixo: true, fotos: 1, maxLado: 1200,
        ajuda: "Dois aplicativos: Passageiro e Motorista. Quando o app estiver na Google Play, cole o link da página dele e o botão aparece no site. Link vazio = “Em breve”.",
        campos: [
          { k: "texto", rotulo: "Frase do cartão", linhas: 2, max: 200 },
          { k: "link", rotulo: "Link do app na Google Play", tipo: "url", max: 300, funcao: linkPlay, dica: "Só links da página oficial do app em play.google.com." }
        ] },
      { id: "cidades", rotulo: "Cidades", singular: "cidade", ajuda: "Cidades onde a Fortaleza Move atende (aparece na seção “Cidades atendidas”).",
        campos: [ { k: "titulo", rotulo: "Nome da cidade", max: 60, obrigatorio: true } ] }
    ],
    posts: { rotulo: "Novidades", categorias: ["Novidades", "Avisos", "Dicas"] },
    secoes: [
      { id: "areas", rotulo: "Escolha sua área (Passageiro, Motorista, Comércio)" },
      { id: "banner", rotulo: "Banner principal" },
      { id: "aplicativos", rotulo: "Aplicativos" },
      { id: "galeria", rotulo: "Galeria de fotos" },
      { id: "novidades", rotulo: "Novidades" },
      { id: "cidades", rotulo: "Cidades atendidas" },
      { id: "contato", rotulo: "Contato", fixa: true }
    ]
  };
})();
