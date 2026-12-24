const fs = require('node:fs');
const path = require('node:path');

// Only files listed here are public. Vercel builds api/contact.js separately.
const files = [
  'css/style.css',
  'css/dm-sans.woff2',
  'css/dm-sans-LICENSE.txt',
  'images/mahendra.jpg',
  'js/main.js',
  'Mahendra-Nimse-Resume.pdf',
];

for (const file of files) {
  const destination = path.join(__dirname, '..', 'dist', file);
  fs.mkdirSync(path.dirname(destination), { recursive: true });
  fs.copyFileSync(path.join(__dirname, '..', file), destination);
}

// Only the delivery route changes. The app password stays on the server.
let html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
if (process.env.GMAIL_APP_PASSWORD) {
  html = html
    .replace('action="https://formsubmit.co/ajax/mahendranimse27@gmail.com" data-provider="formsubmit"', 'action="/api/contact"')
    .replace('Send by email via FormSubmit', 'Send by email');
}
fs.writeFileSync(path.join(__dirname, '..', 'dist', 'index.html'), html);
