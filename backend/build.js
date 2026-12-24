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

// Enable server delivery only after mail is configured in Vercel.
let page = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
if (process.env.EMAIL_USER && process.env.EMAIL_PASS) {
  page = page.replace('data-delivery="mailto"', 'data-delivery="server"');
}
fs.writeFileSync(path.join(__dirname, '..', 'dist', 'index.html'), page);
