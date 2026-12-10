# Learn-PowerShell-In-30-Days

Interactive React and Vite study portal presenting a 30-day PowerShell curriculum with client-side routing.

## What It Does

- Presents a structured 30-day PowerShell curriculum (`src/data/curriculum.js`, `src/data/dayEnhancements.js`, `src/data/capstoneBlueprints.js`) derived from `Learn PowerShell In 30 Days/Plan.txt`.
- Supports client-side navigation across `Home`, `Dashboard`, `DayDetail`, and `NotFound` pages via `react-router-dom`.
- Persists study progress, daily scripts, page metadata, theme state, and UI preferences using dedicated hooks (`useCourseProgress`, `useDayScripts`, `useTheme`, `useUiPreferences`, `usePageMeta`).
- Configures Netlify static deployment in `netlify.toml` and `public/_redirects` with SPA catch-all routing and security headers (`X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`).

## Tech Stack & Structure

- **Framework:** React `^19.0.0`, React DOM `^19.0.0`, React Router DOM `^6.26.0`
- **Build Tooling:** Vite `^5.4.0`, `@vitejs/plugin-react` `^4.3.0`
- **Hosting:** Netlify (`netlify.toml`, `public/_redirects`, `public/robots.txt`, `public/sitemap.xml`)

| Path | Purpose |
| :--- | :--- |
| `index.html` | Application HTML entry point |
| `Learn PowerShell In 30 Days/Plan.txt` | Source 30-day study plan outline |
| `src/app/` | Root `App.jsx`, `routes.jsx`, and `theme.js` configuration |
| `src/pages/` | `Home.jsx`, `Dashboard.jsx`, `DayDetail.jsx`, and `NotFound.jsx` views |
| `src/components/` | Layout, navigation, footer, floating controls, and `ui/` display components |
| `src/data/` | Curriculum modules, day enhancements, and capstone blueprints |
| `src/hooks/` | Progress, daily scripts, theme, page metadata, and UI preference hooks |
| `public/` | Static icons, OG images, `_redirects`, `robots.txt`, and `sitemap.xml` |
| `netlify.toml` | Build command (`npm run build`), `dist` publish directory, headers, and SPA redirect |

## Quickstart

```bash
git clone https://github.com/1nc0gn30/Learn-PowerShell-In-30-Days.git
cd Learn-PowerShell-In-30-Days
npm install
npm run dev
```

Build and preview the production bundle:

```bash
npm run build
npm run preview
```

---

Engineered by Neal Frazier Tech ([@1nc0gn30](https://github.com/1nc0gn30)) • [NullAI Platform](https://nullai.tech)
