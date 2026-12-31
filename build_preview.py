"""Assemble a local, single-file preview with the current projects and media."""
from pathlib import Path
from base64 import b64encode
import mimetypes, json, re

base = Path(__file__).resolve().parent
def source(name):
    return (base/name).read_text(encoding='utf-8-sig')

def embed(name):
    path = (base/name).resolve()
    if not path.is_relative_to(base):
        raise ValueError('External file')
    mime = mimetypes.guess_type(name)[0] or 'application/octet-stream'
    return 'data:'+mime+';base64,'+b64encode(path.read_bytes()).decode('ascii')

html = source('index.html')
for css in ('tokens.css','maratos.css'):
    html = re.sub(r'<link rel="stylesheet" href="'+re.escape(css)+r'(?:\?[^"]*)?">', lambda _: '<style>'+source(css)+'</style>', html)
html = re.sub(r'(?<=")(?:dsh-fonts|assets)/[\w./-]+(?=")', lambda m:embed(m[0]), html)
data = json.loads(source('data.json'))
for work in data['works']:
    work['image'] = embed(work['image'])
js = source('portfolio.js')
# File previews never connect to the admin service.
js = js[:js.index('  /* ---------- вход владельца')]+'})();'
payload = json.dumps(data,ensure_ascii=False).replace('<', r'\u003c')
js = js.replace("fetch('data.json', { cache: 'no-store' })", 'Promise.resolve(new Response(JSON.stringify('+payload+')))')
html = re.sub(r'<script src="portfolio\.js(?:\?[^"]*)?"></script>', lambda _: '<script>'+js+'</script>', html)
out = base.parent/'MaratOS.html'
out.write_text(html, encoding='utf8')
print('MaratOS.html', out.stat().st_size, 'bytes')
