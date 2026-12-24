const express = require('express');
const path = require('node:path');
const contact = require('../api/contact');
require('dotenv').config();

const app = express();
const port = process.env.PORT || 3000;
const root = path.join(__dirname, '..');

app.use(express.json());
app.post('/api/contact', contact);
for (const folder of ['css', 'js', 'images']) {
  app.use('/' + folder, express.static(path.join(root, folder)));
}
app.get('/Mahendra-Nimse-Resume.pdf', (req, res) => {
  res.sendFile(path.join(root, 'Mahendra-Nimse-Resume.pdf'));
});
app.get('*', (req, res) => res.sendFile(path.join(root, 'index.html')));

app.listen(port, () => {
  console.log(`Portfolio running at http://localhost:${port}`);
});
