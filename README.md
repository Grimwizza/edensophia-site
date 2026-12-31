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

Setup (Meta now only offers "Unified Login" to new apps; Eden's account must be a public Creator or Business account):

1. https://developers.facebook.com > **Create App** > use case **Manage messaging & content on Instagram**.
   Then, under **Use cases > Customize > API setup with Unified login**, link a business portfolio
   (ours: "EdenSophia Studio"; it only owns the app, not Eden's account).
2. **App roles > Roles > Add People > Instagram Tester**: add Eden's account. She accepts on instagram.com (web):
   Settings > Website permissions > Apps and websites > Tester invites.
3. Back in **API setup with Unified login**: **Create new configuration** (system-user token, never expires),
   then **2. Generate access tokens > Add account**, Eden logs in to Instagram, then **Generate token**.
   The token is shown once; paste it straight into step 4.
4. Repo **Settings > Secrets and variables > Actions > New repository secret**: `IG_TOKEN`.
5. **Actions > Instagram sync > Run workflow** to test.

The token doesn't expire. If Eden removes the app under Instagram's Apps and websites, or the token is
revoked, runs fail (GitHub emails you); repeat step 3. The workflow commits `data/ig-sync.json` at least
monthly so GitHub never pauses the schedule for inactivity.

### Also post to Instagram

A gallery piece with **Also post to Instagram** switched on is posted to Eden's Instagram once, by the
`instagram` job in `deploy.yml`, after the site has deployed (Instagram fetches the image from
`edensophia.studio/ig/<piece>.jpg`, a JPEG padded with white to fit 4:5 to 1.91:1). The caption is the
**Instagram caption** field, or the title if that's empty. Drafts never post. Posted pieces are recorded
in `data/ig-sync.json` (`published`), so re-saving never posts again and the import skips them. Deleting
a piece on the site does not delete the Instagram post. A failed post opens a GitHub issue and is retried
on the next site update.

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
- `scripts/ig-sync.mjs`, `scripts/ig-publish.mjs`, `data/ig-sync.json`: Instagram import, "Also post to Instagram", and their shared record
