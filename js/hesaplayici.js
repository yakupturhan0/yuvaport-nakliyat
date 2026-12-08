/*
 * hesaplayici.js — Araçlar sayfasındaki hacim hesaplayıcı
 * Araç bilgileri tablodaki data-* özniteliklerinden okunur: veri tek yerde (HTML'de) durur.
 * Sonuç, tabloda önerilen aracın satırını işaretler ve ekspertiz formuna taşınır.
 */
(function () {
  "use strict";

  var form = document.getElementById("hacim-formu");
  if (!form) {
    return;
  }

  var BOSLUK_PAYI = 1.15;      /* Eşyalar arasında kalan boşluk için %15 */
  var KOLI_HACMI = 0.08;       /* 50 × 40 × 40 cm standart koli */
  var KAYIT_ANAHTARI = "yuvaport-hacim";

  /* Hazır ev tipleri: eşya kimliği → adet */
  var HAZIR = {
    "1+1": { koltuk: 1, yatak: 1, gardirop: 1, masa: 1, buzdolabi: 1, camasir: 1, tv: 1, hali: 2, koli: 20 },
    "2+1": { koltuk: 1, yatak: 1, gardirop: 2, masa: 1, buzdolabi: 1, camasir: 1, bulasik: 1, tv: 1, kitaplik: 1, tekyatak: 1, hali: 3, koli: 30 },
    "3+1": { koltuk: 1, yatak: 1, gardirop: 3, masa: 1, buzdolabi: 1, camasir: 1, bulasik: 1, tv: 1, kitaplik: 2, tekyatak: 2, hali: 4, koli: 50 },
    "4+1": { koltuk: 2, yatak: 1, gardirop: 4, masa: 1, buzdolabi: 1, camasir: 1, bulasik: 1, tv: 2, kitaplik: 2, tekyatak: 3, hali: 5, koli: 70 }
  };

  var inputs = Array.prototype.slice.call(form.querySelectorAll("input[data-hacim]"));
  var rows = Array.prototype.slice.call(document.querySelectorAll("#arac-tablosu tbody tr"));
  var araclar = rows.map(function (row) {
    return {
      id: row.getAttribute("data-arac"),
      ad: row.getAttribute("data-ad"),
      hacim: parseFloat(row.getAttribute("data-hacim")),
      ekip: row.getAttribute("data-ekip"),
      satir: row
    };
  });

  var el = {
    toplam: document.getElementById("toplam-hacim"),
    arac: document.getElementById("onerilen-arac"),
    meter: document.getElementById("doluluk"),
    doluluk: document.getElementById("doluluk-yazi"),
    ekip: document.getElementById("ekip-yazi"),
    koli: document.getElementById("koli-yazi"),
    sure: document.getElementById("sure-yazi"),
    gizliHacim: document.getElementById("gizli-hacim"),
    gizliArac: document.getElementById("gizli-arac")
  };

  function sayi(n) {
    return n.toLocaleString("tr-TR", { maximumFractionDigits: 1 });
  }

  function kimlik(input) {
    return input.id.replace("k-", "");
  }

  function adet(input) {
    var n = parseInt(input.value, 10);
    if (isNaN(n) || n < 0) {
      return 0;
    }
    return Math.min(n, 200);
  }

  /* Her sayı kutusunun iki yanına − / + düğmesi ekle */
  inputs.forEach(function (input) {
    var label = form.querySelector('label[for="' + input.id + '"]');
    var ad = label ? label.firstChild.textContent.trim() : "Eşya";
    var stepper = input.parentNode;

    var eksi = document.createElement("button");
    eksi.type = "button";
    eksi.textContent = "−";
    eksi.setAttribute("aria-label", ad + " adedini azalt");
    eksi.setAttribute("data-adim", "-1");

    var arti = document.createElement("button");
    arti.type = "button";
    arti.textContent = "+";
    arti.setAttribute("aria-label", ad + " adedini artır");
    arti.setAttribute("data-adim", "1");

    stepper.insertBefore(eksi, input);
    stepper.appendChild(arti);
  });

  function hesapla() {
    var ham = 0;

    inputs.forEach(function (input) {
      var n = adet(input);
      ham += n * parseFloat(input.getAttribute("data-hacim"));
      input.closest("li").classList.toggle("has-value", n > 0);
    });

    var gereken = ham * BOSLUK_PAYI;

    araclar.forEach(function (a) {
      a.satir.classList.remove("is-recommended");
    });

    el.toplam.textContent = sayi(gereken) + " m³";

    if (gereken === 0) {
      el.arac.textContent = "Eşya ekleyin";
      el.meter.value = 0;
      el.meter.textContent = "%0";
      el.doluluk.textContent = "%0";
      el.ekip.textContent = "—";
      el.koli.textContent = "0 koli";
      el.sure.textContent = "—";
      el.gizliHacim.value = "";
      el.gizliArac.value = "";
      kaydet();
      return;
    }

    /* Hacmi karşılayan en küçük araç; hiçbiri yetmezse birden fazla tır */
    var secilen = araclar.find(function (a) {
      return a.hacim >= gereken;
    });
    var adetArac = 1;

    if (!secilen) {
      secilen = araclar[araclar.length - 1];
      adetArac = Math.ceil(gereken / secilen.hacim);
    }

    var oran = Math.round((gereken / (secilen.hacim * adetArac)) * 100);
    var saat = Math.max(1, Math.round((gereken / 8) * 2) / 2);

    el.arac.textContent = adetArac > 1 ? adetArac + " × " + secilen.ad : secilen.ad;
    el.meter.value = oran;
    el.meter.textContent = "%" + oran;
    el.doluluk.textContent = "%" + oran;
    el.ekip.textContent = secilen.ekip;
    el.koli.textContent = "≈ " + Math.round(ham / KOLI_HACMI) + " koli";
    el.sure.textContent = "≈ " + sayi(saat) + " saat";
    el.gizliHacim.value = gereken.toFixed(1);
    el.gizliArac.value = secilen.id;

    secilen.satir.classList.add("is-recommended");
    kaydet();
  }

  function kaydet() {
    var veri = {};
    inputs.forEach(function (input) {
      if (adet(input) > 0) {
        veri[kimlik(input)] = adet(input);
      }
    });
    try {
      localStorage.setItem(KAYIT_ANAHTARI, JSON.stringify(veri));
    } catch (err) {
      /* Kayıt yapılamazsa hesaplayıcı yine çalışır. */
    }
  }

  function doldur(veri) {
    inputs.forEach(function (input) {
      input.value = veri[kimlik(input)] || 0;
    });
    hesapla();
  }

  /* Olaylar */
  form.addEventListener("input", hesapla);

  form.addEventListener("click", function (event) {
    var adimBtn = event.target.closest("[data-adim]");
    if (adimBtn) {
      var input = adimBtn.parentNode.querySelector("input");
      input.value = Math.max(0, Math.min(200, adet(input) + parseInt(adimBtn.getAttribute("data-adim"), 10)));
      hesapla();
      return;
    }

    var hazirBtn = event.target.closest("[data-preset]");
    if (hazirBtn) {
      doldur(HAZIR[hazirBtn.getAttribute("data-preset")] || {});
    }
  });

  form.addEventListener("reset", function () {
    window.setTimeout(hesapla, 0);
  });

  /* Gönderirken boş hacim varsa adres çubuğuna boş alan eklenmesin */
  form.addEventListener("submit", function () {
    if (!el.gizliHacim.value) {
      el.gizliHacim.disabled = true;
      el.gizliArac.disabled = true;
    }
  });

  /* Geri tuşuyla dönülünce (bfcache) gizli alanlar kapalı kalmasın */
  window.addEventListener("pageshow", function () {
    el.gizliHacim.disabled = false;
    el.gizliArac.disabled = false;
  });

  /* Önceki ziyaretten kalan değerleri geri yükle */
  var kayitli = null;
  try {
    kayitli = JSON.parse(localStorage.getItem(KAYIT_ANAHTARI) || "null");
  } catch (err) {
    kayitli = null;
  }

  if (kayitli) {
    doldur(kayitli);
  } else {
    hesapla();
  }
})();
