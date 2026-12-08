/*
 * kontrol-listesi.js — Aşamalar sayfasındaki taşınma kontrol listesi
 * İşaretler tarayıcıda (localStorage) saklanır, ilerleme çubuğu güncellenir.
 */
(function () {
  "use strict";

  var kutular = Array.prototype.slice.call(document.querySelectorAll(".checklist input[type='checkbox']"));
  if (!kutular.length) {
    return;
  }

  var ANAHTAR = "yuvaport-kontrol";
  var ilerleme = document.getElementById("liste-ilerleme");
  var sayac = document.getElementById("liste-sayac");
  var toplam = kutular.length;

  ilerleme.max = toplam;

  function oku() {
    try {
      return JSON.parse(localStorage.getItem(ANAHTAR) || "[]");
    } catch (err) {
      return [];
    }
  }

  function guncelle() {
    var isaretli = kutular.filter(function (k) {
      return k.checked;
    });
    ilerleme.value = isaretli.length;
    ilerleme.textContent = isaretli.length + " / " + toplam;
    sayac.textContent = isaretli.length === toplam ? "Hazırsınız! " + toplam + " / " + toplam : isaretli.length + " / " + toplam;

    try {
      localStorage.setItem(ANAHTAR, JSON.stringify(isaretli.map(function (k) {
        return k.getAttribute("data-id");
      })));
    } catch (err) {
      /* Kayıt yapılamazsa liste yine çalışır. */
    }
  }

  var kayitli = oku();
  kutular.forEach(function (k) {
    k.checked = kayitli.indexOf(k.getAttribute("data-id")) !== -1;
    k.addEventListener("change", guncelle);
  });
  guncelle();

  document.getElementById("liste-yazdir").addEventListener("click", function () {
    window.print();
  });

  document.getElementById("liste-sifirla").addEventListener("click", function () {
    kutular.forEach(function (k) {
      k.checked = false;
    });
    guncelle();
  });
})();
