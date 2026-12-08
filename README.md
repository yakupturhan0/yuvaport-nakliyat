# Yuvaport · Evden Eve Taşımacılık Bilgilendirme Sitesi

> **Konu (25):** Nakliyat ve evden eve taşımacılık bilgilendirme sitesi. Araç kapasitesi ve taşıma aşamaları tablosu, ekspertiz talep formu.
> **Hazırlayan:** Yakup Turhan

**Canlı site:** https://yakupturhan0.github.io/yuvaport-nakliyat/

Yuvaport, taşınmadan önce bilinmesi gerekenleri tek yerde toplar. Kullanıcı eşyalarını sayar, kendisine yetecek aracı görür, taşınmanın aşamalarını öğrenir ve ekspertiz talebi oluşturur. Site **saf HTML5, tek bir harici CSS dosyası ve framework'süz JavaScript** ile yazıldı. Kütüphane, CDN çerçevesi ya da hazır şablon kullanılmadı.

![Ana sayfa](img/ekran/ekran-ana-sayfa.webp)

---

## Değerlendirme kriterleri ve projedeki karşılıkları

| Şart | Projede nerede? |
|---|---|
| **1. GitHub ve canlı yayın** | Herkese açık depo + GitHub Pages yayını. Tüm bağlantılar göreli yol kullanır (`css/style.css`), bu yüzden site alt klasörde (`/yuvaport-nakliyat/`) sorunsuz açılır. Özel `404.html` sayfası var. |
| **2. Çok sayfalı yapı ve menü** | 5 içerik sayfası + 404: `index.html`, `araclar.html`, `asamalar.html`, `ekspertiz.html`, `sss.html`. Her sayfada aynı menü bulunur; bulunulan sayfa `aria-current="page"` ile işaretlenir. Alt sayfalarda konum çubuğu (breadcrumb) vardır. Mobilde açılır menü (`aria-expanded`, Esc ile kapanır), JavaScript kapalıyken de menü kullanılabilir. |
| **3. Semantik HTML5** | `header`, `nav`, `main`, `section`, `article`, `aside`, `footer`, `figure/figcaption`, `address`, `time`, `details/summary`, `dl/dt/dd`, `output`, `meter`, `progress`. Her sayfada tek `h1` ve sıralı başlık hiyerarşisi, `lang="tr"`, "İçeriğe geç" bağlantısı. **html-validate ile 0 hata.** |
| **4. Veri tablosu ve liste** | **Tablo 1 – Araç kapasiteleri** (`araclar.html`) ve **Tablo 2 – Taşıma aşamaları** (`asamalar.html`): `caption`, `thead / tbody / tfoot`, `th scope="col" / "row"`, `colspan`. Dar ekranda tablolar kart görünümüne geçer. Listeler: sıralı (`ol`: adımlar, zaman çizelgesi), sırasız (`ul`: ekipmanlar, kontrol listesi), tanım listesi (`dl`: taşımacılık sözlüğü). |
| **5. HTML form ve doğrulama** | `ekspertiz.html`: 4 `fieldset/legend` grubu, 16 alan. HTML5 doğrulaması (`required`, `type="email/tel/date/number"`, `pattern`, `minlength/maxlength`, `min/max`) **JavaScript kapalıyken de tarayıcı tarafından uygulanır** (onay ekranı için JavaScript gerekir; sayfa bunu kullanıcıya bildirir). JavaScript açıkken bunun üzerine Türkçe alan hataları, sayfa başında tıklanabilir hata özeti, `aria-invalid` / `aria-describedby`, telefon biçimlendirme, tarih sınırı (yarından 1 yıl sonrasına), karakter sayacı, otomatik taslak kaydı ve talep numaralı onay ekranı eklenir. |
| **6. Harici CSS ve kod temizliği** | Tüm stil tek dosyada: `css/style.css` (16 numaralı bölüm). **Satır içi `style=""`, `<style>` bloğu ve `onclick=` gibi satır içi olay yoktur.** JavaScript sayfa başına ayrı, açıklamalı dosyalardadır. Girintiler tutarlıdır (`.editorconfig`), CSS değişkenleriyle açık/koyu tema ve yazdırma stili hazırdır. |

## Bir adım ötesi: projeyi farklı kılanlar

1. **Hacim hesaplayıcı → tablo → form zinciri.** `araclar.html` sayfasında eşya adetleri girilir. Toplam m³ ve %15 boşluk payı hesaplanır, size yetecek en küçük araç **Tablo 1'de canlı olarak işaretlenir**. "Bu sonuçla ekspertiz iste" düğmesi hacmi ve aracı ekspertiz formuna **otomatik doldurur**. Araç verileri tablodaki `data-*` özniteliklerinden okunur, yani veri tek yerde durur.
2. **Kalıcı kontrol listesi.** `asamalar.html` sayfasındaki 11 maddelik taşınma listesi işaretlendikçe ilerleme çubuğu dolar. İşaretler tarayıcıda saklanır, liste yazdırılabilir.
3. **Erişilebilirlik.** Klavyeyle tam kullanım, görünür odak halkası, ekran okuyucu için canlı bölgeler (`aria-live`), `prefers-reduced-motion` desteği ve JavaScript kapalıyken bile kullanılabilir sayfalar (aşamalı geliştirme).
4. **Koyu tema.** Sistem tercihini izler, seçim hatırlanır. Tema, sayfa çizilmeden önce uygulandığı için beyaz parlama olmaz.
5. **Özgün görsel kimlik.** "Koli etiketi" başlıklar, koli bandı kayan yazı, CSS/SVG ile çizilmiş hareketli kamyon sahnesi ve saf CSS çubuk grafik. Hiçbir stok görsel kullanılmadı.
6. **SSS içinde anlık arama** ve sayfaya özel **yazdırma stili** (form onayı ve kontrol listesi kâğıda temiz çıkar).

| Hesaplayıcı | Form doğrulama |
|---|---|
| ![Hacim hesaplayıcı](img/ekran/ekran-hesaplayici.webp) | ![Form doğrulama](img/ekran/ekran-form-dogrulama.webp) |

## Klasör yapısı

```
yuvaport-nakliyat/
├── index.html            Ana sayfa
├── araclar.html          Araç kapasite tablosu + hacim hesaplayıcı
├── asamalar.html         Taşıma aşamaları tablosu, zaman çizelgesi, kontrol listesi, sözlük
├── ekspertiz.html        Ekspertiz talep formu
├── sss.html              Sık sorulan sorular ve iletişim
├── 404.html              Bulunamadı sayfası
├── css/style.css         Tek harici stil dosyası
├── js/
│   ├── theme.js          Tema (sayfa çizilmeden önce)
│   ├── main.js           Menü, tema düğmesi, kaydırma animasyonları, sayaçlar
│   ├── hesaplayici.js    Hacim hesaplayıcı
│   ├── kontrol-listesi.js
│   ├── ekspertiz-formu.js Form doğrulama, taslak, onay
│   └── sss.js            SSS araması
└── img/                  favicon ve README ekran görüntüleri
```

## Yerelde çalıştırma

VS Code'da klasörü açın. Önerilen **Live Server** eklentisini kurun ve `index.html` dosyasında *Open with Live Server* seçeneğine tıklayın. Alternatif olarak:

```bash
python -m http.server 8000
```

Ardından tarayıcıda `http://localhost:8000` adresini açın.

## Test

- **HTML doğrulama:** `npx html-validate *.html` → 0 hata
- **Uçtan uca (Playwright):** 1366×768, 860×396 (yatay telefon) ve 390×844 (dikey telefon) boyutlarında 6 sayfa test edildi. Sayfa hatası 0, konsol hatası 0, 404 yok, yatay taşma yok. Hesaplayıcı → form aktarımı, boş ve hatalı form gönderimi (12 hata mesajı), geçerli gönderim, kontrol listesinin kalıcılığı, SSS araması, koyu tema ve JavaScript kapalı görünüm denendi.

## Not

Yuvaport kurgusal bir markadır; bu bir ders projesidir. Ekspertiz formu veriyi bir sunucuya göndermez, talep yalnızca kullanıcının kendi tarayıcısında (`localStorage`) saklanır. Araç ölçüleri sektörde yaygın değerlere dayanan yaklaşık değerlerdir. Yazı tipi: Bricolage Grotesque (Google Fonts, SIL Open Font License).
