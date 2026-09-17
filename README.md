# EcoPals

An interactive, bilingual website introducing EcoPals through environmental challenges, playful character interactions, and a browser-based match-three game.

## Explore

- English and Arabic content with a saved language preference.
- Animated phone scenes, community showcases, and environmental challenge sections.
- Recycling and dress-up interactions.
- A playable Phaser match-three game at `/match-3`.
- Privacy information at `/policies` and account-deletion guidance at `/delete-account`.

This repository contains the web experience. The community and mobile-app showcases describe the wider EcoPals product; they do not constitute a complete social-network backend in this repository.

## Built with

React 19, Vite 8, Three.js / React Three Fiber, GSAP, Framer Motion, Rive, and Phaser.

## Run locally

Use Node.js 22.12 or later in the 22.x series and npm; the deployment workflow also uses Node 22.

```sh
git clone https://github.com/Shefaa-atef/ecopals-web.git
cd ecopals-web
npm ci
npm run dev
```

Open `http://127.0.0.1:5173/`. The development server requires port 5173 to be available.

## Commands

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start the development server. |
| `npm run build` | Build into `dist/` and generate static route entry pages. |
| `npm run preview` | Preview the production build locally. |
| `npm run lint` | Run ESLint. |

## Source guide

| Path | Purpose |
| --- | --- |
| `src/pages/HomePage.jsx` | Main web experience. |
| `src/components/` | Navigation, games, and interactive showcases. |
| `src/pages/match3/` | Phaser scenes and game integration. |
| `src/context/LanguageContext.jsx` | Language selection and persistence. |
| `src/constants/nav.js` | Navigation labels and support details. |
| `scripts/create-route-pages.mjs` | Production entry pages for secondary routes and a 404 fallback. |

## Deployment

The workflow in `.github/workflows/deploy.yml` builds and deploys `main` to GitHub Pages. Select **GitHub Actions** as the Pages source in repository settings.

The current Vite configuration uses `base: '/'`, so deployment expects the site at the domain root. Hosting under a project subpath requires adjusting the base path and checking direct navigation to all routes.

Before publishing changes, run the build and lint commands and check the home page, language switch, interactive sections, and direct route URLs in a browser.
