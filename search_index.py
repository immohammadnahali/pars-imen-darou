"""Build the local search index from published page markup and product records."""
import re
from html import unescape

def plain(fragment):
    return ' '.join(unescape(re.sub(r'<[^>]+>', ' ', fragment)).split())

def build_index(root, home, profiles):
    rows = []
    groups = dict(re.findall(r'data-mega-group="([^"]+)"[^>]*><strong>محصولات ([^<]+)', home))
    def add(kind, title, url, summary, image='', label='', terms=''):
        rows.append(dict(kind=kind, title=title, url=url, summary=summary,
                         image=image, label=label, terms=terms))
    for p in profiles:
        terms = ' '.join([p['form'], p['targets'], *p['active'], p['card']['description'], *p['card']['benefits'], p['overview'], *p['benefits'], p.get('mechanism') or '', *(p.get('composition') or []), p.get('absorption') or ''])
        add('product', p['name'], 'product.html?product='+p['slug'], p['summary'],
            p['image'], groups[p['group']], terms)
        rows[-1]['english'] = p['englishName']
    for path in sorted(root.glob('*.html')):
        if path.name in ('product.html','index.html','search.html','404.html'):
            continue
        page = path.read_text(encoding='utf8')
        title = plain(re.search(r'<title>(.*?)</title>',page,re.S)[1].split('|')[0])
        description = unescape(re.search(r'<meta name="description" content="([^"]*)"',page)[1])
        main = re.search(r'<main\b[^>]*>(.*?)</main>',page,re.S)[1]
        if path.name.startswith('article-'):
            body = main.split('class="read-text">',1)[1].split('class="read-end"',1)[0]
            category = groups.get(path.stem[8:], 'گیاهان دارویی')
            add('article', title, path.name, description, re.search(r'<img [^>]*src="([^"]+)"',main)[1], category, plain(body))
        elif path.name == 'gallery.html':
            for key,topic,card in re.findall(r'<a data-album="([^"]+)" data-topic="([^"]+)"(.*?)</a>',main,re.S):
                label = plain(re.search(r'<button [^>]*data-topic="'+topic+r'"[^>]*>(.*?)</button>',main)[1])
                add('album', plain(re.search(r'<strong>(.*?)</strong>',card)[1]),
                    path.name+'?album='+key, re.search(r'alt="([^"]*)"',card)[1],
                    re.search(r'<img [^>]*src="([^"]+)"',card)[1], label,
                    'گالری عکس تصاویر'+(' ویدئو فیلم' if 'data-video' in card else ''))
        else:
            body = '' if path.name in ('articles.html','products.html') else plain(main)
            add('page',title,path.name,description,terms=body)
    add('page','پرسش‌های متداول','index.html#pid-faq','پاسخ به پرسش‌های رایج دربارهٔ پارس ایمن دارو و محصولات شرکت.',terms='سوالات متداول '+plain(home.split('class="pid-faq-list">',1)[1].split('class="pid-small-promo"',1)[0]))
    add('page','صفحه اصلی','index.html','پارس ایمن دارو، گروه دانش‌بنیان توسعه داروهای گیاهی',terms='خانه')
    return rows
