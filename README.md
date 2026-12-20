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
- `src/images/`: uploads
