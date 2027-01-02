#!/usr/bin/env python3
"""python3 serve.py OUT_DIR : serves this folder on http://localhost:8123 until it is stopped.
POST /report is saved as OUT_DIR/<run>.json, POST /shot?name=x as OUT_DIR/x.png. <run> is the "run" value of the page's address."""
import functools, http.server, pathlib, re, sys
from urllib.parse import urlparse, parse_qs
out = pathlib.Path(sys.argv[1]); out.mkdir(parents=True, exist_ok=True)
clean = lambda s: re.sub(r'[^a-z0-9-]', '', s.lower())[:40] or 'unnamed'
class H(http.server.SimpleHTTPRequestHandler):
    def end_headers(self):
        self.send_header('Cache-Control', 'no-store'); super().end_headers()
    def do_POST(self):
        body = self.rfile.read(int(self.headers.get('Content-Length', 0))); u = urlparse(self.path)
        if u.path == '/shot': name = clean(parse_qs(u.query).get('name', [''])[0]) + '.png'
        else: name = clean(parse_qs(urlparse(self.headers.get('Referer', '')).query).get('run', [''])[0]) + '.json'
        (out / name).write_bytes(body); self.send_response(204); self.end_headers(); print('saved', name, len(body), flush=True)
    def log_message(self, *a): pass
http.server.ThreadingHTTPServer(('127.0.0.1', 8123), functools.partial(H, directory=pathlib.Path(__file__).parent)).serve_forever()
