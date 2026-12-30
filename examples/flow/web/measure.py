#!/usr/bin/env python3
"""Serves target/web on localhost and waits for one benchmark report.

Open http://localhost:8123/?bench&report in a visible browser tab. The page measures for about
50 seconds and posts its numbers here; they are printed and written to target/web-bench.json.
"""
import functools
import http.server
import pathlib
import sys

root = pathlib.Path(__file__).resolve().parents[3] / "target"


class Handler(http.server.SimpleHTTPRequestHandler):
    def do_POST(self):
        body = self.rfile.read(int(self.headers.get("Content-Length", 0)))
        self.send_response(204)
        self.end_headers()
        (root / "web-bench.json").write_bytes(body)
        print(body.decode())
        self.server.done = True

    def log_message(self, *args):
        pass


server = http.server.ThreadingHTTPServer(("127.0.0.1", 8123), functools.partial(Handler, directory=root / "web"))
server.done = False
server.timeout = 1
for _ in range(180):
    server.handle_request()
    if server.done:
        sys.exit(0)
sys.exit("no report within three minutes")
