/**
 * Truckap — "Atendemos sua cidade?"
 * Mostra a distância em linha reta entre a base em Suzano e a cidade
 * informada, num diagrama radial (como o gráfico de raio de um guindaste).
 * Regiões: as publicadas pela Truckap na página de containers
 * (validar se valem para todos os serviços).
 * Coordenadas: centro aproximado de cada município.
 */
(function () {
  "use strict";
  var BASE = { nome: "Suzano", lat: -23.5428, lon: -46.3108 };

  // [nome, região, lat, lon]
  var CIDADES = [
    ["São Paulo", "São Paulo capital", -23.5505, -46.6333],
    ["Suzano", "Alto Tietê", -23.5428, -46.3108],
    ["Mogi das Cruzes", "Alto Tietê", -23.5229, -46.1880],
    ["Itaquaquecetuba", "Alto Tietê", -23.4864, -46.3484],
    ["Poá", "Alto Tietê", -23.5286, -46.3447],
    ["Ferraz de Vasconcelos", "Alto Tietê", -23.5411, -46.3689],
    ["Arujá", "Alto Tietê", -23.3965, -46.3211],
    ["Guararema", "Alto Tietê", -23.4112, -46.0369],
    ["Biritiba-Mirim", "Alto Tietê", -23.5725, -46.0386],
    ["Salesópolis", "Alto Tietê", -23.5320, -45.8466],
    ["Santa Isabel", "Alto Tietê", -23.3172, -46.2237],
    ["Guarulhos", "Guarulhos", -23.4543, -46.5337],
    ["Santo André", "ABC Paulista", -23.6639, -46.5383],
    ["São Bernardo do Campo", "ABC Paulista", -23.6914, -46.5646],
    ["São Caetano do Sul", "ABC Paulista", -23.6229, -46.5548],
    ["Diadema", "ABC Paulista", -23.6813, -46.6205],
    ["Mauá", "ABC Paulista", -23.6677, -46.4613],
    ["Ribeirão Pires", "ABC Paulista", -23.7101, -46.4134],
    ["Rio Grande da Serra", "ABC Paulista", -23.7437, -46.3971],
    ["Osasco", "Grande São Paulo", -23.5329, -46.7920],
    ["Barueri", "Grande São Paulo", -23.5106, -46.8761],
    ["Carapicuíba", "Grande São Paulo", -23.5235, -46.8407],
    ["Cotia", "Grande São Paulo", -23.6022, -46.9190],
    ["Taboão da Serra", "Grande São Paulo", -23.6019, -46.7526],
    ["Embu das Artes", "Grande São Paulo", -23.6437, -46.8524],
    ["Itapecerica da Serra", "Grande São Paulo", -23.7169, -46.8492],
    ["Santana de Parnaíba", "Grande São Paulo", -23.4439, -46.9178],
    ["Cajamar", "Grande São Paulo", -23.3550, -46.8770],
    ["Caieiras", "Grande São Paulo", -23.3644, -46.7408],
    ["Franco da Rocha", "Grande São Paulo", -23.3229, -46.7262],
    ["Mairiporã", "Grande São Paulo", -23.3187, -46.5868],
    ["Campinas", "Campinas e região", -22.9099, -47.0626],
    ["Valinhos", "Campinas e região", -22.9698, -46.9974],
    ["Indaiatuba", "Campinas e região", -23.0882, -47.2234],
    ["Sumaré", "Campinas e região", -22.8219, -47.2669],
    ["Hortolândia", "Campinas e região", -22.8529, -47.2143],
    ["Paulínia", "Campinas e região", -22.7542, -47.1488],
    ["Americana", "Campinas e região", -22.7374, -47.3331],
    ["Sorocaba", "Sorocaba e região", -23.5015, -47.4526],
    ["Votorantim", "Sorocaba e região", -23.5446, -47.4388],
    ["Itu", "Sorocaba e região", -23.2544, -47.2927],
    ["São José dos Campos", "Vale do Paraíba", -23.1896, -45.8841],
    ["Jacareí", "Vale do Paraíba", -23.3053, -45.9658],
    ["Taubaté", "Vale do Paraíba", -23.0264, -45.5553],
    ["Pindamonhangaba", "Vale do Paraíba", -22.9246, -45.4613],
    ["Santos", "Baixada Santista", -23.9608, -46.3336],
    ["São Vicente", "Baixada Santista", -23.9631, -46.3919],
    ["Guarujá", "Baixada Santista", -23.9888, -46.2580],
    ["Cubatão", "Baixada Santista", -23.8911, -46.4247],
    ["Praia Grande", "Baixada Santista", -24.0058, -46.4028],
    ["Bertioga", "Baixada Santista", -23.8486, -46.1396],
    ["Jundiaí", "Interior de SP", -23.1857, -46.8978],
    ["Atibaia", "Interior de SP", -23.1171, -46.5563],
    ["Bragança Paulista", "Interior de SP", -22.9527, -46.5419],
    ["Piracicaba", "Interior de SP", -22.7253, -47.6492],
    ["Ribeirão Preto", "Interior de SP", -21.1704, -47.8103],
    ["Bauru", "Interior de SP", -22.3246, -49.0871]
  ];
  var DESTAQUES = ["São Paulo", "Campinas", "Santos", "Sorocaba", "São José dos Campos", "Ribeirão Preto", "Guarulhos"];

  var svg = document.getElementById("cov-map");
  var input = document.getElementById("cov-city");
  var form = document.getElementById("cov-form");
  var out = document.getElementById("cov-result");
  if (!svg || !input || !form || !out) return;

  var NS = "http://www.w3.org/2000/svg";
  var C = 300, RMAX = 270, KMAX = 340;
  var ANEIS = [10, 25, 50, 100, 200, 300];

  function norm(s) {
    return s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z ]/g, " ").replace(/\s+/g, " ").trim();
  }
  function rad(d) { return d * Math.PI / 180; }
  function km(a, b) {
    var R = 6371, dLat = rad(b.lat - a.lat), dLon = rad(b.lon - a.lon);
    var h = Math.sin(dLat / 2) * Math.sin(dLat / 2) + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
    return 2 * R * Math.asin(Math.sqrt(h));
  }
  // Escala radial comprimida (raiz quadrada): perto da base cabe a região metropolitana,
  // longe dela cabe o interior. Os anéis trazem a distância real em km.
  function r(d) { return RMAX * Math.sqrt(Math.min(d, KMAX) / KMAX); }
  function pos(c) {
    var d = km(BASE, c);
    var dx = (c.lon - BASE.lon) * Math.cos(rad((c.lat + BASE.lat) / 2));
    var dy = c.lat - BASE.lat;
    var len = Math.sqrt(dx * dx + dy * dy) || 1;
    return { x: C + (dx / len) * r(d), y: C - (dy / len) * r(d), d: d };
  }
  function el(tag, attrs, text) {
    var e = document.createElementNS(NS, tag);
    for (var k in attrs) e.setAttribute(k, attrs[k]);
    if (text != null) e.textContent = text;
    return e;
  }

  var cidades = CIDADES.map(function (c) { return { nome: c[0], regiao: c[1], lat: c[2], lon: c[3], key: norm(c[0]) }; });
  cidades.forEach(function (c) { var p = pos(c); c.x = p.x; c.y = p.y; c.d = p.d; });

  // ------------------------------------------------------------ desenho base
  var gRings = el("g", { "class": "cov-rings" });
  ANEIS.forEach(function (k) {
    gRings.appendChild(el("circle", { cx: C, cy: C, r: r(k) }));
    gRings.appendChild(el("text", { x: C + 4, y: C - r(k) - 4 }, k + " km"));
  });
  svg.appendChild(gRings);
  svg.appendChild(el("text", { x: C, y: 16, "class": "cov-north", "text-anchor": "middle" }, "N"));

  var gDots = el("g", { "class": "cov-dots" });
  cidades.forEach(function (c) {
    if (c.nome === BASE.nome) return;
    gDots.appendChild(el("circle", { cx: c.x.toFixed(1), cy: c.y.toFixed(1), r: 3 }));
  });
  svg.appendChild(gDots);

  var gLabels = el("g", { "class": "cov-labels" });
  cidades.forEach(function (c) {
    if (DESTAQUES.indexOf(c.nome) === -1) return;
    var left = c.x < C;
    gLabels.appendChild(el("text", { x: (c.x + (left ? -7 : 7)).toFixed(1), y: (c.y + 4).toFixed(1), "text-anchor": left ? "end" : "start", "data-name": c.nome }, c.nome));
  });
  svg.appendChild(gLabels);

  var gSel = el("g", { "class": "cov-sel" });
  svg.appendChild(gSel);

  svg.appendChild(el("circle", { cx: C, cy: C, r: 7, "class": "cov-base" }));
  svg.appendChild(el("text", { x: C, y: C + 22, "text-anchor": "middle", "class": "cov-base-label" }, "Base Truckap"));

  // datalist
  var dl = document.getElementById("cov-cities");
  cidades.slice().sort(function (a, b) { return a.nome.localeCompare(b.nome, "pt-BR"); }).forEach(function (c) {
    var o = document.createElement("option"); o.value = c.nome; dl.appendChild(o);
  });

  // ------------------------------------------------------------ resultado
  function select(c) {
    while (gSel.firstChild) gSel.removeChild(gSel.firstChild);
    Array.prototype.forEach.call(gLabels.childNodes, function (t) {
      t.style.display = c && t.getAttribute("data-name") === c.nome ? "none" : "";
    });
    if (!c) return;
    gSel.appendChild(el("line", { x1: C, y1: C, x2: c.x.toFixed(1), y2: c.y.toFixed(1) }));
    gSel.appendChild(el("circle", { cx: c.x.toFixed(1), cy: c.y.toFixed(1), r: 7 }));
    var left = c.x < C;
    var label = el("text", { x: (c.x + (left ? -12 : 12)).toFixed(1), y: (c.y - 10).toFixed(1), "text-anchor": left ? "end" : "start" });
    label.appendChild(el("tspan", { "class": "cov-sel-name" }, c.nome + " "));
    label.appendChild(el("tspan", { "class": "cov-sel-km" }, "≈ " + Math.round(c.d) + " km"));
    gSel.appendChild(label);
    svg.setAttribute("aria-label", "Mapa: " + c.nome + " fica a cerca de " + Math.round(c.d) + " km em linha reta da base da Truckap em Suzano.");
  }

  var last = null;
  function render(nomeDigitado) {
    var q = norm(nomeDigitado);
    if (q === last) return;
    last = q;
    out.textContent = "";
    if (!q) return;
    var c = null;
    for (var i = 0; i < cidades.length; i++) if (cidades[i].key === q) { c = cidades[i]; break; }
    if (!c) for (var j = 0; j < cidades.length; j++) if (cidades[j].key.indexOf(q) === 0) { c = cidades[j]; break; }

    var title = document.createElement("p");
    title.className = "cov-result__title";
    var body = document.createElement("p");
    body.className = "cov-result__body";
    var cta = document.createElement("button");
    cta.type = "button";
    cta.className = "btn btn--sm";
    cta.setAttribute("data-quote-open", "");

    if (c) {
      select(c);
      out.className = "cov-result is-in";
      title.textContent = c.nome === BASE.nome ? "Suzano é a nossa base." : "Atendemos " + c.nome + ".";
      body.textContent = c.nome === BASE.nome
        ? "Os equipamentos saem do pátio da Truckap na própria cidade."
        : c.regiao + ", a cerca de " + Math.round(c.d) + " km em linha reta da base em Suzano. Prazo e frete são confirmados no orçamento.";
      cta.textContent = "Orçar para " + c.nome;
      cta.setAttribute("data-quote-city", c.nome);
      if (window.Truckap && Truckap.track) Truckap.track("coverage_check", { coverage_city: c.nome, coverage_region: c.regiao, coverage_km: Math.round(c.d) });
    } else {
      select(null);
      svg.setAttribute("aria-label", "Mapa das distâncias a partir da base da Truckap em Suzano.");
      out.className = "cov-result is-unknown";
      var nome = nomeDigitado.trim().slice(0, 60);
      title.textContent = "Ainda não temos " + nome + " na lista.";
      body.textContent = "Informe o endereço da operação no orçamento e a equipe confirma o atendimento, o prazo e o frete.";
      cta.textContent = "Consultar atendimento";
      cta.setAttribute("data-quote-city", nome);
      if (window.Truckap && Truckap.track) Truckap.track("coverage_check", { coverage_city: nome, coverage_region: "fora_da_lista" });
    }
    out.appendChild(title); out.appendChild(body); out.appendChild(cta);
  }

  form.addEventListener("submit", function (e) { e.preventDefault(); render(input.value); });
  input.addEventListener("change", function () { if (input.value) render(input.value); });
  Array.prototype.forEach.call(document.querySelectorAll("[data-cov-pick]"), function (b) {
    b.addEventListener("click", function () { input.value = b.getAttribute("data-cov-pick"); render(input.value); });
  });
})();
