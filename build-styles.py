"""Rebuild the shared stylesheet after editing any of the source CSS files."""
from pathlib import Path
import gzip

root = Path(__file__).parent
sources = [
    'custom.css', 'visual-refinements.css', 'precision-v2.css', 'hero-v4.css',
    'page-ambient.css', 'header-refinements.css', 'mission-v4.css',
    'purpose-v4.css', 'purpose-frame.css', 'articles-v4.css',
    'products-v4.css', 'faq-footer-v4.css',
]
parts = [(root / name).read_bytes() for name in sources]
bundle = b'\n'.join(parts)
(root / 'site.css').write_bytes(bundle)
before = sum(len(gzip.compress(part)) for part in parts)
after = len(gzip.compress(bundle))
print(f'CSS requests: {len(parts)} -> 1; gzip bytes: {before} -> {after}')
