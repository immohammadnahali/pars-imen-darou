const copyStatus = document.getElementById('copy-status');
let statusTimer;
document.querySelectorAll('[data-copy]').forEach(button => {
  button.addEventListener('click', async () => {
    const source = document.getElementById(button.dataset.copy);
    try {
      await navigator.clipboard.writeText(source.textContent);
      copyStatus.textContent = source.id === 'company-mobile' ? 'شماره کپی شد' : source.id === 'company-email' ? 'ایمیل کپی شد' : 'نشانی کپی شد';
    } catch {
      window.getSelection().selectAllChildren(source);
      copyStatus.textContent = 'متن انتخاب شد. از گزینهٔ کپی دستگاه استفاده کنید.';
    }
    clearTimeout(statusTimer);
    statusTimer = setTimeout(() => { copyStatus.textContent = ''; }, 3000);
  });
});

document.getElementById('contact-form')?.addEventListener('submit', event => {
  event.preventDefault();
  const form = event.currentTarget;
  const values = new FormData(form);
  const subject = 'پیام از سایت پارس ایمن دارو';
  const body = [values.get('name'), values.get('email'), '', values.get('message')].join('\r\n');
  form.querySelector('[role=status]').textContent = 'برای ارسال، پیام را در برنامهٔ ایمیل خود تأیید کنید. اگر برنامه باز نشد، از نشانی ایمیل بالای صفحه استفاده کنید.';
  location.href = form.action + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
});
