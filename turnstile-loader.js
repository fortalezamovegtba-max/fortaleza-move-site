/* Carrega o Turnstile somente no site público, nunca na prévia isolada do painel. */
(function () {
  "use strict";
  if (new URLSearchParams(location.search).get("painel-preview") === "1") return;
  var script = document.createElement("script");
  script.src = "https://challenges.cloudflare.com/turnstile/v0/api.js";
  script.async = true;
  script.defer = true;
  document.head.appendChild(script);
})();
