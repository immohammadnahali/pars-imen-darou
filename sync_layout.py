"""Run after editing the home header/footer or article list. Also called by build-styles.py."""
from pathlib import Path
import re
import json
from html import escape
from search_index import build_index

root = Path(__file__).resolve().parent

def sync_layout():
    path = root / 'index.html'
    home = path.read_bytes().decode()
    profiles = json.loads((root / 'products-source.json').read_text(encoding='utf8'))
    by_slug = {p['slug']: p for p in profiles}
    if len(by_slug) != len(profiles):
        raise ValueError('Duplicate product slug')
    cards = []
    for p in profiles:
        if not (root / p['image']).is_file() or (p['catalog'] and not (root / p['catalog'].split('#')[0]).is_file()):
            raise ValueError(p['slug'])
        cards.append({k:p[k] for k in ('slug','group','name')} | p['card'])
    def emit(file, variable, data):
        payload = json.dumps(data, ensure_ascii=False, separators=(',', ':'))
        (root / file).write_bytes(f'// Generated from products-source.json by sync_layout.py\nwindow.{variable} = {payload};\n'.encode())
    emit('products-data.js','pidProductsData',cards)
    emit('product-profiles.js','pidProductProfiles',
         [{k:v for k,v in p.items() if k != 'card'} for p in profiles])

    def home_card(m):
        p = by_slug[m[1]]
        body = m[0]
        body = re.sub(r'(<h3[^>]*>).*?</h3>',lambda h:h[1]+escape(p['name'])+'</h3>',body)
        body = re.sub(r'(<p class="products-summary">).*?</p>',lambda h:h[1]+escape(p['summary'])+'</p>',body)
        details = '<p>'+escape(p['card']['description'])+'</p><ul>'
        details += ''.join('<li>'+escape(v)+'</li>' for v in p['card']['benefits'][:3])+'</ul>'
        return re.sub(r'(<div class="products-full">).*?</ul>',lambda h:h[1]+details,body)
    home = re.sub(r'data-slug="([^"]+)".*?</article>',home_card,home)
    catalog = root / 'products.html'
    listing = catalog.read_bytes().decode()
    listed = set()
    def listing_card(m):
        listed.add(m[1])
        p = by_slug[m[1]]
        body = re.sub(r'<h3>.*?</h3><p>.*?</p>',lambda _: '<h3>'+escape(p['name'])+'</h3><p>'+escape(p['summary'])+'</p>',m[0])
        body = re.sub(r'href="assets/catalogs/[^"]+"',lambda _: 'href="'+escape(p['catalog'])+'"',body)
        return re.sub(r'(<img class="product-photo" )[^>]+>',lambda h: h[1]+f'src="{escape(p["image"])}" loading="lazy" alt="{escape(p["name"])}" width="{p["width"]}" height="{p["height"]}">',body)
    listing, count = re.subn(r'<article id="product-\d+">(?:(?!</article>).)*?product.html\?product=([a-z0-9-]+)".*?</article>',listing_card,listing)
    if count != len(profiles) or listed != set(by_slug):
        raise ValueError('Check product listing')
    catalog.write_bytes(listing.encode())
    def menu(match):
        links = ''.join(
            f'<a href="product.html?product={escape(p["slug"])}" data-english="{escape(p["englishName"])}">{escape(p["name"])} <span aria-hidden="true">←</span></a>'
            for p in profiles if p['group'] == match[2])
        return match[1] + links + '</section>'
    home = re.sub(r'(<section data-mega-group="([^"]+)"(?: hidden)?><strong>.*?</strong>).*?</section>', menu, home, flags=re.S)
    if home.count('data-english=') != len(profiles):
        raise ValueError('Product menu and profiles disagree')
    if home.encode() != path.read_bytes():
        path.write_bytes(home.encode())
    for path in root.glob('*.html'):
        if path.name == 'index.html':
            continue
        original = path.read_bytes()
        page = original.decode('utf8')
        current = path.name
        if current.startswith('article-'):
            current = 'articles.html'
        elif current == 'product.html':
            current = 'products.html'
        for tag in ('header', 'footer'):
            pattern = re.compile(f'<{tag} class="pid-{tag}".*?</{tag}>', re.S)
            fragment = pattern.search(home)[0].replace("\r\n", "\n").replace(' aria-current="page"', '')
            fragment = fragment.replace('href="#pid-', 'href="index.html#pid-')
            if tag == 'header':
                link = f'href="{current}"'
                fragment = fragment.replace(link, link + ' aria-current="page"', 1)
            if '\r\n' in page:
                fragment = fragment.replace('\n','\r\n')
            page, count = pattern.subn(lambda _: fragment, page)
            if count != 1:
                raise ValueError(f'{path.name}: expected one {tag}')
        if page.encode() != original:
            path.write_bytes(page.encode())

    emit('search-data.js', 'pidSearchData', build_index(root, home, profiles))

if __name__ == '__main__':
    sync_layout()
