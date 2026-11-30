// Pulls the latest Instagram profile numbers and posts into public/instagram/
// so the /instagram page shows them. Runs from .github/workflows/instagram.yml.
// Needs IG_ACCESS_TOKEN: a long-lived token from "Instagram API with Instagram Login".
import { writeFileSync, readFileSync, mkdirSync, existsSync, readdirSync, unlinkSync } from "node:fs";

const TOKEN = process.env.IG_ACCESS_TOKEN;
if (!TOKEN) { console.log("IG_ACCESS_TOKEN not set – skipping"); process.exit(0); }
const API = "https://graph.instagram.com/v22.0";
const get = async (path) => {
  const r = await fetch(`${API}/${path}${path.includes("?") ? "&" : "?"}access_token=${TOKEN}`);
  const j = await r.json();
  if (!r.ok || j.error) throw new Error(JSON.stringify(j.error || j));
  return j;
};

const me = await get("me?fields=username,name,biography,followers_count,follows_count,media_count,profile_picture_url");
const media = await get("me/media?fields=id,caption,media_type,media_url,thumbnail_url,permalink,timestamp&limit=24");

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
  posts.push({ id: m.id, type: m.media_type, image: `/instagram/media/${m.id}.jpg`, permalink: m.permalink, caption: (m.caption || "").slice(0, 300), timestamp: m.timestamp });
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
