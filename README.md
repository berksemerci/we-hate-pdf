<div align="center">
  <img src="src/we_hate_pdf/static/favicon.svg" width="96" height="96" alt="We Hate PDF uygulama simgesi" />

  <h1>WE HATE PDF</h1>
  <p><strong>PDF işi uzamasın.</strong></p>
  <p>
    PDF dosyalarını cihazınızdan çıkarmadan birleştirin, bölün, düzenleyin,
    sıkıştırın ve Word/Excel biçimine dönüştürün.
  </p>

  <p>
    <a href="https://www.python.org/"><img src="https://img.shields.io/badge/Python-3.11%2B-171714?style=flat-square&amp;logo=python&amp;logoColor=white" alt="Python 3.11+" /></a>
    <a href="https://fastapi.tiangolo.com/"><img src="https://img.shields.io/badge/FastAPI-local--first-171714?style=flat-square&amp;logo=fastapi&amp;logoColor=white" alt="FastAPI local-first" /></a>
    <a href="https://pyinstaller.org/"><img src="https://img.shields.io/badge/PyInstaller-single--file-171714?style=flat-square" alt="PyInstaller single-file" /></a>
    <a href="LICENSE"><img src="https://img.shields.io/badge/License-MIT-ff513e?style=flat-square" alt="MIT License" /></a>
    <a href="https://github.com/berksemerci/we-hate-pdf/actions/workflows/build-executables.yml"><img src="https://github.com/berksemerci/we-hate-pdf/actions/workflows/build-executables.yml/badge.svg" alt="Desktop builds" /></a>
  </p>

  <p><strong>Üyelik yok · Bulut yok · Telemetri yok · Uzak sunucuya yükleme yok</strong></p>
</div>

---

## 📌 İçindekiler

- [Genel bakış](#-genel-bakış)
- [Özellikler](#-özellikler)
- [Hazır sürümü indirme](#-hazır-sürümü-indirme)
- [Kaynak koddan kurulum](#-kaynak-koddan-kurulum)
- [Kullanım](#-kullanım)
- [Tek dosyalık uygulama derleme](#-tek-dosyalık-uygulama-derleme)
- [Uygulama simgeleri](#-uygulama-simgeleri)
- [Otomatik platform derlemeleri](#-otomatik-platform-derlemeleri)
- [Yerel HTTP API](#-yerel-http-api)
- [Proje yapısı](#-proje-yapısı)
- [Test ve geliştirme](#-test-ve-geliştirme)
- [Bilinen sınırlar](#-bilinen-sınırlar)
- [Sorun giderme](#-sorun-giderme)

## 🔒 Genel bakış

We Hate PDF, tarayıcı tabanlı modern bir arayüzü yerel Python servisiyle birleştiren
açık kaynaklı bir PDF araç kutusudur. Uygulama yalnızca `127.0.0.1` geri döngü
adresini dinler. Aynı ağdaki başka cihazlar uygulamaya erişemez ve belgeler uzak bir
sunucuya gönderilmez.

> [!IMPORTANT]
> Kaynak koddan ilk kurulum sırasında Python paketlerini indirmek için internet
> gerekir. Hazır çalıştırılabilir dosya kurulduktan sonra uygulama ve bütün PDF
> işlemleri çevrimdışı çalışır.

Uygulama başladığında uygun bir yerel port seçilir ve varsayılan tarayıcı otomatik
olarak açılır. `8000` numaralı port doluysa sıradaki uygun port denenir.

## ✨ Özellikler

| Araç | İşlev | Seçenekler | Çıktı |
|---|---|---|---|
| 🔗 **PDF birleştir** | Birden fazla PDF'i tek belgede toplar | Sürükle-bırak sıralama, yukarı/aşağı taşıma | `.pdf` |
| ✂️ **Akıllı böl** | PDF'i ayrı belgelere böler | Her sayfa, her N sayfa, belirli sayfalardan sonra, özel gruplar | `.zip` |
| 🗂️ **Sayfa düzenle** | Yeni bir sayfa akışı oluşturur | Silme, ekleme, sıralama, değiştirme, çoğaltma, farklı PDF'den sayfa alma | `.pdf` |
| 🗜️ **PDF sıkıştır** | Dosya boyutunu düşürür | Hafif, dengeli ve güçlü sıkıştırma | `.pdf` |
| 📝 **Word'e aktar** | PDF içeriğini DOCX'e dönüştürür | Görünümü koru veya düzenlenebilir içerik | `.docx` |
| 📊 **Excel'e aktar** | Tabloları çalışma sayfalarına çıkarır | Sayfa ve tablo bazlı XLSX üretimi | `.xlsx` |

### Arayüz ve güvenlik

- Masaüstü, tablet ve mobil ekranlara uyumlu modern çalışma alanı
- Fare ve dokunmatik ekran için sürükle-bırak desteği
- Klavye ile erişilebilir araç sekmeleri ve görünür odak durumları
- Dosya başına **100 MB** sınırı
- Birleştirmede en fazla **30**, sayfa düzenlemede en fazla **10** kaynak PDF
- Excel formül enjeksiyonuna karşı güvenli hücre çıktısı
- Harici font, CDN, analiz servisi veya telemetri bağımlılığı yok
- Belgeler için kalıcı sunucu depolaması yok

## 📦 Hazır sürümü indirme

Python veya terminal kullanmak istemeyenler işletim sistemine uygun paketi
[GitHub Releases](https://github.com/berksemerci/we-hate-pdf/releases) sayfasından
indirebilir.

| Platform | Paket | Mimari |
|---|---|---|
| 🪟 Windows 10/11 | `we-hate-pdf-windows-x86_64.exe` | x86_64 |
| 🍎 macOS | `we-hate-pdf-macos-arm64.tar.gz` | Apple Silicon |
| 🍎 macOS | `we-hate-pdf-macos-x86_64.tar.gz` | Intel |
| 🐧 Linux | `we-hate-pdf-linux-x86_64.tar.gz` | x86_64 |

Arşivi çıkardıktan sonra uygulamayı çalıştırın. Yerel servis başlatılır ve arayüz
varsayılan tarayıcıda açılır. Uygulamayı kapatmak için açılan terminal penceresini
kapatın veya `Ctrl+C` tuşlarına basın.

### Linux ve macOS çalıştırma izni

Arşiv izinleri korur. İşletim sistemi yine de çalıştırma izni isterse:

```bash
chmod +x we-hate-pdf-linux-x86_64
./we-hate-pdf-linux-x86_64
```

macOS için dosya adını indirdiğiniz mimariye göre değiştirin:

```bash
chmod +x we-hate-pdf-macos-arm64
./we-hate-pdf-macos-arm64
```

> [!NOTE]
> Paketler henüz kod imzalama sertifikasıyla imzalanmadığı için Windows SmartScreen
> veya macOS Gatekeeper ilk çalıştırmada onay isteyebilir.

## 🧰 Kaynak koddan kurulum

### Gereksinimler

- Python **3.11 veya üzeri**
- Git
- Önerilen paket yöneticisi: [`uv`](https://docs.astral.sh/uv/)
- Güncel bir masaüstü web tarayıcısı

### Seçenek A — `uv` ile önerilen kurulum

```bash
git clone https://github.com/berksemerci/we-hate-pdf.git
cd we-hate-pdf
uv sync --extra dev
uv run we-hate-pdf
```

`uv`, proje için `.venv` sanal ortamını oluşturur ve uyumlu bağımlılıkları yükler.

### Seçenek B — `pip` ile Linux/macOS

```bash
git clone https://github.com/berksemerci/we-hate-pdf.git
cd we-hate-pdf
python3 -m venv .venv
source .venv/bin/activate
python -m pip install --upgrade pip
python -m pip install -e .
we-hate-pdf
```

### Seçenek C — `pip` ile Windows PowerShell

```powershell
git clone https://github.com/berksemerci/we-hate-pdf.git
Set-Location we-hate-pdf
py -m venv .venv
.venv\Scripts\Activate.ps1
python -m pip install --upgrade pip
python -m pip install -e .
we-hate-pdf
```

PowerShell betik çalıştırmayı engelliyorsa yalnızca mevcut oturum için:

```powershell
Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass
```

## ▶️ Kullanım

Normal başlatma:

```bash
we-hate-pdf
```

`uv` ortamından başlatma:

```bash
uv run we-hate-pdf
```

Tarayıcıyı otomatik açmadan çalıştırma:

```bash
we-hate-pdf --no-browser
```

Belirli bir yerel portu tercih etme:

```bash
we-hate-pdf --port 8080
```

Sürüm bilgisi:

```bash
we-hate-pdf --version
```

| Seçenek | Açıklama |
|---|---|
| `--no-browser` | Servisi başlatır fakat tarayıcıyı otomatik açmaz |
| `--port PORT` | Başlangıç portunu belirler; doluysa uygun bir sonraki port seçilir |
| `--version` | Uygulama sürümünü yazdırır ve çıkar |

### Sayfa düzenleyici ifadesi

Arayüz bu ifadeyi otomatik oluşturur. API veya gelişmiş kullanımda sayfa sırası
`dosya:sayfalar` biçimindedir:

```text
1:1-3; 2:tümü; 1:7,5,5
```

Bu örnek sırasıyla:

1. Birinci dosyanın 1–3. sayfalarını,
2. ikinci dosyanın bütün sayfalarını,
3. birinci dosyanın 7, 5 ve tekrar 5. sayfasını ekler.

Aynı yöntemle sayfa çıkarabilir, yeniden sıralayabilir, çoğaltabilir veya başka bir
PDF'den istenen konuma sayfa ekleyebilirsiniz.

## 🛠️ Tek dosyalık uygulama derleme

PyInstaller çapraz derleme yapmaz. Windows çıktısı Windows'ta, macOS çıktısı
macOS'ta ve Linux çıktısı Linux'ta oluşturulmalıdır.

### `uv` ile eksiksiz derleme

```bash
uv sync --extra build --extra dev
uv run python scripts/generate_app_icons.py
uv run pytest
uv run pyinstaller --noconfirm --clean we-hate-pdf.spec
```

### `pip` ile eksiksiz derleme

Önce ilgili platformda sanal ortamı etkinleştirin, ardından:

```bash
python -m pip install -e ".[build,dev]"
python scripts/generate_app_icons.py
python -m pytest
pyinstaller --noconfirm --clean we-hate-pdf.spec
```

### Yerel derleme çıktıları

| Platform | Varsayılan çıktı |
|---|---|
| Windows | `dist/we-hate-pdf.exe` |
| macOS | `dist/we-hate-pdf` |
| Linux | `dist/we-hate-pdf` |

Derleme sonrası hızlı kontrol:

```bash
./dist/we-hate-pdf --version
```

Windows PowerShell karşılığı:

```powershell
.\dist\we-hate-pdf.exe --version
```

Oluşturulan dosya Python yorumlayıcısını, uygulama kodunu, PDF/Office
bağımlılıklarını ve statik arayüzü içerir. Hedef bilgisayarda Python veya paket
kurulumu gerekmez.

> [!TIP]
> PyInstaller sistem Python'ında, proje bağımlılıkları `.venv` içinde kuruluysa
> PyInstaller'ı da aynı sanal ortama kurun. Farklı Python ortamlarını karıştırmak
> eksik modül içeren paketlere yol açabilir.

## 🎨 Uygulama simgeleri

Ana tasarım kaynağı tarayıcı favicon'udur:

```text
src/we_hate_pdf/static/favicon.svg
```

Platform dosyaları aşağıdaki komutla yeniden üretilir:

```bash
python scripts/generate_app_icons.py
```

| Dosya | Kullanım |
|---|---|
| `assets/app-icon.ico` | Windows çalıştırılabilir dosya simgesi; 16–256 px arası 7 boyut |
| `assets/app-icon.icns` | macOS uygulama simgesi; 1024 px kaynak |
| `assets/app-icon.png` | Linux masaüstü/AppImage paketleri için 1024 px kaynak |
| `src/we_hate_pdf/static/favicon.svg` | Tarayıcı sekmesi favicon'u |

`we-hate-pdf.spec`, Windows ve macOS derlemelerinde doğru simgeyi platforma göre
otomatik seçer. Linux ELF dosya biçimi gömülü dosya simgesini desteklemez; Linux'ta
özel simge göstermek için `.desktop`, AppImage, Flatpak veya dağıtıma özel paketleme
gerekir.

## ⚙️ Otomatik platform derlemeleri

`.github/workflows/build-executables.yml` iş akışı aşağıdaki ortamlarda bağımsız
derlemeler oluşturur:

- Ubuntu 22.04 — Linux x86_64
- Windows — Windows x86_64
- macOS 14 — Apple Silicon
- macOS 15 Intel — Intel x86_64

İş akışı şu sırayı izler:

1. Python 3.12 ve `uv` ortamını hazırlar.
2. Uygulama, geliştirme ve derleme bağımlılıklarını kurar.
3. Test paketini çalıştırır.
4. ICO, ICNS ve PNG simgelerini üretir.
5. PyInstaller ile tek dosyalık çalıştırılabilir uygulamayı oluşturur.
6. `--version` smoke testini çalıştırır.
7. Platform çıktısını GitHub Actions artifact'i olarak yükler.

İş akışı `main` dalına gönderimde, `v*` sürüm etiketlerinde veya GitHub arayüzünden
elle çalıştırılabilir. `v*` etiketi kullanıldığında dört platform çıktısı otomatik
olarak GitHub Release'a eklenir.

Örnek sürüm yayımlama:

```bash
git tag v0.2.0
git push origin v0.2.0
```

## 🔌 Yerel HTTP API

API yalnızca uygulamanın çalıştığı bilgisayardaki `127.0.0.1` adresinden erişilebilir.
Etkileşimli Swagger/ReDoc arayüzleri çevrimdışı çalışma amacıyla kapalıdır. OpenAPI
şeması yerel olarak `/openapi.json` adresinde sunulur.

| Yöntem | Adres | Form alanları | Açıklama |
|---|---|---|---|
| `GET` | `/api/health` | — | Durum ve sürüm bilgisi |
| `POST` | `/api/page-count` | `file` | Sayfa sayısını döndürür |
| `POST` | `/api/merge` | `files` | PDF'leri yükleme sırasına göre birleştirir |
| `POST` | `/api/split` | `file`, `groups` | Sayfa gruplarını ZIP içinde döndürür |
| `POST` | `/api/organize` | `files`, `pages` | Yeni sayfa kompozisyonu oluşturur |
| `POST` | `/api/compress` | `file`, `level` | PDF'i `light`, `balanced` veya `strong` seviyesinde sıkıştırır |
| `POST` | `/api/convert/word` | `file`, `mode` | `fidelity` veya `editable` DOCX üretir |
| `POST` | `/api/convert/excel` | `file` | Tabloları XLSX çalışma sayfalarına aktarır |

Sağlık kontrolü:

```bash
curl http://127.0.0.1:8000/api/health
```

PDF birleştirme örneği:

```bash
curl -X POST http://127.0.0.1:8000/api/merge \
  -F "files=@birinci.pdf" \
  -F "files=@ikinci.pdf" \
  --output birlestirilmis.pdf
```

Dengeli sıkıştırma örneği:

```bash
curl -X POST http://127.0.0.1:8000/api/compress \
  -F "file=@belge.pdf" \
  -F "level=balanced" \
  --output sikistirilmis.pdf
```

## 🗃️ Proje yapısı

```text
we-hate-pdf/
├── .github/
│   └── workflows/
│       └── build-executables.yml   # Çoklu platform derleme ve release
├── assets/
│   ├── app-icon.ico                # Windows uygulama simgesi
│   ├── app-icon.icns               # macOS uygulama simgesi
│   └── app-icon.png                # Linux paketleme simgesi
├── scripts/
│   └── generate_app_icons.py       # Platform simgelerini üretir
├── src/we_hate_pdf/
│   ├── static/
│   │   ├── index.html              # Uygulama arayüzü
│   │   ├── style.css               # Responsive tasarım sistemi
│   │   ├── app.js                  # Arayüz ve sürükle-bırak davranışları
│   │   └── favicon.svg             # Tarayıcı favicon'u
│   ├── __main__.py                 # Yerel başlatıcı ve tarayıcı açılışı
│   ├── app.py                      # FastAPI uç noktaları
│   ├── conversion_service.py       # Word ve Excel dönüşümleri
│   ├── pdf_service.py              # Birleştirme, bölme, düzenleme, sıkıştırma
│   ├── ranges.py                   # Sayfa aralığı ayrıştırma
│   └── errors.py                   # Kullanıcıya güvenli hata iletimi
├── tests/                          # Birim ve servis testleri
├── pyproject.toml                  # Paket ve araç yapılandırması
├── we-hate-pdf.spec                # PyInstaller tek dosya tarifi
├── LICENSE
└── README.md
```

## 🧪 Test ve geliştirme

Geliştirme ortamını hazırlama:

```bash
uv sync --extra dev --extra build
```

Testleri çalıştırma:

```bash
uv run pytest
```

Import düzeni kontrolü:

```bash
uv run ruff check --select I src tests
```

JavaScript sözdizimi kontrolü:

```bash
node --check src/we_hate_pdf/static/app.js
```

### Temel teknoloji bileşenleri

| Katman | Teknoloji |
|---|---|
| Yerel web servisi | FastAPI, Uvicorn |
| PDF okuma/yazma | pypdf, pdfplumber |
| PDF sayfa görüntüleme | pypdfium2, Pillow |
| Word çıktısı | python-docx |
| Excel çıktısı | openpyxl |
| Masaüstü paketleme | PyInstaller |
| Test | pytest |

## ⚠️ Bilinen sınırlar

- Taranmış PDF'lerde henüz OCR uygulanmaz.
- Parola korumalı PDF'ler işlenmez.
- Karmaşık sütunlar, vektör çizimler ve iç içe tablolar birebir korunmayabilir.
- PDF içindeki mevcut metni yerinde düzenleme özelliği bulunmaz.
- Word ve Excel dönüşüm kalitesi kaynak PDF'in yapısına bağlıdır.
- Çok büyük veya yoğun görselli belgelerde işlem süresi ve bellek kullanımı artabilir.
- İmzasız çalıştırılabilir dosyalar işletim sistemi güvenlik uyarısı gösterebilir.

### Word dönüşüm modları

- **Görünümü koru (`fidelity`)**: Sayfaları yüksek çözünürlüklü görsel olarak
  yerleştirir. Görsel doğruluk yüksektir; metin doğrudan düzenlenemez.
- **Düzenlenebilir (`editable`)**: Metin, tablo ve görselleri ayrı öğelere çıkarır.
  İçerik düzenlenebilir; karmaşık yerleşimlerde farklılık oluşabilir.

### Excel dönüşümü

Algılanan tablolar ayrı çalışma sayfalarına yazılır. Tablo algılanmayan sayfalarda
çıkarılabilen metin satırları kullanılır. Taranmış görüntüler OCR olmadığı için veri
tablosuna dönüştürülmez.

## 🩺 Sorun giderme

<details>
<summary><strong>Uygulama açılıyor fakat tarayıcı gelmiyor</strong></summary>

Terminalde gösterilen `http://127.0.0.1:PORT` adresini tarayıcıya elle yazın veya:

```bash
we-hate-pdf --no-browser
```

komutuyla servis adresini kontrol edin.
</details>

<details>
<summary><strong>Linux/macOS “Permission denied” hatası veriyor</strong></summary>

```bash
chmod +x we-hate-pdf
./we-hate-pdf
```
</details>

<details>
<summary><strong>8000 numaralı port kullanımda</strong></summary>

Uygulama `8000–8019` aralığında uygun portu otomatik arar. İsterseniz başlangıç
portunu değiştirebilirsiniz:

```bash
we-hate-pdf --port 9000
```
</details>

<details>
<summary><strong>Windows veya macOS güvenlik uyarısı gösteriyor</strong></summary>

Paketler henüz kod imzalama sertifikasına sahip değildir. Dosyayı yalnızca resmi
GitHub Releases sayfasından indirdiğinizi ve sürümle yayımlanan SHA-256 değerini
doğruladığınızı kontrol edin.
</details>

<details>
<summary><strong>Linux dosyasında özel uygulama simgesi görünmüyor</strong></summary>

Ham ELF çalıştırılabilir dosyaları Windows `.exe` dosyaları gibi gömülü simge
taşımaz. `assets/app-icon.png`, `.desktop`, AppImage, Flatpak veya dağıtıma özel
paket üretiminde kullanılmak üzere sağlanır.
</details>

## 🗺️ Yol haritası

- [ ] OCR ile taranmış belge desteği
- [ ] Sayfa küçük resimleri ve görsel önizleme
- [ ] Döndürme, filigran ve sayfa numarası araçları
- [ ] Parola ekleme ve kaldırma
- [ ] İmzalı Windows ve macOS paketleri
- [ ] AppImage/Flatpak tabanlı Linux masaüstü paketi
- [ ] Çoklu dil desteği

## 🤝 Katkıda bulunma

1. Depoyu fork edin.
2. Değişiklik için ayrı bir dal oluşturun.
3. Testleri çalıştırın.
4. Açıklayıcı bir pull request gönderin.

Büyük değişikliklerde uygulamaya başlamadan önce yaklaşımı bir issue üzerinden
netleştirmeniz önerilir.

## 📄 Lisans

We Hate PDF, [MIT Lisansı](LICENSE) ile yayımlanır. Projeyi kullanabilir,
değiştirebilir ve lisans koşullarına uyarak dağıtabilirsiniz.

---

<div align="center">
  <strong>WE HATE <span style="color:#ff513e">PDF</span></strong><br />
  <sub>Made for people who have better things to do.</sub>
</div>
