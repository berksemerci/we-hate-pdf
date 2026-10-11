<div align="center">

# WE HATE PDF

### PDF işi uzamasın.

PDF dosyalarını bir sunucuya göndermeden birleştiren, bölen, düzenleyen ve
Word/Excel formatına aktaran ücretsiz, açık kaynaklı araç kutusu.

[![Python](https://img.shields.io/badge/Python-3.11%2B-171714?style=flat-square&logo=python&logoColor=white)](https://www.python.org/)
[![FastAPI](https://img.shields.io/badge/FastAPI-local--first-171714?style=flat-square&logo=fastapi&logoColor=white)](https://fastapi.tiangolo.com/)
[![License: MIT](https://img.shields.io/badge/License-MIT-ec3f2f?style=flat-square)](LICENSE)

**Üyelik yok · Bulut yok · Dosya takibi yok**

</div>

---

## Neden We Hate PDF?

Çevrimiçi PDF servisleri çoğu zaman belgelerinizi uzak bir sunucuya yüklemenizi,
hesap açmanızı veya ücretli bir pakete geçmenizi ister. We Hate PDF kendi
bilgisayarınızda çalışır. Tarayıcı yalnızca yerel Python sunucusuyla iletişim
kurar; işlenen belgeler cihazınızdan ayrılmaz.

## Özellikler

| Araç | Ne yapar? | Çıktı |
|---|---|---|
| **Birleştir** | Birden fazla PDF'i seçilen sırayla tek dosyada toplar | `.pdf` |
| **Böl** | Belirtilen sayfa gruplarını ayrı belgelere ayırır | `.zip` |
| **Sayfalar** | Sayfa siler, sıralar, çoğaltır ve başka PDF'den sayfa ekler | `.pdf` |
| **Word'e aktar** | Okunabilir metni sayfa sınırlarını koruyarak çıkarır | `.docx` |
| **Excel'e aktar** | Algılanan tabloları ayrı çalışma sayfalarına aktarır | `.xlsx` |

- Sürükle-bırak destekli, mobil uyumlu arayüz
- Belgelenmiş HTTP API
- Dosya başına 100 MB sınırı
- Parola korumalı belgeler için güvenli hata mesajları
- Formül enjeksiyonuna karşı güvenli Excel çıktısı

## Hızlı başlangıç

Python **3.11 veya daha yeni** bir sürüm gerekir.

### `uv` ile

```bash
git clone https://github.com/berksemerci/we-hate-pdf.git
cd we-hate-pdf
uv sync --extra dev
uv run we-hate-pdf
```

### `pip` ile

```bash
python -m venv .venv
source .venv/bin/activate
pip install -e .
we-hate-pdf
```

Windows'ta sanal ortamı etkinleştirmek için:

```powershell
.venv\Scripts\activate
```

Uygulama açıldıktan sonra tarayıcıdan **http://127.0.0.1:8000** adresine
gidin. Etkileşimli API belgeleri **http://127.0.0.1:8000/api/docs** altında
sunulur.

> İlk kurulum bağımlılıkları PyPI'dan indirmek için internet bağlantısı ister.
> Uygulama çalışırken PDF belgeleriniz için internet bağlantısı kullanılmaz.

## Sayfa düzenleyici

Sayfa sırası `dosya:sayfalar` biçimiyle tanımlanır. Birden fazla bölüm noktalı
virgülle ayrılır:

```text
1:1-3; 2:tümü; 1:7,5,5
```

Bu ifade sırasıyla:

1. Birinci dosyanın 1–3. sayfalarını,
2. ikinci dosyanın bütün sayfalarını,
3. birinci dosyanın 7, 5 ve tekrar 5. sayfasını ekler.

Bu yöntemle tek işlemde sayfa silebilir, sıralayabilir, çoğaltabilir veya başka
bir PDF'den istediğiniz konuma sayfa ekleyebilirsiniz.

## API

| Yöntem | Adres | Açıklama |
|---|---|---|
| `GET` | `/api/health` | Uygulama ve sürüm bilgisi |
| `POST` | `/api/page-count` | PDF sayfa sayısı |
| `POST` | `/api/merge` | PDF birleştirme |
| `POST` | `/api/split` | PDF bölme |
| `POST` | `/api/organize` | Sayfa kompozisyonu |
| `POST` | `/api/convert/word` | Word dönüşümü |
| `POST` | `/api/convert/excel` | Excel dönüşümü |

## Proje yapısı

```text
we-hate-pdf/
├── src/we_hate_pdf/
│   ├── static/                 # Tarayıcı arayüzü
│   ├── app.py                  # FastAPI uç noktaları
│   ├── pdf_service.py          # PDF işlemleri
│   ├── conversion_service.py   # Word ve Excel dönüşümleri
│   └── ranges.py               # Sayfa aralığı ayrıştırıcısı
├── tests/                      # Birim ve entegrasyon testleri
├── pyproject.toml
└── LICENSE
```

## Geliştirme

```bash
uv sync --extra dev
uv run pytest
uv run ruff check .
```

Projede biçimlendirme ve kontrol kuralları `pyproject.toml` içinde tutulur.

## Bilinen sınırlar

PDF sabit yerleşimli bir formattır; Word ve Excel dönüşüm kalitesi kaynak
belgenin yapısına bağlıdır. Metin tabanlı belgeler en iyi sonucu verir.

- Taranmış belgeler için henüz OCR uygulanmaz.
- Karmaşık sütunlar, çizimler ve iç içe tablolar birebir korunmayabilir.
- Parola korumalı PDF'ler henüz işlenmez.
- Var olan PDF metnini yerinde değiştirme özelliği henüz yoktur.

## Yol haritası

- [ ] OCR ile taranmış belge desteği
- [ ] Görsel sayfa önizlemeleri
- [ ] Döndürme ve filigran araçları
- [ ] Parola ekleme ve kaldırma
- [ ] Masaüstü uygulama paketi
- [ ] Çoklu dil desteği

## Katkıda bulunma

Hata bildirimleri, fikirler ve pull request'ler memnuniyetle karşılanır. Büyük
bir değişikliğe başlamadan önce yaklaşımı netleştirmek için issue açmanız
önerilir.

## Lisans

We Hate PDF, [MIT Lisansı](LICENSE) ile yayımlanır. Kodu kullanabilir,
değiştirebilir ve kendi projelerinize dahil edebilirsiniz.

---

<div align="center">
  <sub>Made for people who have better things to do.</sub>
</div>
