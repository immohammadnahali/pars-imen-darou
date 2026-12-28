const style = getComputedStyle(document.body);
const token = key => style.getPropertyValue('--pid-'+key).trim();
const palette = {
  blue:'عنوان‌ها',green:'اقدام اصلی','body-color':'متن بدنه','teal-800':'متن المنتور',
  muted:'متن فرعی',forest:'زمینهٔ تیره',light:'بوم صفحه',surface:'سطح روشن'
};
let hide;
function sample(parent,key,label){
  const button = document.createElement('button');
  const value = token(key);
  button.type = 'button';
  button.style.setProperty('--value',value);
  button.innerHTML = '<i></i><strong></strong><code></code><bdi></bdi>';
  button.querySelector('code').textContent = '--pid-'+key;
  button.querySelector('strong').textContent = label;
  button.querySelector('bdi').textContent = value;
  button.onclick = async () => {
    const name = '--pid-'+key;
    const notice = document.querySelector('.notice');
    try {
      await navigator.clipboard.writeText(name);
      notice.textContent = 'نام متغیر کپی شد';
    } catch { window.prompt('نام متغیر را کپی کنید',name); }
    clearTimeout(hide);
    hide = setTimeout(()=>notice.textContent='',2100);
  };
  document.querySelector(parent).append(button);
}
Object.entries(palette).forEach(([key,label])=>sample('.swatches',key,label));
[1,2,3,4,5,6,8,12,16].forEach(n=>sample('.measure','space-'+n,''));
['sm','md','lg','xl','2xl','pill'].forEach(n=>sample('.curves','radius-'+n,''));
const invalid = document.querySelector('#invalid');
invalid.required = true;
invalid.oninput = () => {
  invalid.setAttribute('aria-invalid',!invalid.validity.valid);
  document.querySelector('#hint').hidden = invalid.validity.valid;
};
