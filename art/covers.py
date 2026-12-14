"""Render art/covers/*.svg to dist/*.webp (1024 x 508) with headless Chrome + Pillow.

Run `node art/covers.mjs` first. Set CHROME to the browser binary if it is not
in the default Windows location.
"""
import os, pathlib, subprocess, tempfile
from PIL import Image

root = pathlib.Path(__file__).resolve().parent.parent
chrome = os.environ.get('CHROME', r'C:\Program Files\Google\Chrome\Application\chrome.exe')
with tempfile.TemporaryDirectory() as tmp:
    for name in ('wing', 'scan', 'cart'):
        svg = (root / 'art' / 'covers' / f'{name}.svg').read_text(encoding='utf8')
        page = pathlib.Path(tmp) / f'{name}.html'
        page.write_text('<!doctype html><style>html,body{margin:0;background:#000}svg{display:block}</style>' + svg, encoding='utf8')
        png = pathlib.Path(tmp) / f'{name}.png'
        subprocess.run([chrome, '--headless=new', '--hide-scrollbars', '--force-device-scale-factor=1',
                        '--window-size=1024,508', f'--screenshot={png}', page.as_uri()],
                       check=True, capture_output=True, timeout=60)
        img = Image.open(png).convert('RGB').crop((0, 0, 1024, 508))
        img.save(root / 'dist' / f'{name}.webp', 'WEBP', quality=80, method=6)
        print(name, (root / 'dist' / f'{name}.webp').stat().st_size, 'bytes')
