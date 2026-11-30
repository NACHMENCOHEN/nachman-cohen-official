import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Instagram, Play, Images, BadgeCheck } from "lucide-react";
import PageTransition from "@/components/PageTransition";
import SEO from "@/components/SEO";
import { ARTIST_ID, SITE_URL } from "@/lib/artist-seo";

const IG_URL = "https://www.instagram.com/nachmencohen/";

interface Post { id: string; type: "IMAGE" | "VIDEO" | "CAROUSEL_ALBUM"; image: string; permalink: string; caption?: string; timestamp?: string }
interface Feed {
  updated: string | null;
  profile: { username: string; name: string; category?: string; biography: string; followers_count: number; follows_count: number; media_count: number; avatar: string };
  posts: Post[];
}

const compact = (n: number) =>
  n >= 1_000_000 ? `${(n / 1_000_000).toFixed(1).replace(/\.0$/, "")}M` : n >= 10_000 ? `${(n / 1000).toFixed(1).replace(/\.0$/, "")}K` : n.toLocaleString("en-US");

const InstagramPage = () => {
  const [feed, setFeed] = useState<Feed | null>(null);
  useEffect(() => {
    fetch("/instagram/feed.json", { cache: "no-cache" }).then((r) => r.json()).then(setFeed).catch(() => setFeed(null));
  }, []);
  const p = feed?.profile;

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
            <a href={IG_URL} target="_blank" rel="me noopener noreferrer" className="shrink-0 rounded-full p-[3px] bg-gradient-to-tr from-primary via-amber-300 to-primary">
              <img src={p?.avatar ?? "/instagram/avatar.jpg"} alt="נחמן כהן – תמונת פרופיל באינסטגרם" width={160} height={160}
                className="w-24 h-24 md:w-40 md:h-40 rounded-full object-cover border-4 border-background" />
            </a>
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
                <motion.a key={post.id} href={post.permalink} target="_blank" rel="noopener noreferrer"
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
          {feed?.updated && (
            <p className="font-body text-xs text-muted-foreground text-center mt-6">עודכן: {new Date(feed.updated).toLocaleDateString("he-IL")}</p>
          )}
        </div>
      </section>
    </PageTransition>
  );
};

export default InstagramPage;
