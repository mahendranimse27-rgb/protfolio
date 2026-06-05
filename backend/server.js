const express  = require('express');
const path     = require('path');
const nodemailer = require('nodemailer');
require('dotenv').config();

const app  = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(express.json());
app.use(express.static(path.join(__dirname, '../')));

// ── Contact API ──────────────────────────────────────────────────────────────
app.post('/api/contact', async (req, res) => {
  const { name, email, subject, message } = req.body;

  // Basic validation
  if (!name || !email || !subject || !message) {
    return res.status(400).json({ error: 'All fields are required.' });
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return res.status(400).json({ error: 'Invalid email address.' });
  }

  // --- Option A: Use Nodemailer (set env vars in .env) ---
  // If EMAIL_USER & EMAIL_PASS are set, send a real email; otherwise just log.
  if (process.env.EMAIL_USER && process.env.EMAIL_PASS) {
    try {
      const transporter = nodemailer.createTransport({
        service: 'gmail',   // change if using SMTP other than Gmail
        auth: {
          user: process.env.EMAIL_USER,
          pass: process.env.EMAIL_PASS,  // use an App Password for Gmail
        },
      });

      await transporter.sendMail({
        from:    `"Portfolio Contact" <${process.env.EMAIL_USER}>`,
        to:      process.env.EMAIL_TO || process.env.EMAIL_USER,
        replyTo: email,
        subject: `[Portfolio] ${subject}`,
        html: `
          <h2>New Contact Message</h2>
          <p><strong>From:</strong> ${name} &lt;${email}&gt;</p>
          <p><strong>Subject:</strong> ${subject}</p>
          <hr/>
          <p>${message.replace(/\n/g, '<br>')}</p>
        `,
      });

      console.log(`[contact] Email sent from ${email}`);
      return res.json({ ok: true, message: 'Email sent.' });
    } catch (err) {
      console.error('[contact] Email error:', err.message);
      return res.status(500).json({ error: 'Email delivery failed. Please try again.' });
    }
  }

  // --- Option B: No email env set — log to console (dev/demo mode) ---
  console.log('\n📨  NEW CONTACT MESSAGE');
  console.log('Name   :', name);
  console.log('Email  :', email);
  console.log('Subject:', subject);
  console.log('Message:', message);
  console.log('────────────────────────\n');

  return res.json({ ok: true, message: 'Message received (demo mode — configure EMAIL_USER & EMAIL_PASS in .env to send real emails).' });
});

// ── SPA fallback (serves index.html for all non-API routes) ──────────────────
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, '../index.html'));
});

// ── Start ────────────────────────────────────────────────────────────────────
app.listen(PORT, () => {
  console.log(`\n🚀  Mahendra's Portfolio server running at http://localhost:${PORT}\n`);
});
