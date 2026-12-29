// Copies Eden's new Instagram posts into the Gallery as normal Pages CMS entries.
// Run by .github/workflows/ig-sync.yml. Needs IG_TOKEN: a token from the Meta app's
// "API setup with Unified login" (Instagram API with Unified Login, instagram_basic). Node 20+ stdlib only.
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { existsSync } from "node:fs";

const API = process.env.IG_API_BASE || "https://graph.facebook.com/v26.0";
const LEDGER = "data/ig-sync.json";
const GALLERY_DIR = "src/gallery";
const IMAGE_DIR = "src/images/ig";
// First run only: how many of her latest posts to bring in. Older ones are skipped for good.
const FIRST_RUN_LIMIT = Number(process.env.IG_FIRST_RUN_LIMIT ?? 0);

const token = process.env.IG_TOKEN;
if (!token) {
  console.log("::warning::IG_TOKEN secret is not set yet; skipping Instagram sync.");
  process.exit(0);
}

async function getJson(url) {
  const res = await fetch(url);
  const body = await res.json().catch(() => ({}));
  if (!res.ok || body.error) {
    // Never print the URL: it contains the token.
    throw new Error(`Instagram API ${res.status}: ${body.error?.message || "unknown error"}`);
  }
  return body;
}

async function download(url, dest) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Image download failed (${res.status}) for ${dest}`);
  const type = res.headers.get("content-type") || "";
  if (!type.startsWith("image/")) throw new Error(`Expected an image for ${dest}, got "${type}"`);
  await writeFile(dest, Buffer.from(await res.arrayBuffer()));
}

// Carousels use their first image; videos use their cover frame.
function pickImageUrl(post) {
  const item = post.media_type === "CAROUSEL_ALBUM" ? post.children?.data?.[0] ?? post : post;
  return item.media_type === "VIDEO" ? item.thumbnail_url : item.media_url;
}

function titleFrom(caption, date) {
  const line = (caption || "").split("\n")[0].replace(/#[\p{L}\p{N}_]+/gu, "").replace(/\s+/g, " ").trim();
  if (!line) return `Instagram post, ${date}`;
  if (line.length <= 60) return line;
  const cut = line.slice(0, 60);
  return `${cut.slice(0, cut.lastIndexOf(" ") > 30 ? cut.lastIndexOf(" ") : 60).trim()}…`;
}

const slugFrom = (title) =>
  title.toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 40) || "post";

const ledger = existsSync(LEDGER)
  ? JSON.parse(await readFile(LEDGER, "utf8"))
  : { imported: [] };
const firstRun = ledger.imported.length === 0;
const seen = new Set(ledger.imported);

const fields = "id,caption,media_type,media_url,thumbnail_url,timestamp,children{media_type,media_url,thumbnail_url}";
const auth = `access_token=${encodeURIComponent(token)}`;
// Unified Login: /me is the integration user, so look up the Instagram account assigned to it.
const { data: accounts = [] } = await getJson(`${API}/me/assigned_instagram_accounts?fields=id,username&${auth}`);
if (accounts.length === 0) throw new Error("No Instagram account is assigned to this token.");
const { data: posts = [] } = await getJson(
  `${API}/${accounts[0].id}/media?fields=${encodeURIComponent(fields)}&limit=25&${auth}`
);

let fresh = posts.filter((p) => !seen.has(p.id)); // API returns newest first
if (firstRun) fresh = fresh.slice(0, FIRST_RUN_LIMIT);

await mkdir(IMAGE_DIR, { recursive: true });
let added = 0;
for (const post of fresh.reverse()) {
  const imageUrl = pickImageUrl(post);
  if (!imageUrl) {
    console.log(`::warning::Post ${post.id} has no usable image; skipped.`);
    continue;
  }
  const date = String(post.timestamp).slice(0, 10);
  const title = titleFrom(post.caption, date);
  await download(imageUrl, `${IMAGE_DIR}/${post.id}.jpg`);
  // JSON strings are valid YAML, so quotes and colons in captions can't break the file.
  const md = [
    "---",
    `title: ${JSON.stringify(title)}`,
    `image: /images/ig/${post.id}.jpg`,
    "medium: Other",
    `date: ${date}`,
    "featured: false",
    "draft: false",
    "---",
    "",
  ].join("\n");
  await writeFile(`${GALLERY_DIR}/${date}-${slugFrom(title)}-ig${post.id.slice(-6)}.md`, md);
  added += 1;
}

// Record every post we've looked at, so a piece Eden deletes in the CMS never comes back.
for (const p of posts) seen.add(p.id);
ledger.imported = [...seen];
delete ledger.lastRefresh;
// Changes once a month, so the workflow commits at least monthly. A public repo with no
// activity for 60 days has its scheduled workflows paused by GitHub.
ledger.checkedMonth = new Date().toISOString().slice(0, 7);
await writeFile(LEDGER, `${JSON.stringify(ledger, null, 2)}\n`);
console.log(`Added ${added} new gallery entr${added === 1 ? "y" : "ies"} from Instagram.`);
