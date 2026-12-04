#!/usr/bin/env python3
"""Screenshot the local web build (serves it itself, so no long-running process)."""
import functools
import http.server
import socketserver
import sys
import threading

from playwright.sync_api import sync_playwright

EXE = '/workspace/work/.tmp-chrome/chrome-headless-shell-linux64/chrome-headless-shell'
ROOT = '/workspace/work/baekgu-seoul-walks-web'
PORT = 8766


def serve():
    handler = functools.partial(http.server.SimpleHTTPRequestHandler, directory=ROOT)
    socketserver.TCPServer.allow_reuse_address = True
    httpd = socketserver.TCPServer(('127.0.0.1', PORT), handler)
    threading.Thread(target=httpd.serve_forever, daemon=True).start()
    return httpd


def main(url_path='index.html', out='shot.png', width=414, height=900, full=True,
         scroll=0, actions=None, dsf=2):
    httpd = serve()
    try:
        with sync_playwright() as p:
            b = p.chromium.launch(executable_path=EXE, args=['--no-sandbox'])
            pg = b.new_page(viewport={'width': width, 'height': height}, device_scale_factor=dsf)
            pg.goto(f'http://127.0.0.1:{PORT}/{url_path}', wait_until='networkidle')
            pg.wait_for_timeout(1200)
            for a in (actions or []):
                kind = a[0]
                if kind == 'click':
                    pg.click(a[1])
                elif kind == 'eval':
                    pg.evaluate(a[1])
                elif kind == 'wait':
                    pg.wait_for_timeout(a[1])
                elif kind == 'scroll':
                    pg.mouse.wheel(0, a[1])
            pg.wait_for_timeout(800)
            pg.screenshot(path=out, full_page=full)
            print('shot', out, pg.title())
            b.close()
    finally:
        httpd.shutdown()


if __name__ == '__main__':
    out = sys.argv[1] if len(sys.argv) > 1 else 'shot.png'
    main(out=out)
