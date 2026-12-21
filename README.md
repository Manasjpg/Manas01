# Ommera Astro Taarot

Static website (HTML, CSS, JavaScript). No build step.

```
ommera-site/
├── index.html
├── css/style.css
├── js/main.js
├── assets/
│   ├── logo.jpg
│   └── favicon.png
├── vercel.json
└── README.md
```

## Deploy on Vercel

**Dashboard:** push this folder to a GitHub repo, then in Vercel choose Add New > Project, import the repo,
set Framework Preset to "Other", leave Build Command and Output Directory empty, and click Deploy.

**CLI:** run `npm i -g vercel`, then `vercel` inside this folder (and `vercel --prod` to go live).

## Run locally

Open `index.html` in a browser, or run `npx serve .` in this folder.

## Notes

- The booking form shows a confirmation on the page but does not send data. Connect it to a form service or an API route to receive bookings.
- Fonts (Cormorant, Hanken Grotesk) load from Google Fonts.
