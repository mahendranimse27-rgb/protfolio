const root = document.documentElement;
const themeButton = document.querySelector('.theme');
const menuButton = document.querySelector('.menu-toggle');
const menu = document.getElementById('menu');

document.getElementById('year').textContent = new Date().getFullYear();

function setTheme(theme) {
  root.dataset.theme = theme;
  themeButton.setAttribute('aria-pressed', String(theme === 'dark'));
}

try {
  setTheme(localStorage.getItem('theme') === 'dark' ? 'dark' : 'light');
} catch {
  setTheme('light');
}

themeButton.addEventListener('click', () => {
  setTheme(root.dataset.theme === 'dark' ? 'light' : 'dark');
  try {
    localStorage.setItem('theme', root.dataset.theme);
  } catch {
    // The theme can still be switched when storage is disabled.
  }
});

function setMenu(open) {
  menu.classList.toggle('open', open);
  menuButton.setAttribute('aria-expanded', String(open));
}

menuButton.addEventListener('click', () => {
  setMenu(!menu.classList.contains('open'));
  if (menu.classList.contains('open')) menu.querySelector('a').focus();
});
document.addEventListener('click', event => {
  if (!menuButton.contains(event.target)) setMenu(false);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && menu.classList.contains('open')) {
    setMenu(false);
    menuButton.focus();
  }
});
document.addEventListener('focusin', event => {
  if (!event.target.closest('nav')) setMenu(false);
});

const sections = [...document.querySelectorAll('main > section')];
const header = document.querySelector('header');
let activeLink = menu.querySelector('[aria-current]');

function updateNavigation() {
  const position = header.offsetHeight + 90;
  const atBottom = window.innerHeight + window.scrollY >= root.scrollHeight - 1;
  const section = atBottom ? sections.at(-1) : sections.findLast(item => item.getBoundingClientRect().top <= position);
  const link = menu.querySelector(`a[href="#${section?.id}"]`);
  if (activeLink === link) return;
  activeLink?.removeAttribute('aria-current');
  link?.setAttribute('aria-current', 'location');
  activeLink = link;
}

updateNavigation();
window.addEventListener('scroll', updateNavigation, { passive: true });
window.addEventListener('resize', updateNavigation);

const form = document.getElementById('contactForm');
const statusMessage = form.querySelector('[role="status"]');
const submitButton = form.querySelector('button');
const subjectField = form.elements.namedItem('subject');
document.querySelectorAll('.project details a[href="#contact"]').forEach(link => {
  link.addEventListener('click', () => {
    const project = link.closest('article').querySelector('h3').textContent;
    if (!subjectField.value || subjectField.value === subjectField.dataset.suggestion) {
      subjectField.value = 'Question about ' + project;
      subjectField.dataset.suggestion = subjectField.value;
    }
    statusMessage.replaceChildren();
  });
});

function openWhatsApp({ name, email, subject, message }) {
  const phone = document.querySelector('.contacts a[href^="tel:"]').href.replace(/\D/g, '');
  const text = [subject, message, name, email].join('\n\n');
  const url = new URL('https://wa.me/' + phone);
  url.searchParams.set('text', text);
  window.open(url.href, '_blank', 'noopener,noreferrer');

  const link = document.createElement('a');
  link.href = url.href;
  link.target = '_blank';
  link.rel = 'noopener noreferrer';
  link.textContent = 'Open WhatsApp';
  statusMessage.replaceChildren('Tap Send in WhatsApp to finish. ', link);
}

form.addEventListener('input', event => {
  event.target.setCustomValidity('');
  statusMessage.replaceChildren();
});

async function sendContactEmail(payload) {
  const viaFormSubmit = form.dataset.provider === 'formsubmit';
  const data = viaFormSubmit
    ? { ...payload, _subject: '[Portfolio] ' + payload.subject }
    : payload;
  const response = await fetch(form.action, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify(data),
    signal: AbortSignal.timeout(20000),
  });
  const result = await response.json();
  if (!viaFormSubmit) return { ok: response.ok && result.ok, error: result.error };
  if (/activat|confirm your email/i.test(result.message || '')) {
    return { ok: false, error: 'Email activation is pending. Please use WhatsApp for now.' };
  }
  return { ok: response.ok && String(result.success) === 'true' };
}

form.addEventListener('submit', async event => {
  event.preventDefault();
  if (submitButton.disabled) return;

  const payload = {};
  for (const [field, value] of new FormData(form)) {
    if (field === '_honey') {
      if (value) return;
      continue;
    }
    payload[field] = value.trim();
    if (!payload[field]) {
      form.elements.namedItem(field).setCustomValidity('Please fill out this field.');
      form.reportValidity();
      return;
    }
  }

  if (event.submitter?.value === 'whatsapp') {
    openWhatsApp(payload);
    return;
  }

  const buttons = form.querySelectorAll('button');
  buttons.forEach(button => { button.disabled = true; });
  submitButton.querySelector('span').textContent = 'Sending…';
  try {
    const result = await sendContactEmail(payload);
    if (result.ok) {
      statusMessage.textContent = 'Message sent. Thank you for reaching out!';
      const current = new FormData(form);
      if (Object.keys(payload).every(key => current.get(key).trim() === payload[key])) {
        form.reset();
      }
    } else {
      statusMessage.textContent = result.error || 'Email unavailable. Please try WhatsApp.';
    }
  } catch {
    statusMessage.textContent = 'Delivery could not be confirmed. Your message is still here. Please try WhatsApp.';
  } finally {
    buttons.forEach(button => { button.disabled = false; });
    submitButton.querySelector('span').textContent = 'Send message';
  }
});
