// Pulls the Instagram profile, latest posts and current stories into public/instagram/
// and downloads every photo and video, so the site serves them itself
// (filtered/kosher phones usually can't reach Instagram's own servers).
// Runs at deploy time (.github/workflows/deploy.yml). Needs IG_ACCESS_TOKEN.
//   node scripts/fetch-instagram.mjs           full run: feed.json + all media
//   node scripts/fetch-instagram.mjs --check   prints a short fingerprint only (used to decide whether to redeploy)
import { writeFileSync, readFileSync, mkdirSync, existsSync, statSync, rmSync, renameSync } from "node:fs";
import { execFileSync } from "node:child_process";

const CHECK = process.argv.includes("--check");
const TOKEN = (process.env.IG_ACCESS_TOKEN || "").replace(/\s+/g, "").replace(/^["']|["']$/g, "");
if (!TOKEN) { console.log("IG_ACCESS_TOKEN not set – keeping the committed feed"); process.exit(0); }

const call = async (base, path) => {
  const r = await fetch(`${base}/${path}${path.includes("?") ? "&" : "?"}access_token=${encodeURIComponent(TOKEN)}`);
  const j = await r.json();
  if (!r.ok || j.error) throw new Error(JSON.stringify(j.error || j));
  return j;
};
const PROFILE = "username,name,biography,followers_count,follows_count,media_count,profile_picture_url";
const MEDIA = "id,caption,media_type,media_url,thumbnail_url,permalink,timestamp,children{media_type,media_url,thumbnail_url}";
const STORY = "id,media_type,media_url,thumbnail_url,timestamp,permalink";

let me, media, stories = { data: [] };
try {
  const IG = "https://graph.instagram.com/v22.0";
  me = await call(IG, `me?fields=${PROFILE}`);
  media = await call(IG, `me/media?fields=${MEDIA}&limit=24`);
  stories = await call(IG, `me/stories?fields=${STORY}`).catch(() => ({ data: [] }));
} catch {
  // Facebook / business token (EAA…): reach @nachmencohen through the Facebook Graph API
  const FB = "https://graph.facebook.com/v22.0";
  const igId = process.env.IG_USER_ID || "17841459136870581";
  me = await call(FB, `${igId}?fields=${PROFILE}`);
  media = await call(FB, `${igId}/media?fields=${MEDIA}&limit=24`);
  stories = await call(FB, `${igId}/stories?fields=${STORY}`).catch((e) => { console.log("stories:", e.message); return { data: [] }; });
}

if (CHECK) {
  // Compare with what the live site shows; redeploy only when something changed
  // (new/removed posts or stories, follower numbers, bio).
  const print = (p, postIds, storyIds) => [p.followers_count, p.follows_count, p.media_count, (p.biography || "").length, postIds.join(","), storyIds.join(",")].join("|");
  const now = print(me, media.data.map((m) => m.id), stories.data.map((s) => s.id));
  let live = "";
  try {
    const f = await (await fetch(`https://nachmancohen.com/instagram/feed.json?t=${Date.now()}`)).json();
    live = print(f.profile, f.posts.map((p) => p.id), (f.seen_stories || (f.stories || []).map((s) => s.id)));
  } catch (e) { console.log("could not read the live feed:", e.message); }
  const changed = now !== live;
  if (changed) { let i = 0; while (now[i] === live[i]) i++; console.log(`differs at ${i}\nnow:  …${now.slice(i - 40, i + 80)}\nlive: …${live.slice(i - 40, i + 80)}`); }
  console.log(changed ? "changed" : "no change");
  if (process.env.GITHUB_OUTPUT) writeFileSync(process.env.GITHUB_OUTPUT, `changed=${changed}\n`, { flag: "a" });
  process.exit(0);
}

const DIR = "public/instagram";
mkdirSync(`${DIR}/media`, { recursive: true });
mkdirSync(`${DIR}/stories`, { recursive: true });
let hasFfmpeg = true;
try { execFileSync("ffmpeg", ["-version"], { stdio: "ignore" }); } catch { hasFfmpeg = false; }

const download = async (url, file) => {
  if (existsSync(file) && statSync(file).size > 0) return true;
  const r = await fetch(url);
  if (!r.ok) return false;
  writeFileSync(file, Buffer.from(await r.arrayBuffer()));
  // keep videos light for phones: 720p, web-friendly
  if (file.endsWith(".mp4") && hasFfmpeg && statSync(file).size > 6_000_000) {
    const tmp = file.replace(/\.mp4$/, ".tmp.mp4");
    try {
      execFileSync("ffmpeg", ["-y", "-loglevel", "error", "-i", file, "-vf", "scale='min(720,iw)':-2", "-c:v", "libx264", "-preset", "veryfast",
        "-crf", "27", "-c:a", "aac", "-b:a", "128k", "-movflags", "+faststart", tmp]);
      renameSync(tmp, file);
    } catch { rmSync(tmp, { force: true }); }
  }
  return true;
};

if (me.profile_picture_url) await download(me.profile_picture_url, `${DIR}/avatar.jpg`);

const posts = [];
for (const m of media.data) {
  const cover = m.media_type === "VIDEO" ? m.thumbnail_url : m.media_url;
  if (!cover || !(await download(cover, `${DIR}/media/${m.id}.jpg`))) continue;
  const parts = [];
  const items = m.children?.data?.length ? m.children.data : [m];
  for (const [n, c] of items.entries()) {
    if (!c.media_url) continue;
    const isVideo = c.media_type === "VIDEO";
    const file = `${m.id}_${n}.${isVideo ? "mp4" : "jpg"}`;
    if (!(await download(c.media_url, `${DIR}/media/${file}`))) continue;
    let poster = null;
    if (isVideo && c.thumbnail_url && (await download(c.thumbnail_url, `${DIR}/media/${m.id}_${n}_poster.jpg`))) poster = `/instagram/media/${m.id}_${n}_poster.jpg`;
    parts.push({ type: isVideo ? "video" : "image", url: `/instagram/media/${file}`, poster });
  }
  posts.push({ id: m.id, type: m.media_type, image: `/instagram/media/${m.id}.jpg`, media: parts, permalink: m.permalink, caption: (m.caption || "").slice(0, 2200), timestamp: m.timestamp });
}

const storyItems = [];
for (const s of stories.data) {
  // Instagram leaves media_url out of some stories (e.g. ones with licensed music); show the still frame then
  const src = s.media_url || s.thumbnail_url;
  console.log(`story ${s.id}: ${s.media_type}, media_url ${s.media_url ? "yes" : "no"}, thumbnail ${s.thumbnail_url ? "yes" : "no"}`);
  if (!src) continue;
  const isVideo = s.media_type === "VIDEO" && !!s.media_url;
  const file = `${s.id}.${isVideo ? "mp4" : "jpg"}`;
  if (!(await download(src, `${DIR}/stories/${file}`))) { console.log(`story ${s.id}: download failed`); continue; }
  let poster = null;
  if (isVideo && s.thumbnail_url && (await download(s.thumbnail_url, `${DIR}/stories/${s.id}_poster.jpg`))) poster = `/instagram/stories/${s.id}_poster.jpg`;
  storyItems.push({ id: s.id, type: isVideo ? "video" : "image", url: `/instagram/stories/${file}`, poster, timestamp: s.timestamp });
}

const old = existsSync(`${DIR}/feed.json`) ? JSON.parse(readFileSync(`${DIR}/feed.json`, "utf8")) : {};
writeFileSync(`${DIR}/feed.json`, JSON.stringify({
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
  stories: storyItems,
  seen_stories: stories.data.map((s) => s.id),
  posts,
}, null, 2) + "\n");
console.log(`followers ${me.followers_count}, ${posts.length} posts, ${storyItems.length} stories`);
