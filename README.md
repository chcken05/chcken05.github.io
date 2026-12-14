# Michael Adrian Severino — portfolio

My personal portfolio site, built with React + Vite and plain CSS.
Live at **https://chcken05.github.io** once it's deployed.

## Run it on your computer

You need [Node.js](https://nodejs.org) 20 or newer.

```bash
npm install        # first time only
npm run dev        # open the URL it prints (usually http://localhost:5173)
```

Other commands:

| Command           | What it does                                     |
| ----------------- | ------------------------------------------------ |
| `npm run lint`    | Checks the code for mistakes                     |
| `npm run build`   | Builds the final site into `dist/`               |
| `npm run preview` | Serves the built site at http://localhost:4173   |

## Edit the text and links

All words and links live in **`src/data/content.js`**. You never need to touch a component to change content.

- Change any text between the quotes and save. The dev server updates the page right away.
- **Hidden links:** if a URL is empty (`''`) or still a placeholder in square brackets (like `'[DEMO URL]'`), that link is hidden automatically. Paste a real URL and it appears.
  - KOMYUT demo video: `work.featured.demoUrl`
  - KOMYUT code: `work.featured.codeUrl` (it points to your GitHub profile for now)
  - Each web project: `codeUrl` (GitHub repo) and `liveUrl` (live demo)
- **Show or hide a web project:** a project only appears when it has `finished: true` and a `codeUrl`. Set `finished: false` to hide one (File Uploader, Lost at Central and Stapled are hidden for now), and flip it back to `true` to show it.
- Filter chips work from each project's `tags`. A project shows under a chip when its tags include that exact word. A chip that would show no projects is hidden.
- **Background** (education, experience, award) at the bottom of the Skills section: `skills.background`.

## Add screenshots

Put image files in **`public/images/`** with these exact names. Any image that's missing shows a neat "coming soon" placeholder, so you can add them one at a time.

| File | Where it shows | Best size |
| --- | --- | --- |
| `komyut-1.webp`, `komyut-2.webp`, `komyut-3.webp` | KOMYUT phone frames | 9:19 phone screenshots, about 540 × 1140 |
| `stapled.png` | Stapled (Odin-Book) card | 16:10, about 1600 × 1000 |
| `blog-platform.png` | Blog Platform card | 16:10 |
| `messaging-app.png` | Chatterbox (messaging app) card | 16:10 |
| `file-uploader.png` | File Uploader card | 16:10 |
| `members-only.png` | Members Only card | 16:10 |
| `lost-at-central.png` | Lost at Central (photo tagging game) card | 16:10 |

To use a different file name or `.jpg`/`.webp`, change the `src`/`image` path in `content.js`.
Once an image exists, clicking it opens a larger preview.

Tip: compress images (for example with https://squoosh.app) and keep each under ~300 KB so the site stays fast.

## Add your CV

Your CV lives at **`public/cv.pdf`**. To update it, replace that file and keep the same name. Every "Download CV" button points to it and saves it as `Severino_Michael_CV.pdf` (set in `person.cv.fileName`).

## Contact form (Web3Forms)

The form sends messages to your email through [Web3Forms](https://web3forms.com), which is free and needs no back-end.

1. Go to https://web3forms.com, enter the email address you want messages sent to, and copy the **access key** they email you.
2. **On your computer:** copy `.env.example` to `.env` and paste the key:
   ```
   VITE_WEB3FORMS_KEY=your-key-here
   ```
   Restart `npm run dev`. `.env` is in `.gitignore`, so it is never committed.
3. **For the live site:** on GitHub, open your repo → **Settings → Secrets and variables → Actions → New repository secret**.
   Name: `VITE_WEB3FORMS_KEY`, value: your key. The deploy workflow passes it to the build.

If there's no key, the page still works: the form is hidden and only the email options are shown.

> Web3Forms keys are meant to be used in the browser, so the key ends up in the public site's JavaScript. That's expected. The secret just keeps it out of the source code.

## Deploy to GitHub Pages

The address `https://chcken05.github.io` only works if the repository is named exactly **`chcken05.github.io`**.

1. Create an **empty** public repo on GitHub named `chcken05.github.io` (no README, no license).
2. Push this project:
   ```bash
   git remote add origin https://github.com/chcken05/chcken05.github.io.git
   git push -u origin main
   ```
3. On GitHub: **Settings → Pages → Build and deployment → Source: GitHub Actions**.
4. Every push to `main` now runs `.github/workflows/deploy.yml`, which lints, builds and publishes the site. Follow it in the **Actions** tab. The first deploy takes about a minute.

## Project structure

```
public/            static files copied as-is (images, cv.pdf, favicon, share image, robots.txt)
src/data/          content.js: all text and links
src/styles/        global.css: design tokens (colors, fonts, spacing) and shared styles
src/hooks/         useReveal.js: fade-in-on-scroll
src/components/    one folder per section/component, each with a .jsx and a .module.css
```
