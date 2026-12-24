const nodemailer = require('nodemailer');

const recipient = 'mahendranimse27@gmail.com';
const limits = { name: 100, email: 254, subject: 180, message: 5000 };

module.exports = async function contact(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Use POST to send a message.' });
  }

  if (!req.headers['content-type']?.startsWith('application/json') || req.body?._honey) {
    return res.status(400).json({ error: 'Invalid form submission.' });
  }
  const fields = {};
  for (const [key, maxLength] of Object.entries(limits)) {
    const value = req.body?.[key];
    if (typeof value !== 'string' || !value.trim() || value.length > maxLength) {
      return res.status(400).json({ error: 'Please check the ' + key + ' field.' });
    }
    fields[key] = value.trim();
  }
  if (!/^[^\s@<>,;]+@[^\s@<>,;]+\.[^\s@<>,;]+$/.test(fields.email) ||
      /[\r\n\0]/.test(fields.name + fields.subject + fields.email)) {
    return res.status(400).json({ error: 'Please check your name, email and subject.' });
  }

  const password = process.env.GMAIL_APP_PASSWORD?.replace(/\s/g, '');
  if (!password) {
    return res.status(503).json({ error: 'Email setup is pending. Please use WhatsApp for now.' });
  }

  const mailer = nodemailer.createTransport({
    service: 'gmail',
    auth: { user: recipient, pass: password },
    connectionTimeout: 8000,
    greetingTimeout: 5000,
    socketTimeout: 12000,
  });
  try {
    const receipt = await mailer.sendMail({
      from: `"Portfolio Contact" <${recipient}>`,
      to: recipient,
      replyTo: fields.email,
      subject: '[Portfolio] ' + fields.subject,
      text: `From: ${fields.name} <${fields.email}>\n\n${fields.message}`,
    });
    if (receipt.accepted.length) return res.json({ ok: true });
  } catch (error) {
    console.error('Portfolio mail delivery failed', error.code);
  }
  return res.status(502).json({ error: 'Email delivery could not be confirmed. Please try WhatsApp.' });
};
