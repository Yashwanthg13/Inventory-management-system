# Inventory Management System — GitHub Pages Revamp

This project is a **static inventory dashboard** that runs fully in-browser and is ready to host on GitHub Pages.

## What's included

- Responsive single-page app under `docs/`
- Inventory CRUD
- KPI cards (total items, units, value, low-stock)
- Search and category filter
- Quick restock controls
- Theme toggle
- Persistence via `localStorage`

## Run locally

```bash
python3 -m http.server 4173 --directory docs
```

Open `http://localhost:4173`.

## Host on GitHub Pages

### Option A (recommended): GitHub Actions deployment

1. Push this repository to GitHub.
2. Go to **Settings → Pages**.
3. Set **Build and deployment / Source** to **GitHub Actions**.
4. Push to `main` or `master`.
5. The workflow `.github/workflows/deploy-pages.yml` publishes `docs/` automatically.

### Option B: Direct branch/folder publishing

1. Go to **Settings → Pages**.
2. Set source to **Deploy from a branch**.
3. Choose your default branch and folder **`/docs`**.
4. Save.

## GitHub Pages compatibility notes

- The app uses relative paths (`./` and `assets/...`) for project-site URLs.
- `docs/.nojekyll` is included so static assets are served as-is.
- `docs/404.html` redirects to `index.html` for improved navigation resilience.
