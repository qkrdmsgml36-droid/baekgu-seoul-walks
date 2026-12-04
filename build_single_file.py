#!/usr/bin/env python3
"""Bundle the multi-file web build into one self-contained HTML file.

Output: downloads/baekgu-seoul-walks.html
- CSS, course data, scenes and app JS are inlined
- Baekgu images become data URIs (no external requests for the character)
- MapLibre GL JS stays on the CDN (pinned + SRI); the app falls back to an
  offline route sketch when the library or the tiles cannot load.
"""
import base64
import json
import pathlib
import re

ROOT = pathlib.Path(__file__).resolve().parent
OUT = ROOT.parent.parent / 'downloads' / 'baekgu-seoul-walks.html'

def read(p):
    return (ROOT / p).read_text(encoding='utf-8')

def data_uri(path, mime):
    raw = (ROOT / path).read_bytes()
    return f'data:{mime};base64,' + base64.b64encode(raw).decode('ascii')

IMAGES = {
    'img/baekgu-avatar.png': ('img/baekgu-avatar.png', 'image/png'),
    'img/baekgu-head.png': ('img/baekgu-avatar.png', 'image/png'),
    'img/baekgu-hero.png': ('img/baekgu-hero.png', 'image/png'),
    'img/baekgu-walk.png': ('img/baekgu-walk.png', 'image/png'),
    'img/icon-192.png': ('img/icon-192.png', 'image/png'),
    'img/apple-touch-icon.png': ('img/apple-touch-icon.png', 'image/png'),
}

html = read('index.html')
css = read('css/app.css')
data = read('data/courses.js')
credits = read('data/photo-credits.js')
scenes = read('js/scenes.js')
appjs = read('js/app.js')

# course photos -> one JS map of data URIs (used instead of img/courses/*.jpg)
course_ids = [c['id'] for c in json.loads(read('data/courses.json'))['courses']]
photo_map = {cid: data_uri(f'img/courses/{cid}.jpg', 'image/jpeg') for cid in course_ids}
photos_js = 'window.BAEKGU_PHOTOS = ' + json.dumps(photo_map) + ';'

# inline css
html = html.replace('<link rel="stylesheet" href="css/app.css">', f'<style>\n{css}\n</style>')
# drop manifest link (file:// has no service worker); keep icons inline
html = re.sub(r'\s*<link rel="manifest"[^>]*>', '', html)

# image references -> data URIs (app.js, scenes.js and html)
for ref, (src, mime) in IMAGES.items():
    uri = data_uri(src, mime)
    appjs = appjs.replace(ref, uri)
    scenes = scenes.replace(ref, uri)
    html = html.replace(ref, uri)

# scripts: inlined in dependency order, MapLibre stays CDN
html = html.replace('<script src="data/courses.js" defer></script>', f'<script>\n{data}\n</script>')
html = html.replace('<script src="data/photo-credits.js" defer></script>', f'<script>\n{credits}\n</script>')
html = html.replace('<script src="js/scenes.js" defer></script>', f'<script>\n{scenes}\n</script>')
html = html.replace('<script src="js/app.js" defer></script>', f'<script>\n{photos_js}\n</script>\n<script>\n{appjs}\n</script>')
# inlined scripts must run after MapLibre; remove defer from the CDN tag
html = html.replace('crossorigin="anonymous" defer></script>', 'crossorigin="anonymous"></script>')

banner = ('<!-- Baekgu\'s Seoul Walks v0.1 — single-file build. '
          f'{len(html)//1024} KB. Open in any modern phone browser. -->\n')
html = html.replace('<!DOCTYPE html>', '<!DOCTYPE html>\n' + banner, 1)

OUT.parent.mkdir(parents=True, exist_ok=True)
OUT.write_text(html, encoding='utf-8')
print(f'wrote {OUT} ({OUT.stat().st_size/1024:.0f} KB)')
