<div align="center">
  <img src="src/we_hate_pdf/static/favicon.svg" width="96" height="96" alt="We Hate PDF app icon" />

  <h1>We Hate PDF</h1>
  <p><strong>PDF chores, done fast.</strong></p>
  <p>
    Merge, split, reorder, compress, stamp, OCR and convert PDFs to Word, Excel and images,
    without your files ever leaving your computer. A native desktop app for Windows, macOS and Linux.
  </p>

  <p>
    <a href="https://github.com/berksemerci/we-hate-pdf/releases/latest"><img src="https://img.shields.io/github/v/release/berksemerci/we-hate-pdf?style=flat-square&amp;color=ff513e" alt="Latest release" /></a>
    <a href="https://github.com/berksemerci/we-hate-pdf/actions/workflows/build-executables.yml"><img src="https://github.com/berksemerci/we-hate-pdf/actions/workflows/build-executables.yml/badge.svg" alt="Build status" /></a>
    <img src="https://img.shields.io/badge/platform-Windows%20%7C%20macOS%20%7C%20Linux-171714?style=flat-square" alt="Windows, macOS, Linux" />
    <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-171714?style=flat-square" alt="MIT License" /></a>
    <a href="https://buymeacoffee.com/berksemerci"><img src="https://img.shields.io/badge/Buy%20me%20a%20coffee-support-ffdd00?style=flat-square&amp;logo=buymeacoffee&amp;logoColor=black" alt="Buy me a coffee" /></a>
  </p>

  <p><strong>No sign-up · No cloud · No telemetry · Works fully offline</strong></p>

  <img src="docs/screenshots/merge.png" width="900" alt="We Hate PDF merging three PDFs, with the tool list in the sidebar" />
</div>

---

## 📸 Screenshots

<table>
  <tr>
    <td width="50%"><img src="docs/screenshots/organize.png" alt="Organize pages: page thumbnails from two PDFs and the new document with a rotated page" /><p align="center"><b>Organize pages</b> · thumbnails, rotate, duplicate, reorder</p></td>
    <td width="50%"><img src="docs/screenshots/split.png" alt="Split a PDF: split rules and the output plan" /><p align="center"><b>Split</b> · every page, every N pages, cut points or custom groups</p></td>
  </tr>
  <tr>
    <td><img src="docs/screenshots/stamp.png" alt="Page numbers and a CONFIDENTIAL watermark with colour, opacity, size and angle controls" /><p align="center"><b>Page numbers &amp; watermark</b></p></td>
    <td><img src="docs/screenshots/convert.png" alt="PDF to Word with the Keep layout and Editable content options" /><p align="center"><b>PDF → Word</b> · keep the layout or get editable content</p></td>
  </tr>
  <tr>
    <td><img src="docs/screenshots/images.png" alt="PDF to images with PNG or JPG format and 72, 150 or 300 DPI" /><p align="center"><b>PDF → Images</b> · PNG or JPG at 72–300 DPI</p></td>
    <td><img src="docs/screenshots/dark.png" alt="The merge screen in dark theme" /><p align="center"><b>Dark theme</b> · light, dark or follow the system</p></td>
  </tr>
</table>

## ✨ Features

| Tool | What it does |
|---|---|
| **Merge** | Combine several PDFs into one, ordered by drag and drop (up to 30 files). |
| **Split** | Split every page, every N pages, after chosen pages, or into custom groups. Results are saved as a ZIP. |
| **Organize pages** | Visual editor with page thumbnails: delete, **rotate**, duplicate, reorder, replace pages, and insert pages from other PDFs (up to 10 sources). |
| **Compress** | Resample images at light / balanced / strong levels. Text and structure are kept, and the file never gets bigger. |
| **Page numbers & watermark** | Page numbers with a choice of position, format (`1`, `1 / 10`, `Page 1`…) and start number; a text watermark with adjustable colour, opacity, size and angle. Full Unicode support. |
| **Document info** | Edit title, author, subject, keywords and creator. |
| **PDF → Word** | Produce a DOCX that either *keeps the layout* (exact page images) or contains *editable* text, tables and images. |
| **PDF → Excel** | Extract detected tables into separate, formatted worksheets. |
| **PDF → Images** | Export pages as PNG or JPG at 72/150/300 DPI; multiple pages are saved as a ZIP. |
| **Images → PDF** | Turn JPG, PNG, WebP, TIFF… images into one ordered PDF with fit-to-image, A4 or Letter pages, orientation and margins. JPEGs are embedded without recompression. |
| **Text recognition (OCR)** | Add an invisible text layer to scanned PDFs so they can be searched and copied; the look doesn't change. Uses the built-in Tesseract OCR engine (English + Turkish). |

**Desktop experience**

- Native window built on the operating system's web engine (Windows: WebView2, macOS: WebKit, Linux: Qt WebEngine)
- Results are saved through the system **Save As** dialog, followed by *Show in folder* / *Open*
- Page thumbnails, light / dark / system theme, drop files anywhere in the window
- Smart output names: `Report.pdf` → `Report-merged.pdf`, `Report.docx` …
- "Open with" support: `we-hate-pdf file.pdf` or the Linux desktop entry loads files straight away
- **English and Turkish interface** (TR/EN switch in the sidebar); error messages and output file names follow the selected language
- **Update notifications:** when a new version is released, a download link appears in the sidebar

**Keyboard shortcuts**

| Shortcut | Action |
|---|---|
| `Ctrl/⌘ + O` | Choose files |
| `Ctrl/⌘ + Enter` | Run the selected tool |
| `Ctrl/⌘ + 1…9` | Switch between tools |
| `Esc` | Leave page-replace mode |

**Privacy and security**

- The back end listens on `127.0.0.1` only; other devices on the network cannot reach it
- `Host` header validation protects against DNS-rebinding attacks
- Documents are kept in memory and are gone when the app closes; OCR's temporary page images are
  deleted as soon as it finishes
- Excel output is protected against formula injection
- No external fonts, CDNs, analytics or telemetry
- The only network request is the optional update check: it reads the latest version number from
  GitHub and sends no documents or personal data. Turn it off with *Check for updates* in the sidebar.
  Details: [Privacy Policy](PRIVACY.md)
- Every package ships the licenses of all bundled third-party software
  ([THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md)); they are also shown in the app under
  **About → Open source licenses**

## 📦 Download and install

Ready-to-use packages are on the [GitHub Releases](https://github.com/berksemerci/we-hate-pdf/releases/latest)
page. Python is not required.

| Platform | File | Notes |
|---|---|---|
| 🪟 Windows 10/11 (x64) | `WeHatePDF-<version>-windows-x64-setup.exe` | Installer; no admin rights needed |
| 🪟 Windows (portable) | `WeHatePDF-<version>-windows-x64-portable.zip` | No installation |
| 🍎 macOS 11+ Apple Silicon | `WeHatePDF-<version>-macos-arm64.dmg` | M1–M4 |
| 🍎 macOS 11+ Intel | `WeHatePDF-<version>-macos-x86_64.dmg` | Intel Macs |
| 🐧 Linux x86_64 | `WeHatePDF-<version>-linux-x86_64.AppImage` | Runs on most distributions |
| 🐧 Linux x86_64 | `WeHatePDF-<version>-linux-x86_64.tar.gz` | Run from the extracted folder |

Every release includes a `SHA256SUMS.txt` file.

### Windows

Run the installer. While packages are unsigned, SmartScreen may show *"Windows protected your PC"*:
choose **More info → Run anyway**. The app uses the Microsoft Edge WebView2 runtime that ships with
Windows 10/11; if it is missing, the installer offers the download page.

### Text recognition (OCR)

The Tesseract OCR engine and its English + Turkish language data are **included in every package**
(Windows, macOS, Linux), so there is nothing extra to install.

Only when running from source (`uv run we-hate-pdf`) does Tesseract need to be installed on the system:

```bash
winget install UB-Mannheim.TesseractOCR                   # Windows
brew install tesseract tesseract-lang                     # macOS
sudo apt install tesseract-ocr tesseract-ocr-tur          # Ubuntu / Debian
```

To use a different Tesseract binary, set the `WHP_TESSERACT=/path/to/tesseract` environment variable.

### macOS

Open the `.dmg` and drag **We Hate PDF** into *Applications*. For builds that are not notarized,
right-click the app and choose **Open** the first time, or run:

```bash
xattr -dr com.apple.quarantine "/Applications/We Hate PDF.app"
```

### Linux

```bash
chmod +x WeHatePDF-*-linux-x86_64.AppImage
./WeHatePDF-*-linux-x86_64.AppImage
```

AppImages need FUSE 2 (Ubuntu 22.04+: `sudo apt install libfuse2`). Without FUSE, run it with the
`APPIMAGE_EXTRACT_AND_RUN=1` environment variable.

## 🧰 Running from source

Requirements: Python **3.11+**; the recommended package manager is [`uv`](https://docs.astral.sh/uv/).

```bash
git clone https://github.com/berksemerci/we-hate-pdf.git
cd we-hate-pdf
uv sync --extra dev
uv run we-hate-pdf
```

With `pip`:

```bash
python -m venv .venv
source .venv/bin/activate          # Windows: .venv\Scripts\Activate.ps1
python -m pip install -e ".[dev]"
we-hate-pdf
```

| Command | Description |
|---|---|
| `we-hate-pdf` | Opens the desktop window (falls back to the browser if no webview is available) |
| `we-hate-pdf a.pdf b.pdf` | Loads files on start-up |
| `we-hate-pdf --browser` | Opens in the default browser |
| `we-hate-pdf --no-browser` | Starts the local API only |
| `we-hate-pdf --port 9000` | Preferred port (the next free one is used if it is taken) |
| `we-hate-pdf --version` | Prints the version |

## 🛠️ Building and packaging

PyInstaller does not cross-compile, so each package is built on its own operating system. One
command builds the app and that platform's installer:

```bash
uv sync --extra build
uv run python scripts/build.py
```

| Platform | Extra tools | Output (`dist/`) |
|---|---|---|
| Windows | [Inno Setup 6](https://jrsoftware.org/isdl.php) (portable ZIP only without it), Tesseract built with vcpkg (see below) | `*-setup.exe`, `*-portable.zip` |
| macOS | Xcode command line tools, `brew install tesseract dylibbundler` | `*.dmg` |
| Linux | `appimagetool` (downloaded automatically), `libfuse2`, Tesseract built with vcpkg | `*.AppImage`, `*.tar.gz` |

On Windows and Linux, build Tesseract without its optional curl/libarchive features (so no GPL/LGPL
libraries end up in the package) and point the build at it:

```bash
vcpkg install "tesseract[core]" --triplet whp-x64-windows --overlay-triplets packaging/vcpkg/triplets   # or whp-x64-linux
export VCPKG_INSTALLED_DIR=<vcpkg>/installed/whp-x64-windows
export TESSERACT_EXE=$VCPKG_INSTALLED_DIR/tools/tesseract/tesseract.exe
```

The build script copies Tesseract into the package together with only the libraries it needs and
the `eng`/`tur`/`osd` language data, then checks that the copy runs on its own. It also generates
the third-party license notices; in CI the build fails on any unlicensed or copyleft component. Use
`--no-tesseract` to build without OCR, and `--skip-package` to produce only the PyInstaller folder.

## 🚀 Releasing

`.github/workflows/build-executables.yml` runs the tests on three operating systems for every push
and pull request, then builds and smoke-tests the Windows x64, macOS Apple Silicon, macOS Intel and
Linux x86_64 packages. The smoke tests remove the system Tesseract to prove each package uses its
own OCR engine. Pushing a `v*` tag publishes all packages and `SHA256SUMS.txt` as a GitHub Release:

```bash
# bump __version__ in src/we_hate_pdf/__init__.py first
git tag v1.2.0
git push origin v1.2.0
```

### Code signing (optional)

Unsigned packages work, but Windows SmartScreen and macOS Gatekeeper show a warning on first launch.
Signing is already wired up: as soon as you add the certificates under **Settings → Secrets and
variables → Actions**, the workflow signs the packages automatically. Without secrets, macOS packages
are ad-hoc signed and Windows packages are unsigned.

**Windows (Authenticode)** — requires a code-signing certificate (OV/EV):

| Secret | Contents |
|---|---|
| `WINDOWS_CERTIFICATE` | Base64-encoded `.pfx` (`[Convert]::ToBase64String([IO.File]::ReadAllBytes("cert.pfx"))`) |
| `WINDOWS_CERTIFICATE_PASSWORD` | `.pfx` password |

The app `.exe` and the installer are signed with `signtool` (SHA-256, timestamped). To sign locally,
run `scripts/build.py` with the `WINDOWS_CERTIFICATE_PFX` (file path) and
`WINDOWS_CERTIFICATE_PASSWORD` environment variables.

**macOS (Developer ID + notarization)** — requires an Apple Developer Program membership:

| Secret | Contents |
|---|---|
| `MACOS_CERTIFICATE` | Base64-encoded *Developer ID Application* `.p12` certificate |
| `MACOS_CERTIFICATE_PASSWORD` | `.p12` password |
| `MACOS_CODESIGN_IDENTITY` | e.g. `Developer ID Application: Your Name (TEAMID)` |
| `APPLE_ID`, `APPLE_TEAM_ID`, `APPLE_APP_PASSWORD` | Apple account and app-specific password for notarization |

## 🔌 Local HTTP API

The interface talks to the same local API, which is reachable on `127.0.0.1` only. The OpenAPI
schema is served at `/openapi.json`. Send `X-Lang: en` to get error messages and file names in
English (Turkish is the default).

| Method | Path | Form fields | Description |
|---|---|---|---|
| `GET` | `/api/health` | — | Status, version and mode |
| `POST` | `/api/documents` | `file` | Keeps a PDF in memory for previews; returns its id, page count and metadata |
| `GET` | `/api/documents/{id}/pages/{n}/thumbnail?width=` | — | Page thumbnail (JPEG) |
| `DELETE` | `/api/documents/{id}` | — | Drops a preview document from memory |
| `POST` | `/api/page-count` | `file` | Page count |
| `POST` | `/api/merge` | `files` | Merges PDFs in upload order |
| `POST` | `/api/split` | `file`, `groups` | Returns groups such as `1-3; 4,6; 5` in a ZIP |
| `POST` | `/api/organize` | `files`, `pages` | New PDF from `1:1-3; 2:all; 1:7@90` (`@90/180/270` rotates) |
| `POST` | `/api/compress` | `file`, `level` | `light`, `balanced`, `strong` |
| `POST` | `/api/stamp` | `file`, `page_numbers`, `watermark`, … | Page numbers and watermark |
| `POST` | `/api/metadata` | `file`, `title`, `author`, `subject`, `keywords`, `creator` | Writes document info |
| `POST` | `/api/convert/word` | `file`, `mode` | `fidelity` or `editable` DOCX |
| `POST` | `/api/convert/excel` | `file` | Tables to XLSX |
| `POST` | `/api/convert/images` | `file`, `format`, `dpi`, `pages` | Pages as PNG/JPG (ZIP for several pages) |
| `POST` | `/api/images-to-pdf` | `files`, `page_size`, `orientation`, `margin` | PDF from images |
| `POST` | `/api/ocr` | `file`, `languages`, `mode` | Searchable PDF (`tur+eng`, `skip-text`/`all`) |
| `GET` | `/api/ocr/status` | — | Tesseract status and installed languages |
| `GET` | `/api/update-check` | — | Compares with the latest GitHub release |

```bash
we-hate-pdf --no-browser --port 8000 &
curl -X POST http://127.0.0.1:8000/api/merge \
  -F "files=@first.pdf" -F "files=@second.pdf" -o merged.pdf
```

## 🗃️ Project layout

```text
we-hate-pdf/
├── .github/workflows/build-executables.yml  # Tests, 4 platform builds, releases
├── assets/                                  # App icons (ICO, ICNS, PNG)
├── docs/screenshots/                        # README screenshots
├── packaging/
│   ├── windows/installer.iss                # Inno Setup installer
│   └── linux/                               # AppImage AppRun and .desktop entry
├── scripts/
│   ├── build.py                             # Per-platform build + packaging
│   ├── launcher.py                          # PyInstaller entry point
│   └── generate_app_icons.py                # Generates icons from the favicon design
├── src/we_hate_pdf/
│   ├── static/                              # Interface (HTML, CSS, JS, translations)
│   ├── __main__.py                          # Command line and start-up modes
│   ├── desktop.py                           # Native window and save-dialog bridge
│   ├── app.py                               # FastAPI endpoints
│   ├── pdf_service.py                       # Merge, split, organize, compress
│   ├── conversion_service.py                # Word and Excel conversion
│   ├── tools_service.py                     # Numbers, watermark, metadata, image conversion
│   ├── ocr.py                               # Searchable PDFs with Tesseract
│   ├── preview.py                           # Page thumbnails (PDFium)
│   ├── updates.py                           # GitHub release check
│   ├── i18n.py                              # English API messages
│   ├── fonts.py                             # Unicode font lookup for stamps
│   ├── store.py                             # Size-limited in-memory store
│   ├── ranges.py                            # Page range parsing
│   └── errors.py                            # User-safe error type
├── tests/
├── pyproject.toml
└── we-hate-pdf.spec                         # PyInstaller recipe (Windows/macOS/Linux)
```

## 🧪 Development

```bash
uv sync --extra dev
uv run pytest                      # tests
uv run ruff check src tests scripts
node --check src/we_hate_pdf/static/app.js
uv run we-hate-pdf --browser       # inspect the UI with browser dev tools
```

| Layer | Technology |
|---|---|
| Desktop window | pywebview (WebView2 / WebKit / Qt WebEngine) |
| Local API | FastAPI, Uvicorn |
| PDF reading/writing | pypdf, pdfplumber |
| Page rendering | pypdfium2, Pillow |
| Numbers, watermark, images → PDF | ReportLab |
| Text recognition | Tesseract OCR (Apache 2.0, bundled) |
| Word / Excel | python-docx, openpyxl |
| Packaging | PyInstaller, Inno Setup, hdiutil, appimagetool |

## ⚠️ Known limitations

- Word and Excel conversion don't run OCR themselves: pages without a text layer become images.
  Run **Text recognition (OCR)** first for scanned documents.
- Password-protected PDFs are not supported yet.
- Complex columns, vector drawings and nested tables may not be reproduced exactly in editable conversions.
- Unsigned packages show an operating-system warning on first launch.

## 🗺️ Roadmap

- [x] Native desktop window and installers
- [x] Page thumbnails and visual page editor
- [x] Dark theme
- [x] OCR for scanned documents, bundled in every package
- [x] Page rotation, watermark and page numbers
- [x] PDF ⇄ image conversion and document info editing
- [x] Update notifications
- [x] English interface
- [ ] Add and remove passwords

## ☕ Support the project

We Hate PDF is free and will stay free, with no ads and no tracking. If it saves you time, you can
support its development with a coffee:

<a href="https://buymeacoffee.com/berksemerci"><img src="https://img.shields.io/badge/Buy%20me%20a%20coffee-berksemerci-ffdd00?style=for-the-badge&amp;logo=buymeacoffee&amp;logoColor=black" alt="Buy me a coffee" /></a>

The same link is in the app's sidebar under *Support the project*.

## 🤝 Contributing

1. Fork the repository and create a branch.
2. Make sure `uv run pytest` and `uv run ruff check src tests scripts` pass.
3. Open a pull request with a clear description.

## 📄 License

[MIT](LICENSE). Linux packages include Qt for Python (PySide6), licensed under the LGPL.
