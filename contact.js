const copyStatus = document.getElementById('copy-status');
let statusTimer;
document.querySelectorAll('[data-copy]').forEach(button => {
  button.addEventListener('click', async () => {
    const source = document.getElementById(button.dataset.copy);
    try {
      await navigator.clipboard.writeText(source.textContent);
      copyStatus.textContent = source.id === 'company-email' ? 'ایمیل کپی شد' : 'نشانی کپی شد';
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
  const values = new FormData(event.currentTarget);
  const subject = values.get('subject');
  const body = 'نام: ' + values.get('name') + '\nایمیل: ' + values.get('email') + '\n\n' + values.get('message');
  location.href = 'mailto:Parsimendaru@yahoo.com?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
});
