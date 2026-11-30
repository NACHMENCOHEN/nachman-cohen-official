import { useCallback, useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Instagram, Play, Images, BadgeCheck, X, ChevronLeft, ChevronRight } from "lucide-react";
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
    <motion.div className="fixed inset-0 z-[80] bg-black/90 flex items-center justify-center p-0 md:p-8" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      onClick={onClose} role="dialog" aria-modal="true" aria-label="צפייה בפוסט">
      <button onClick={onClose} className="absolute top-3 left-3 z-10 text-white/90 hover:text-white p-2" aria-label="סגירה"><X size={30} /></button>
      {index > 0 && <button onClick={(e) => { e.stopPropagation(); onMove(index - 1); }} className="hidden md:flex absolute right-4 top-1/2 -translate-y-1/2 text-white/80 hover:text-white p-2" aria-label="הפוסט הקודם"><ChevronRight size={40} /></button>}
      {index < posts.length - 1 && <button onClick={(e) => { e.stopPropagation(); onMove(index + 1); }} className="hidden md:flex absolute left-4 top-1/2 -translate-y-1/2 text-white/80 hover:text-white p-2" aria-label="הפוסט הבא"><ChevronLeft size={40} /></button>}
      <div className="w-full h-full md:h-auto md:max-h-[90vh] md:max-w-5xl bg-background md:rounded-lg overflow-hidden flex flex-col md:flex-row" onClick={(e) => e.stopPropagation()}>
        <div className="relative bg-black flex-1 min-h-0 flex items-center justify-center md:max-w-[62%]">
          {failed ? (
            <img src={post.image} alt="" className="max-h-[70vh] md:max-h-[90vh] w-full object-contain" />
          ) : part.type === "video" ? (
            <video key={part.url} src={part.url} poster={part.poster || post.image} controls autoPlay playsInline
              className="max-h-[70vh] md:max-h-[90vh] w-full object-contain" onError={() => setBroken((b) => ({ ...b, [slide]: true }))} />
          ) : (
            <img key={part.url} src={part.url} alt={post.caption?.slice(0, 120) || "פוסט של נחמן כהן"} className="max-h-[70vh] md:max-h-[90vh] w-full object-contain"
              onError={() => setBroken((b) => ({ ...b, [slide]: true }))} />
          )}
          {parts.length > 1 && (
            <>
              {slide > 0 && <button onClick={() => setSlide(slide - 1)} className="absolute right-2 top-1/2 -translate-y-1/2 bg-white/80 text-black rounded-full p-1" aria-label="התמונה הקודמת"><ChevronRight size={20} /></button>}
              {slide < parts.length - 1 && <button onClick={() => setSlide(slide + 1)} className="absolute left-2 top-1/2 -translate-y-1/2 bg-white/80 text-black rounded-full p-1" aria-label="התמונה הבאה"><ChevronLeft size={20} /></button>}
              <div className="absolute bottom-3 inset-x-0 flex justify-center gap-1.5">
                {parts.map((_, i) => <span key={i} className={`w-1.5 h-1.5 rounded-full ${i === slide ? "bg-white" : "bg-white/40"}`} />)}
              </div>
            </>
          )}
        </div>
        <div className="md:w-[38%] flex flex-col max-h-[40vh] md:max-h-[90vh]">
          <div className="flex items-center gap-3 p-4 border-b border-border/60">
            <img src={avatar} alt="" className="w-9 h-9 rounded-full object-cover" />
            <span className="font-body font-semibold text-sm text-foreground" dir="ltr">{username}</span>
            <BadgeCheck className="text-sky-400" size={16} />
          </div>
          <div className="p-4 overflow-y-auto flex-1">
            {post.caption && <p className="font-body text-sm text-foreground/90 whitespace-pre-line leading-relaxed" dir="auto">{post.caption}</p>}
            {post.timestamp && <p className="font-body text-xs text-muted-foreground mt-4">{new Date(post.timestamp).toLocaleDateString("he-IL", { day: "numeric", month: "long", year: "numeric" })}</p>}
          </div>
          <div className="p-4 border-t border-border/60 flex items-center justify-between gap-3">
            <div className="flex gap-2 md:hidden">
              {index > 0 && <button onClick={() => onMove(index - 1)} className="ghost-btn !py-1.5 !px-3 !text-xs">הקודם</button>}
              {index < posts.length - 1 && <button onClick={() => onMove(index + 1)} className="ghost-btn !py-1.5 !px-3 !text-xs">הבא</button>}
            </div>
            <a href={post.permalink} target="_blank" rel="noopener noreferrer" className="font-body text-xs text-muted-foreground hover:text-primary inline-flex items-center gap-1.5 mr-auto">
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
      <section className="pt-32 md:pt-40 pb-20">
        <div className="container mx-auto px-4 max-w-4xl">
          {/* profile header, laid out like an Instagram profile */}
          <div className="flex items-center gap-6 md:gap-14 mb-8">
            <div className="shrink-0 flex flex-col items-center gap-2">
              {stories.length > 0 ? (
                <button onClick={() => setStoryOpen(true)} aria-label="צפייה בסטורי"
                  className="rounded-full p-[3px] bg-gradient-to-tr from-amber-400 via-rose-500 to-fuchsia-600 animate-[pulse_2.5s_ease-in-out_infinite]">
                  <img src={p?.avatar ?? "/instagram/avatar.jpg"} alt="נחמן כהן – סטורי" width={160} height={160}
                    className="w-24 h-24 md:w-40 md:h-40 rounded-full object-cover border-4 border-background" />
                </button>
              ) : (
                <a href={IG_URL} target="_blank" rel="me noopener noreferrer" className="rounded-full p-[3px] bg-gradient-to-tr from-primary via-amber-300 to-primary">
                  <img src={p?.avatar ?? "/instagram/avatar.jpg"} alt="נחמן כהן – תמונת פרופיל באינסטגרם" width={160} height={160}
                    className="w-24 h-24 md:w-40 md:h-40 rounded-full object-cover border-4 border-background" />
                </a>
              )}
              {stories.length > 0 && <span className="font-body text-xs text-primary">סטורי חדש · לחצו לצפייה</span>}
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-3 mb-4">
                <h1 className="font-body text-xl md:text-2xl text-foreground flex items-center gap-1.5" dir="ltr">
                  {p?.username ?? "nachmencohen"} <BadgeCheck className="text-sky-400" size={22} aria-label="Verified" />
                </h1>
                <a href={IG_URL} target="_blank" rel="me noopener noreferrer" className="gold-btn !py-2 !px-5 !text-sm">עקבו</a>
              </div>
              <ul className="flex gap-6 md:gap-10 font-body text-sm md:text-base mb-4" aria-label="נתוני אינסטגרם">
                <li><b className="text-foreground">{p ? compact(p.media_count) : "–"}</b> <span className="text-muted-foreground">פוסטים</span></li>
                <li><b className="text-foreground">{p ? compact(p.followers_count) : "–"}</b> <span className="text-muted-foreground">עוקבים</span></li>
                <li><b className="text-foreground">{p ? compact(p.follows_count) : "–"}</b> <span className="text-muted-foreground">במעקב</span></li>
              </ul>
              <p className="font-body font-semibold text-foreground text-sm">{p?.name ?? "Nachman Cohen • נחמן כהן"}</p>
              {p?.category && <p className="font-body text-xs text-muted-foreground">{p.category}</p>}
              <p className="font-body text-sm text-foreground/90 whitespace-pre-line mt-1">{p?.biography}</p>
            </div>
          </div>

          <div className="border-t border-border/60 flex justify-center mb-1">
            <span className="flex items-center gap-2 -mt-px border-t border-foreground pt-3 font-body text-xs tracking-widest text-foreground">
              <Instagram size={14} /> פוסטים
            </span>
          </div>

          {feed && feed.posts.length > 0 ? (
            <div className="grid grid-cols-3 gap-1 md:gap-1.5 mt-3">
              {feed.posts.map((post, i) => (
                <motion.a key={post.id} href={post.permalink} onClick={(e) => { e.preventDefault(); setOpen(i); }}
                  initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }} transition={{ delay: (i % 3) * 0.05 }}
                  className="relative block aspect-square overflow-hidden bg-muted group" aria-label={post.caption?.slice(0, 80) || "פוסט באינסטגרם"}>
                  <img src={post.image} alt={post.caption?.slice(0, 120) || "פוסט של נחמן כהן באינסטגרם"} loading="lazy" decoding="async"
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" />
                  {post.type === "VIDEO" && <Play className="absolute top-2 left-2 text-white drop-shadow" size={20} fill="white" />}
                  {post.type === "CAROUSEL_ALBUM" && <Images className="absolute top-2 left-2 text-white drop-shadow" size={20} />}
                  <span className="absolute inset-0 bg-black/0 group-hover:bg-black/30 transition-colors" />
                </motion.a>
              ))}
            </div>
          ) : (
            <div className="text-center py-16">
              <p className="font-body text-muted-foreground mb-6">הפוסטים האחרונים יופיעו כאן בקרוב.</p>
              <a href={IG_URL} target="_blank" rel="me noopener noreferrer" className="gold-btn">לצפייה באינסטגרם</a>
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
            <p className="font-body text-xs text-muted-foreground text-center mt-6">עודכן: {new Date(feed.updated).toLocaleDateString("he-IL")}</p>
          )}
        </div>
      </section>
    </PageTransition>
  );
};

export default InstagramPage;
