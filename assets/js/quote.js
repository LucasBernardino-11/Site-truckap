/**
 * Truckap — Orçamento em 5 etapas
 * Coleta serviço, carga, peso, local/data e contato; monta uma mensagem
 * organizada e abre o WhatsApp comercial com o texto pronto.
 * Não recomenda equipamentos: a definição técnica é da equipe da Truckap.
 * Nenhum dado é enviado a servidores; o envio acontece no WhatsApp do usuário.
 */
(function () {
  "use strict";
  var cfg = window.TRUCKAP_CONFIG || {};
  var form = document.getElementById("qform");
  if (!form) return;

  var TOTAL = 5;
  var step = 1;
  var started = false;
  var equipment = "";

  var $ = function (sel, ctx) { return (ctx || form).querySelector(sel); };
  var steps = form.querySelectorAll(".qstep");
  var bars = form.querySelectorAll(".qform__progress span");
  var label = document.getElementById("qform-progress-label");
  var btnBack = $('[data-q="back"]');
  var btnNext = $('[data-q="next"]');
  var btnSend = $('[data-q="send"]');
  var btnSheet = $('[data-q="sheet"]');
  var sheet = document.getElementById("qsheet");
  // A ficha vive direto no <body> para imprimir sozinha
  if (sheet) document.body.appendChild(sheet);
  var ref = "";
  var fallback = document.getElementById("q-fallback");
  var hint = document.getElementById("q-equip-hint");

  var f = {
    carga: $("#q-carga"),
    peso: $("#q-peso"),
    unidade: $("#q-unidade"),
    pesoNaoSei: $("#q-peso-nao-sei"),
    cidade: $("#q-cidade"),
    data: $("#q-data"),
    dataAberta: $("#q-data-aberta"),
    nome: $("#q-nome"),
    empresa: $("#q-empresa"),
    telefone: $("#q-telefone")
  };

  // Data mínima: hoje (fuso local)
  var hoje = new Date();
  hoje.setMinutes(hoje.getMinutes() - hoje.getTimezoneOffset());
  f.data.min = hoje.toISOString().slice(0, 10);

  function track(ev, data) { if (window.Truckap && Truckap.track) Truckap.track(ev, data); }
  function markStart() { if (!started) { started = true; track("quote_start"); } }
  form.addEventListener("input", markStart);
  form.addEventListener("change", markStart);

  // ------------------------------------------------------------ render
  function render(focus) {
    Array.prototype.forEach.call(steps, function (s) {
      s.hidden = parseInt(s.getAttribute("data-step"), 10) !== step;
    });
    Array.prototype.forEach.call(bars, function (b, i) {
      b.classList.toggle("is-done", i < step - 1);
      b.classList.toggle("is-current", i === step - 1);
    });
    label.textContent = "Etapa " + step + " de " + TOTAL;
    btnBack.hidden = step === 1;
    btnNext.hidden = step === TOTAL;
    btnSend.hidden = step !== TOTAL;
    btnSheet.hidden = step !== TOTAL;
    if (step === TOTAL) renderSummary();
    if (focus) {
      var legend = form.querySelector('.qstep[data-step="' + step + '"] .qstep__title');
      legend.setAttribute("tabindex", "-1");
      legend.focus({ preventScroll: true });
    }
  }

  // ------------------------------------------------------------ validação
  function showError(key, show) {
    var el = form.querySelector('[data-error="' + key + '"]');
    if (el) el.hidden = !show;
  }
  function invalid(input, bad) {
    if (bad) input.setAttribute("aria-invalid", "true");
    else input.removeAttribute("aria-invalid");
  }
  function servico() {
    var r = form.querySelector('input[name="servico"]:checked');
    return r ? r.value : "";
  }
  function pesoValido() {
    var v = f.peso.value.trim().replace(",", ".");
    return v !== "" && !isNaN(Number(v)) && Number(v) > 0;
  }
  function telefoneDigitos() { return f.telefone.value.replace(/\D/g, ""); }

  function validate(n) {
    var ok = true;
    if (n === 1) { ok = !!servico(); showError("servico", !ok); }
    if (n === 2) { ok = f.carga.value.trim().length >= 2; invalid(f.carga, !ok); showError("carga", !ok); }
    if (n === 3) { ok = f.pesoNaoSei.checked || pesoValido(); invalid(f.peso, !ok); showError("peso", !ok); }
    if (n === 4) {
      var cidadeOk = f.cidade.value.trim().length >= 2;
      var dataOk = f.dataAberta.checked || (!!f.data.value && f.data.value >= f.data.min);
      invalid(f.cidade, !cidadeOk); invalid(f.data, !dataOk);
      ok = cidadeOk && dataOk; showError("local", !ok);
    }
    if (n === 5) {
      var nomeOk = f.nome.value.trim().length >= 2;
      var d = telefoneDigitos();
      var telOk = d.length >= 10 && d.length <= 11;
      invalid(f.nome, !nomeOk); invalid(f.telefone, !telOk);
      ok = nomeOk && telOk; showError("contato", !ok);
    }
    if (!ok) {
      var first = form.querySelector('.qstep[data-step="' + n + '"] [aria-invalid="true"], .qstep[data-step="' + n + '"] input:not([type=hidden])');
      if (first && n !== 1) first.focus();
    }
    return ok;
  }

  // ------------------------------------------------------------ interações
  btnNext.addEventListener("click", function () {
    if (!validate(step)) return;
    track("quote_step", { quote_step: step, quote_service: servico() });
    step = Math.min(TOTAL, step + 1);
    render(true);
  });
  btnBack.addEventListener("click", function () {
    step = Math.max(1, step - 1);
    render(true);
  });

  // Enter em campos de texto avança em vez de enviar
  form.addEventListener("keydown", function (e) {
    if (e.key === "Enter" && e.target.tagName === "INPUT" && step < TOTAL) {
      e.preventDefault();
      btnNext.click();
    }
  });

  form.addEventListener("change", function (e) {
    if (e.target.name === "servico") {
      showError("servico", false);
      // Troca manual de serviço descarta o equipamento vindo da frota
      equipment = "";
      hint.hidden = true;
      hint.textContent = "";
    }
  });

  form.querySelectorAll("[data-suggest]").forEach(function (b) {
    b.addEventListener("click", function () {
      f.carga.value = b.getAttribute("data-suggest");
      invalid(f.carga, false); showError("carga", false);
      f.carga.focus();
    });
  });

  f.pesoNaoSei.addEventListener("change", function () {
    f.peso.disabled = f.unidade.disabled = f.pesoNaoSei.checked;
    if (f.pesoNaoSei.checked) { f.peso.value = ""; invalid(f.peso, false); showError("peso", false); }
  });
  f.dataAberta.addEventListener("change", function () {
    f.data.disabled = f.dataAberta.checked;
    if (f.dataAberta.checked) { f.data.value = ""; invalid(f.data, false); }
  });

  // Máscara de telefone: (11) 99999-9999 ou (11) 4759-2907
  f.telefone.addEventListener("input", function () {
    var d = telefoneDigitos().slice(0, 11);
    var out = d;
    if (d.length > 2) out = "(" + d.slice(0, 2) + ") " + d.slice(2);
    if (d.length > 6) out = d.length === 11
      ? "(" + d.slice(0, 2) + ") " + d.slice(2, 7) + "-" + d.slice(7)
      : "(" + d.slice(0, 2) + ") " + d.slice(2, 6) + "-" + d.slice(6);
    f.telefone.value = out;
  });

  // ------------------------------------------------------------ referência
  // Código para citar no atendimento. Gerado no navegador e enviado junto
  // com a mensagem do WhatsApp; não é registrado em sistema.
  function referencia() {
    if (ref) return ref;
    var d = new Date();
    var p2 = function (n) { return (n < 10 ? "0" : "") + n; };
    var rnd = Math.random().toString(36).slice(2, 6).toUpperCase();
    ref = "TKP-" + String(d.getFullYear()).slice(2) + p2(d.getMonth() + 1) + p2(d.getDate()) + "-" + rnd;
    return ref;
  }

  // ------------------------------------------------------------ mensagem
  function dataBR(iso) {
    var p = iso.split("-");
    return p[2] + "/" + p[1] + "/" + p[0];
  }
  function dados() {
    return [
      ["Serviço", servico()],
      ["Equipamento de interesse", equipment],
      ["Carga", f.carga.value.trim()],
      ["Peso aproximado", f.pesoNaoSei.checked ? "Não sei informar" : f.peso.value.trim().replace(".", ",") + " " + (f.unidade.value === "t" ? "t" : "kg")],
      ["Cidade", f.cidade.value.trim()],
      ["Data prevista", f.dataAberta.checked || !f.data.value ? "A definir" : dataBR(f.data.value)],
      ["Nome", f.nome.value.trim()],
      ["Empresa", f.empresa.value.trim()],
      ["Telefone", f.telefone.value.trim()]
    ].filter(function (r) { return r[1]; });
  }
  function mensagem() {
    var linhas = ["Olá, Truckap! Gostaria de um orçamento.", "", "*Referência:* " + referencia()];
    dados().forEach(function (r) { linhas.push("*" + r[0] + ":* " + r[1]); });
    linhas.push("", "Enviado pelo formulário de orçamento do site.");
    return linhas.join("\n");
  }
  function renderSummary() {
    var box = document.getElementById("q-summary");
    var rows = dados().filter(function (r) { return ["Nome", "Empresa", "Telefone"].indexOf(r[0]) === -1; });
    box.textContent = "";
    var t = document.createElement("p");
    t.className = "qsummary__title";
    t.textContent = "Resumo da solicitação";
    var dl = document.createElement("dl");
    rows.forEach(function (r) {
      var dt = document.createElement("dt"); dt.textContent = r[0];
      var dd = document.createElement("dd"); dd.textContent = r[1];
      dl.appendChild(dt); dl.appendChild(dd);
    });
    box.appendChild(t); box.appendChild(dl);
  }

  function waUrl() {
    return "https://wa.me/" + (cfg.whatsapp || "5511992968010") + "?text=" + encodeURIComponent(mensagem());
  }

  // ------------------------------------------------------------ ficha para compras
  function fillDl(dl, rows) {
    dl.textContent = "";
    rows.forEach(function (r) {
      var dt = document.createElement("dt"); dt.textContent = r[0];
      var dd = document.createElement("dd"); dd.textContent = r[1];
      dl.appendChild(dt); dl.appendChild(dd);
    });
  }
  function openSheet() {
    if (!sheet || !validate(5)) return;
    var all = dados();
    var contato = ["Nome", "Empresa", "Telefone"];
    document.getElementById("qsheet-ref").textContent = referencia();
    document.getElementById("qsheet-date").textContent = new Date().toLocaleString("pt-BR", { dateStyle: "long", timeStyle: "short" });
    fillDl(document.getElementById("qsheet-op"), all.filter(function (r) { return contato.indexOf(r[0]) === -1; }));
    fillDl(document.getElementById("qsheet-contact"), all.filter(function (r) { return contato.indexOf(r[0]) !== -1; }));
    document.getElementById("qsheet-status").textContent = "";
    sheet.showModal();
    track("quote_sheet", { quote_service: servico(), quote_ref: referencia() });
  }
  btnSheet.addEventListener("click", openSheet);

  if (sheet) {
    var status = document.getElementById("qsheet-status");
    sheet.addEventListener("click", function (e) {
      if (e.target === sheet) { sheet.close(); return; }
      var b = e.target.closest("[data-sheet]");
      if (!b) return;
      var a = b.getAttribute("data-sheet");
      if (a === "close") sheet.close();
      if (a === "print") {
        try { window.print(); } catch (err) { /* ignorado: alguns visualizadores bloqueiam a impressão */ }
        status.textContent = "Se a janela de impressão não abrir, use Ctrl+P e escolha “Salvar como PDF”.";
        track("quote_sheet_print", { quote_ref: referencia() });
      }
      if (a === "copy") {
        var txt = mensagem().replace(/\*/g, "");
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(txt).then(function () { status.textContent = "Resumo copiado."; },
            function () { status.textContent = "Não foi possível copiar. Selecione o texto da ficha e copie manualmente."; });
        } else {
          status.textContent = "Não foi possível copiar. Selecione o texto da ficha e copie manualmente.";
        }
      }
      if (a === "whatsapp") {
        sheet.close();
        form.requestSubmit ? form.requestSubmit(btnSend) : btnSend.click();
      }
    });
  }

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    if (!validate(5)) return;
    var url = waUrl();
    track("quote_submit", { quote_service: servico(), quote_city: f.cidade.value.trim(), quote_weight_known: !f.pesoNaoSei.checked });
    track("whatsapp_click", { link_label: "orcamento_5_etapas" });
    window.open(url, "_blank", "noopener");
    fallback.hidden = false;
    fallback.textContent = "";
    var a = document.createElement("a");
    a.href = url; a.target = "_blank"; a.rel = "noopener";
    a.textContent = "abra o WhatsApp por aqui";
    fallback.appendChild(document.createTextNode("Mensagem pronta. Se o WhatsApp não abriu, "));
    fallback.appendChild(a);
    fallback.appendChild(document.createTextNode("."));
  });

  // ------------------------------------------------------------ atalhos externos
  // Botões "Orçar ..." em serviços e frota pré-selecionam o serviço.
  document.addEventListener("click", function (e) {
    var t = e.target.closest("[data-quote-open]");
    if (!t) return;
    var svc = t.getAttribute("data-quote-service");
    var cityPrefill = t.getAttribute("data-quote-city");
    if (cityPrefill) { f.cidade.value = cityPrefill; f.cidade.removeAttribute("aria-invalid"); markStart(); }
    var eq = t.getAttribute("data-quote-equipment");
    if (svc) {
      var radio = form.querySelector('input[name="servico"][value="' + svc.replace(/"/g, "") + '"]');
      if (radio) { radio.checked = true; showError("servico", false); }
      equipment = eq || "";
      hint.hidden = !equipment;
      hint.textContent = equipment ? "Equipamento de interesse: " + equipment + ". A equipe confirma se ele atende à sua operação." : "";
      step = 2;
      markStart();
    }
    e.preventDefault();
    var section = document.getElementById("orcamento");
    var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    section.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
    if (history.replaceState) history.replaceState(null, "", "#orcamento");
    render(false);
    window.setTimeout(function () {
      var legend = form.querySelector('.qstep[data-step="' + step + '"] .qstep__title');
      legend.setAttribute("tabindex", "-1");
      legend.focus({ preventScroll: true });
    }, reduce ? 0 : 450);
    track("quote_open", { quote_source: t.getAttribute("data-track") || (svc ? "atalho_" + svc : "cta") });
  });

  render(false);
})();
