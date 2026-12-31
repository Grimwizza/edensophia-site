// "Also post to Instagram": posts gallery pieces Eden switched on, once each.
//   node scripts/ig-publish.mjs prepare   (after the site build) writes Instagram-ready JPEGs to _site/ig/
//   node scripts/ig-publish.mjs publish   (after deploy) posts them via the Instagram API (Unified Login)
// Each piece is keyed by its gallery filename and recorded in data/ig-sync.json, so re-saving never
// posts twice, and its Instagram post ID is added to the import ledger so it never comes back as a duplicate.
import { readdir, readFile, writeFile, mkdir } from "node:fs/promises";
import { existsSync } from "node:fs";
import sharp from "sharp";

const API = process.env.IG_API_BASE || "https://graph.facebook.com/v26.0";
const SITE = process.env.SITE_URL || "https://edensophia.studio";
const LEDGER = "data/ig-sync.json";
const mode = process.argv[2];

// Gallery front matter is flat "key: value" lines written by Pages CMS.
function frontMatter(text) {
  const block = text.match(/^---\n([\s\S]*?)\n---/)?.[1] ?? "";
  const data = {};
  for (const line of block.split("\n")) {
    const m = line.match(/^([A-Za-z_]\w*):\s*(.*)$/);
    if (!m) continue;
    let v = m[2].trim();
    if (/^".*"$/.test(v)) v = JSON.parse(v);
    else if (/^'.*'$/.test(v)) v = v.slice(1, -1).replace(/''/g, "'");
    data[m[1]] = v === "true" ? true : v === "false" ? false : v;
  }
  return data;
}

const ledger = existsSync(LEDGER) ? JSON.parse(await readFile(LEDGER, "utf8")) : { imported: [] };
ledger.published ??= {};

async function pending() {
  const out = [];
  for (const file of (await readdir("src/gallery")).filter((f) => f.endsWith(".md")).sort()) {
    const key = file.replace(/\.md$/, "");
    const d = frontMatter(await readFile(`src/gallery/${file}`, "utf8"));
    if (d.instagram !== true || d.draft === true || ledger.published[key]) continue;
    if (!d.image || d.image.startsWith("/images/ig/")) continue; // came from Instagram already
    out.push({ key, ...d, caption: String(d.caption || d.title || "").slice(0, 2200) });
  }
  return out;
}

if (mode === "prepare") {
  await mkdir("_site/ig", { recursive: true });
  for (const p of await pending()) {
    const src = `src${p.image}`; // media output /images maps to src/images
    const img = sharp(src).rotate(); // apply phone orientation
    const { width, height } = await img.metadata();
    // Instagram accepts 4:5 to 1.91:1. Pad with white instead of cropping the artwork.
    const ratio = width / height;
    const padX = ratio < 0.8 ? Math.ceil((height * 0.8 - width) / 2) : 0;
    const padY = ratio > 1.91 ? Math.ceil((width / 1.91 - height) / 2) : 0;
    await img
      .extend({ left: padX, right: padX, top: padY, bottom: padY, background: "#ffffff" })
      .resize({ width: 1440, withoutEnlargement: true })
      .toColorspace("srgb")
      .jpeg({ quality: 90 })
      .toFile(`_site/ig/${p.key}.jpg`);
    console.log(`Prepared ${p.key} for Instagram.`);
  }
} else if (mode === "publish") {
  const token = process.env.IG_TOKEN;
  if (!token) {
    console.log("::warning::IG_TOKEN is not set; skipping Instagram posting.");
    process.exit(0);
  }
  const call = async (path, params = {}, method = "GET") => {
    const body = new URLSearchParams({ ...params, access_token: token });
    const res = await fetch(method === "GET" ? `${API}${path}?${body}` : `${API}${path}`, method === "GET" ? {} : { method, body });
    const json = await res.json().catch(() => ({}));
    if (!res.ok || json.error) throw new Error(`Instagram API ${res.status}: ${json.error?.message || "unknown error"}`);
    return json;
  };
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const todo = await pending();
  if (todo.length === 0) process.exit(0);
  const { data: accounts = [] } = await call("/me/assigned_instagram_accounts", { fields: "id" });
  if (!accounts[0]) throw new Error("No Instagram account is assigned to this token.");
  const ig = accounts[0].id;
  // If an earlier run posted but died before saving its record, the post is already on Instagram.
  // Adopt a recent post with the same caption instead of posting again.
  const { data: recent = [] } = await call(`/${ig}/media`, { fields: "id,caption,timestamp", limit: "25" });
  const weekAgo = Date.now() - 7 * 864e5;
  const alreadyPosted = (caption) =>
    recent.find((m) => (m.caption || "").trim() === caption.trim() && Date.parse(m.timestamp) > weekAgo);
  const record = async (p, mediaId) => {
    ledger.published[p.key] = mediaId;
    ledger.imported = [...new Set([...(ledger.imported || []), mediaId])];
    // Save after every post, so a later failure can't cause a repost of this one.
    await writeFile(LEDGER, `${JSON.stringify(ledger, null, 2)}\n`);
  };

  for (const p of todo) {
    const existing = alreadyPosted(p.caption);
    if (existing) {
      await record(p, existing.id);
      console.log(`"${p.title}" is already on Instagram (${existing.id}); recorded it without posting again.`);
      continue;
    }
    const imageUrl = `${SITE}/ig/${p.key}.jpg`;
    // GitHub Pages can take a minute to serve a fresh deploy.
    for (let i = 0; i < 10 && !(await fetch(imageUrl, { method: "HEAD" })).ok; i++) await sleep(15000);
    const { id: container } = await call(`/${ig}/media`, { image_url: imageUrl, caption: p.caption }, "POST");
    for (let i = 0; i < 20; i++) {
      const { status_code } = await call(`/${container}`, { fields: "status_code" });
      if (status_code === "FINISHED") break;
      if (status_code === "ERROR" || status_code === "EXPIRED") throw new Error(`Instagram rejected the image for "${p.title}" (${status_code}).`);
      await sleep(3000);
    }
    const { id: mediaId } = await call(`/${ig}/media_publish`, { creation_id: container }, "POST");
    await record(p, mediaId);
    console.log(`Posted "${p.title}" to Instagram (${mediaId}).`);
  }
} else {
  console.error("Usage: ig-publish.mjs prepare|publish");
  process.exit(2);
}
