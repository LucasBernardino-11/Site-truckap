/**
 * Truckap — Serviços
 * No desktop, a foto ao lado acompanha o serviço em foco (mouse ou teclado).
 */
(function () {
  "use strict";
  var img = document.getElementById("services-visual-img");
  var items = document.querySelectorAll(".service");
  if (!img || !items.length) return;

  // Fotos por serviço: [arquivo, largura, altura, srcset opcional]
  var photos = {
    "obra-guindaste-amarelo": ["assets/img/obra-guindaste-amarelo-375.webp", 375, 499],
    "frota-munck-vw": ["assets/img/frota-munck-vw-960.webp", 960, 720, "assets/img/frota-munck-vw-480.webp 480w, assets/img/frota-munck-vw-960.webp 960w, assets/img/frota-munck-vw-1280.webp 1280w"],
    "eq-empilhadeira-35": ["assets/img/eq-empilhadeira-35-960.webp", 960, 720, "assets/img/eq-empilhadeira-35-480.webp 480w, assets/img/eq-empilhadeira-35-960.webp 960w, assets/img/eq-empilhadeira-35-1024.webp 1024w"],
    "remocao-compressor": ["assets/img/remocao-compressor-960.webp", 960, 720, "assets/img/remocao-compressor-480.webp 480w, assets/img/remocao-compressor-960.webp 960w, assets/img/remocao-compressor-1280.webp 1280w"],
    "eq-carreta-scania": ["assets/img/eq-carreta-scania-960.webp", 960, 720, "assets/img/eq-carreta-scania-480.webp 480w, assets/img/eq-carreta-scania-960.webp 960w, assets/img/eq-carreta-scania-1280.webp 1280w"],
    "icamento-compressor": ["assets/img/icamento-compressor-960.webp", 960, 720, "assets/img/icamento-compressor-480.webp 480w, assets/img/icamento-compressor-960.webp 960w, assets/img/icamento-compressor-1280.webp 1280w"],
    "container-patio": ["assets/img/container-patio-960.webp", 960, 540, "assets/img/container-patio-480.webp 480w, assets/img/container-patio-960.webp 960w, assets/img/container-patio-1600.webp 1600w"]
  };
  var current = null;
  var mq = window.matchMedia("(min-width: 960px)");

  // Pré-carrega as fotos somente no desktop, depois que a página assentou
  if (mq.matches) {
    window.addEventListener("load", function () {
      Object.keys(photos).forEach(function (k) { var i = new Image(); i.src = photos[k][0]; });
    });
  }

  function activate(item) {
    if (item === current) return;
    if (current) current.classList.remove("is-active");
    current = item;
    item.classList.add("is-active");
    var p = photos[item.getAttribute("data-image")];
    if (!p || !mq.matches) return;
    img.classList.add("is-swapping");
    window.setTimeout(function () {
      img.removeAttribute("srcset");
      if (p[3]) { img.srcset = p[3]; img.sizes = "40vw"; }
      img.src = p[0];
      img.width = p[1];
      img.height = p[2];
      img.classList.remove("is-swapping");
    }, 160);
  }

  Array.prototype.forEach.call(items, function (item) {
    item.addEventListener("mouseenter", function () { activate(item); });
    item.addEventListener("focusin", function () { activate(item); });
  });
  activate(items[0]);
})();
