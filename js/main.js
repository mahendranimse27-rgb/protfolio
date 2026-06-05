/* ── NAVBAR SCROLL ── */
const navbar = document.getElementById('navbar');
window.addEventListener('scroll', () => {
  navbar.classList.toggle('scrolled', window.scrollY > 40);
  highlightNav();
});

/* ── HAMBURGER MENU ── */
const hamburger = document.getElementById('hamburger');
const navLinks  = document.querySelector('.nav-links');
hamburger.addEventListener('click', () => navLinks.classList.toggle('open'));
document.querySelectorAll('.nav-links a').forEach(a =>
  a.addEventListener('click', () => navLinks.classList.remove('open'))
);

/* ── ACTIVE NAV LINK ── */
function highlightNav() {
  const sections = document.querySelectorAll('section[id]');
  const scrollY  = window.scrollY + 120;
  sections.forEach(s => {
    const link = document.querySelector(`.nav-links a[href="#${s.id}"]`);
    if (!link) return;
    link.classList.toggle('active', scrollY >= s.offsetTop && scrollY < s.offsetTop + s.offsetHeight);
  });
}
highlightNav();

/* ── SCROLL FADE-IN ── */
const fadeEls = document.querySelectorAll(
  '.stat-card, .skill-category, .project-card, .timeline-item, .cert-card, .lang-card, .about-text, .about-stats, .contact-info, .contact-form'
);
fadeEls.forEach(el => el.classList.add('fade-up'));

const observer = new IntersectionObserver(entries => {
  entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('visible'); observer.unobserve(e.target); } });
}, { threshold: 0.1 });
fadeEls.forEach(el => observer.observe(el));

/* ── CONTACT FORM (talks to backend /api/contact) ── */
const form      = document.getElementById('contactForm');
const formMsg   = document.getElementById('form-msg');
const submitBtn = document.getElementById('submitBtn');

form.addEventListener('submit', async (e) => {
  e.preventDefault();
  const btnText   = submitBtn.querySelector('.btn-text');
  const btnLoader = submitBtn.querySelector('.btn-loader');

  btnText.hidden   = true;
  btnLoader.hidden = false;
  submitBtn.disabled = true;
  formMsg.className = 'form-msg';
  formMsg.style.display = 'none';

  const payload = {
    name:    form.name.value.trim(),
    email:   form.email.value.trim(),
    subject: form.subject.value.trim(),
    message: form.message.value.trim(),
  };

  try {
    const res  = await fetch('/api/contact', {
      method:  'POST',
      headers: { 'Content-Type': 'application/json' },
      body:    JSON.stringify(payload),
    });
    const data = await res.json();
    if (res.ok) {
      formMsg.className   = 'form-msg success';
      formMsg.textContent = '✓ Message sent! I\'ll get back to you soon.';
      form.reset();
    } else {
      throw new Error(data.error || 'Something went wrong.');
    }
  } catch (err) {
    formMsg.className   = 'form-msg error';
    formMsg.textContent = '✗ ' + (err.message || 'Failed to send. Please try emailing directly.');
  } finally {
    btnText.hidden   = false;
    btnLoader.hidden = true;
    submitBtn.disabled = false;
  }
});
