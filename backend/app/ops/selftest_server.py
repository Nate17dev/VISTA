"""A disposable HTTP server on 127.0.0.1 that scanner self-tests run
against. VISTA owns it, so testing it needs no authorization beyond VISTA
itself, and nothing leaves the machine.

Each instance has a random token: it is sent back in a response header and
the page body, so a self-test only passes if the scanner really fetched
*this* server during *this* run. Every request is recorded.
"""
from __future__ import annotations

import secrets
import threading
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer


class SelfTestServer:
    def __init__(self) -> None:
        self.token = "vista-" + secrets.token_hex(12)
        self.requests: list[str] = []
        self._lock = threading.Lock()
        outer = self

        class Handler(BaseHTTPRequestHandler):
            server_version = "VistaSelfTest/1.0"

            def do_GET(self):  # noqa: N802
                with outer._lock:
                    outer.requests.append(self.path[:200])
                body = (f"<html><head><title>VISTA self-test</title></head><body>"
                        f"<p>{outer.token}</p><a href=\"/page2\">next</a>"
                        f"<form action=\"/search\"><input name=\"q\"></form></body></html>").encode()
                self.send_response(200)
                # Deliberately no X-Content-Type-Options / X-Frame-Options:
                # a passive scanner must have something to report.
                self.send_header("Content-Type", "text/html")
                self.send_header("X-Vista-Selftest", outer.token)
                self.send_header("Content-Length", str(len(body)))
                self.end_headers()
                self.wfile.write(body)

            do_HEAD = do_GET

            def log_message(self, *args):  # keep scanner noise out of VISTA's log
                pass

        self._httpd = ThreadingHTTPServer(("127.0.0.1", 0), Handler)
        self._httpd.daemon_threads = True
        # Port scanners send non-HTTP probes and drop connections mid-reply;
        # that is expected here, not an error worth a traceback.
        self._httpd.handle_error = lambda request, client_address: None
        self.port = self._httpd.server_address[1]
        self.url = f"http://127.0.0.1:{self.port}/"
        self._thread = threading.Thread(target=self._httpd.serve_forever, name="vaoc-selftest-http", daemon=True)

    def __enter__(self) -> "SelfTestServer":
        self._thread.start()
        return self

    def __exit__(self, *exc) -> None:
        self._httpd.shutdown()
        self._httpd.server_close()

    @property
    def hits(self) -> int:
        with self._lock:
            return len(self.requests)
