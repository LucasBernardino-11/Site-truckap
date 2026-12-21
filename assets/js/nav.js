/**
 * Truckap — Navegação
 * Menu móvel acessível (Esc fecha, foco retorna ao botão), estado do
 * header ao rolar, link ativo conforme a seção visível e ano do rodapé.
 */
(function () {
  "use strict";
  var toggle = document.querySelector(".nav__toggle");
  var list = document.getElementById("menu-principal");
  var header = document.querySelector(".header");

  function setOpen(open) {
    toggle.setAttribute("aria-expanded", String(open));
    list.classList.toggle("is-open", open);
    toggle.querySelector(".nav__toggle-label").textContent = open ? "Fechar" : "Menu";
  }

  if (toggle && list) {
    toggle.addEventListener("click", function () {
      setOpen(toggle.getAttribute("aria-expanded") !== "true");
    });
    list.addEventListener("click", function (e) {
      if (e.target.closest("a")) setOpen(false);
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && toggle.getAttribute("aria-expanded") === "true") {
        setOpen(false);
        toggle.focus();
      }
    });
  }

  if (header) {
    var onScroll = function () { header.classList.toggle("is-scrolled", window.scrollY > 8); };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
  }

  // Link ativo conforme a seção em vista
  var links = Array.prototype.slice.call(document.querySelectorAll('.nav__list a[href^="#"]:not(.btn)'));
  var map = {};
  links.forEach(function (a) {
    var id = a.getAttribute("href").slice(1);
    var target = id === "topo" ? document.querySelector(".hero") : document.getElementById(id);
    if (target) map[id] = { link: a, el: target };
  });
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        var id = en.target === document.querySelector(".hero") ? "topo" : en.target.id;
        links.forEach(function (l) { l.removeAttribute("aria-current"); });
        if (map[id]) map[id].link.setAttribute("aria-current", "page");
      });
    }, { rootMargin: "-45% 0px -50% 0px" });
    Object.keys(map).forEach(function (k) { io.observe(map[k].el); });
  }

  var y = document.querySelector("[data-year]");
  if (y) y.textContent = String(new Date().getFullYear());
})();
