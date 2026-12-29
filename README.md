# Eden Sophia Studio

Source for https://edensophia.studio, built with [Eleventy](https://www.11ty.dev/) and deployed to GitHub Pages by `.github/workflows/deploy.yml` on every push to `main`.

## Editing (no code)

Eden edits the site at https://app.pagescms.org from her phone or iPad. The editor is configured in `.pages.yml`:

| Section | What it does |
|---|---|
| Gallery | One entry per piece. "Show on homepage" puts it in Featured Work. |
| Blog & News | Posts at `/blog/<title>/`. "Draft" keeps a post off the site. |
| Site info | Homepage intro, pictures, about text, contact details. |

Saving commits to `main`; the site updates in 1 to 2 minutes. Photos must be JPG, PNG or WebP. They are resized automatically at build time.

Note: the repo is public, so drafts are visible on GitHub even though they are not published on the site.

## One-time setup

1. Settings > Pages > Build and deployment > Source: **GitHub Actions**.
2. Sign in at https://app.pagescms.org with GitHub, install the Pages CMS app on this repo.
3. In the project, invite Eden by email (no GitHub account needed).

## Instagram auto-import

`.github/workflows/ig-sync.yml` checks Eden's Instagram every 6 hours and copies new posts into the Gallery
(`src/gallery/`, images in `src/images/ig/`). Imported pieces start with **Show on homepage** off; Eden
turns it on in Pages CMS for the ones she wants featured. Deleting an imported piece in the CMS is permanent:
`data/ig-sync.json` remembers every post already seen. The first run only records her existing posts (they are already in the Gallery) and imports nothing; set the repo variable `IG_FIRST_RUN_LIMIT` to a number to import that many existing posts instead.

Setup (needs Eden's account to be a Creator or Business account, and public):

1. At https://developers.facebook.com, **Create App** > use case **Other** > type **Business**.
2. In the app, **Instagram** > **Set up**, then **Instagram > API setup with Instagram business login**.
   Add Eden's account (she logs in to Instagram) and click **Generate token** next to it. Copy the token
   (valid 60 days; the workflow renews it every Sunday). No App Review is needed for your own account.
3. GitHub > Settings > Developer settings > Fine-grained tokens: new token, this repo only,
   **Secrets: Read and write**. No expiry, or put a reminder on the date you pick.
4. Repo Settings > Secrets and variables > Actions: add `IG_TOKEN` (step 2) and `SECRETS_PAT` (step 3).
5. Actions > Instagram sync > **Run workflow** to test.

If a run fails, GitHub emails you. A failed **Refresh Instagram token** step means the token must be
regenerated (step 2) before it expires, about 60 days after the last successful refresh
(`lastRefresh` in `data/ig-sync.json`).

## Local development

```bash
npm install
npm start      # http://localhost:8080
npm run build  # outputs to _site/
```

## Layout

- `src/index.njk`, `src/gallery.njk`, `src/blog.njk`: pages
- `src/_includes/`: layouts and partials
- `src/_data/site.json`: site info edited in the CMS
- `src/gallery/`, `src/posts/`: content edited in the CMS
- `src/images/`: uploads (`src/images/ig/`: Instagram imports)
- `scripts/ig-sync.mjs`, `data/ig-sync.json`: Instagram import script and its record of posts seen
