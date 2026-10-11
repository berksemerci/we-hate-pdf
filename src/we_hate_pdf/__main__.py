from __future__ import annotations

import argparse
import socket
import threading
import time
import webbrowser

import uvicorn

from we_hate_pdf import __version__
from we_hate_pdf.app import app

LOCAL_HOST = "127.0.0.1"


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
    parser = argparse.ArgumentParser(
        prog="we-hate-pdf",
        description="Yerel PDF araç kutusunu başlatır ve tarayıcıda açar.",
    )
    parser.add_argument("--port", type=int, default=8000, help=argparse.SUPPRESS)
    parser.add_argument(
        "--no-browser",
        action="store_true",
        help="Uygulamayı başlatır ancak tarayıcıyı otomatik açmaz.",
    )
    parser.add_argument("--version", action="version", version=f"%(prog)s {__version__}")
    return parser


def main() -> None:
    args = _parser().parse_args()
    port = _available_port(args.port)
    url = f"http://{LOCAL_HOST}:{port}"
    if not args.no_browser:
        threading.Thread(
            target=_open_browser_when_ready,
            args=(port,),
            daemon=True,
        ).start()
    print(f"We Hate PDF hazır: {url}")
    print("Uygulamayı kapatmak için bu pencereyi kapatın veya Ctrl+C tuşlarına basın.")
    uvicorn.run(app, host=LOCAL_HOST, port=port, log_level="warning")


if __name__ == "__main__":
    main()
