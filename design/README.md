# Variable Work Orders Design System

Design system documentation in Storybook. Built with Orbit Design System v4.2 by [Priyamvada Khanolkar](https://priyauxd.github.io/2026/).

## Run
```bash
npm install
npm run storybook          # http://localhost:6006
npm run build-storybook    # static site in storybook-static/
```

## Change the foundations (colours, fonts, radius, style)
1. Edit `design-system.config.json`.
2. Run `npm run tokens`.
Only tokens, foundations and Storybook config are regenerated. Your component files are kept.

## Change a component
- Look: edit `src/styles/components/<name>.css`, or add overrides in `src/styles/custom.css`.
- Docs and examples: edit `src/components/<name>.mdx` (tabs) and `src/components/<name>.stories.js` (playground, variants).
- New component: add it to `components.add` in the config and run `npm run tokens`.
  You get a starter story and stylesheet to fill in.

## Publish on your own domain
- **Netlify / Vercel**: connect the repo. Settings are in `netlify.toml` / `vercel.json`. Add your domain in the host's settings.
- **GitHub Pages**: push to `main`; `.github/workflows/deploy-storybook.yml` deploys it. Turn on Pages (source: GitHub Actions) and add your domain.
- **Any server**: upload the `storybook-static/` folder.

## Use in apps
Copy `src/tokens/tokens.css` and `src/styles/` into the app, or load them from your Storybook domain at `/tokens/tokens.css`.

## This project

- **Open without installing:** double-click `index.html`. Fonts load from Google Fonts, so use it online.
- **Storybook:** `npm install`, then `npm run storybook` (http://localhost:6006).
- **Colours, fonts, radius:** edit `tools/vwo/foundations.py`, not `design-system.config.json`, which is generated.
- **Banners:** replace `src/brand/welcome-hero.jpg` or `src/brand/principles-hero.jpg`.
- **Which standard components are shown:** `tools/vwo/scope.py`. It keeps only what the app uses and says why each other one is left out.
- **Dashboards page:** built in `scope.py` from the app's own dashboard components.
- **App components** (Components > Custom): edit `tools/vwo/components_a.py`, `components_b.py` or `components_c.py`.
- **Emails:** edit `tools/vwo/mails.py`.
- **Dark mode of the pages and toolbar:** `tools/vwo/theme.py`. The component colours come from the dark tokens.
- After either change run `npm run rebuild`. It updates Storybook and `index.html`. It needs Python 3.12 or newer.
- The app components are HTML and CSS copies of `../src/components`. A change in the app does not change them.
- Survey photos are CC0 or public domain, see `../public/survey/CREDITS.md`.
