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
| Image libraries used by Leptonica: libjpeg-turbo, libpng, LibTIFF, libwebp, GIFLIB, OpenJPEG, zlib | BSD-style, MIT, Zlib, IJG, libpng, libtiff |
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

The Windows OCR engine is built from source with [vcpkg](https://vcpkg.io/) as a single static
`tesseract.exe` (`tesseract[core]`, without the optional curl and libarchive features).

### macOS

| Component | License |
|---|---|
| PyObjC | MIT |
| Homebrew-built OCR engine and libraries (Tesseract, Leptonica, image and compression libraries) | license files copied from each Homebrew package; all permissive |

### Linux

| Component | License |
|---|---|
| Qt 6 / Qt for Python (PySide6, Shiboken6), incl. Qt WebEngine (Chromium) | LGPL-3.0-only |
| QtPy | MIT |
| GCC runtime (libstdc++, libgcc) | GPL-3.0-or-later WITH GCC Runtime Library Exception |

The Linux OCR engine is built from source with vcpkg, statically linked like on Windows.

## LGPL and GPL components

The **Windows and macOS packages contain no GPL or LGPL libraries.** The release workflow enforces
this: a build fails if a copyleft component appears (the GCC runtime and PyInstaller bootloader
are covered by their exceptions).

The **Linux package** uses Qt 6 / Qt for Python under the **LGPL-3.0**. Qt is shipped unmodified,
as separate shared libraries that you may replace with your own builds (extract the AppImage with
`--appimage-extract`). The package notices name the exact Qt version and link to its official
source code, e.g. `https://download.qt.io/official_releases/qt/<major.minor>/<version>/single/` and
`https://download.qt.io/official_releases/QtForPython/pyside6/PySide6-<version>-src/`.
For questions, open an issue at <https://github.com/berksemerci/we-hate-pdf/issues>.

## Trademarks

“PDF” is used descriptively as the name of the ISO 32000 document format. Other product names
are trademarks of their respective owners. We Hate PDF is not affiliated with Adobe Inc.
