"""Local preview server for the Sundargaan site.

Same as `python3 -m http.server`, plus support for Range requests, which the
music player needs to jump to any point in a song.

Run from anywhere:  python3 tools/serve.py        (serves on http://localhost:8083)
"""
import http.server
import os
import re
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PORT = int(sys.argv[1]) if len(sys.argv) > 1 else 8083


class Handler(http.server.SimpleHTTPRequestHandler):
    left = None  # bytes still to send for a ranged reply

    def send_head(self):
        self.left = None
        # Clean addresses: /2 serves 2.html, /about serves about.html (as most web hosts do)
        bare = self.path.split("?")[0].split("#")[0]
        if "." not in bare.rsplit("/", 1)[-1] and os.path.isfile(self.translate_path(bare) + ".html"):
            self.path = bare + ".html" + self.path[len(bare):]
        path = self.translate_path(self.path)
        match = re.match(r"bytes=(\d*)-(\d*)$", (self.headers.get("Range") or "").strip())
        if not match or not os.path.isfile(path) or not (match.group(1) or match.group(2)):
            return super().send_head()

        size = os.path.getsize(path)
        if match.group(1):
            start = int(match.group(1))
            end = int(match.group(2)) if match.group(2) else size - 1
        else:  # "bytes=-500" means the last 500 bytes
            start, end = max(0, size - int(match.group(2))), size - 1
        end = min(end, size - 1)
        if start > end:
            self.send_error(416, "Requested range not satisfiable")
            return None

        f = open(path, "rb")
        f.seek(start)
        self.left = end - start + 1
        self.send_response(206)
        self.send_header("Content-Type", self.guess_type(path))
        self.send_header("Content-Range", "bytes %d-%d/%d" % (start, end, size))
        self.send_header("Content-Length", str(self.left))
        self.end_headers()
        return f

    def end_headers(self):
        self.send_header("Accept-Ranges", "bytes")
        # Preview only: the browser checks for a newer copy of each page, script and stylesheet every time
        if re.search(r"\.(html|js|css|json|svg)$|/$", self.path.split("?")[0]):
            self.send_header("Cache-Control", "no-cache")
        super().end_headers()

    def copyfile(self, source, outputfile):
        try:
            if self.left is None:
                return super().copyfile(source, outputfile)
            while self.left > 0:
                chunk = source.read(min(65536, self.left))
                if not chunk:
                    break
                outputfile.write(chunk)
                self.left -= len(chunk)
        except (BrokenPipeError, ConnectionResetError):
            pass  # the browser stopped listening, e.g. the listener jumped elsewhere in the song


if __name__ == "__main__":
    os.chdir(ROOT)
    with http.server.ThreadingHTTPServer(("127.0.0.1", PORT), Handler) as server:
        print("Sundargaan preview on http://localhost:%d" % PORT)
        server.serve_forever()
