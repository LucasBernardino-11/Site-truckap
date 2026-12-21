/**
 * Truckap — Galeria de projetos
 * Lightbox com <dialog> nativo: foco preso pelo navegador, Esc fecha,
 * setas do teclado navegam, deslizar no toque navega.
 * As legendas descrevem o que aparece na foto; tipo de operação e
 * equipamento devem ser confirmados com a Truckap antes da publicação.
 */
(function () {
  "use strict";
  var P = "assets/img/";
  var photos = [
    { src: "icamento-compressor-1280.webp", alt: "Caminhão Munck içando um compressor industrial com balancim", caption: "Remoção de compressor industrial" },
    { src: "remocao-compressor-1280.webp", alt: "Compressor industrial suspenso pelo Munck ao lado do galpão", caption: "Remoção de compressor industrial" },
    { src: "obra-estrutura-2-420.webp", alt: "Guindaste içando estrutura metálica em obra", caption: "Içamento de estrutura metálica" },
    { src: "obra-estrutura-1-420.webp", alt: "Guindaste com estrutura metálica suspensa", caption: "Içamento de estrutura metálica" },
    { src: "obra-estrutura-3-420.webp", alt: "Estrutura metálica sendo posicionada com guindaste", caption: "Içamento de estrutura metálica" },
    { src: "obra-estrutura-4-420.webp", alt: "Guindaste posicionando estrutura em área industrial", caption: "Içamento de estrutura metálica" },
    { src: "container-carreta-1600.webp", alt: "Containers da Truckap carregados em caminhão", caption: "Entrega de containers" },
    { src: "container-icamento-899.webp", alt: "Munck da Truckap içando um container", caption: "Entrega de containers" },
    { src: "container-estrada-720.webp", alt: "Carreta da Truckap transportando containers na estrada", caption: "Entrega de containers" },
    { src: "remocao-empilhadeiras-1152.webp", alt: "Duas empilhadeiras movimentando uma máquina embalada dentro de galpão", caption: "Movimentação com empilhadeiras" },
    { src: "obra-guindaste-amarelo-375.webp", alt: "Guindaste com lança estendida em canteiro", caption: "Guindastes em campo" },
    { src: "obra-guindaste-azul-375.webp", alt: "Guindaste içando carga ao lado de caminhões", caption: "Guindastes em campo" },
    { src: "obra-guindaste-transporte-420.webp", alt: "Guindaste sobre carreta para transporte", caption: "Guindastes em campo" },
    { src: "frota-munck-dupla-1158.webp", alt: "Dois caminhões Munck da Truckap lado a lado", caption: "Frota Munck Truckap" },
    { src: "frota-munck-patio-1280.webp", alt: "Caminhões Munck da Truckap no pátio", caption: "Frota Munck Truckap" }
  ];

  var dlg = document.getElementById("lightbox");
  var img = document.getElementById("lightbox-img");
  var cap = document.getElementById("lightbox-caption");
  var count = document.getElementById("lightbox-count");
  if (!dlg || !img || typeof dlg.showModal !== "function") return;

  var index = 0;
  var opener = null;

  function show(i) {
    index = (i + photos.length) % photos.length;
    var p = photos[index];
    img.src = P + p.src;
    img.alt = p.alt;
    cap.textContent = p.caption;
    count.textContent = "Foto " + (index + 1) + " de " + photos.length;
    // pré-carrega a próxima
    var n = new Image(); n.src = P + photos[(index + 1) % photos.length].src;
  }

  document.addEventListener("click", function (e) {
    var btn = e.target.closest("[data-gallery-index]");
    if (btn) {
      opener = btn;
      show(parseInt(btn.getAttribute("data-gallery-index"), 10) || 0);
      dlg.showModal();
      if (window.Truckap && Truckap.track) Truckap.track("gallery_open", { photo: photos[index].caption });
      return;
    }
    var ctl = e.target.closest("[data-lightbox]");
    if (ctl) {
      var a = ctl.getAttribute("data-lightbox");
      if (a === "prev") show(index - 1);
      else if (a === "next") show(index + 1);
      else dlg.close();
    }
  });

  // Clique no fundo fecha
  dlg.addEventListener("click", function (e) { if (e.target === dlg) dlg.close(); });
  dlg.addEventListener("close", function () { if (opener) opener.focus(); });
  dlg.addEventListener("keydown", function (e) {
    if (e.key === "ArrowRight") { e.preventDefault(); show(index + 1); }
    if (e.key === "ArrowLeft") { e.preventDefault(); show(index - 1); }
  });

  var x0 = null;
  img.addEventListener("touchstart", function (e) { x0 = e.touches[0].clientX; }, { passive: true });
  img.addEventListener("touchend", function (e) {
    if (x0 === null) return;
    var dx = e.changedTouches[0].clientX - x0;
    if (Math.abs(dx) > 40) show(index + (dx < 0 ? 1 : -1));
    x0 = null;
  });
})();
