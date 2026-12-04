#!/usr/bin/env python3
"""Search Wikimedia Commons for course photos (no API key needed).

Prints candidates with size and licence so a human/agent can pick one per course.
"""
import json
import sys
import urllib.parse
import urllib.request

UA = 'BaekguSeoulWalks/0.2 (https://github.com/qkrdmsgml36-droid/baekgu-seoul-walks; qkrdmsgml36@gmail.com)'
API = 'https://commons.wikimedia.org/w/api.php'


def search(q, limit=8):
    params = {
        'action': 'query', 'format': 'json', 'generator': 'search',
        'gsrsearch': f'{q} filetype:bitmap', 'gsrnamespace': '6', 'gsrlimit': str(limit),
        'prop': 'imageinfo', 'iiprop': 'url|size|extmetadata', 'iiurlwidth': '1200',
    }
    url = API + '?' + urllib.parse.urlencode(params)
    req = urllib.request.Request(url, headers={'User-Agent': UA})
    with urllib.request.urlopen(req, timeout=40) as r:
        d = json.load(r)
    pages = (d.get('query') or {}).get('pages', {})
    out = []
    for p in sorted(pages.values(), key=lambda x: x.get('index', 99)):
        ii = p['imageinfo'][0]
        em = ii.get('extmetadata', {})
        lic = em.get('LicenseShortName', {}).get('value', '?')
        artist = em.get('Artist', {}).get('value', '')
        out.append({
            'title': p['title'], 'w': ii['width'], 'h': ii['height'],
            'lic': lic, 'artist': artist, 'thumb': ii.get('thumburl', ''),
            'url': ii.get('url', ''),
        })
    return out


if __name__ == '__main__':
    for q in sys.argv[1:]:
        print('### ' + q)
        for c in search(q):
            print(f"  {c['w']}x{c['h']}  {c['lic']:16s} {c['title']}")
        print()
