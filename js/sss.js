/*
 * sss.js — SSS sayfasında sorular arasında anlık arama
 * Arama kutusu yalnızca JavaScript açıkken görünür; kapalıyken sorular olduğu gibi listelenir.
 */
(function () {
  "use strict";

  var kutu = document.getElementById("sss-arama-kutu");
  var arama = document.getElementById("sss-arama");
  var sonuc = document.getElementById("sss-sonuc");
  var sorular = Array.prototype.slice.call(document.querySelectorAll("#sss-liste details"));

  if (!kutu || !sorular.length) {
    return;
  }

  kutu.hidden = false;

  function sade(metin) {
    return metin.toLocaleLowerCase("tr-TR").trim();
  }

  arama.addEventListener("input", function () {
    var aranan = sade(arama.value);
    var bulunan = 0;

    sorular.forEach(function (soru) {
      var eslesti = !aranan || sade(soru.textContent).indexOf(aranan) !== -1;
      soru.hidden = !eslesti;
      soru.open = Boolean(aranan) && eslesti;
      if (eslesti) {
        bulunan += 1;
      }
    });

    if (!aranan) {
      sonuc.textContent = "";
    } else if (bulunan === 0) {
      sonuc.textContent = "Sonuç bulunamadı. Sorunuzu e-posta ile iletebilirsiniz.";
    } else {
      sonuc.textContent = bulunan + " soru bulundu.";
    }
  });
})();
