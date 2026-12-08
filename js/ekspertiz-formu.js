/*
 * ekspertiz-formu.js — Ekspertiz talep formunun doğrulaması
 *
 * Katmanlı doğrulama:
 * 1) HTML5 öznitelikleri (required, type, pattern, min/max, minlength) formun kendisinde durur;
 *    JavaScript kapalıyken tarayıcı bunlarla doğrular.
 * 2) JavaScript açıkken tarayıcının balonları kapatılır (noValidate) ve yerine
 *    alanın altında Türkçe, açıklayıcı hata mesajları + sayfa başında hata özeti gösterilir.
 * 3) Taslak otomatik kaydedilir; gönderimde talep numarası üretilir ve özet gösterilir.
 */
(function () {
  "use strict";

  var form = document.getElementById("ekspertiz-formu");
  if (!form) {
    return;
  }

  form.noValidate = true;

  var TASLAK = "yuvaport-taslak";
  var TALEPLER = "yuvaport-talepler";

  var ozet = document.getElementById("hata-ozeti");
  var ozetListe = document.getElementById("hata-listesi");
  var onay = document.getElementById("onay");
  var taslakDurum = document.getElementById("taslak-durum");
  var notAlani = document.getElementById("not");
  var notSayac = document.getElementById("not-sayac");
  var tarih = document.getElementById("tarih");
  var gonderildiMi = false;

  function $(id) {
    return document.getElementById(id);
  }

  /* ---------- Tarih sınırları: yarından bir yıl sonrasına ---------- */
  function isoTarih(d) {
    var ay = String(d.getMonth() + 1).padStart(2, "0");
    var gun = String(d.getDate()).padStart(2, "0");
    return d.getFullYear() + "-" + ay + "-" + gun;
  }

  var bugun = new Date();
  var yarin = new Date(bugun.getFullYear(), bugun.getMonth(), bugun.getDate() + 1);
  var birYil = new Date(bugun.getFullYear() + 1, bugun.getMonth(), bugun.getDate());
  tarih.min = isoTarih(yarin);
  tarih.max = isoTarih(birYil);

  /* ---------- Kurallar ---------- */
  function seciliDeger(ad) {
    var secili = form.querySelector('input[name="' + ad + '"]:checked');
    return secili ? secili.value : "";
  }

  function telefonRakam(deger) {
    var rakam = deger.replace(/\D/g, "");
    if (rakam.length === 10 && rakam.charAt(0) === "5") {
      rakam = "0" + rakam;
    }
    if (rakam.length === 12 && rakam.indexOf("90") === 0) {
      rakam = rakam.slice(1);
    }
    return rakam;
  }

  var kurallar = [
    {
      id: "adsoyad",
      kontrol: function (el) {
        var v = el.value.trim().replace(/\s+/g, " ");
        if (!v) { return "Adınızı ve soyadınızı yazın."; }
        if (v.indexOf(" ") === -1 || v.length < 5) { return "Adınızı ve soyadınızı birlikte yazın (örneğin: Ayşe Yılmaz)."; }
        if (el.validity.patternMismatch) { return "Ad soyad yalnızca harflerden oluşmalıdır."; }
        return "";
      }
    },
    {
      id: "telefon",
      kontrol: function (el) {
        var rakam = telefonRakam(el.value);
        if (!rakam) { return "Cep telefonu numaranızı yazın."; }
        if (!/^05\d{9}$/.test(rakam)) { return "Numara 05 ile başlayan 11 haneli olmalıdır (örneğin: 0532 123 45 67)."; }
        return "";
      }
    },
    {
      id: "eposta",
      kontrol: function (el) {
        var v = el.value.trim();
        if (!v) { return "E-posta adresinizi yazın."; }
        if (el.validity.typeMismatch || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)) {
          return "Geçerli bir e-posta adresi yazın (örneğin: ornek@alanadi.com).";
        }
        return "";
      }
    },
    {
      id: "nereden",
      kontrol: function (el) { return el.value ? "" : "Taşınacağınız ili seçin."; }
    },
    {
      id: "nereye",
      kontrol: function (el) { return el.value ? "" : "Taşınılacak ili seçin."; }
    },
    {
      id: "tarih",
      kontrol: function (el) {
        if (el.validity.badInput) { return "Tarihi gün.ay.yıl biçiminde girin."; }
        if (!el.value) { return "Planladığınız taşınma tarihini seçin."; }
        if (el.value < el.min) { return "Tarih en erken yarın olabilir."; }
        if (el.value > el.max) { return "Tarih en geç bir yıl sonrası olabilir."; }
        return "";
      }
    },
    {
      id: "konut",
      kontrol: function (el) { return el.value ? "" : "Konut tipini seçin."; }
    },
    {
      id: "kat",
      kontrol: function (el) {
        if (el.validity.badInput) { return "Kat için yalnızca sayı yazın."; }
        if (el.value === "") { return "Bulunduğu katı yazın (giriş kat için 0)."; }
        var n = Number(el.value);
        if (!Number.isInteger(n) || n < -2 || n > 40) { return "Kat, -2 ile 40 arasında bir tam sayı olmalıdır."; }
        return "";
      }
    },
    {
      id: "asansor",
      grup: "asansor-grup",
      kontrol: function () { return seciliDeger("asansor") ? "" : "Binada asansör olup olmadığını seçin."; }
    },
    {
      id: "hacim",
      kontrol: function (el) {
        if (el.validity.badInput) { return "Hacim için yalnızca sayı yazın."; }
        if (el.value === "") { return ""; }
        var n = Number(el.value);
        if (n < 1 || n > 300) { return "Hacim 1 ile 300 m³ arasında olmalıdır; bilmiyorsanız boş bırakın."; }
        return "";
      }
    },
    {
      id: "tur",
      grup: "tur-grup",
      kontrol: function () { return seciliDeger("tur") ? "" : "Ekspertiz türünü seçin."; }
    },
    {
      id: "zaman",
      kontrol: function (el) { return el.value ? "" : "Size uygun zaman aralığını seçin."; }
    },
    {
      id: "kvkk",
      kontrol: function (el) { return el.checked ? "" : "Devam etmek için onay kutusunu işaretleyin."; }
    }
  ];

  /* Grup kurallarında (radyo) odaklanılacak öğe ilk seçenektir */
  function odakOgesi(kural) {
    if (kural.grup) {
      return form.querySelector('input[name="' + kural.id + '"]');
    }
    return $(kural.id);
  }

  function hataGoster(kural, mesaj) {
    var hedef = kural.grup ? $(kural.grup) : $(kural.id);
    var hataEl = $(kural.id + "-hata");
    hedef.setAttribute("aria-invalid", mesaj ? "true" : "false");
    hataEl.textContent = mesaj;
    hataEl.classList.toggle("is-shown", Boolean(mesaj));

    if (!kural.grup) {
      var el = $(kural.id);
      var dolu = el.type === "checkbox" ? el.checked : el.value.trim() !== "";
      el.classList.toggle("is-valid", !mesaj && dolu);
    }
  }

  function dogrula(kural) {
    var mesaj = kural.kontrol($(kural.id));
    hataGoster(kural, mesaj);
    return mesaj;
  }

  function kuralBul(el) {
    var ad = el.name === "asansor" || el.name === "tur" ? el.name : el.id;
    return kurallar.find(function (k) {
      return k.id === ad;
    });
  }

  /* Alan terk edilince doğrula; hatalı alan düzeltilirken anında temizle */
  form.addEventListener("focusout", function (event) {
    var kural = kuralBul(event.target);
    if (!kural || kural.grup) {
      return;
    }
    if (event.target.value !== "" || gonderildiMi) {
      dogrula(kural);
    }
    if (kural.id === "telefon" && !kural.kontrol(event.target)) {
      var r = telefonRakam(event.target.value);
      event.target.value = r.slice(0, 4) + " " + r.slice(4, 7) + " " + r.slice(7, 9) + " " + r.slice(9);
    }
  });

  form.addEventListener("input", function (event) {
    var kural = kuralBul(event.target);
    var hedef = kural && (kural.grup ? $(kural.grup) : event.target);
    if (kural && (gonderildiMi || hedef.getAttribute("aria-invalid") === "true")) {
      dogrula(kural);
    }
    taslakKaydetGecikmeli();
  });

  form.addEventListener("change", function (event) {
    var kural = kuralBul(event.target);
    if (kural && (kural.grup || event.target.tagName === "SELECT" || event.target.type === "checkbox")) {
      if (gonderildiMi || event.target.tagName === "SELECT" || kural.grup) {
        dogrula(kural);
      }
    }
    taslakKaydetGecikmeli();
  });

  /* ---------- Karakter sayacı ---------- */
  function sayacGuncelle() {
    var n = notAlani.value.length;
    notSayac.textContent = n + " / 500";
    notSayac.classList.toggle("is-near", n > 450);
  }
  notAlani.addEventListener("input", sayacGuncelle);

  /* ---------- Taslak ---------- */
  var taslakZamanlayici = null;

  function formVerisi() {
    var veri = {};
    Array.prototype.forEach.call(form.elements, function (el) {
      if (!el.name || el.name === "kvkk") {
        return;
      }
      if (el.type === "radio") {
        if (el.checked) { veri[el.name] = el.value; }
      } else if (el.type === "checkbox") {
        veri[el.name] = veri[el.name] || [];
        if (el.checked) { veri[el.name].push(el.value); }
      } else {
        veri[el.name] = el.value;
      }
    });
    return veri;
  }

  function saatYazi() {
    return new Date().toLocaleTimeString("tr-TR", { hour: "2-digit", minute: "2-digit" });
  }

  function taslakKaydet() {
    try {
      localStorage.setItem(TASLAK, JSON.stringify(formVerisi()));
      taslakDurum.textContent = "Taslak kaydedildi · " + saatYazi();
    } catch (err) {
      taslakDurum.textContent = "";
    }
  }

  function taslakKaydetGecikmeli() {
    window.clearTimeout(taslakZamanlayici);
    taslakZamanlayici = window.setTimeout(taslakKaydet, 500);
  }

  function taslakYukle() {
    var veri = null;
    try {
      veri = JSON.parse(localStorage.getItem(TASLAK) || "null");
    } catch (err) {
      veri = null;
    }
    if (!veri) {
      return;
    }
    var doluAlan = 0;
    Array.prototype.forEach.call(form.elements, function (el) {
      if (!el.name || !(el.name in veri)) {
        return;
      }
      var deger = veri[el.name];
      if (el.type === "radio") {
        el.checked = el.value === deger;
      } else if (el.type === "checkbox") {
        el.checked = Array.isArray(deger) && deger.indexOf(el.value) !== -1;
      } else {
        el.value = deger;
      }
      if (deger && deger.length) {
        doluAlan += 1;
      }
    });
    if (doluAlan) {
      taslakDurum.textContent = "Önceki taslağınız geri yüklendi.";
    }
  }

  taslakYukle();

  /* ---------- Hesaplayıcıdan gelen bilgiler (?hacim=..&arac=..) ---------- */
  var params = new URLSearchParams(window.location.search);
  var gelenHacim = parseFloat(params.get("hacim"));
  var gelenArac = params.get("arac");
  var aracSecim = $("arac");
  var bilgi = [];

  if (gelenHacim >= 1 && gelenHacim <= 300) {
    $("hacim").value = gelenHacim;
    bilgi.push(gelenHacim.toLocaleString("tr-TR") + " m³");
  }
  if (gelenArac && aracSecim.querySelector('option[value="' + gelenArac.replace(/[^a-z-]/g, "") + '"]')) {
    aracSecim.value = gelenArac;
    bilgi.push(aracSecim.options[aracSecim.selectedIndex].text);
  }
  if (bilgi.length) {
    var not = $("hesap-bilgi");
    not.textContent = "Hesaplayıcıdan gelen bilgiler forma eklendi: " + bilgi.join(" · ") + ". Dilerseniz değiştirebilirsiniz.";
    not.hidden = false;
    window.history.replaceState(null, "", window.location.pathname);
    taslakKaydet();
  }

  sayacGuncelle();

  /* ---------- Gönderim ---------- */
  function ozetGoster(hatalar) {
    ozetListe.textContent = "";
    hatalar.forEach(function (h) {
      var li = document.createElement("li");
      var a = document.createElement("a");
      a.href = "#" + odakOgesi(h.kural).id;
      if (h.kural.grup) {
        a.href = "#" + h.kural.grup;
      }
      a.textContent = h.mesaj;
      a.addEventListener("click", function (event) {
        event.preventDefault();
        var hedef = odakOgesi(h.kural);
        hedef.focus();
        hedef.scrollIntoView({ block: "center" });
      });
      li.appendChild(a);
      ozetListe.appendChild(li);
    });
    ozet.hidden = false;
    ozet.focus();
    ozet.scrollIntoView({ block: "start" });
  }

  function talepNo() {
    var d = new Date();
    var rastgele = new Uint16Array(1);
    window.crypto.getRandomValues(rastgele);
    var parca = String(rastgele[0] % 10000).padStart(4, "0");
    return "YP-" + String(d.getFullYear()).slice(2) +
      String(d.getMonth() + 1).padStart(2, "0") +
      String(d.getDate()).padStart(2, "0") + "-" + parca;
  }

  function uzunTarih(iso) {
    var p = iso.split("-");
    var d = new Date(Number(p[0]), Number(p[1]) - 1, Number(p[2]));
    return d.toLocaleDateString("tr-TR", { day: "numeric", month: "long", year: "numeric", weekday: "long" });
  }

  function ozetSatiri(dl, baslik, deger) {
    var dt = document.createElement("dt");
    var dd = document.createElement("dd");
    dt.textContent = baslik;
    dd.textContent = deger;
    dl.appendChild(dt);
    dl.appendChild(dd);
  }

  form.addEventListener("submit", function (event) {
    event.preventDefault();
    gonderildiMi = true;

    var hatalar = [];
    kurallar.forEach(function (kural) {
      var mesaj = dogrula(kural);
      if (mesaj) {
        hatalar.push({ kural: kural, mesaj: mesaj });
      }
    });

    if (hatalar.length) {
      ozetGoster(hatalar);
      return;
    }

    window.clearTimeout(taslakZamanlayici);
    var v = formVerisi();
    var no = talepNo();
    var aracAd = aracSecim.value ? aracSecim.options[aracSecim.selectedIndex].text : "Ekspertizde belirlenecek";
    var kat = Number(v.kat) === 0 ? "giriş kat" : v.kat + ". kat";

    var dl = $("talep-ozeti");
    dl.textContent = "";
    ozetSatiri(dl, "Ad soyad", v.adsoyad.trim());
    ozetSatiri(dl, "Telefon", v.telefon);
    ozetSatiri(dl, "E-posta", v.eposta.trim());
    ozetSatiri(dl, "Güzergâh", v.nereden + " → " + v.nereye + (v.nereden === v.nereye ? " (şehir içi)" : " (şehirler arası)"));
    ozetSatiri(dl, "Taşınma tarihi", uzunTarih(v.tarih));
    ozetSatiri(dl, "Konut", v.konut + " · " + kat + " · Asansör: " + v.asansor);
    ozetSatiri(dl, "Tahmini hacim", v.hacim ? Number(v.hacim).toLocaleString("tr-TR") + " m³" : "Ekspertizde belirlenecek");
    ozetSatiri(dl, "Araç", aracAd);
    ozetSatiri(dl, "Ek hizmetler", v["hizmet[]"].length ? v["hizmet[]"].join(", ") : "İstenmedi");
    ozetSatiri(dl, "Ekspertiz", v.tur + " · " + v.zaman);
    if (v.not.trim()) {
      ozetSatiri(dl, "Not", v.not.trim());
    }

    $("talep-no").textContent = no;

    try {
      var liste = JSON.parse(localStorage.getItem(TALEPLER) || "[]");
      liste.push({ no: no, olusturma: new Date().toISOString(), veri: v });
      localStorage.setItem(TALEPLER, JSON.stringify(liste));
      localStorage.removeItem(TASLAK);
    } catch (err) {
      /* Kayıt yapılamasa da onay gösterilir. */
    }

    ozet.hidden = true;
    form.hidden = true;
    $("hesap-bilgi").hidden = true;
    onay.hidden = false;
    onay.focus();
    onay.scrollIntoView({ block: "start" });
  });

  /* ---------- Temizle / yeni talep / yazdır ---------- */
  form.addEventListener("reset", function () {
    window.setTimeout(function () {
      gonderildiMi = false;
      kurallar.forEach(function (kural) {
        hataGoster(kural, "");
      });
      ozet.hidden = true;
      sayacGuncelle();
      try {
        localStorage.removeItem(TASLAK);
      } catch (err) {
        /* yok say */
      }
      taslakDurum.textContent = "Form temizlendi.";
    }, 0);
  });

  $("yeni-talep").addEventListener("click", function () {
    form.reset();
    onay.hidden = true;
    form.hidden = false;
    $("adsoyad").focus();
  });

  $("onay-yazdir").addEventListener("click", function () {
    window.print();
  });
})();
