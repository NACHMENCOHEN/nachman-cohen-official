// Pulls the latest Instagram profile numbers and posts into public/instagram/
// so the /instagram page shows them. Runs from .github/workflows/instagram.yml.
// Needs IG_ACCESS_TOKEN: a long-lived token from "Instagram API with Instagram Login".
import { writeFileSync, readFileSync, mkdirSync, existsSync, readdirSync, unlinkSync } from "node:fs";

const TOKEN = (process.env.IG_ACCESS_TOKEN || "").replace(/\s+/g, "").replace(/^["']|["']$/g, "");
if (!TOKEN) { console.log("IG_ACCESS_TOKEN not set – skipping"); process.exit(0); }
console.log(`token looks like ${TOKEN.slice(0, 4)}… (${TOKEN.length} chars)`);
const call = async (base, path) => {
  const r = await fetch(`${base}/${path}${path.includes("?") ? "&" : "?"}access_token=${encodeURIComponent(TOKEN)}`);
  const j = await r.json();
  if (!r.ok || j.error) throw new Error(JSON.stringify(j.error || j));
  return j;
};
const PROFILE = "username,name,biography,followers_count,follows_count,media_count,profile_picture_url";
const MEDIA = "id,caption,media_type,media_url,thumbnail_url,permalink,timestamp,children{media_type,media_url,thumbnail_url}";
let me, media;
try {
  // Instagram-login token (IGAA…)
  const IG = "https://graph.instagram.com/v22.0";
  me = await call(IG, `me?fields=${PROFILE}`);
  media = await call(IG, `me/media?fields=${MEDIA}&limit=24`);
} catch (e1) {
  console.log("graph.instagram.com:", e1.message);
  // Facebook / business token (EAA…): reach the Instagram account through the Facebook Graph API
  const FB = "https://graph.facebook.com/v22.0";
  // @nachmencohen's Instagram account id (from the Meta app dashboard)
  let igId = process.env.IG_USER_ID || "17841459136870581";
  try { await call(FB, `${igId}?fields=id`); } catch (e2) {
    console.log("direct id:", e2.message);
    try { console.log("me:", JSON.stringify(await call(FB, "me?fields=id,name"))); } catch (e3) { console.log("me:", e3.message); }
    const pages = await call(FB, "me/accounts?fields=instagram_business_account").catch(() => ({ data: [] }));
    igId = pages.data.map((p) => p.instagram_business_account?.id).find(Boolean);
  }
  if (!igId) throw new Error("No Instagram account reachable with this token");
  me = await call(FB, `${igId}?fields=${PROFILE}`);
  media = await call(FB, `${igId}/media?fields=${MEDIA}&limit=24`);
}

mkdirSync("public/instagram/media", { recursive: true });
const save = async (url, file) => {
  const r = await fetch(url);
  if (!r.ok) return false;
  writeFileSync(file, Buffer.from(await r.arrayBuffer()));
  return true;
};
if (me.profile_picture_url) await save(me.profile_picture_url, "public/instagram/avatar.jpg");

const posts = [];
for (const m of media.data) {
  const src = m.media_type === "VIDEO" ? m.thumbnail_url : m.media_url;
  const file = `public/instagram/media/${m.id}.jpg`;
  if (!src) continue;
  if (!existsSync(file) && !(await save(src, file))) continue;
  // full media for the on-site viewer (Instagram CDN links, refreshed on every run)
  const parts = (m.children?.data?.length ? m.children.data : [m])
    .map((c) => ({ type: c.media_type === "VIDEO" ? "video" : "image", url: c.media_url, poster: c.thumbnail_url || null }))
    .filter((c) => c.url);
  posts.push({ id: m.id, type: m.media_type, image: `/instagram/media/${m.id}.jpg`, media: parts, permalink: m.permalink, caption: (m.caption || "").slice(0, 2200), timestamp: m.timestamp });
}
// drop images of posts that are no longer in the feed
const keep = new Set(posts.map((p) => `${p.id}.jpg`));
for (const f of readdirSync("public/instagram/media")) if (!keep.has(f)) unlinkSync(`public/instagram/media/${f}`);

const old = existsSync("public/instagram/feed.json") ? JSON.parse(readFileSync("public/instagram/feed.json", "utf8")) : {};
const feed = {
  updated: new Date().toISOString(),
  profile: {
    username: me.username,
    name: me.name || old.profile?.name || me.username,
    category: old.profile?.category || "Artist",
    biography: me.biography ?? old.profile?.biography ?? "",
    followers_count: me.followers_count,
    follows_count: me.follows_count,
    media_count: me.media_count,
    avatar: "/instagram/avatar.jpg",
  },
  posts,
};
writeFileSync("public/instagram/feed.json", JSON.stringify(feed, null, 2) + "\n");
console.log(`followers ${me.followers_count}, ${posts.length} posts`);

// Long-lived tokens last 60 days; refresh so it keeps working (printed for the workflow to store).
try {
  const r = await fetch(`https://graph.instagram.com/refresh_access_token?grant_type=ig_refresh_token&access_token=${TOKEN}`);
  const j = await r.json();
  if (j.access_token && process.env.GITHUB_OUTPUT) writeFileSync(process.env.GITHUB_OUTPUT, `new_token=${j.access_token}\n`, { flag: "a" });
} catch {}
