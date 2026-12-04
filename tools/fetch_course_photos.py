#!/usr/bin/env python3
"""Download licence-checked Wikimedia Commons photos for the 14 Seoul walks.

- No API key. Uses the Commons API for metadata (licence, author, credit, page URL).
- Downloads a 1600px thumbnail, crops to 900x520 (16:9-ish card ratio), saves JPEG.
- Writes tools/photo_credits.json with the exact attribution data used in the app.

Usage: python3 fetch_course_photos.py [--preview] [--only id,id]
"""
import argparse
import io
import json
import pathlib
import urllib.parse
import urllib.request

from PIL import Image

UA = 'BaekguSeoulWalks/0.2 (https://github.com/qkrdmsgml36-droid/baekgu-seoul-walks; qkrdmsgml36@gmail.com)'
API = 'https://commons.wikimedia.org/w/api.php'
ROOT = pathlib.Path(__file__).resolve().parents[1]
OUT = ROOT / 'img' / 'courses'
CREDITS = pathlib.Path(__file__).resolve().parent / 'photo_credits.json'
TARGET = (900, 520)

# id: Commons file title, focus_y (0 top - 1 bottom, default 0.5), optional focus_x
PHOTOS = {
    'bukchon':   dict(file='File:Bukchon-ro 11-gil street with hanok houses and blue sky in Bukchon Hanok Village Seoul.jpg', focus_y=0.5),
    'cheonggye': dict(file='File:Cheonggyecheon stream with flowers and bridge at sunrise near Cheonggye Plaza in Seoul.jpg', focus_y=0.5),
    'namsan':    dict(file='File:Namsan Tower sunset, Seoul.jpg', focus_y=0.5),
    'seongsu':   dict(file='File:Cafe storefront in Seongsu-dong.jpg', focus_y=0.5),
    'seochon':   dict(file='File:Seochon Dae-o Bookstore.jpg', focus_y=0.5, trim_left=0.065),
    'naksan':    dict(file='File:20240601 144028 Fortress Wall of Seoul - Seoul 02.jpg', focus_y=0.5),
    'hongdae':   dict(file='File:Gyeonguiseon Forest Trail Park and Ttaeng-ttaeng Street in Seoul (near Hongdae, 1).jpg', focus_y=0.5),
    'banpo':     dict(file='File:Banpo Bridge Moonlight Rainbow Fountain at night - 2023-08-14.jpg', focus_y=0.5),
    'ikseon':    dict(file='File:Ikseon-dong 익선동 October 1 2020 5.jpg', focus_y=0.5),
    'gyeongbok': dict(file='File:Gyeonghoeru (Royal Banquet Hall) at Gyeongbokgung Palace, Seoul.jpg', focus_y=0.5),
    'euljiro':   dict(file='File:Night view of Euljiro 1-ga intersection and the Sogong-dong Lotte town.jpg', focus_y=0.45),
    'haebangchon': dict(file='File:Haebangchon (55192350824).jpg', focus_y=0.5),
    'mangwon':   dict(file='File:Mangwon Hangang Park.png', focus_y=0.5),
    'jeongdong': dict(file='File:Jeongdong-gil (정동길), One of the most popular pedestrian alleys in Seoul by the lovers.jpg', focus_y=0.5),
}

ACCEPTED = ('CC0', 'CC BY', 'CC BY-SA', 'Public domain')


def api(params):
    params = dict(params, format='json')
    req = urllib.request.Request(API + '?' + urllib.parse.urlencode(params), headers={'User-Agent': UA})
    with urllib.request.urlopen(req, timeout=60) as r:
        return json.load(r)


def meta(title, width=1600):
    d = api({'action': 'query', 'titles': title, 'prop': 'imageinfo',
             'iiprop': 'url|size|extmetadata', 'iiurlwidth': str(width)})
    pages = d['query']['pages']
    page = next(iter(pages.values()))
    if 'imageinfo' not in page:
        raise SystemExit(f'not found: {title}')
    ii = page['imageinfo'][0]
    em = ii.get('extmetadata', {})
    g = lambda k: (em.get(k) or {}).get('value', '')
    return {
        'title': page['title'],
        'page': ii.get('descriptionurl'),
        'thumb': ii['thumburl'],
        'orig_w': ii['width'], 'orig_h': ii['height'],
        'license': g('LicenseShortName'),
        'license_url': g('LicenseUrl'),
        'artist': g('Artist'),
        'credit': g('Credit'),
        'description': g('ImageDescription')[:300],
    }


def strip_tags(s):
    import re
    return re.sub(r'<[^>]+>', '', s or '').strip()


def fetch(url):
    req = urllib.request.Request(url, headers={'User-Agent': UA})
    with urllib.request.urlopen(req, timeout=120) as r:
        return r.read()


def crop(img, focus_x=0.5, focus_y=0.5, trim_left=0.0):
    tw, th = TARGET
    if trim_left:
        cut = int(round(img.width * trim_left))
        img = img.crop((cut, 0, img.width, img.height))
    src_ratio = img.width / img.height
    dst_ratio = tw / th
    if src_ratio > dst_ratio:            # too wide -> crop width
        nw = int(round(img.height * dst_ratio)); nh = img.height
    else:                                 # too tall -> crop height
        nw = img.width; nh = int(round(img.width / dst_ratio))
    x = int(round((img.width - nw) * focus_x))
    y = int(round((img.height - nh) * focus_y))
    x = max(0, min(x, img.width - nw)); y = max(0, min(y, img.height - nh))
    return img.crop((x, y, x + nw, y + nh)).resize(TARGET, Image.LANCZOS)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--only')
    ap.add_argument('--keep-credits', action='store_true')
    args = ap.parse_args()
    only = set(args.only.split(',')) if args.only else None
    OUT.mkdir(parents=True, exist_ok=True)
    credits = {}
    if CREDITS.exists() and args.keep_credits:
        credits = json.loads(CREDITS.read_text(encoding='utf-8'))
    for cid, spec in PHOTOS.items():
        if only and cid not in only:
            continue
        m = meta(spec['file'])
        lic = m['license']
        if not any(lic.startswith(a) for a in ACCEPTED):
            raise SystemExit(f'{cid}: licence not accepted: {lic} ({m["title"]})')
        raw = fetch(m['thumb'])
        img = Image.open(io.BytesIO(raw)).convert('RGB')
        out = crop(img, spec.get('focus_x', 0.5), spec.get('focus_y', 0.5), spec.get('trim_left', 0.0))
        path = OUT / f'{cid}.jpg'
        out.save(path, 'JPEG', quality=76, optimize=True, progressive=True)
        credits[cid] = {
            'title': m['title'], 'page': m['page'], 'license': lic,
            'license_url': m['license_url'], 'artist': strip_tags(m['artist']),
            'credit': strip_tags(m['credit']), 'source': 'Wikimedia Commons',
            'width': TARGET[0], 'height': TARGET[1],
        }
        print(f'{cid:12s} {lic:14s} {path.stat().st_size/1024:6.1f} KB  {m["title"]}')
    CREDITS.write_text(json.dumps(credits, ensure_ascii=False, indent=2), encoding='utf-8')
    print('credits ->', CREDITS)


if __name__ == '__main__':
    main()
