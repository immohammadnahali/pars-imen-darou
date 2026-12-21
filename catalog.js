const sections = [...document.querySelectorAll('.groups section')];
const buttons = [...document.querySelectorAll('.journal-filters button')];
const listingBySlug = new Map();
const cardsBySlug = new Map(window.pidProductsData.map(item => [item.slug, item]));
for (const card of document.querySelectorAll('.listing article')) {
  const slug = new URL(card.querySelector('.catalog-profile-link').href).searchParams.get('product');
  listingBySlug.set(slug, card);
  const product = cardsBySlug.get(slug);
  const details = document.createElement('details');
  const summary = document.createElement('summary');
  summary.textContent = 'شناخت فرآورده';
  summary.setAttribute('aria-label', 'اطلاعات بیشتر دربارهٔ ' + card.querySelector('h3').textContent);
  const description = document.createElement('p');
  description.textContent = product?.description ?? card.querySelector('p').textContent;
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
  const link = card.querySelector('a:not(.catalog-profile-link)');
  link.before(details);
}
function selectGroup() {
  const target = document.getElementById(location.hash.slice(1));
  const section = target?.closest('.groups section') ?? sections.find(item => item.id === new URLSearchParams(location.search).get('category')) ?? sections[0];
  document.querySelector('.catalog-studio').dataset.group = section.id;
  document.querySelector('.catalog-intro').style.setProperty(
    '--category-art', 'url("assets/product-hero-' + section.id + '.webp")'
  );
  sections.forEach(item => { item.hidden = item !== section; });
  for (const intro of document.querySelectorAll('[data-intro]')) {
    intro.hidden = intro.dataset.intro !== section.id;
    if (intro.hidden) intro.querySelector('details').open = false;
  }
  buttons.forEach(button => button.setAttribute('aria-pressed',String(button.dataset.topic === section.id)));

  const card = target?.closest('.listing article');
  const productIntro = document.querySelector('.hero-product');
  productIntro.hidden = !card;
  const featured = {
    poultry:['broncofin','immunofin'],livestock:['calf-immunofin','puc'],
    aquatic:['immunofish','pi222'],bees:['varrocide'],horses:['artiwell','equine-aftofin'],
    pets:['pet-immunofin'],'ornamental-birds':['bird-anzofin','bird-immunofin']
  };
  const photos = card ? [card] : (featured[section.id] || []).map(slug => listingBySlug.get(slug)).filter(Boolean);
  const images = photos.map(item => {
    const image = new Image();
    const photo = item.querySelector('.product-photo');
    for (const attr of ['width', 'height', 'src']) image.setAttribute(attr, photo.getAttribute(attr));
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
selectGroup();

function showLinkedIntroduction() {
  const target = document.getElementById(location.hash.slice(1));
  if (target?.closest('.groups section')) {
    document.querySelector('.catalog-intro').scrollIntoView({block:'start', behavior:'instant'});
  }
}
window.addEventListener('load', showLinkedIntroduction, {once:true});
