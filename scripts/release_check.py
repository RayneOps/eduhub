"""Run after npm run release. Serve extensionless Pages URLs for local QA."""
from pathlib import Path
from xml.etree import ElementTree
import json,re,sys
from http.server import SimpleHTTPRequestHandler,ThreadingHTTPServer
root=Path(__file__).resolve().parents[1]/'frontend'/'dist'
urls=[n.text for n in ElementTree.parse(root/'sitemap.xml').findall('.//{*}loc')]
assert len(urls)==14 and len(set(urls))==14
def asset(path):
    return root/((path.strip('/') or 'index') + '.html') if '.' not in path else root/path.lstrip('/')
for url in urls:
    path=url.removeprefix('https://eduhub.rayneops.dev')
    page=asset(path).read_text()
    assert 'noindex' not in page and 'rel="canonical" href="'+url+'"' in page
    assert json.loads(re.search(r'application/ld\+json">(.*?)</script>',page)[1])['url']==url
    for link in re.findall(r'(?:src|href)="(/[^"]*)"',page):
        assert asset(link).is_file(),link
print(len(urls),'public URLs passed')
if '--serve' in sys.argv:
    class Handler(SimpleHTTPRequestHandler):
        def do_GET(self):
            path=self.path.split('?')[0]
            if '..' in path or path.startswith('//'):return self.send_error(400)
            if '.' not in path:self.path=path+'.html' if path!='/' else '/index.html'
            super().do_GET()
        def end_headers(self):
            for line in (root/'_headers').read_text().splitlines()[1:]:
                self.send_header(*line.strip().split(': ',1))
            super().end_headers()
    import os
    os.chdir(root)
    ThreadingHTTPServer(('127.0.0.1',8788),Handler).serve_forever()
