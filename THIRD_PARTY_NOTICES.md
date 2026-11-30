# Third-Party Notices

We Hate PDF is released under the [MIT License](LICENSE). The installable packages also contain
third-party software, each distributed under its own license.

## Where to find the full license texts

The exact list of components — with versions, bundled file names and the complete license texts —
is generated automatically for every platform package by `scripts/build.py`
(`src/we_hate_pdf/third_party.py`). The release workflow fails if any bundled component has no
known license. You can read it:

- **In the app:** sidebar ⓘ → *About and licenses* → *Open source licenses*
- **On the release page:** `WeHatePDF-<version>-<platform>-THIRD_PARTY_NOTICES.txt`
- **Inside the package:** `we_hate_pdf/third_party/THIRD_PARTY_NOTICES.txt`

Standard license texts (Apache-2.0, BSD, MIT, LGPL, GPL, …) come from the
[SPDX License List](https://spdx.org/licenses/) and are stored in
[`src/we_hate_pdf/licenses/`](src/we_hate_pdf/licenses/).

## Overview

### All platforms

| Component | License |
|---|---|
| Python runtime (incl. OpenSSL, libffi, zlib, expat) | PSF-2.0 (+ bundled library licenses) |
| PyInstaller bootloader | GPL-2.0-or-later WITH Bootloader-exception |
| PDFium via pypdfium2 (incl. its third-party code) | BSD-3-Clause, Apache-2.0 and dependency licenses |
| Tesseract OCR | Apache-2.0 |
| Leptonica | BSD-2-Clause |
| Tesseract image/compression libraries: libjpeg-turbo, libpng, LibTIFF, libwebp, GIFLIB, OpenJPEG, LERC, zlib, Zstandard, XZ, LZ4, bzip2, Brotli, libarchive, libb2, libdeflate | BSD-style, MIT, Zlib, IJG, libpng, libtiff, 0BSD, CC0-1.0 |
| FastAPI, Starlette, Uvicorn, Pydantic, AnyIO, h11, websockets, httptools, watchfiles | MIT / BSD-3-Clause |
| pypdf, pdfplumber, pdfminer.six | BSD-3-Clause / MIT |
| Pillow | MIT-CMU (+ bundled library licenses) |
| ReportLab | BSD-style (ReportLab license) |
| python-docx, openpyxl, lxml | MIT / BSD-3-Clause |
| cryptography | Apache-2.0 OR BSD-3-Clause |
| pywebview, bottle, proxy_tools | BSD-3-Clause / MIT |

### Windows

| Component | License |
|---|---|
| pythonnet, clr_loader | MIT |
| Microsoft Edge WebView2 SDK (loader and .NET interop) | BSD-3-Clause |
| Microsoft Visual C++ Runtime / Universal CRT | Microsoft redistributable license |
| OCR engine extras from the MSYS2/MinGW build: curl, libssh2, libpsl, Expat, winpthreads | curl, BSD-3-Clause, MIT |
| GCC runtime libraries (libgcc, libstdc++) | GPL-3.0-or-later WITH GCC Runtime Library Exception |
| GNU libiconv, gettext runtime (libintl) | LGPL-2.1-or-later |
| GNU Libidn2, GNU libunistring | LGPL-3.0-or-later |
| JBIG-KIT | GPL-2.0-or-later |

### macOS

| Component | License |
|---|---|
| PyObjC | MIT |
| Homebrew-built OCR libraries | license files copied from each Homebrew package |

### Linux

| Component | License |
|---|---|
| Qt 6 / Qt for Python (PySide6, Shiboken6), incl. Qt WebEngine (Chromium) | LGPL-3.0-only |
| QtPy | MIT |
| Ubuntu-built OCR libraries | `copyright` file of each Debian/Ubuntu package |

## LGPL and GPL components

Libraries under the GNU LGPL or GPL (Qt on Linux; libiconv, libintl, libidn2, libunistring,
JBIG-KIT and the GCC runtime on Windows; and any reported in the Linux/macOS package notices) are
shipped **unmodified, as separate shared libraries** that you may replace with your own builds.
We Hate PDF does not link GPL code into its own program: the OCR engine runs as a separate
`tesseract` process.

Their source code is available from the upstream projects listed in the package notices — for Qt:
<https://download.qt.io/official_releases/qt/> and
<https://download.qt.io/official_releases/QtForPython/>. On request we will also provide the
complete corresponding source code of these components for at least three years after each
release: open an issue at <https://github.com/berksemerci/we-hate-pdf/issues>.

## Trademarks

“PDF” is used descriptively as the name of the ISO 32000 document format. Other product names
are trademarks of their respective owners. We Hate PDF is not affiliated with Adobe Inc.
