from fastapi.testclient import TestClient

from we_hate_pdf import third_party
from we_hate_pdf.app import app

WINDOWS_TESSERACT_LIBS = [
    "libLerc.dll", "libarchive-13.dll", "libb2-1.dll", "libbrotlicommon.dll",
    "libbrotlidec.dll", "libbz2-1.dll", "libcurl-4.dll", "libdeflate.dll", "libexpat-1.dll",
    "libgcc_s_seh-1.dll", "libgif-7.dll", "libiconv-2.dll", "libidn2-0.dll", "libintl-8.dll",
    "libjbig-0.dll", "libjpeg-8.dll", "libleptonica-6.dll", "liblz4.dll", "liblzma-5.dll",
    "libopenjp2-7.dll", "libpng16-16.dll", "libpsl-5.dll", "libsharpyuv-0.dll",
    "libssh2-1.dll", "libstdc++-6.dll", "libtesseract-5.dll", "libtiff-6.dll",
    "libunistring-5.dll", "libwebp-7.dll", "libwebpmux-3.dll", "libwinpthread-1.dll",
    "libzstd.dll", "zlib1.dll", "tesseract.exe",
]


def test_every_referenced_standard_text_exists():
    for _pattern, info in third_party.NATIVE_LIBRARIES:
        for identifier in info["spdx"]:
            assert (third_party.LICENSE_DIR / f"{identifier}.txt").is_file(), identifier


def test_windows_ocr_libraries_are_all_licensed():
    components, unknown = third_party.native_library_components(WINDOWS_TESSERACT_LIBS)
    assert unknown == []
    names = {component.name for component in components}
    assert {"Tesseract OCR", "Leptonica", "JBIG-KIT", "GNU libiconv"} <= names


def test_unknown_library_fails_strict_inventory():
    try:
        third_party.build_inventory(["libmystery-1.dll"], strict=True)
    except third_party.InventoryError as error:
        assert "libmystery-1.dll" in str(error)
    else:
        raise AssertionError("strict inventory accepted an unknown library")


def test_python_dependencies_all_have_license_texts():
    inventory = third_party.build_inventory(WINDOWS_TESSERACT_LIBS, strict=True)
    python = [c for c in inventory["components"] if c["kind"] == "python"]
    assert python, "no python packages found"
    assert all(component["texts"] for component in python)
    assert {"fastapi", "pypdf", "reportlab"} <= {c["name"].lower() for c in python}


def test_notices_text_has_index_and_appendix(tmp_path):
    inventory = third_party.build_inventory(["libtesseract-5.dll"])
    json_path, text_path = third_party.write_inventory(tmp_path, inventory)
    text = text_path.read_text(encoding="utf-8")
    assert "Tesseract OCR — Apache-2.0" in text
    assert "Appendix: standard license texts" in text
    assert "# Apache-2.0" in text
    assert json_path.is_file()


def test_licenses_endpoint_includes_app_license():
    with TestClient(app) as client:
        body = client.get("/api/licenses").json()
    assert body["app"]["license"] == "MIT"
    assert "MIT License" in body["app_license"]
    assert any(component["name"] == "Python" for component in body["components"])


def test_platform_packages_without_license_files_are_covered():
    for name in ["PySide6", "PySide6_Addons", "PySide6_WebEngine", "shiboken6", "pyobjc-core",
                 "pyobjc-framework-Security", "proxy_tools"]:
        assert third_party.python_override(name), name
    license_name, texts = third_party.python_override("PySide6_Essentials")
    assert license_name == "LGPL-3.0-only"
    assert texts == ["LGPL-3.0-only", "GPL-3.0-only"]
    assert third_party.python_override("requests") is None
