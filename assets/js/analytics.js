/**
 * Truckap — Medição de conversões
 * - Carrega o Google Tag Manager somente se TRUCKAP_CONFIG.gtmId estiver preenchido.
 * - Expõe Truckap.track(evento, dados) que envia ao dataLayer.
 * - Elementos com data-track="nome_evento" disparam o evento ao clique.
 * Eventos usados: whatsapp_click, phone_click, email_click, map_click,
 * cta_hero_orcamento, quote_start, quote_step, quote_submit.
 */
(function () {
  "use strict";
  var cfg = window.TRUCKAP_CONFIG || {};
  window.dataLayer = window.dataLayer || [];
  window.Truckap = window.Truckap || {};

  window.Truckap.track = function (event, data) {
    var payload = { event: event };
    if (data) for (var k in data) if (Object.prototype.hasOwnProperty.call(data, k)) payload[k] = data[k];
    window.dataLayer.push(payload);
    if (cfg.debug) console.info("[track]", payload);
  };

  if (cfg.gtmId && /^GTM-[A-Z0-9]+$/.test(cfg.gtmId)) {
    window.dataLayer.push({ "gtm.start": Date.now(), event: "gtm.js" });
    var s = document.createElement("script");
    s.async = true;
    s.src = "https://www.googletagmanager.com/gtm.js?id=" + encodeURIComponent(cfg.gtmId);
    document.head.appendChild(s);
  }

  document.addEventListener("click", function (e) {
    var el = e.target.closest("[data-track]");
    if (!el) return;
    window.Truckap.track(el.getAttribute("data-track"), {
      link_label: el.getAttribute("data-track-label") || el.textContent.trim().slice(0, 60),
      link_url: el.getAttribute("href") || ""
    });
  });
})();
