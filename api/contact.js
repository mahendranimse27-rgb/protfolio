const recipient = 'mahendranimse27@gmail.com';
const site = 'https://mahendranimse27-rgb-protfolio.vercel.app';
const limits = { name: 100, email: 254, subject: 180, message: 5000 };

async function forwardMessage({ name, email, subject, message }) {
  const response = await fetch('https://formsubmit.co/ajax/' + recipient, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
      Origin: site,
      Referer: site + '/',
    },
    body: JSON.stringify({
      name, email, subject, message,
      _subject: '[Portfolio] ' + subject,
      _template: 'table',
    }),
    signal: AbortSignal.timeout(15000),
  });
  const body = await response.text();
  if (!response.headers.get('content-type')?.includes('json')) {
    console.error('FormSubmit returned a non-JSON response', response.status);
    return 'unavailable';
  }
  const result = JSON.parse(body);
  if (/activat|confirm your email/i.test(result.message || '')) return 'activation';
  if (response.ok && String(result.success) === 'true') return 'sent';
  const reason = /captcha|spam|rate limit|disabled|blocked|domain|invalid|ajax|referrer/i.exec(result.message)?.[0];
  console.error('FormSubmit rejected submission', response.status, reason || 'unknown');
  return 'unavailable';
}

module.exports = async function contact(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Use POST to send a message.' });
  }

  if (!req.headers['content-type']?.startsWith('application/json') || req.body?.website) {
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

  try {
    const delivery = await forwardMessage(fields);
    if (delivery === 'sent') return res.json({ ok: true });
    if (delivery === 'activation') {
      return res.status(503).json({ error: 'Email activation is pending. Please use WhatsApp for now.' });
    }
  } catch (error) {
    // Keep visitor details out of logs. Retrying automatically could duplicate messages.
    console.error('FormSubmit request failed', error.cause?.code || error.name);
  }
  return res.status(502).json({ error: 'Email delivery could not be confirmed. Please try WhatsApp.' });
};
