"""Rebuild the shared stylesheet after editing any of the source CSS files."""
from pathlib import Path
import gzip
import re
import sys

root = Path(__file__).resolve().parent
local_tools = root.parent / '.css-tools'
if local_tools.is_dir():
    sys.path.append(str(local_tools))
import rcssmin

sources = [
    'design-system/tokens.css', 'design-system/components.css',
    'custom.css', 'visual-refinements.css', 'precision-v2.css', 'hero-v4.css',
    'page-ambient.css', 'header-refinements.css', 'mission-v4.css',
    'purpose-v4.css', 'purpose-frame.css', 'articles-v4.css',
    'products-v4.css', 'faq-footer-v4.css', 'landing-slides.css',
]

landing_only = {'hero-v4.css', 'mission-v4.css', 'purpose-v4.css', 'purpose-frame.css',
                'articles-v4.css', 'products-v4.css', 'landing-slides.css'}

def validate_tokens():
    # Ignore generated bundles so stale definitions cannot mask a typo.
    paths = [root / name for name in sources]
    paths.extend(p for p in root.glob('*.css')
                 if p not in paths and p.name not in ('inner.css', 'site.css')
                 and not p.name.endswith('.source.css'))
    paths.append(root / 'design-system/guide.css')
    css = '\n'.join(path.read_text(encoding='utf-8') for path in paths)
    declared = set(re.findall(r'(--pid-[\w-]+)\s*:', css))
    required = set(re.findall(r'var\(\s*(--pid-[\w-]+)\s*\)', css))
    if required - declared:
        raise ValueError(f'Undefined CSS tokens: {sorted(required - declared)}')

validate_tokens()

def build(filename, names):
    source = '\n'.join((root / name).read_text(encoding='utf-8') for name in names)
    bundle = rcssmin.cssmin(source).encode('utf-8')
    (root / filename).write_bytes(bundle)
    print(f'{filename}: {len(bundle)} bytes, gzip {len(gzip.compress(bundle))} bytes')

build('site.css', sources)
build('inner.css', [name for name in sources if name not in landing_only])

from sync_layout import sync_layout
sync_layout()
