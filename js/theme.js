/*
 * theme.js
 * <head> içinde, sayfa çizilmeden önce çalışır:
 * 1) <html> öğesine "js" sınıfını ekler (JS'e bağlı stiller yalnızca o zaman devreye girer).
 * 2) Kayıtlı ya da sistemin tercih ettiği temayı uygular; koyu temada beyaz parlama olmaz.
 */
(function () {
  "use strict";

  var root = document.documentElement;
  var saved = null;

  root.classList.add("js");

  try {
    saved = localStorage.getItem("yuvaport-tema");
  } catch (err) {
    saved = null;
  }

  var prefersDark = window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches;

  if (saved === "dark" || (saved === null && prefersDark)) {
    root.setAttribute("data-theme", "dark");
  }
})();
