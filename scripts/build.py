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


def pyinstaller() -> None:
    run(sys.executable, ROOT / "scripts" / "generate_app_icons.py")
    run(
        sys.executable, "-m", "PyInstaller", "--noconfirm", "--clean",
        "--distpath", DIST, "--workpath", BUILD / "pyinstaller",
        ROOT / "we-hate-pdf.spec",
    )


# ───────────── Windows ─────────────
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
    outputs.append(DIST / f"WeHatePDF-{v}-windows-x64-setup.exe")
    return outputs


# ───────────── macOS ─────────────
def package_macos(v: str) -> list[Path]:
    app = DIST / f"{APP_NAME}.app"
    # Unset GitHub secrets arrive as empty strings; fall back to ad-hoc signing.
    identity = os.environ.get("MACOS_CODESIGN_IDENTITY", "").strip() or "-"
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
        apple_id = os.environ.get("APPLE_ID", "").strip()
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
    args = parser.parse_args()

    v = version()
    print(f"Building {APP_NAME} {v} for {sys.platform}/{arch()}")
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
