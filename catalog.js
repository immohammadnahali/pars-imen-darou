const sections = [...document.querySelectorAll('.groups section')];
const buttons = [...document.querySelectorAll('.journal-filters button')];
const lookup = document.querySelector('#lookup');
const statusLine = document.querySelector('#matches');
const extraDetails = {
  27: 'در بروشور مایکوتوکسیفین، چند گروه از سموم قارچی خوراک طیور در یک جدول مقایسه شده‌اند. بخش ترکیبات نیز نقش مخمر، مواد معدنی جاذب و اسیدهای آلی را شرح می‌دهد.',
  28: 'ویتاژل برای نخستین روز زندگی جوجه طراحی شده است. این ژل رطوبت و مواد مغذی را همراه با ترکیبات گیاهی آویشن و اورگانو در اختیار جوجه قرار می‌دهد.',
  29: 'در فرمول پلاس، ترکیباتی از نعناع، اسطوخودوس و همیشه‌بهار در یک کرم موضعی گرد آمده‌اند. بروشور شرکت این فرمول را برای نرم نگه‌داشتن پوست پستان و مراقبت از ترک‌های پوستی معرفی می‌کند.',
  30: 'ایمونوفین پلاس در بروشور شرکت برای مراقبت از بافت ملتهب نای طیور معرفی شده است. سرخارگل و ترکیبات گیاهی همراه آن در بخش ترکیبات این فرآورده شرح داده شده‌اند.',
  31: 'این شکل مایع بیوهربال برای طیور معرفی شده است. سیر، آویشن و بادرنجبویه از گیاهان ذکرشده در بروشور آن هستند و کاربرد محصول با اشتها و تغذیهٔ گله ارتباط دارد.',
  32: 'در کاتالوگ بوقلمون، بیوهربال در دو شکل مایع و پودری معرفی شده است. برای هر شکل، ترکیبات و کاربرد تغذیه‌ای جداگانه توضیح داده شده‌اند.'
};
for (const card of document.querySelectorAll('.listing article')) {
  const index = Number(card.id.slice('product-'.length));
  const product = window.pidProductsData[index];
  const details = document.createElement('details');
  const summary = document.createElement('summary');
  summary.textContent = 'شناخت فرآورده';
  summary.setAttribute('aria-label', 'اطلاعات بیشتر دربارهٔ ' + card.querySelector('h3').textContent);
  const description = document.createElement('p');
  description.textContent = product?.description ?? extraDetails[index];
  details.append(summary, description);
  if (product?.benefits?.length) {
    const heading = document.createElement('strong');
    heading.className = 'features-heading';
    heading.textContent = 'ویژگی‌های محصول';
    details.append(heading);
    const list = document.createElement('ul');
    for (const benefit of product.benefits) {
      const item = document.createElement('li');
      item.textContent = benefit;
      list.append(item);
    }
    details.append(list);
  }
  const link = card.querySelector('a');
  link.before(details);
  details.append(link);
}
function normalize(value) {
  return value.replace(/ي/g,'ی').replace(/ك/g,'ک').replace(/[\s\u200c-]+/g,'').toLowerCase();
}
function filterProducts() {
  const section = sections.find(item => !item.hidden);
  const query = normalize(lookup.value);
  let count = 0;
  for (const card of section.querySelectorAll('article')) {
    card.hidden = !normalize(card.textContent).includes(query);
    if (!card.hidden) count++;
  }
  statusLine.textContent = query ? (count ? count.toLocaleString('fa-IR') + ' محصول' : 'در این گروه محصولی با این عبارت پیدا نشد.') : '';
}
function selectGroup() {
  const target = document.getElementById(location.hash.slice(1));
  const section = target?.closest('.groups section') ?? sections.find(item => item.id === new URLSearchParams(location.search).get('category')) ?? sections[0];
  document.querySelector(".catalog-studio").dataset.group = section.id;
  sections.forEach(item => { item.hidden = item !== section; });
  for (const intro of document.querySelectorAll('[data-intro]')) {
    intro.hidden = intro.dataset.intro !== section.id;
    if (intro.hidden) intro.querySelector('details').open = false;
  }
  buttons.forEach(button => button.setAttribute('aria-pressed',String(button.dataset.topic === section.id)));
  lookup.value = '';
  filterProducts();
  const card = target?.closest('.listing article');
  const productIntro = document.querySelector('.hero-product');
  productIntro.hidden = !card;
  const featured = {poultry:[4,6],livestock:[9,10],aquatic:[13,15],bees:[17],horses:[18,19],pets:[23],'ornamental-birds':[24,26]};
  const photos = card ? [card] : featured[section.id].map(index => document.getElementById('product-' + index));
  const images = photos.map(item => {
    const image = new Image();
    image.src = item.querySelector('.product-photo').getAttribute('src').replace('-display.webp','.webp');
    image.alt = item.querySelector('h3').textContent;
    return image;
  });
  document.querySelector('.pack-display').replaceChildren(...images);
  document.querySelector('.catalog-studio figcaption').textContent = images.map(image => image.alt).join('　·　');
  if (card) {
    document.querySelector('[data-intro="' + section.id + '"]').hidden = true;
    productIntro.querySelector('h2').textContent = card.querySelector('h3').textContent;
    productIntro.querySelector('p').textContent = card.querySelector('details p').textContent;
    productIntro.querySelector('a').href = '#' + card.id;
    card.querySelector('details').open = true;
  }
}
buttons.forEach(button => button.addEventListener('click', () => {
  const url = new URL(location.href);
  url.searchParams.set('category', button.dataset.topic);
  url.hash = button.dataset.topic;
  history.pushState(null,'',url);
  selectGroup();
  document.querySelector('.catalog-intro').scrollIntoView({block:'start'});
}));
window.addEventListener('popstate', selectGroup);
window.addEventListener('hashchange', selectGroup);
lookup.addEventListener('input', filterProducts);
document.querySelector('.pid-search-open').addEventListener('click', () => lookup.focus());
selectGroup();

function showLinkedIntroduction() {
  const target = document.getElementById(location.hash.slice(1));
  if (target?.closest('.groups section')) {
    document.querySelector('.catalog-intro').scrollIntoView({block:'start', behavior:'instant'});
  }
}
window.addEventListener('load', showLinkedIntroduction, {once:true});
window.addEventListener('hashchange', showLinkedIntroduction);
