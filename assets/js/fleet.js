/**
 * Truckap — Catálogo da frota
 * Filtros por categoria com aria-pressed, contagem por categoria e
 * anúncio do resultado para leitores de tela.
 */
(function () {
  "use strict";
  var chips = document.querySelectorAll(".fleet__filters .chip");
  var units = document.querySelectorAll(".fleet__grid .unit");
  var status = document.getElementById("fleet-status");
  if (!chips.length || !units.length) return;

  var counts = { todos: units.length };
  Array.prototype.forEach.call(units, function (u) {
    var c = u.getAttribute("data-cat");
    counts[c] = (counts[c] || 0) + 1;
  });
  Array.prototype.forEach.call(document.querySelectorAll("[data-count]"), function (el) {
    el.textContent = String(counts[el.getAttribute("data-count")] || 0);
  });

  function apply(filter, label) {
    var shown = 0;
    Array.prototype.forEach.call(units, function (u) {
      var match = filter === "todos" || u.getAttribute("data-cat") === filter;
      u.hidden = !match;
      u.classList.remove("is-entering");
      if (match) {
        shown++;
        void u.offsetWidth; // reinicia a animação de entrada
        u.classList.add("is-entering");
      }
    });
    if (status) status.textContent = shown + (shown === 1 ? " equipamento" : " equipamentos") + " em " + label;
  }

  Array.prototype.forEach.call(chips, function (chip) {
    chip.addEventListener("click", function () {
      Array.prototype.forEach.call(chips, function (c) { c.setAttribute("aria-pressed", "false"); });
      chip.setAttribute("aria-pressed", "true");
      apply(chip.getAttribute("data-filter"), chip.firstChild.textContent.trim());
    });
  });
})();
