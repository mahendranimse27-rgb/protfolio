# Edit and publish Mahendra’s portfolio

[Open the public website](https://mahendranimse27-rgb-protfolio.vercel.app/) · [Open the Vercel project](https://vercel.com/mahendra-nimse/mahendranimse27-rgb-protfolio)

## Open the project in VS Code

Choose **File → Open Folder** and select the portfolio folder containing `index.html`. In the Explorer, open the file you want to edit and press **Ctrl+S** to save.

| File | What to change |
| --- | --- |
| `index.html` | Text, projects, education, links and experience |
| `css/style.css` | Layout, colors, fonts and animations |
| `js/main.js` | Menu, theme, project inquiries and contact form |
| `images/mahendra.jpg` | Profile photo. The outline in `index.html` follows this photo. |
| `Mahendra-Nimse-Resume.pdf` | Replace with a public résumé using the same filename |
| `backend/build.js` | List of files included in the production website. Add any new public images here. |
| `api/contact.js` | Optional server email delivery |

## Preview changes on your computer

Open **Terminal → New Terminal**. Use PowerShell in the project folder. The dependencies are installed on this computer. On a fresh copy, install Node.js and run `npm.cmd ci` once.

```powershell
npm.cmd start
```

Open [localhost on port 3000](http://localhost:3000). Refresh after saving changes. If the terminal says the port is in use, check the existing preview first. Press **Ctrl+C** in the terminal running the preview to stop it.

## Publish through GitHub

Vercel automatically builds and publishes pushes to `main` in [mahendranimse27-rgb/protfolio](https://github.com/mahendranimse27-rgb/protfolio). Saving changes only updates your local copy.

1. Save the changes and check your local preview.
2. Open **Source Control** with **Ctrl+Shift+G** and confirm the branch is `main`.
3. Review each changed file and select **+** next to the files you want to publish. This repository is public. Keep private documents and credentials out of commits.
4. Enter a short description, select **Commit**, then **Sync Changes** or **… → Push**.
5. Check the [Vercel deployments](https://vercel.com/mahendra-nimse/mahendranimse27-rgb-protfolio/deployments) for the same commit. When it shows **Ready**, open the [live portfolio](https://mahendranimse27-rgb-protfolio.vercel.app/).

For a fresh copy, choose **Git: Clone** from the VS Code command palette and use `https://github.com/mahendranimse27-rgb/protfolio.git`. Vercel follows the repository automatically.

## Contact form

**Open email app** creates a draft on the visitor’s device. The visitor sends the message from their own email app. The contact section also lists the email address directly.

For optional server delivery later, open **Vercel → Project → Settings → Environment Variables**. Set `EMAIL_USER` to your Gmail address and `EMAIL_PASS` to a Gmail app password for Production. Set `EMAIL_TO` only if messages should go to another inbox. Keep these values in the environment settings. Redeploy to enable **Send message**. The build uses the presence of the two required variables to switch modes.

[Vercel for GitHub](https://vercel.com/docs/git/vercel-for-github)
