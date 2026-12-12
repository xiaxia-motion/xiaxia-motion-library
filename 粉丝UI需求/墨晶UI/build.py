"""用 Python 标准库生成独立演示与便于交接的源码包。"""
from pathlib import Path
from zipfile import ZipFile, ZIP_DEFLATED
from base64 import b64encode
import re

root = Path(__file__).resolve().parent
out = root / '交付'
out.mkdir(exist_ok=True)


def inline(source, dest):
    def read(path):
        return (root / path).read_text(encoding='utf-8')
    html = read(source)
    html = re.sub(r'<link rel="stylesheet" href="([^"]+)">', lambda m: '<style>\n'+read(m[1])+'\n</style>', html)
    html = re.sub(r'<script src="([^"]+)"></script>', lambda m: '<script>\n'+read(m[1])+'\n</script>', html)
    html = re.sub(r'url\("(art/[^"]+\.svg)"\)', lambda m: 'url("data:image/svg+xml;base64,'+b64encode((root/m[1]).read_bytes()).decode()+'")', html)
    (out / dest).write_text(html, encoding='utf-8')


inline('index.html', '墨晶工作台.html')
inline('deck.html', '横向抽拉卡片.html')
files = ['index.html', 'deck.html', 'app.js', 'sample.js', 'app.css', 'kit/ink.css',
         'kit/ink.js', 'kit/chart.js', 'kit/deck.js', 'art/orbit.svg', 'build.py', '使用说明.md']
with ZipFile(out / '墨晶UI-组件源码.zip', 'w', ZIP_DEFLATED) as z:
    for name in files:
        z.write(root / name, '墨晶UI/' + name)
    for name in ('墨晶工作台.html', '横向抽拉卡片.html'):
        z.write(out / name, '墨晶UI/交付/' + name)

