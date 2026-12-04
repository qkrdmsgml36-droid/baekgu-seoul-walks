#!/usr/bin/env python3
"""Download candidate Commons photos to a scratch folder and build a contact sheet.

Usage: python3 candidate_sheet.py out.jpg "File:A.jpg" "File:B.jpg" ...
"""
import io
import sys
import urllib.parse
import urllib.request

from PIL import Image, ImageDraw

UA = 'BaekguSeoulWalks/0.2 (https://github.com/qkrdmsgml36-droid/baekgu-seoul-walks; qkrdmsgml36@gmail.com)'
API = 'https://commons.wikimedia.org/w/api.php'
TW, TH = 450, 260


def thumb(title, width=1200):
    p = {'action': 'query', 'format': 'json', 'titles': title,
         'prop': 'imageinfo', 'iiprop': 'url|size|extmetadata', 'iiurlwidth': str(width)}
    req = urllib.request.Request(API + '?' + urllib.parse.urlencode(p), headers={'User-Agent': UA})
    with urllib.request.urlopen(req, timeout=60) as r:
        import json
        d = json.load(r)
    page = next(iter(d['query']['pages'].values()))
    ii = page['imageinfo'][0]
    em = ii.get('extmetadata', {})
    lic = (em.get('LicenseShortName') or {}).get('value', '?')
    req = urllib.request.Request(ii['thumburl'], headers={'User-Agent': UA})
    with urllib.request.urlopen(req, timeout=120) as r:
        raw = r.read()
    return Image.open(io.BytesIO(raw)).convert('RGB'), lic


def crop(img):
    r = TW / TH
    if img.width / img.height > r:
        nw, nh = int(img.height * r), img.height
    else:
        nw, nh = img.width, int(img.width / r)
    x = (img.width - nw) // 2
    y = (img.height - nh) // 2
    return img.crop((x, y, x + nw, y + nh)).resize((TW, TH), Image.LANCZOS)


out = sys.argv[1]
titles = sys.argv[2:]
imgs = []
for t in titles:
    try:
        im, lic = thumb(t)
        imgs.append((t, lic, im))
        print('ok', lic, t)
    except Exception as e:  # noqa: BLE001
        print('FAIL', t, e)
cols = 3
rows = (len(imgs) + cols - 1) // cols
sheet = Image.new('RGB', (cols * TW, rows * TH), 'white')
d = ImageDraw.Draw(sheet)
for i, (t, lic, im) in enumerate(imgs):
    x, y = (i % cols) * TW, (i // cols) * TH
    sheet.paste(crop(im), (x, y))
    d.text((x + 6, y + 6), f'{i}: {t[5:60]}', fill='yellow')
sheet.save(out, quality=88)
print('sheet', out, sheet.size)
