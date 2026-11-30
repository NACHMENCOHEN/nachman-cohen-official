import { useCallback, useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Instagram, BadgeCheck, X, ChevronLeft, ChevronRight, Grid3x3, Clapperboard, Copy } from "lucide-react";
import PageTransition from "@/components/PageTransition";
import SEO from "@/components/SEO";
import { ARTIST_ID, SITE_URL } from "@/lib/artist-seo";

const IG_URL = "https://www.instagram.com/nachmencohen/";

interface Media { type: "image" | "video"; url: string; poster?: string | null }
interface Post { id: string; type: "IMAGE" | "VIDEO" | "CAROUSEL_ALBUM"; image: string; media?: Media[]; permalink: string; caption?: string; timestamp?: string }
interface Story { id: string; type: "image" | "video"; url: string; poster?: string | null; timestamp?: string }
interface Feed {
  updated: string | null;
  stories?: Story[];
  profile: { username: string; name: string; category?: string; biography: string; followers_count: number; follows_count: number; media_count: number; avatar: string };
  posts: Post[];
}

const compact = (n: number) =>
  n >= 1_000_000 ? `${(n / 1_000_000).toFixed(1).replace(/\.0$/, "")}M` : n >= 10_000 ? `${(n / 1000).toFixed(1).replace(/\.0$/, "")}K` : n.toLocaleString("en-US");


const Viewer = ({ posts, index, onClose, onMove, avatar, username }: { posts: Post[]; index: number; onClose: () => void; onMove: (i: number) => void; avatar: string; username: string }) => {
  const post = posts[index];
  const parts: Media[] = post.media?.length ? post.media : [{ type: "image", url: post.image }];
  const [slide, setSlide] = useState(0);
  const [broken, setBroken] = useState<Record<number, boolean>>({});
  useEffect(() => { setSlide(0); setBroken({}); }, [index]);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      // RTL page: left arrow = next post, right arrow = previous
      if (e.key === "ArrowLeft" && index < posts.length - 1) onMove(index + 1);
      if (e.key === "ArrowRight" && index > 0) onMove(index - 1);
    };
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => { window.removeEventListener("keydown", onKey); document.body.style.overflow = ""; };
  }, [index, posts.length, onClose, onMove]);
  const part = parts[Math.min(slide, parts.length - 1)];
  const failed = broken[slide];
  return (
    <motion.div className="fixed inset-0 z-[80] bg-black md:bg-black/90 flex items-start md:items-center justify-center md:p-8" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      onClick={onClose} role="dialog" aria-modal="true" aria-label="צפייה בפוסט" style={{ fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif' }}>
      <button onClick={onClose} className="hidden md:block absolute top-3 left-3 z-10 text-white/90 hover:text-white p-2" aria-label="סגירה"><X size={30} /></button>
      {index > 0 && <button onClick={(e) => { e.stopPropagation(); onMove(index - 1); }} className="hidden md:flex absolute right-4 top-1/2 -translate-y-1/2 bg-white/90 text-black rounded-full p-1.5" aria-label="הפוסט הקודם"><ChevronRight size={22} /></button>}
      {index < posts.length - 1 && <button onClick={(e) => { e.stopPropagation(); onMove(index + 1); }} className="hidden md:flex absolute left-4 top-1/2 -translate-y-1/2 bg-white/90 text-black rounded-full p-1.5" aria-label="הפוסט הבא"><ChevronLeft size={22} /></button>}
      <div className="w-full h-full overflow-y-auto md:overflow-hidden md:h-auto md:max-h-[90vh] md:max-w-5xl bg-black md:rounded-md flex flex-col md:flex-row" onClick={(e) => e.stopPropagation()}>
        {/* mobile top bar */}
        <div className="md:hidden sticky top-0 z-10 bg-black flex items-center h-11 px-2 text-white">
          <button onClick={onClose} className="p-2" aria-label="חזרה"><ChevronRight size={28} /></button>
          <span className="flex-1 text-center text-[16px] font-semibold -mr-10">פוסטים</span>
        </div>
        {/* mobile post header */}
        <div className="md:hidden flex items-center gap-2.5 px-3 py-2">
          <img src={avatar} alt="" className="w-8 h-8 rounded-full object-cover" />
          <span className="font-semibold text-[14px] text-white" dir="ltr">{username}</span>
          <BadgeCheck className="text-[#0095F6]" size={14} fill="#0095F6" stroke="white" />
        </div>
        <div className="relative bg-black shrink-0 md:flex-1 md:min-h-0 flex items-center justify-center md:max-w-[62%]"
          onTouchStart={(e) => { (e.currentTarget as HTMLElement).dataset.x = String(e.touches[0].clientX); }}
          onTouchEnd={(e) => { const x0 = Number((e.currentTarget as HTMLElement).dataset.x); const dx = e.changedTouches[0].clientX - x0;
            if (dx > 50 && slide < parts.length - 1) setSlide(slide + 1); if (dx < -50 && slide > 0) setSlide(slide - 1); }}>
          {failed ? (
            <img src={post.image} alt="" className="w-full md:max-h-[90vh] object-contain" />
          ) : part.type === "video" ? (
            <video key={part.url} src={part.url} poster={part.poster || post.image} controls autoPlay playsInline
              className="w-full max-h-[80vh] md:max-h-[90vh] object-contain" onError={() => setBroken((b) => ({ ...b, [slide]: true }))} />
          ) : (
            <img key={part.url} src={part.url} alt={post.caption?.slice(0, 120) || "פוסט של נחמן כהן"} className="w-full md:max-h-[90vh] object-contain"
              onError={() => setBroken((b) => ({ ...b, [slide]: true }))} />
          )}
          {parts.length > 1 && (
            <>
              <span className="md:hidden absolute top-3 left-3 bg-black/60 text-white text-xs rounded-full px-2 py-0.5" dir="ltr">{slide + 1}/{parts.length}</span>
              {slide > 0 && <button onClick={() => setSlide(slide - 1)} className="hidden md:block absolute right-2 top-1/2 -translate-y-1/2 bg-white/80 text-black rounded-full p-1" aria-label="התמונה הקודמת"><ChevronRight size={20} /></button>}
              {slide < parts.length - 1 && <button onClick={() => setSlide(slide + 1)} className="hidden md:block absolute left-2 top-1/2 -translate-y-1/2 bg-white/80 text-black rounded-full p-1" aria-label="התמונה הבאה"><ChevronLeft size={20} /></button>}
              <div className="hidden md:flex absolute bottom-3 inset-x-0 justify-center gap-1">
                {parts.map((_, i) => <span key={i} className={`w-1.5 h-1.5 rounded-full ${i === slide ? "bg-white" : "bg-white/40"}`} />)}
              </div>
            </>
          )}
        </div>
        {parts.length > 1 && (
          <div className="md:hidden flex justify-center gap-1 pt-3">
            {parts.map((_, i) => <span key={i} className={`w-1.5 h-1.5 rounded-full ${i === slide ? "bg-[#0095F6]" : "bg-[#555]"}`} />)}
          </div>
        )}
        <div className="md:w-[38%] flex flex-col md:max-h-[90vh] md:border-r md:border-[#262626]">
          <div className="hidden md:flex items-center gap-3 p-4 border-b border-[#262626]">
            <img src={avatar} alt="" className="w-8 h-8 rounded-full object-cover" />
            <span className="font-semibold text-sm text-white" dir="ltr">{username}</span>
            <BadgeCheck className="text-[#0095F6]" size={14} fill="#0095F6" stroke="white" />
          </div>
          <div className="px-3 md:p-4 pt-2 md:overflow-y-auto md:flex-1">
            {post.caption && <p className="text-[14px] text-white whitespace-pre-line leading-[18px]" dir="auto"><b className="font-semibold ml-1" dir="ltr">{username}</b> {post.caption}</p>}
            {post.timestamp && <p className="text-[12px] text-[#a8a8a8] mt-2">{new Date(post.timestamp).toLocaleDateString("he-IL", { day: "numeric", month: "long", year: "numeric" })}</p>}
          </div>
          <div className="p-3 md:p-4 md:border-t border-[#262626] flex items-center justify-between gap-3 pb-8 md:pb-4">
            <div className="flex gap-2 md:hidden">
              {index > 0 && <button onClick={() => onMove(index - 1)} className="h-8 px-4 rounded-lg bg-[#363636] text-white text-[13px] font-semibold">הקודם</button>}
              {index < posts.length - 1 && <button onClick={() => onMove(index + 1)} className="h-8 px-4 rounded-lg bg-[#363636] text-white text-[13px] font-semibold">הבא</button>}
            </div>
            <a href={post.permalink} target="_blank" rel="noopener noreferrer" className="text-[12px] text-[#a8a8a8] hover:text-white inline-flex items-center gap-1.5 mr-auto">
              <Instagram size={14} /> לפתוח באינסטגרם
            </a>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

const ago = (iso?: string) => {
  if (!iso) return "";
  const h = Math.max(1, Math.round((Date.now() - new Date(iso).getTime()) / 3_600_000));
  return h < 24 ? `לפני ${h} ${h === 1 ? "שעה" : "שעות"}` : "";
};

const StoryViewer = ({ stories, onClose, avatar, username }: { stories: Story[]; onClose: () => void; avatar: string; username: string }) => {
  const [i, setI] = useState(0);
  const [progress, setProgress] = useState(0);
  const s = stories[i];
  const next = useCallback(() => (i < stories.length - 1 ? (setI(i + 1), setProgress(0)) : onClose()), [i, stories.length, onClose]);
  const prev = () => { if (i > 0) { setI(i - 1); setProgress(0); } };
  useEffect(() => {
    if (s.type !== "image") return;
    const start = Date.now();
    const t = setInterval(() => {
      const p = (Date.now() - start) / 5000;
      if (p >= 1) { clearInterval(t); next(); } else setProgress(p);
    }, 50);
    return () => clearInterval(t);
  }, [i, s.type, next]);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); if (e.key === "ArrowLeft") next(); if (e.key === "ArrowRight") prev(); };
    window.addEventListener("keydown", onKey); document.body.style.overflow = "hidden";
    return () => { window.removeEventListener("keydown", onKey); document.body.style.overflow = ""; };
  });
  return (
    <motion.div className="fixed inset-0 z-[90] bg-black flex items-center justify-center" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} role="dialog" aria-modal="true" aria-label="סטורי">
      <div className="relative h-full w-full max-w-[480px] md:h-[92vh] md:rounded-xl overflow-hidden bg-black">
        {s.type === "video" ? (
          <video key={s.id} src={s.url} poster={s.poster || undefined} autoPlay playsInline className="absolute inset-0 w-full h-full object-contain"
            onTimeUpdate={(e) => { const v = e.currentTarget; if (v.duration) setProgress(v.currentTime / v.duration); }} onEnded={next} />
        ) : (
          <img key={s.id} src={s.url} alt="סטורי של נחמן כהן" className="absolute inset-0 w-full h-full object-contain" />
        )}
        <div className="absolute top-0 inset-x-0 p-3 bg-gradient-to-b from-black/70 to-transparent">
          <div className="flex gap-1 mb-3" dir="ltr">
            {stories.map((_, k) => (
              <span key={k} className="h-[3px] flex-1 rounded bg-white/35 overflow-hidden">
                <span className="block h-full bg-white" style={{ width: `${k < i ? 100 : k === i ? progress * 100 : 0}%` }} />
              </span>
            ))}
          </div>
          <div className="flex items-center gap-2">
            <img src={avatar} alt="" className="w-8 h-8 rounded-full object-cover" />
            <span className="font-body text-sm font-semibold text-white" dir="ltr">{username}</span>
            <span className="font-body text-xs text-white/70">{ago(s.timestamp)}</span>
            <button onClick={onClose} className="mr-auto text-white p-1" aria-label="סגירה"><X size={26} /></button>
          </div>
        </div>
        {/* tap zones: left side = next, right side = previous (Hebrew reading order) */}
        <button className="absolute inset-y-16 left-0 w-1/2" onClick={next} aria-label="הסטורי הבא" />
        <button className="absolute inset-y-16 right-0 w-1/2" onClick={prev} aria-label="הסטורי הקודם" />
      </div>
    </motion.div>
  );
};

const InstagramPage = () => {
  const [feed, setFeed] = useState<Feed | null>(null);
  useEffect(() => {
    fetch("/instagram/feed.json", { cache: "no-cache" }).then((r) => r.json()).then(setFeed).catch(() => setFeed(null));
  }, []);
  const p = feed?.profile;
  const [open, setOpen] = useState<number | null>(null);
  const [storyOpen, setStoryOpen] = useState(false);
  const stories = feed?.stories ?? [];
  const close = useCallback(() => setOpen(null), []);

  return (
    <PageTransition>
      <SEO
        title="נחמן כהן באינסטגרם | Nachman Cohen on Instagram (@nachmencohen)"
        description="הפוסטים האחרונים של הזמר החסידי נחמן כהן מאינסטגרם – שירים חדשים, הופעות ומאחורי הקלעים. Follow Nachman Cohen @nachmencohen."
        path="/instagram"
        jsonLd={{
          "@context": "https://schema.org",
          "@type": "ProfilePage",
          "@id": `${SITE_URL}/instagram#page`,
          url: `${SITE_URL}/instagram`,
          name: "Nachman Cohen on Instagram",
          mainEntity: {
            "@id": ARTIST_ID,
            "@type": "Person",
            name: "Nachman Cohen",
            alternateName: "נחמן כהן",
            sameAs: [IG_URL],
            ...(p ? { interactionStatistic: { "@type": "InteractionCounter", interactionType: "https://schema.org/FollowAction", userInteractionCount: p.followers_count } } : {}),
          },
        }}
      />
      <section className="pt-16 md:pt-36 pb-20" style={{ fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif' }}>
        <div className="mx-auto max-w-[935px] md:px-5">
          {/* top bar, like the Instagram app */}
          <div className="md:hidden flex items-center justify-center gap-1 h-11 px-4 text-white" dir="ltr">
            <h1 className="text-[17px] font-bold" style={{ fontFamily: "inherit" }}>{p?.username ?? "nachmencohen"}</h1>
            <BadgeCheck className="text-[#0095F6]" size={16} fill="#0095F6" stroke="white" aria-label="Verified" />
          </div>

          {/* profile header */}
          <div className="px-4 md:px-0 pt-2 md:pt-0 md:flex md:items-start md:gap-24 md:mb-11">
            <div className="flex items-center gap-6 md:gap-0 md:block md:w-[290px] md:shrink-0 md:flex md:justify-center">
              {stories.length > 0 ? (
                <button onClick={() => setStoryOpen(true)} aria-label="צפייה בסטורי" className="shrink-0 rounded-full p-[2.5px] md:p-[3px] bg-[conic-gradient(from_200deg,#feda75,#fa7e1e,#d62976,#962fbf,#4f5bd5,#feda75)]">
                  <img src={p?.avatar ?? "/instagram/avatar.jpg"} alt="נחמן כהן – סטורי" width={150} height={150}
                    className="w-[82px] h-[82px] md:w-[150px] md:h-[150px] rounded-full object-cover border-[3px] md:border-4 border-black" />
                </button>
              ) : (
                <a href={IG_URL} target="_blank" rel="me noopener noreferrer" className="shrink-0">
                  <img src={p?.avatar ?? "/instagram/avatar.jpg"} alt="נחמן כהן – תמונת פרופיל באינסטגרם" width={150} height={150}
                    className="w-[86px] h-[86px] md:w-[150px] md:h-[150px] rounded-full object-cover" />
                </a>
              )}
              {/* mobile: name + stats beside the picture */}
              <div className="md:hidden min-w-0 flex-1">
                <p className="text-white text-[15px] font-semibold mb-1.5 truncate">{p?.name ?? "Nachman Cohen • נחמן כהן"}</p>
                <ul className="flex justify-between max-w-[230px] text-white" aria-label="נתוני אינסטגרם">
                  <li className="flex flex-col items-start leading-tight"><b className="text-[16px] font-semibold">{p ? compact(p.media_count) : "–"}</b><span className="text-[13px]">פוסטים</span></li>
                  <li className="flex flex-col items-start leading-tight"><b className="text-[16px] font-semibold">{p ? compact(p.followers_count) : "–"}</b><span className="text-[13px]">עוקבים</span></li>
                  <li className="flex flex-col items-start leading-tight"><b className="text-[16px] font-semibold">{p ? compact(p.follows_count) : "–"}</b><span className="text-[13px]">במעקב</span></li>
                </ul>
              </div>
            </div>

            <div className="min-w-0 flex-1">
              {/* desktop: username, buttons, stats */}
              <div className="hidden md:flex items-center gap-2 mb-5">
                <h2 className="text-white text-xl flex items-center gap-1 ml-3" dir="ltr" style={{ fontFamily: "inherit" }}>{p?.username ?? "nachmencohen"} <BadgeCheck className="text-[#0095F6]" size={18} fill="#0095F6" stroke="white" aria-label="Verified" /></h2>
                <a href={IG_URL} target="_blank" rel="me noopener noreferrer" className="h-8 px-4 rounded-lg bg-[#0095F6] hover:bg-[#1877F2] text-white text-sm font-semibold inline-flex items-center">עקבו</a>
                <a href="https://ig.me/m/nachmencohen" target="_blank" rel="noopener noreferrer" className="h-8 px-4 rounded-lg bg-[#363636] hover:bg-[#262626] text-white text-sm font-semibold inline-flex items-center">שליחת הודעה</a>
              </div>
              <ul className="hidden md:flex gap-10 text-white text-base mb-5" aria-label="נתוני אינסטגרם">
                <li><b className="font-semibold">{p ? compact(p.media_count) : "–"}</b> פוסטים</li>
                <li><b className="font-semibold">{p ? compact(p.followers_count) : "–"}</b> עוקבים</li>
                <li><b className="font-semibold">{p ? compact(p.follows_count) : "–"}</b> במעקב</li>
              </ul>
              <p className="hidden md:block text-white text-sm font-semibold">{p?.name ?? "Nachman Cohen • נחמן כהן"}</p>

              {/* bio */}
              <div className="mt-3 md:mt-0">
                {p?.category && <p className="text-[13px] md:text-sm text-[#a8a8a8]">{p.category}</p>}
                <p className="text-[14px] text-white whitespace-pre-line leading-[18px] text-right" style={{ unicodeBidi: "plaintext" }}>{p?.biography}</p>
                <a href="https://nachmancohen.com" className="inline-flex items-center gap-1 text-[14px] font-semibold text-[#e0f1ff] mt-0.5" dir="ltr">🔗 nachmancohen.com</a>
              </div>

              {/* mobile: buttons */}
              <div className="md:hidden flex gap-1.5 mt-3">
                <a href={IG_URL} target="_blank" rel="me noopener noreferrer" className="flex-1 h-8 rounded-lg bg-[#0095F6] text-white text-[14px] font-semibold flex items-center justify-center">עקבו</a>
                <a href="https://ig.me/m/nachmencohen" target="_blank" rel="noopener noreferrer" className="flex-1 h-8 rounded-lg bg-[#363636] text-white text-[14px] font-semibold flex items-center justify-center">שליחת הודעה</a>
              </div>
            </div>
          </div>

          {/* tabs */}
          <div className="mt-4 md:mt-0 border-t border-[#262626] flex justify-around md:justify-center md:gap-14">
            <span className="flex-1 md:flex-none flex items-center justify-center gap-1.5 h-11 md:h-[52px] border-t md:border-t border-white -mt-px text-white md:text-xs md:tracking-widest md:font-semibold" aria-current="page">
              <Grid3x3 size={22} className="md:w-3 md:h-3" /><span className="hidden md:inline">פוסטים</span>
            </span>
            <a href={IG_URL + "reels/"} target="_blank" rel="noopener noreferrer" className="flex-1 md:flex-none flex items-center justify-center gap-1.5 h-11 md:h-[52px] text-[#a8a8a8] md:text-xs md:tracking-widest md:font-semibold" aria-label="רילס">
              <Clapperboard size={22} className="md:w-3 md:h-3" /><span className="hidden md:inline">רילס</span>
            </a>
          </div>

          {feed && feed.posts.length > 0 ? (
            <div className="grid grid-cols-3 gap-[2px] md:gap-1">
              {feed.posts.map((post, i) => (
                <a key={post.id} href={post.permalink} onClick={(e) => { e.preventDefault(); setOpen(i); }}
                  className="relative block aspect-[3/4] overflow-hidden bg-[#121212] group" aria-label={post.caption?.slice(0, 80) || "פוסט באינסטגרם"}>
                  <img src={post.image} alt={post.caption?.slice(0, 120) || "פוסט של נחמן כהן באינסטגרם"} loading="lazy" decoding="async"
                    className="w-full h-full object-cover" />
                  {post.type === "VIDEO" && <Clapperboard className="absolute top-2 left-2 text-white drop-shadow-[0_0_2px_rgba(0,0,0,.6)]" size={18} />}
                  {post.type === "CAROUSEL_ALBUM" && <Copy className="absolute top-2 left-2 text-white drop-shadow-[0_0_2px_rgba(0,0,0,.6)]" size={18} />}
                  <span className="absolute inset-0 bg-black/0 group-hover:bg-black/30 transition-colors" />
                </a>
              ))}
            </div>
          ) : (
            <div className="text-center py-16">
              <p className="text-[#a8a8a8] mb-6">הפוסטים האחרונים יופיעו כאן בקרוב.</p>
              <a href={IG_URL} target="_blank" rel="me noopener noreferrer" className="h-8 px-4 rounded-lg bg-[#0095F6] text-white text-sm font-semibold inline-flex items-center">לצפייה באינסטגרם</a>
            </div>
          )}
          <AnimatePresence>
            {storyOpen && stories.length > 0 && (
              <StoryViewer stories={stories} onClose={() => setStoryOpen(false)} avatar={p?.avatar ?? "/instagram/avatar.jpg"} username={p?.username ?? "nachmencohen"} />
            )}
          </AnimatePresence>
          <AnimatePresence>
            {open !== null && feed && (
              <Viewer posts={feed.posts} index={open} onClose={close} onMove={setOpen} avatar={p?.avatar ?? "/instagram/avatar.jpg"} username={p?.username ?? "nachmencohen"} />
            )}
          </AnimatePresence>
          {feed?.updated && (
            <p className="text-xs text-[#a8a8a8] text-center mt-6">עודכן: {new Date(feed.updated).toLocaleDateString("he-IL")}</p>
          )}
        </div>
      </section>
    </PageTransition>
  );
};

export default InstagramPage;
