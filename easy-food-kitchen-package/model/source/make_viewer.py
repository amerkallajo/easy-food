#!/usr/bin/env python3
"""Build the quick network viewer plus the original self-contained offline viewer.

Run after build_model.py and npm run build:viewer:
    python make_viewer.py [path/to/viewer.bundle.js]

viewer.html: small HTML, embedded Three.js bundle and metadata, lazy external GLB.gz files.
viewer-offline.html: complete single-file viewer with both embedded models.
"""
import base64
import gzip
import json
import os
import shutil
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
VW = os.path.join(HERE, '..', 'viewer')
bundle_path = sys.argv[1] if len(sys.argv) > 1 else os.path.join(HERE, 'viewer.bundle.js')

with open(os.path.join(HERE, 'viewer.template.html'), encoding='utf-8') as f:
    template = f.read()
with open(os.path.join(VW, 'model-data.js'), encoding='utf-8') as f:
    full_data = f.read()
with open(bundle_path, encoding='utf-8') as f:
    bundle = f.read()

prefix = 'window.EASYFOOD_MODELS = '
if not full_data.startswith(prefix):
    raise ValueError('Unexpected model-data.js format')
data = json.loads(full_data[len(prefix):].strip().removesuffix(';'))
metadata = {key: {k: v for k, v in model.items() if k != 'glb'}
            for key, model in data.items()}
for key in ('A', 'B'):
    if key not in metadata or not metadata[key].get('site') or not metadata[key].get('stations'):
        raise ValueError(f'Missing metadata for layout {key}')
    model_path = os.path.join(HERE, '..', f'easy-food-kitchen-{key}.glb')
    if not os.path.isfile(model_path):
        raise FileNotFoundError(f'Missing GLB for layout {key}')
    # Omit timestamps and local filenames so rebuilding unchanged models is reproducible.
    with open(model_path, 'rb') as model, open(model_path + '.gz', 'wb') as output:
        with gzip.GzipFile(filename='', mode='wb', fileobj=output, mtime=0, compresslevel=9) as compressed:
            shutil.copyfileobj(model, compressed)
    print(f"Layout {key}: {os.path.getsize(model_path + '.gz') / 1e6:.2f} MB compressed")
lite_data = 'window.EASYFOOD_META = ' + json.dumps(metadata, ensure_ascii=False, separators=(',', ':')) + ';'

def escape_script(js):
    return js.replace('</script', '<\\/script').replace('<!--', '<\\!--')

def write_viewer(filename, payload):
    # Reuse cached site assets online. Embed every dependency in the downloadable HTML.
    def asset(name, media):
        rel = '../../../assets/' + name
        if filename == 'viewer.html':
            return rel
        with open(os.path.join(HERE, rel), 'rb') as f:
            return f'data:{media};base64,' + base64.b64encode(f.read()).decode('ascii')
    html = template.replace('__ICON__', asset('daylight/icon.svg', 'image/svg+xml'))
    html = html.replace('__LOGO__', asset('daylight/logo.svg', 'image/svg+xml'))
    for font in ['Alexandria', 'BricolageGrotesque']:
        html = html.replace(f'__{font}__', asset(f'fonts/{font}-Variable.woff2', 'font/woff2'))
    html = html.replace('/*__DATA__*/', escape_script(payload), 1)
    html = html.replace('/*__BUNDLE__*/', escape_script(bundle), 1)
    if '/*__DATA__*/' in html or '/*__BUNDLE__*/' in html:
        raise ValueError('Unfilled viewer template placeholders')
    output = os.path.join(VW, filename)
    with open(output, 'w', encoding='utf-8', newline='\n') as f:
        f.write(html)
    print(f'{filename}: {os.path.getsize(output) / 1e6:.2f} MB')

write_viewer('viewer.html', lite_data)
write_viewer('viewer-offline.html', full_data)
