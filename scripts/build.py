"""Build the desktop app and its installer for the current platform.

    python scripts/build.py            # PyInstaller build + platform package
    python scripts/build.py --skip-package

Outputs (in dist/):
  Windows  WeHatePDF-<v>-windows-x64-setup.exe   and  WeHatePDF-<v>-windows-x64-portable.zip
  macOS    WeHatePDF-<v>-macos-<arch>.dmg
  Linux    WeHatePDF-<v>-linux-x86_64.AppImage    and  WeHatePDF-<v>-linux-x86_64.tar.gz
"""

from __future__ import annotations

import argparse
import os
import platform
import re
import shutil
import stat
import subprocess
import sys
import tarfile
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
DIST = ROOT / "dist"
BUILD = ROOT / "build"
APP_NAME = "We Hate PDF"
TESSDATA_URL = "https://github.com/tesseract-ocr/tessdata_fast/raw/main/{lang}.traineddata"
OCR_LANGUAGES = ("eng", "tur", "osd")
APPIMAGETOOL_URL = (
    "https://github.com/AppImage/appimagetool/releases/download/continuous/"
    "appimagetool-{arch}.AppImage"
)


def version() -> str:
    text = (ROOT / "src" / "we_hate_pdf" / "__init__.py").read_text(encoding="utf-8")
    return re.search(r'__version__\s*=\s*"([^"]+)"', text).group(1)


def arch() -> str:
    machine = platform.machine().lower()
    return {"amd64": "x64", "x86_64": "x86_64", "arm64": "arm64", "aarch64": "aarch64"}.get(
        machine, machine
    )


def run(*command: str | Path, **kwargs) -> None:
    printable = " ".join(str(part) for part in command)
    print(f"\n$ {printable}", flush=True)
    subprocess.run([str(part) for part in command], check=True, **kwargs)


def env(name: str) -> str:
    """Read a setting; GitHub passes unset secrets as empty strings."""
    return os.environ.get(name, "").strip()


def pyinstaller() -> None:
    run(sys.executable, ROOT / "scripts" / "generate_app_icons.py")
    run(
        sys.executable, "-m", "PyInstaller", "--noconfirm", "--clean",
        "--distpath", DIST, "--workpath", BUILD / "pyinstaller",
        ROOT / "we-hate-pdf.spec",
    )


# ───────────── Windows ─────────────
def find_tesseract_install() -> Path | None:
    for root in (env("TESSERACT_DIR"), env("PROGRAMFILES"), r"C:\Program Files"):
        if not root:
            continue
        folder = Path(root)
        folder = folder if (folder / "tesseract.exe").is_file() else folder / "Tesseract-OCR"
        if (folder / "tesseract.exe").is_file():
            return folder
    return None


def prepare_tesseract() -> None:
    """Copy a Tesseract install (UB Mannheim build) into build/tesseract for bundling.

    Only the program, its DLLs and the eng/tur/osd language data are bundled,
    which keeps the installer small. Missing language files are downloaded.
    """
    target = BUILD / "tesseract"
    shutil.rmtree(target, ignore_errors=True)
    source = find_tesseract_install()
    if source is None:
        print("! Tesseract OCR bulunamadı; OCR motoru pakete eklenmedi.")
        return
    target.mkdir(parents=True)
    for item in source.iterdir():
        if item.is_file() and item.suffix.lower() in {".exe", ".dll"} and (
            item.name.lower().startswith("tesseract") or item.suffix.lower() == ".dll"
        ):
            shutil.copy2(item, target / item.name)
    for extra in ("LICENSE", "LICENSE.txt", "COPYING"):
        if (source / extra).is_file():
            shutil.copy2(source / extra, target / "LICENSE.txt")
    tessdata = target / "tessdata"
    tessdata.mkdir()
    if (source / "tessdata" / "pdf.ttf").is_file():
        shutil.copy2(source / "tessdata" / "pdf.ttf", tessdata / "pdf.ttf")
    for lang in OCR_LANGUAGES:
        installed = source / "tessdata" / f"{lang}.traineddata"
        if installed.is_file():
            shutil.copy2(installed, tessdata / installed.name)
        else:
            print(f"Downloading {lang}.traineddata…")
            urllib.request.urlretrieve(TESSDATA_URL.format(lang=lang), tessdata / installed.name)
    size = sum(path.stat().st_size for path in target.rglob("*") if path.is_file())
    print(f"Bundled Tesseract from {source} ({size / 1024 / 1024:.1f} MB)")


def find_signtool() -> Path | None:
    found = shutil.which("signtool")
    if found:
        return Path(found)
    kits = Path(r"C:\Program Files (x86)\Windows Kits\10\bin")
    candidates = sorted(kits.glob("10.*/x64/signtool.exe"), reverse=True)
    return candidates[0] if candidates else None


def sign_windows(*files: Path) -> None:
    """Authenticode-sign files when WINDOWS_CERTIFICATE_PFX is configured."""
    pfx, password = env("WINDOWS_CERTIFICATE_PFX"), env("WINDOWS_CERTIFICATE_PASSWORD")
    if not pfx:
        return
    signtool = find_signtool()
    if signtool is None:
        raise SystemExit("signtool.exe bulunamadı (Windows SDK gerekli).")
    timestamp = env("WINDOWS_TIMESTAMP_URL") or "http://timestamp.digicert.com"
    for file in files:
        run(
            signtool, "sign", "/f", pfx, "/p", password, "/fd", "sha256",
            "/tr", timestamp, "/td", "sha256", "/d", APP_NAME, file,
        )


def find_iscc() -> Path | None:
    candidates = [
        shutil.which("iscc"),
        r"C:\Program Files (x86)\Inno Setup 6\ISCC.exe",
        r"C:\Program Files\Inno Setup 6\ISCC.exe",
        str(Path(os.environ.get("LOCALAPPDATA", "")) / "Programs" / "Inno Setup 6" / "ISCC.exe"),
    ]
    for candidate in candidates:
        if candidate and Path(candidate).is_file():
            return Path(candidate)
    return None


def package_windows(v: str) -> list[Path]:
    app_dir = DIST / APP_NAME
    sign_windows(app_dir / f"{APP_NAME}.exe")
    outputs = []
    portable = DIST / f"WeHatePDF-{v}-windows-{arch()}-portable"
    archive = shutil.make_archive(str(portable), "zip", root_dir=DIST, base_dir=APP_NAME)
    outputs.append(Path(archive))

    iscc = find_iscc()
    if iscc is None:
        print("! Inno Setup (ISCC.exe) bulunamadı; kurulum sihirbazı atlandı.")
        return outputs
    run(
        iscc, f"/DAppVersion={v}", f"/DSourceDir={app_dir}", f"/DOutputDir={DIST}",
        ROOT / "packaging" / "windows" / "installer.iss",
    )
    setup = DIST / f"WeHatePDF-{v}-windows-x64-setup.exe"
    sign_windows(setup)
    outputs.append(setup)
    return outputs


# ───────────── macOS ─────────────
def package_macos(v: str) -> list[Path]:
    app = DIST / f"{APP_NAME}.app"
    # Unset GitHub secrets arrive as empty strings; fall back to ad-hoc signing.
    identity = env("MACOS_CODESIGN_IDENTITY") or "-"
    sign = ["codesign", "--force", "--deep", "--timestamp", "--options", "runtime", "-s", identity]
    if identity == "-":
        sign = ["codesign", "--force", "--deep", "-s", "-"]  # ad-hoc: required on Apple Silicon
    run(*sign, app)

    staging = BUILD / "dmg"
    shutil.rmtree(staging, ignore_errors=True)
    staging.mkdir(parents=True)
    shutil.copytree(app, staging / app.name, symlinks=True)
    (staging / "Applications").symlink_to("/Applications")
    dmg = DIST / f"WeHatePDF-{v}-macos-{arch()}.dmg"
    dmg.unlink(missing_ok=True)
    run(
        "hdiutil", "create", "-volname", APP_NAME, "-srcfolder", staging,
        "-ov", "-format", "UDZO", "-fs", "HFS+", dmg,
    )
    if identity != "-":
        run("codesign", "--force", "--timestamp", "-s", identity, dmg)
        apple_id = env("APPLE_ID")
        if apple_id:
            run(
                "xcrun", "notarytool", "submit", dmg, "--wait",
                "--apple-id", apple_id,
                "--team-id", os.environ["APPLE_TEAM_ID"],
                "--password", os.environ["APPLE_APP_PASSWORD"],
            )
            run("xcrun", "stapler", "staple", dmg)
    return [dmg]


# ───────────── Linux ─────────────
def package_linux(v: str) -> list[Path]:
    bundle = DIST / "we-hate-pdf"
    outputs = []

    tarball = DIST / f"WeHatePDF-{v}-linux-{arch()}.tar.gz"
    with tarfile.open(tarball, "w:gz") as archive:
        archive.add(bundle, arcname=f"we-hate-pdf-{v}")
    outputs.append(tarball)

    appdir = BUILD / "AppDir"
    shutil.rmtree(appdir, ignore_errors=True)
    (appdir / "usr" / "lib").mkdir(parents=True)
    shutil.copytree(bundle, appdir / "usr" / "lib" / "we-hate-pdf", symlinks=True)
    packaging = ROOT / "packaging" / "linux"
    shutil.copy(packaging / "AppRun", appdir / "AppRun")
    (appdir / "AppRun").chmod(0o755)
    shutil.copy(packaging / "we-hate-pdf.desktop", appdir / "we-hate-pdf.desktop")
    icons = appdir / "usr" / "share" / "icons" / "hicolor" / "256x256" / "apps"
    icons.mkdir(parents=True)
    shutil.copy(ROOT / "assets" / "app-icon-256.png", icons / "we-hate-pdf.png")
    shutil.copy(ROOT / "assets" / "app-icon-256.png", appdir / "we-hate-pdf.png")
    (appdir / ".DirIcon").symlink_to("we-hate-pdf.png")

    machine = platform.machine()
    tool = BUILD / f"appimagetool-{machine}.AppImage"
    if not tool.exists():
        print(f"Downloading appimagetool for {machine}…")
        urllib.request.urlretrieve(APPIMAGETOOL_URL.format(arch=machine), tool)
        tool.chmod(tool.stat().st_mode | stat.S_IEXEC)
    image = DIST / f"WeHatePDF-{v}-linux-{arch()}.AppImage"
    env = {**os.environ, "ARCH": machine, "APPIMAGE_EXTRACT_AND_RUN": "1"}
    run(tool, "--no-appstream", appdir, image, env=env)
    outputs.append(image)
    return outputs


def main() -> None:
    if hasattr(sys.stdout, "reconfigure"):
        sys.stdout.reconfigure(encoding="utf-8", errors="replace")
    parser = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    parser.add_argument("--skip-package", action="store_true", help="Only run PyInstaller.")
    parser.add_argument(
        "--no-tesseract", action="store_true", help="Do not bundle Tesseract OCR (Windows)."
    )
    args = parser.parse_args()

    v = version()
    print(f"Building {APP_NAME} {v} for {sys.platform}/{arch()}")
    if sys.platform == "win32" and not args.no_tesseract:
        prepare_tesseract()
    pyinstaller()
    if args.skip_package:
        return
    if sys.platform == "win32":
        outputs = package_windows(v)
    elif sys.platform == "darwin":
        outputs = package_macos(v)
    else:
        outputs = package_linux(v)
    print("\nArtifacts:")
    for output in outputs:
        size = output.stat().st_size / 1024 / 1024 if output.exists() else 0
        print(f"  {output.relative_to(ROOT)}  ({size:.1f} MB)")


if __name__ == "__main__":
    main()
