# -*- mode: python ; coding: utf-8 -*-

from pathlib import Path
import sys

from PyInstaller.utils.hooks import collect_all, collect_submodules


PROJECT_ROOT = Path(SPECPATH)
if sys.platform == "win32":
    APP_ICON = PROJECT_ROOT / "assets" / "app-icon.ico"
elif sys.platform == "darwin":
    APP_ICON = PROJECT_ROOT / "assets" / "app-icon.icns"
else:
    APP_ICON = None

datas = [
    (str(PROJECT_ROOT / "src" / "we_hate_pdf" / "static"), "we_hate_pdf/static"),
]
binaries = []
hiddenimports = collect_submodules("uvicorn")

for package in ("pypdfium2", "docx", "multipart", "python_multipart"):
    package_datas, package_binaries, package_imports = collect_all(package)
    datas += package_datas
    binaries += package_binaries
    hiddenimports += package_imports

a = Analysis(
    [str(PROJECT_ROOT / "src" / "we_hate_pdf" / "__main__.py")],
    pathex=[str(PROJECT_ROOT / "src")],
    binaries=binaries,
    datas=datas,
    hiddenimports=hiddenimports,
    hookspath=[],
    hooksconfig={},
    runtime_hooks=[],
    excludes=["pytest", "ruff"],
    noarchive=False,
    optimize=1,
)

pyz = PYZ(a.pure)

exe = EXE(
    pyz,
    a.scripts,
    a.binaries,
    a.datas,
    [],
    name="we-hate-pdf",
    debug=False,
    bootloader_ignore_signals=False,
    strip=False,
    upx=True,
    console=True,
    disable_windowed_traceback=False,
    argv_emulation=False,
    target_arch=None,
    codesign_identity=None,
    entitlements_file=None,
    icon=str(APP_ICON) if APP_ICON else None,
)
