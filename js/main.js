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
const serverDelivery = form.dataset.delivery === 'server' && location.protocol !== 'file:';
if (serverDelivery) submitButton.querySelector('span').textContent = 'Send message';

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

function emailDraft({ name, email, subject, message }) {
  const address = document.querySelector('.contacts a[href^="mailto:"]').href;
  const body = encodeURIComponent(`${message}\n\n${name}\n${email}`);
  return `${address}?subject=${encodeURIComponent(subject)}&body=${body}`;
}

function showEmailFallback(payload) {
  const draft = document.createElement('a');
  draft.href = emailDraft(payload);
  draft.textContent = 'Open an email draft';
  statusMessage.replaceChildren('Delivery could not be confirmed. ', draft, ' to send it directly.');
}

form.addEventListener('input', event => {
  event.target.setCustomValidity('');
  statusMessage.replaceChildren();
});

form.addEventListener('submit', async event => {
  event.preventDefault();
  if (submitButton.disabled) return;

  const payload = {};
  for (const [field, value] of new FormData(form)) {
    payload[field] = value.trim();
    if (!payload[field]) {
      form.elements.namedItem(field).setCustomValidity('Please fill out this field.');
      form.reportValidity();
      return;
    }
  }

  if (!serverDelivery) {
    statusMessage.textContent = 'Send the draft in your email app. If it didn’t open, email mahendranimse27@gmail.com directly.';
    location.href = emailDraft(payload);
    return;
  }

  submitButton.disabled = true;
  statusMessage.textContent = 'Sending…';
  try {
    const response = await fetch('/api/contact', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(20000),
    });
    const result = await response.json();
    if (response.ok && result.ok) {
      statusMessage.textContent = 'Message sent. Thank you for reaching out!';
      const current = new FormData(form);
      if (Object.keys(payload).every(key => current.get(key).trim() === payload[key])) {
        form.reset();
      }
    } else if (response.status === 400) {
      statusMessage.textContent = result.error;
    } else {
      showEmailFallback(payload);
    }
  } catch {
    showEmailFallback(payload);
  } finally {
    submitButton.disabled = false;
  }
});
