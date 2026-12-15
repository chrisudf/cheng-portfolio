"""Render the two sets of gallery posters using Chrome and cwebp or Pillow."""
import os, pathlib, shutil, subprocess, tempfile

root = pathlib.Path(__file__).resolve().parent.parent
chrome = os.environ.get('CHROME') or next((c for c in (
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    r'C:\Program Files\Google\Chrome\Application\chrome.exe',
    'chromium','google-chrome') if shutil.which(c)), None)
if not chrome:
    raise SystemExit('Set CHROME to the Chrome executable.')
with tempfile.TemporaryDirectory() as tmp:
    for src in sorted((root / 'art' / 'covers').glob('*.svg')):
        page = pathlib.Path(tmp) / (src.stem + '.html')
        png = page.with_suffix('.png')
        dest = root / 'dist' / (src.stem + '.webp')
        page.write_text('<!doctype html><meta charset="utf-8"><style>body{margin:0}svg{display:block}</style>' + src.read_text(encoding='utf8'), encoding='utf8')
        subprocess.run([chrome, '--headless=new', '--hide-scrollbars', '--disable-background-networking',
                        '--user-data-dir=' + tmp + '/profile','--force-device-scale-factor=1',
                        '--window-size=1024,508', '--virtual-time-budget=750', f'--screenshot={png}', page.as_uri()],
                       check=True, capture_output=True, timeout=60)
        if shutil.which('cwebp'):
            subprocess.run(['cwebp','-quiet','-q','80','-m','6','-crop','0','0','1024','508',str(png),'-o',str(dest)],check=True)
        else:
            from PIL import Image
            Image.open(png).convert('RGB').crop((0,0,1024,508)).save(dest,quality=80,method=6)
        print(dest.name, dest.stat().st_size, 'bytes')
