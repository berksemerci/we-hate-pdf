from __future__ import annotations

import argparse
import os
import socket
import sys
import threading
import time
import webbrowser

LOCAL_HOST = "127.0.0.1"


def _ensure_std_streams() -> None:
    """Windowed (no-console) builds have no stdout/stderr: send them to a log file."""
    if sys.stdout is not None and sys.stderr is not None:
        return
    try:
        from we_hate_pdf.paths import data_dir

        log = open(data_dir() / "we-hate-pdf.log", "w", encoding="utf-8", buffering=1)  # noqa: SIM115
    except OSError:
        log = open(os.devnull, "w", encoding="utf-8")  # noqa: SIM115
    for name in ("stdout", "stderr"):
        if getattr(sys, name) is None:
            setattr(sys, name, log)


def _available_port(preferred_port: int) -> int:
    """Return the requested port or a free local alternative."""
    for port in range(preferred_port, preferred_port + 20):
        with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as candidate:
            try:
                candidate.bind((LOCAL_HOST, port))
            except OSError:
                continue
            return port
    with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as candidate:
        candidate.bind((LOCAL_HOST, 0))
        return int(candidate.getsockname()[1])


def _open_browser_when_ready(port: int) -> None:
    url = f"http://{LOCAL_HOST}:{port}"
    for _attempt in range(80):
        try:
            with socket.create_connection((LOCAL_HOST, port), timeout=0.2):
                webbrowser.open(url)
                return
        except OSError:
            time.sleep(0.1)


def _parser() -> argparse.ArgumentParser:
    from we_hate_pdf import __version__

    parser = argparse.ArgumentParser(
        prog="we-hate-pdf",
        description="We Hate PDF masaüstü uygulamasını başlatır.",
    )
    parser.add_argument("files", nargs="*", help="Açılışta yüklenecek PDF dosyaları.")
    parser.add_argument("--port", type=int, default=8000, help="Tercih edilen yerel port.")
    mode = parser.add_mutually_exclusive_group()
    mode.add_argument(
        "--browser",
        action="store_true",
        help="Masaüstü penceresi yerine varsayılan tarayıcıda açar.",
    )
    mode.add_argument(
        "--no-browser",
        action="store_true",
        help="Yalnızca yerel servisi başlatır; pencere veya tarayıcı açmaz.",
    )
    parser.add_argument("--debug", action="store_true", help=argparse.SUPPRESS)
    parser.add_argument("--version", action="version", version=f"%(prog)s {__version__}")
    return parser


def _run_server(port: int, open_browser: bool) -> None:
    import uvicorn

    from we_hate_pdf.app import app

    url = f"http://{LOCAL_HOST}:{port}"
    if open_browser:
        threading.Thread(target=_open_browser_when_ready, args=(port,), daemon=True).start()
    print(f"We Hate PDF hazır: {url}")
    print("Kapatmak için bu pencereyi kapatın veya Ctrl+C tuşlarına basın.")
    uvicorn.run(app, host=LOCAL_HOST, port=port, log_level="warning")


def main() -> None:
    _ensure_std_streams()
    args = _parser().parse_args()
    port = _available_port(args.port)
    if args.files:
        from pathlib import Path

        from we_hate_pdf.app import app

        app.state.startup_files = [
            Path(name).resolve()
            for name in args.files
            if name.lower().endswith(".pdf") and Path(name).is_file()
        ][:30]

    if args.no_browser:
        _run_server(port, open_browser=False)
        return
    if not args.browser:
        from we_hate_pdf.desktop import run_desktop, webview_available

        if webview_available():
            try:
                run_desktop(LOCAL_HOST, port, debug=args.debug)
                return
            except Exception as exc:  # pragma: no cover - depends on the OS webview
                print(f"Masaüstü penceresi açılamadı ({exc}); tarayıcı kullanılacak.")
                from we_hate_pdf.app import app

                app.state.desktop = False
                port = _available_port(port)
    _run_server(port, open_browser=True)


if __name__ == "__main__":
    main()
