# Mahendra Nimse — Portfolio

A production-ready personal portfolio with an **Express.js backend** for the contact form.

## Project Structure
```
portfolio/
├── index.html          ← Main portfolio page
├── error.html          ← Custom 404 page
├── css/
│   └── style.css       ← All styles
├── js/
│   └── main.js         ← Frontend JS (nav, animations, form)
├── images/
│   ├── profile.jpeg    ← Your photo
│   ├── cpp.png         ← C++ logo
│   └── java.png        ← Java logo
├── backend/
│   └── server.js       ← Express server + /api/contact endpoint
├── package.json
├── .env.example        ← Copy to .env and fill in your email
└── README.md
```

## Quick Start (Local)

```bash
# 1. Install dependencies
npm install

# 2. Set up email (optional but recommended)
cp .env.example .env
# Edit .env with your Gmail + App Password

# 3. Run the server
npm start
# → http://localhost:3000

# For development with auto-reload:
npm run dev
```

## Deploy Options

### Render.com (Free)
1. Push repo to GitHub
2. New Web Service → connect repo
3. Build Command: `npm install`
4. Start Command: `npm start`
5. Add Environment Variables from `.env.example`

### Railway
1. `railway login && railway init`
2. `railway up`
3. Set env vars in dashboard

### Vercel (Serverless)
Add a `vercel.json`:
```json
{
  "rewrites": [{ "source": "/api/(.*)", "destination": "/backend/server.js" }]
}
```

## Email Setup (Gmail)
1. Go to https://myaccount.google.com/apppasswords
2. Create an App Password for "Mail"
3. Paste it in `.env` as `EMAIL_PASS`

Without email config, the server runs in **demo mode** — form submissions are logged to console only.
