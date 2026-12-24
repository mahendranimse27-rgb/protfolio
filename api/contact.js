const nodemailer = require('nodemailer');

module.exports = async function contact(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Use POST to send a message.' });
  }

  const { name, email, subject, message } = req.body || {};
  if (![name, email, subject, message].every(value => typeof value === 'string' && value.trim())) {
    return res.status(400).json({ error: 'All fields are required.' });
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return res.status(400).json({ error: 'Invalid email address.' });
  }

  // Report success only after the mail service accepts the message.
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
        text: `From: ${name} <${email}>\n\n${message}`,
      });

      console.log(`[contact] Email sent from ${email}`);
      return res.json({ ok: true, message: 'Email sent.' });
    } catch (err) {
      console.error('[contact] Email error:', err.message);
      return res.status(500).json({ error: 'Email delivery failed. Please try again.' });
    }
  }

  return res.status(503).json({ error: 'Email delivery is unavailable.' });
};
