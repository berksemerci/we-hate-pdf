<div align="center">
  <img src="src/we_hate_pdf/static/favicon.svg" width="96" height="96" alt="We Hate PDF uygulama simgesi" />

  <h1>We Hate PDF</h1>
  <p><strong>PDF işi uzamasın.</strong></p>
  <p>
    PDF dosyalarını cihazınızdan çıkarmadan birleştirin, bölün, sayfalarını düzenleyin,
    sıkıştırın ve Word/Excel'e dönüştürün. Windows, macOS ve Linux için yerel masaüstü uygulaması.
  </p>

  <p>
    <a href="https://github.com/berksemerci/we-hate-pdf/releases/latest"><img src="https://img.shields.io/github/v/release/berksemerci/we-hate-pdf?style=flat-square&amp;color=ff513e" alt="Son sürüm" /></a>
    <a href="https://github.com/berksemerci/we-hate-pdf/actions/workflows/build-executables.yml"><img src="https://github.com/berksemerci/we-hate-pdf/actions/workflows/build-executables.yml/badge.svg" alt="Derleme durumu" /></a>
    <img src="https://img.shields.io/badge/platform-Windows%20%7C%20macOS%20%7C%20Linux-171714?style=flat-square" alt="Windows, macOS, Linux" />
    <a href="LICENSE"><img src="https://img.shields.io/badge/lisans-MIT-171714?style=flat-square" alt="MIT Lisansı" /></a>
  </p>

  <p><strong>Üyelik yok · Bulut yok · Telemetri yok · Tamamen çevrimdışı</strong></p>
</div>

---

## ✨ Özellikler

| Araç | Ne yapar |
|---|---|
| **Birleştir** | Birden fazla PDF'i sürükle-bırak ile sıralayıp tek belgede toplar (en fazla 30 dosya). |
| **Böl** | Her sayfayı ayırır, her N sayfada böler, seçilen sayfalardan sonra keser veya özel gruplar oluşturur. Sonuç ZIP olarak kaydedilir. |
| **Sayfaları düzenle** | Sayfa küçük resimleriyle görsel düzenleyici: sil, çoğalt, yeniden sırala, başka sayfayla değiştir, farklı PDF'lerden araya sayfa ekle (en fazla 10 kaynak). |
| **Sıkıştır** | Hafif / dengeli / güçlü seviyelerde görselleri yeniden örnekler; metin ve yapı korunur, boyut asla büyümez. |
| **PDF → Word** | *Görünümü koru* (birebir sayfa görüntüsü) veya *Düzenlenebilir* (metin, tablo, görsel) DOCX üretir. |
| **PDF → Excel** | Algılanan tabloları ayrı, biçimlendirilmiş çalışma sayfalarına aktarır. |

**Masaüstü deneyimi**

- İşletim sisteminin kendi web motoruyla çalışan yerel pencere (Windows: WebView2, macOS: WebKit, Linux: Qt WebEngine)
- Sonuçlar yerel **Farklı Kaydet** penceresiyle kaydedilir; ardından *Klasörde göster* / *Aç*
- Sayfa küçük resimleri, açık / koyu / sistem teması, pencerenin herhangi bir yerine dosya bırakma
- Akıllı çıktı adları: `Rapor.pdf` → `Rapor-birlestirilmis.pdf`, `Rapor.docx` …
- "Birlikte aç" desteği: `we-hate-pdf dosya.pdf` komutu veya Linux masaüstü kısayolu dosyaları doğrudan yükler

**Klavye kısayolları**

| Kısayol | İşlev |
|---|---|
| `Ctrl/⌘ + O` | PDF seç |
| `Ctrl/⌘ + Enter` | Seçili işlemi çalıştır |
| `Ctrl/⌘ + 1…6` | Araçlar arasında geçiş |
| `Esc` | Sayfa değiştirme modundan çık |

**Gizlilik ve güvenlik**

- Arka uç yalnızca `127.0.0.1` adresini dinler; ağdaki başka cihazlar erişemez
- `Host` başlığı denetimiyle DNS-rebinding saldırılarına karşı koruma
- Belgeler yalnızca bellekte tutulur, diske yazılmaz ve uygulama kapanınca silinir
- Excel çıktısında formül enjeksiyonuna karşı güvenli hücreler
- Harici font, CDN, analiz servisi veya telemetri yok

## 📦 İndirme ve kurulum

Hazır paketler [GitHub Releases](https://github.com/berksemerci/we-hate-pdf/releases/latest) sayfasındadır.
Hedef bilgisayarda Python gerekmez.

| Platform | Dosya | Not |
|---|---|---|
| 🪟 Windows 10/11 (x64) | `WeHatePDF-<sürüm>-windows-x64-setup.exe` | Kurulum sihirbazı; yönetici izni gerekmez |
| 🪟 Windows (taşınabilir) | `WeHatePDF-<sürüm>-windows-x64-portable.zip` | Kurulum gerektirmez |
| 🍎 macOS 11+ Apple Silicon | `WeHatePDF-<sürüm>-macos-arm64.dmg` | M1/M2/M3/M4 |
| 🍎 macOS 11+ Intel | `WeHatePDF-<sürüm>-macos-x86_64.dmg` | |
| 🐧 Linux x86_64 | `WeHatePDF-<sürüm>-linux-x86_64.AppImage` | Çoğu dağıtımda doğrudan çalışır |
| 🐧 Linux x86_64 | `WeHatePDF-<sürüm>-linux-x86_64.tar.gz` | Arşivden çalıştırma |

Her sürümle birlikte `SHA256SUMS.txt` yayımlanır.

### Windows

Kurulum dosyasını çalıştırın. Paket imzalı değilse SmartScreen *"Windows bilgisayarınızı korudu"*
uyarısı gösterebilir: **Ek bilgi → Yine de çalıştır**. Uygulama, Windows 10/11'de hazır gelen
Microsoft Edge WebView2 bileşenini kullanır; eksikse kurulum sihirbazı indirme sayfasını önerir.

### macOS

`.dmg` dosyasını açın ve **We Hate PDF**'i *Applications* klasörüne sürükleyin. Notarize edilmemiş
sürümlerde ilk açılışta uygulamaya sağ tıklayıp **Aç**'ı seçin veya:

```bash
xattr -dr com.apple.quarantine "/Applications/We Hate PDF.app"
```

### Linux

```bash
chmod +x WeHatePDF-*-linux-x86_64.AppImage
./WeHatePDF-*-linux-x86_64.AppImage
```

AppImage, FUSE 2 gerektirir (Ubuntu 22.04+: `sudo apt install libfuse2`). FUSE yoksa
`APPIMAGE_EXTRACT_AND_RUN=1` ortam değişkeniyle çalıştırabilirsiniz.

## 🧰 Kaynak koddan çalıştırma

Gereksinimler: Python **3.11+**, önerilen paket yöneticisi [`uv`](https://docs.astral.sh/uv/).

```bash
git clone https://github.com/berksemerci/we-hate-pdf.git
cd we-hate-pdf
uv sync --extra dev
uv run we-hate-pdf
```

`pip` ile:

```bash
python -m venv .venv
source .venv/bin/activate          # Windows: .venv\Scripts\Activate.ps1
python -m pip install -e ".[dev]"
we-hate-pdf
```

| Komut | Açıklama |
|---|---|
| `we-hate-pdf` | Masaüstü penceresinde açar (webview yoksa tarayıcıya düşer) |
| `we-hate-pdf a.pdf b.pdf` | Dosyaları açılışta yükler |
| `we-hate-pdf --browser` | Varsayılan tarayıcıda açar |
| `we-hate-pdf --no-browser` | Yalnızca yerel API'yi başlatır |
| `we-hate-pdf --port 9000` | Başlangıç portunu seçer (doluysa sıradaki boş port) |
| `we-hate-pdf --version` | Sürümü yazdırır |

## 🛠️ Derleme ve paketleme

PyInstaller çapraz derleme yapmaz; her paket kendi işletim sisteminde üretilir. Tek komut,
uygulamayı ve o platformun yükleyicisini oluşturur:

```bash
uv sync --extra build
uv run python scripts/build.py
```

| Platform | Ek araç | Çıktı (`dist/`) |
|---|---|---|
| Windows | [Inno Setup 6](https://jrsoftware.org/isdl.php) (yoksa yalnızca taşınabilir ZIP) | `*-setup.exe`, `*-portable.zip` |
| macOS | Xcode komut satırı araçları (`codesign`, `hdiutil`) | `*.dmg` |
| Linux | `appimagetool` (otomatik indirilir), `libfuse2` | `*.AppImage`, `*.tar.gz` |

`--skip-package` yalnızca PyInstaller klasörünü üretir.

## 🚀 Sürüm yayımlama

`.github/workflows/build-executables.yml` her push ve PR'da üç işletim sisteminde testleri
çalıştırır; ardından Windows x64, macOS Apple Silicon, macOS Intel ve Linux x86_64 paketlerini
derleyip smoke testinden geçirir. `v*` etiketi gönderildiğinde tüm paketler ve
`SHA256SUMS.txt` otomatik olarak GitHub Release'e eklenir:

```bash
# src/we_hate_pdf/__init__.py içindeki __version__ değerini güncelleyin
git tag v1.0.0
git push origin v1.0.0
```

### Kod imzalama (isteğe bağlı)

İmzasız paketler çalışır ancak işletim sistemi uyarı gösterir. macOS imzalama ve notarizasyon
için depo **Secrets** bölümüne şunları ekleyin; iş akışı bunları otomatik kullanır:

| Secret | İçerik |
|---|---|
| `MACOS_CERTIFICATE` | Base64 kodlu *Developer ID Application* `.p12` sertifikası |
| `MACOS_CERTIFICATE_PASSWORD` | `.p12` parolası |
| `MACOS_CODESIGN_IDENTITY` | Örn. `Developer ID Application: Ad Soyad (TEAMID)` |
| `APPLE_ID`, `APPLE_TEAM_ID`, `APPLE_APP_PASSWORD` | Notarizasyon için Apple hesabı ve uygulamaya özel parola |

Windows için bir kod imzalama sertifikası (veya Azure Trusted Signing) ile `*-setup.exe`
dosyası `signtool` kullanılarak imzalanabilir.

## 🔌 Yerel HTTP API

Uygulama arayüzü aynı yerel API'yi kullanır; yalnızca `127.0.0.1` üzerinden erişilebilir.
OpenAPI şeması `/openapi.json` adresindedir.

| Yöntem | Adres | Form alanları | Açıklama |
|---|---|---|---|
| `GET` | `/api/health` | — | Durum, sürüm ve mod bilgisi |
| `POST` | `/api/documents` | `file` | Önizleme için belgeyi belleğe alır; kimlik ve sayfa sayısı döndürür |
| `GET` | `/api/documents/{id}/pages/{n}/thumbnail?width=` | — | Sayfa küçük resmi (JPEG) |
| `DELETE` | `/api/documents/{id}` | — | Önizleme belgesini bellekten siler |
| `POST` | `/api/page-count` | `file` | Sayfa sayısı |
| `POST` | `/api/merge` | `files` | PDF'leri gönderim sırasıyla birleştirir |
| `POST` | `/api/split` | `file`, `groups` | `1-3; 4,6; 5` gruplarını ZIP içinde döndürür |
| `POST` | `/api/organize` | `files`, `pages` | `1:1-3; 2:tümü; 1:7,5,5` sözdizimiyle yeni PDF |
| `POST` | `/api/compress` | `file`, `level` | `light`, `balanced`, `strong` |
| `POST` | `/api/convert/word` | `file`, `mode` | `fidelity` veya `editable` DOCX |
| `POST` | `/api/convert/excel` | `file` | Tabloları XLSX'e aktarır |

```bash
we-hate-pdf --no-browser --port 8000 &
curl -X POST http://127.0.0.1:8000/api/merge \
  -F "files=@birinci.pdf" -F "files=@ikinci.pdf" -o birlestirilmis.pdf
```

## 🗃️ Proje yapısı

```text
we-hate-pdf/
├── .github/workflows/build-executables.yml  # Test, 4 platform derlemesi, release
├── assets/                                  # Uygulama simgeleri (ICO, ICNS, PNG)
├── packaging/
│   ├── windows/installer.iss                # Inno Setup kurulum sihirbazı
│   └── linux/                               # AppImage AppRun ve .desktop dosyası
├── scripts/
│   ├── build.py                             # Platforma göre derleme + paketleme
│   ├── launcher.py                          # PyInstaller giriş noktası
│   └── generate_app_icons.py                # Simgeleri favicon tasarımından üretir
├── src/we_hate_pdf/
│   ├── static/                              # Arayüz (HTML, CSS, JS)
│   ├── __main__.py                          # Komut satırı ve başlatma modları
│   ├── desktop.py                           # Yerel pencere, kaydetme penceresi köprüsü
│   ├── app.py                               # FastAPI uç noktaları
│   ├── pdf_service.py                       # Birleştirme, bölme, düzenleme, sıkıştırma
│   ├── conversion_service.py                # Word ve Excel dönüşümleri
│   ├── preview.py                           # Sayfa küçük resimleri (PDFium)
│   ├── store.py                             # Bellek içi, boyut sınırlı geçici depo
│   ├── ranges.py                            # Sayfa aralığı ayrıştırma
│   └── errors.py                            # Kullanıcıya güvenli hata iletimi
├── tests/
├── pyproject.toml
└── we-hate-pdf.spec                         # PyInstaller tarifi (Windows/macOS/Linux)
```

## 🧪 Geliştirme

```bash
uv sync --extra dev
uv run pytest                      # testler
uv run ruff check src tests scripts
node --check src/we_hate_pdf/static/app.js
uv run we-hate-pdf --browser       # arayüzü tarayıcı geliştirici araçlarıyla incelemek için
```

| Katman | Teknoloji |
|---|---|
| Masaüstü penceresi | pywebview (WebView2 / WebKit / Qt WebEngine) |
| Yerel API | FastAPI, Uvicorn |
| PDF okuma/yazma | pypdf, pdfplumber |
| Sayfa görüntüleme | pypdfium2, Pillow |
| Word / Excel | python-docx, openpyxl |
| Paketleme | PyInstaller, Inno Setup, hdiutil, appimagetool |

## ⚠️ Bilinen sınırlar

- Taranmış PDF'lerde OCR yoktur; metin katmanı olmayan sayfalar Word'e görüntü olarak aktarılır.
- Parola korumalı PDF'ler işlenmez.
- Karmaşık sütunlar, vektör çizimler ve iç içe tablolar düzenlenebilir dönüşümde birebir korunmayabilir.
- İmzasız paketler ilk açılışta işletim sistemi uyarısı gösterebilir.

## 🗺️ Yol haritası

- [x] Yerel masaüstü penceresi ve kurulum paketleri
- [x] Sayfa küçük resimleri ve görsel sayfa düzenleyici
- [x] Koyu tema
- [ ] OCR ile taranmış belge desteği
- [ ] Döndürme, filigran ve sayfa numarası araçları
- [ ] Parola ekleme ve kaldırma
- [ ] Otomatik güncelleme bildirimi
- [ ] Çoklu dil desteği (İngilizce arayüz)

## 🤝 Katkıda bulunma

1. Depoyu fork edin ve ayrı bir dal açın.
2. `uv run pytest` ve `uv run ruff check src tests scripts` komutlarının geçtiğinden emin olun.
3. Açıklayıcı bir pull request gönderin.

## 📄 Lisans

[MIT](LICENSE). Linux paketleri LGPL lisanslı Qt for Python (PySide6) içerir.
