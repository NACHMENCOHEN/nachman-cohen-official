import { motion, useScroll, useTransform } from "framer-motion";
import { useRef } from "react";
import { Link } from "react-router-dom";
import { Music, Play, Phone, MessageCircle, Instagram } from "lucide-react";
import heroImg from "@/assets/nachman-hero-color.webp";
import aboutImg from "@/assets/about-portrait.jpg";
import PageTransition from "@/components/PageTransition";
import SEO from "@/components/SEO";
import PromoVideoModal from "@/components/PromoVideoModal";
import { socialLinks } from "@/components/social-icons";
import LiveUpdates from "@/components/LiveUpdates";
import { usePublishedMusic } from "@/hooks/usePublishedMusic";

const spring = { type: "spring" as const, duration: 0.6, bounce: 0 };
const reveal = {
  initial: { opacity: 0, y: 30 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: "-80px" },
  transition: spring,
};

const videos: { id: string; title: string; sub: string; thumb?: string }[] = [
  { id: "8okNDLOM3mo", title: "לעכטיגע שבת", sub: "הקליפ הרשמי", thumb: "/covers/lachtige-shabbos-wide.jpg" },
  { id: "E0sWm7bJUEs", title: "אשר בחר בנו", sub: "LIVE" },
  { id: "IP8vxbsuQu8", title: "מיין טרערעלע", sub: "קליפ" },
];

const SectionTitle = ({ title, en }: { title: string; en: string }) => (
  <div className="flex items-end justify-between gap-6 mb-10 md:mb-14">
    <h2 className="font-condensed text-6xl md:text-8xl text-foreground">{title}</h2>
    <span className="font-poster text-2xl md:text-3xl tracking-[0.2em] text-primary/50 pb-2" dir="ltr">{en}</span>
  </div>
);

const Index = () => {
  const { tracks: publishedMusic } = usePublishedMusic();
  const newestTrack = publishedMusic.find((t) => t.slug === "lachtige-shabbos") ?? publishedMusic[0];
  const releasesWithCover = publishedMusic.filter((r) => r.cover);

  const heroRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: heroRef, offset: ["start start", "end start"] });
  const imgY = useTransform(scrollYProgress, [0, 1], ["0%", "12%"]);


  return (
    <PageTransition>
      <PromoVideoModal />
      <SEO
        title="נחמן כהן | זמר חסידי מלונדון – Nachman Cohen, Hasidic Singer"
        description="נחמן כהן – זמר ומלחין חסידי מלונדון. האתר הרשמי: שירים חדשים, קליפים והזמנת הופעות. Nachman Cohen – Hasidic Jewish singer and composer from London, official website."
        path="/"
      />

      {/* ═══════════════ HERO ═══════════════ */}
      <section ref={heroRef} className="relative -mt-2 h-[92vh] min-h-[620px] overflow-hidden">
        {/* soft gold glow behind the portrait */}
        <div className="absolute left-1/2 top-[38%] -translate-x-1/2 -translate-y-1/2 z-0 w-[70vw] max-w-[900px] aspect-square rounded-full bg-[radial-gradient(circle,hsla(38,55%,60%,.16),transparent_65%)] pointer-events-none" aria-hidden />

        {/* portrait */}
        <motion.div
          style={{ y: imgY }}
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ ...spring, duration: 1.2, delay: 0.2 }}
          className="absolute inset-x-0 bottom-[38%] md:bottom-[12%] top-[12%] md:top-[14%] z-[2] flex justify-center items-end"
        >
          <img
            src={heroImg}
            alt="נחמן כהן"
            className="max-h-full max-w-[min(100%,980px)] w-auto mx-auto object-contain object-bottom drop-shadow-[0_20px_50px_rgba(0,0,0,.6)]"
          />
        </motion.div>


        {/* name + actions */}
        <div className="absolute inset-x-0 bottom-0 z-10 pb-10 md:pb-14 px-6 text-center">
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ ...spring, delay: 0.6, duration: 1 }}
            className="font-condensed gold-text text-[22vw] md:text-[11rem] lg:text-[13rem] mb-1 drop-shadow-[0_6px_40px_rgba(0,0,0,.8)]"
          >
            נחמן כהן
          </motion.h1>
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ ...spring, delay: 0.75 }}
            className="font-body text-base md:text-xl text-foreground/80 mb-7 tracking-wide"
          >
            מוזיקה עם נשמה. קול שנוגע בלב.
            <span className="block mt-1 text-sm text-primary/80">זמר ומלחין חסידי · לונדון · <span dir="ltr">Hasidic Singer · London</span></span>
          </motion.p>
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ ...spring, delay: 0.85 }}
            className="flex flex-wrap items-center justify-center gap-3"
          >
            <Link to="/music" className="gold-btn"><Music size={16} />האזנה למוזיקה</Link>
            <Link to="/videos" className="ghost-btn"><Play size={16} />צפייה בקליפים</Link>
          </motion.div>
        </div>

      </section>

      {/* socials (mobile) */}
      <div className="md:hidden flex items-center justify-center gap-5 flex-wrap pb-6">
        {socialLinks.map((s) => (
          <a key={s.name} href={s.url} target="_blank" rel="noopener noreferrer" aria-label={s.name}
            className={`text-muted-foreground ${s.hoverColorClass} transition-colors`}><s.Icon size={22} /></a>
        ))}
      </div>

      <LiveUpdates />

      {/* ═══════════════ FEATURED RELEASE ═══════════════ */}
      {newestTrack && (
        <section className="py-20 md:py-28">
          <div className="container mx-auto px-6">
            <div className="max-w-5xl mx-auto grid md:grid-cols-2 gap-14 items-center">
              <motion.div {...reveal} className="relative flex justify-center md:justify-start">
                <div className="relative w-64 h-64 md:w-80 md:h-80 group">
                  {/* glow taken from the cover's own colours */}
                  <img src={newestTrack.cover} alt="" aria-hidden
                    className="absolute inset-0 w-full h-full object-cover blur-[70px] saturate-[1.8] brightness-125 animate-[breathe_6s_ease-in-out_infinite]" />
                  {/* gold frame around the cover */}
                  <div className="absolute -inset-3 md:-inset-4 border border-primary/60 transition-colors duration-500 group-hover:border-primary" aria-hidden />
                  <Link to={`/music/${newestTrack.slug}`} className="relative block w-full h-full overflow-hidden shadow-[0_30px_60px_-15px_rgba(0,0,0,.9)]">
                    <img
                      src={newestTrack.cover}
                      alt={`נחמן כהן – ${newestTrack.title} – עטיפת השיר`}
                      className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                      loading="lazy"
                    />
                    {/* light sweep on hover */}
                    <span className="absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-1000 bg-gradient-to-r from-transparent via-white/25 to-transparent" aria-hidden />
                  </Link>
                  {/* equalizer bars */}
                  <div className="absolute -bottom-12 left-0 right-0 flex items-end justify-center gap-[3px] h-6" aria-hidden>
                    {Array.from({ length: 28 }).map((_, i) => (
                      <span key={i} className="eq-bar w-[3px] rounded-full bg-primary/70" style={{ animationDelay: `${(i * 137) % 900}ms` }} />
                    ))}
                  </div>
                </div>
              </motion.div>

              <motion.div {...reveal} className="text-center md:text-right">
                <span className="inline-block font-poster tracking-[0.25em] text-sm text-primary mb-3" dir="ltr">NEW RELEASE</span>
                <h2 className="font-condensed text-7xl md:text-8xl text-foreground mb-3">{newestTrack.title}</h2>
                <p className="font-body text-muted-foreground mb-8" dir="ltr" style={{ textAlign: "inherit" }}>
                  Nachman Cohen – {newestTrack.titleEn}
                </p>
                <Link to={`/music/${newestTrack.slug}`} className="gold-btn"><Play size={16} />האזינו עכשיו</Link>
              </motion.div>
            </div>
          </div>
        </section>
      )}

      {/* ═══════════════ RELEASES RAIL ═══════════════ */}
      <section className="py-20 md:py-28">
        <div className="container mx-auto px-6">
          <motion.div {...reveal}><SectionTitle title="שירים" en="MUSIC" /></motion.div>

          {/* endless loop: the list is rendered twice and slides continuously */}
          <div className="marquee-mask overflow-hidden -mx-6 md:mx-0" dir="ltr">
            <div
              className="marquee-track flex w-max gap-5 md:gap-6 pr-5 md:pr-6"
              style={{ animationDuration: `${Math.max(releasesWithCover.length, 4) * 5}s` }}
            >
              {[...releasesWithCover, ...releasesWithCover].map((r, i) => (
                <Link
                  key={`${r.slug}-${i}`}
                  to={`/music/${r.slug}`}
                  dir="rtl"
                  aria-hidden={i >= releasesWithCover.length}
                  tabIndex={i >= releasesWithCover.length ? -1 : undefined}
                  className="group shrink-0 w-56 sm:w-64 md:w-72"
                >
                  <div className="relative overflow-hidden border border-primary/50 shadow-[0_20px_40px_-15px_rgba(0,0,0,.8)]">
                    <img src={r.cover} alt={`${r.title} – נחמן כהן`} loading="eager" decoding="async"
                      className="aspect-square w-full object-cover transition-transform duration-700 group-hover:scale-105" />
                    <span className="absolute inset-0 flex items-center justify-center bg-black/0 group-hover:bg-black/35 transition-colors">
                      <Play className="text-primary opacity-0 group-hover:opacity-100 transition-opacity" size={40} fill="currentColor" />
                    </span>
                  </div>
                  <p className="font-condensed text-3xl text-foreground mt-3 group-hover:text-primary transition-colors">{r.title}</p>
                </Link>
              ))}
            </div>
          </div>

          <div className="text-center mt-10">
            <Link to="/music" className="gold-btn">לעמוד המוזיקה</Link>
          </div>
        </div>
      </section>

      {/* ═══════════════ VIDEOS ═══════════════ */}
      <section className="py-20 md:py-28">
        <div className="container mx-auto px-6">
          <motion.div {...reveal}><SectionTitle title="קליפים" en="VIDEOS" /></motion.div>
        </div>
        {/* endless loop, moving the opposite way to the songs row */}
        <div className="marquee-mask overflow-hidden" dir="ltr">
          <div className="marquee-track marquee-reverse flex w-max gap-5 md:gap-6 pr-5 md:pr-6" style={{ animationDuration: "45s" }}>
            {[...videos, ...videos, ...videos, ...videos].map((v, i) => (
              <Link
                key={`${v.id}-${i}`}
                to="/videos"
                dir="rtl"
                aria-hidden={i >= videos.length}
                tabIndex={i >= videos.length ? -1 : undefined}
                className="group shrink-0 w-[80vw] sm:w-96 md:w-[28rem]"
              >
                <div className="relative overflow-hidden border border-primary/50 aspect-video shadow-[0_20px_40px_-15px_rgba(0,0,0,.8)]">
                  <img src={v.thumb ?? `https://i.ytimg.com/vi/${v.id}/hqdefault.jpg`} alt={`${v.title} – נחמן כהן`} loading="eager" decoding="async"
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" />
                  <span className="absolute inset-0 flex items-center justify-center bg-black/10 group-hover:bg-black/30 transition-colors">
                    <span className="w-14 h-14 rounded-full gold-gradient flex items-center justify-center shadow-lg transition-transform group-hover:scale-110">
                      <Play size={22} className="text-primary-foreground mr-[-2px]" fill="currentColor" />
                    </span>
                  </span>
                </div>
                <div className="flex items-baseline justify-between mt-3">
                  <p className="font-condensed text-3xl text-foreground group-hover:text-primary transition-colors">{v.title}</p>
                  <span className="font-body text-xs text-muted-foreground">{v.sub}</span>
                </div>
              </Link>
            ))}
          </div>
        </div>
        <div className="container mx-auto px-6">
          <div className="text-center mt-10">
            <Link to="/videos" className="gold-btn">לעמוד הקליפים</Link>
          </div>
        </div>
      </section>

      {/* ═══════════════ ABOUT ═══════════════ */}
      <section className="py-20 md:py-28">
        <div className="container mx-auto px-6">
          <div className="max-w-5xl mx-auto grid md:grid-cols-2 gap-14 items-center">
            <motion.div {...reveal} className="flex justify-center">
              <div className="w-64 md:w-80 p-2.5 arch border border-primary/50 shadow-[0_25px_60px_-20px_rgba(0,0,0,.9)]">
                <img src={aboutImg} alt="נחמן כהן" loading="lazy"
                  className="block arch w-full aspect-[3/4] object-cover object-top grayscale -scale-x-100" />
              </div>
            </motion.div>
            <motion.div {...reveal}>
              <h2 className="font-condensed text-7xl md:text-8xl text-foreground mb-2">אודות</h2>
              <p className="font-body text-sm text-primary mb-6">זמר ומלחין חסידי · לונדון</p>
              <div className="space-y-4 font-body text-muted-foreground leading-relaxed">
                <p>נחמן כהן הוא זמר חסידי בעל קול חם, מרגש ומלא נשמה, המביא איתו חיבור עמוק למוזיקה יהודית וחסידית.</p>
                <p>בהופעותיו הוא יוצר אווירה מיוחדת של רגש, שמחה ועומק, ומעניק חוויה מוזיקלית בלתי נשכחת.</p>
              </div>
              <Link to="/about" className="ghost-btn mt-8">לסיפור המלא</Link>
            </motion.div>
          </div>
        </div>
      </section>

      {/* ═══════════════ INSTAGRAM ═══════════════ */}
      <section className="py-16 md:py-20" aria-labelledby="ig-title">
        <div className="container mx-auto px-6">
          <motion.div {...reveal} className="max-w-3xl mx-auto text-center">
            <Instagram className="mx-auto text-primary mb-4" size={40} aria-hidden="true" />
            <h2 id="ig-title" className="font-condensed text-6xl md:text-7xl text-foreground mb-3">נחמן כהן באינסטגרם</h2>
            <p className="font-body text-muted-foreground mb-2">שירים חדשים, קטעים מהופעות ומאחורי הקלעים – ראשונים באינסטגרם.</p>
            <p className="font-body text-sm text-primary mb-8" dir="ltr">@nachmencohen · Nachman Cohen on Instagram</p>
            <div className="flex flex-wrap justify-center gap-3">
              <a href="https://www.instagram.com/nachmencohen/" target="_blank" rel="me noopener noreferrer" className="gold-btn">לעקוב באינסטגרם</a>
              <Link to="/instagram" className="ghost-btn">הפוסטים האחרונים</Link>
            </div>
          </motion.div>
        </div>
      </section>

      {/* ═══════════════ CONTACT ═══════════════ */}
      <section className="py-20 md:py-28">
        <div className="container mx-auto px-6">
          <motion.div {...reveal} className="max-w-4xl mx-auto border border-primary/30 px-6 py-14 md:p-16 text-center relative">
            <span className="absolute -top-3 left-1/2 -translate-x-1/2 bg-background px-4 font-poster tracking-[0.3em] text-primary/70 text-sm" dir="ltr">BOOKING</span>
            <h2 className="font-condensed text-6xl md:text-7xl text-foreground mb-4">להופעות ושיתופי פעולה</h2>
            <p className="font-body text-muted-foreground max-w-lg mx-auto mb-8">
              ניתן ליצור קשר ישירות בטלפון, בוואטסאפ או באימייל.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-3 mb-8">
              <a href="tel:+447435952083" className="gold-btn"><Phone size={16} />התקשרו עכשיו</a>
              <a href="https://wa.me/447435952083" target="_blank" rel="noopener noreferrer" className="ghost-btn"><MessageCircle size={16} />וואטסאפ</a>
            </div>
            <div className="space-y-1 text-muted-foreground font-body text-sm">
              <p>טלפון: <a href="tel:+447435952083" className="text-foreground hover:text-primary transition-colors" dir="ltr">07435952083</a></p>
              <p>אימייל: <a href="mailto:Ncgraphics2023@gmail.com" className="text-foreground hover:text-primary transition-colors">Ncgraphics2023@gmail.com</a></p>
            </div>
          </motion.div>
        </div>
      </section>
    </PageTransition>
  );
};

export default Index;
