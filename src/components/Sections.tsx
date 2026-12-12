import { useEffect, useRef, useState } from "react";
import type { Lang } from "../i18n";
import { STR } from "../i18n";
import { TOUR_STEPS } from "../tourData";
import { prefersReducedMotion } from "../lang";
import { RELEASE, REPO } from "../links";
import { Reveal } from "./Reveal";

interface Props {
  lang: Lang;
  onOpenTour: () => void;
}

/* ---------------- Marquee ---------------- */

export function Marquee({ lang }: { lang: Lang }) {
  const words = STR[lang].marqueeWords;
  const row = [...words, ...words, ...words];
  return (
    <div className="marquee" aria-hidden="true">
      <div className="marquee-track">
        {row.map((w, i) => (
          <span className="marquee-item" key={i}>
            {w}
            <i className="dot" />
          </span>
        ))}
      </div>
    </div>
  );
}

/* ---------------- Why ---------------- */

export function Why({ lang }: { lang: Lang }) {
  const t = STR[lang];
  return (
    <section className="section split" id="why">
      <div className="shell split-in">
        <Reveal className="section-head">
          <p className="kicker">{t.whyKicker}</p>
          <h2>
            {t.whyTitle1}
            <br />
            <span className="grad-text">{t.whyTitle2}</span>
          </h2>
        </Reveal>
        <Reveal className="section-body" delay={90}>
          <p>{t.whyP1}</p>
          <p>{t.whyP2}</p>
          <div className="quote-strip">
            <img src="/assets/logo.svg" alt="" width={26} height={26} />
            <p>{t.whyQuote}</p>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

/* ---------------- Features bento ---------------- */

export function Features({ lang }: { lang: Lang }) {
  const t = STR[lang];
  const tileVideo = useRef<HTMLVideoElement>(null);

  const onEnter = () => {
    if (prefersReducedMotion()) return;
    tileVideo.current?.play().catch(() => {});
  };
  const onLeave = () => {
    tileVideo.current?.pause();
  };

  const tiles = [
    { n: "01", t: t.feat2T, b: t.feat2B, icon: "render" },
    { n: "02", t: t.feat3T, b: t.feat3B, icon: "rtl" },
    { n: "03", t: t.feat4T, b: t.feat4B, icon: "agent" },
    { n: "04", t: t.feat5T, b: t.feat5B, icon: "tour" },
    { n: "05", t: t.feat6T, b: t.feat6B, icon: "aspect" },
  ];

  return (
    <section className="section" id="features">
      <div className="shell">
        <Reveal className="section-head wide">
          <p className="kicker">{t.featuresKicker}</p>
          <h2>
            {t.featuresTitle1}
            <br />
            <span className="grad-text">{t.featuresTitle2}</span>
          </h2>
        </Reveal>

        <div className="bento">
        <Reveal
          as="article"
          className="tile tile-lg tile-video"
          onMouseEnter={onEnter}
          onMouseLeave={onLeave}
        >
          <div className="tile-media">
            <video
              ref={tileVideo}
              src="/assets/videos/features.mp4"
              poster="/assets/posters/features.webp"
              muted
              loop
              playsInline
              preload="none"
            />
            <span className="tile-tag">{t.feat1Tag}</span>
          </div>
          <div className="tile-copy">
            <span className="tile-num">01</span>
            <h3>{t.feat1T}</h3>
            <p>{t.feat1B}</p>
          </div>
        </Reveal>

        {tiles.map((tile, i) => (
          <Reveal
            as="article"
            key={tile.n}
            className={`tile ${i === 3 ? "tile-wide" : ""}`}
            delay={60 * i}
          >
            <TileIcon kind={tile.icon} />
            <span className="tile-num">{tile.n}</span>
            <h3>{tile.t}</h3>
            <p>{tile.b}</p>
          </Reveal>
        ))}
        </div>
      </div>
    </section>
  );
}

function TileIcon({ kind }: { kind: string }) {
  const stroke = { stroke: "currentColor", strokeWidth: 1.6, fill: "none", strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  switch (kind) {
    case "render":
      return (
        <svg className="tile-icon" width="26" height="26" viewBox="0 0 24 24" aria-hidden="true">
          <path d="M4 12a8 8 0 1 1 2.3 5.6" {...stroke} />
          <path d="M4 20v-4h4" {...stroke} />
          <path d="M9.5 9.2 14 12l-4.5 2.8z" fill="currentColor" stroke="none" />
        </svg>
      );
    case "rtl":
      return (
        <svg className="tile-icon" width="26" height="26" viewBox="0 0 24 24" aria-hidden="true">
          <path d="M4 5h16M14 5 4 5" {...stroke} />
          <path d="M4 10h10" {...stroke} />
          <path d="M20 10h-6" {...stroke} />
          <path d="M6 15h12M8 19h8" {...stroke} />
        </svg>
      );
    case "agent":
      return (
        <svg className="tile-icon" width="26" height="26" viewBox="0 0 24 24" aria-hidden="true">
          <rect x="3" y="6" width="18" height="12" rx="3" {...stroke} />
          <path d="M7 10h4M7 13.5h7" {...stroke} />
          <circle cx="17" cy="12" r="1.6" fill="currentColor" stroke="none" />
        </svg>
      );
    case "tour":
      return (
        <svg className="tile-icon" width="26" height="26" viewBox="0 0 24 24" aria-hidden="true">
          <circle cx="12" cy="12" r="8" {...stroke} />
          <circle cx="12" cy="12" r="3" {...stroke} />
          <path d="M12 2v3M12 19v3M2 12h3M19 12h3" {...stroke} />
        </svg>
      );
    default:
      return (
        <svg className="tile-icon" width="26" height="26" viewBox="0 0 24 24" aria-hidden="true">
          <rect x="3" y="5" width="18" height="14" rx="2.5" {...stroke} />
          <path d="M3 15h18" {...stroke} />
          <path d="M9 15v4M15 15v4" {...stroke} />
        </svg>
      );
  }
}

/* ---------------- How (3 steps + CLI) ---------------- */

export function How({ lang }: { lang: Lang }) {
  const t = STR[lang];
  const CLI = "frameyar init launch --example frameyar-launch && frameyar render";
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(CLI);
    } catch {
      /* clipboard blocked in sandbox; still show feedback */
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 1600);
  };

  const steps = [
    { t: t.howS1T, b: t.howS1B },
    { t: t.howS2T, b: t.howS2B },
    { t: t.howS3T, b: t.howS3B },
  ];

  return (
    <section className="section how" id="how">
      <div className="shell">
      <Reveal className="section-head">
        <p className="kicker">{t.howKicker}</p>
        <h2>{t.howTitle}</h2>
      </Reveal>

      <ol className="steps">
        {steps.map((s, i) => (
          <Reveal as="li" key={i} delay={90 * i}>
            <span className="step-num">{String(i + 1).padStart(2, "0")}</span>
            <h3>{s.t}</h3>
            <p>{s.b}</p>
          </Reveal>
        ))}
      </ol>

      <Reveal className="code-line-wrap" delay={140}>
        <p className="copy-hint">{t.copyHint}</p>
        <div className="code-line">
          <span className="prompt">$</span>
          <code dir="ltr">{CLI}</code>
          <button type="button" className="copy" onClick={copy}>
            {copied ? t.copiedBtn : t.copyBtn}
          </button>
        </div>
      </Reveal>
      </div>
    </section>
  );
}

/* ---------------- Tour teaser strip ---------------- */

export function TourTeaser({ lang, onOpenTour }: Props) {
  const t = STR[lang];
  const [preview, setPreview] = useState(0);

  // Cycle through a few zoomed steps as a live preview.
  useEffect(() => {
    if (prefersReducedMotion()) return;
    const ids = TOUR_STEPS.map((s) => s.id);
    const timer = setInterval(() => {
      setPreview((v) => (v + 1) % ids.length);
    }, 2400);
    return () => clearInterval(timer);
  }, []);

  const step = TOUR_STEPS[preview];
  const src = `/tour/shots/${lang}/${step.id}.png`;

  return (
    <section className="tour-teaser">
      <div className="shell teaser-in">
        <Reveal className="teaser-copy">
          <p className="kicker">{t.tourKicker}</p>
          <h2>
            {t.tourTitle1}
            <br />
            <span className="grad-text">{t.tourTitle2}</span>
          </h2>
          <p className="teaser-body">{t.tourBody}</p>
          <div className="teaser-actions">
            <button type="button" className="btn btn-primary" onClick={onOpenTour}>
              {t.tourOpen}
            </button>
            <span className="teaser-steps">{t.tourSteps}</span>
          </div>
        </Reveal>

        <Reveal className="teaser-stage" delay={120}>
          <div className="teaser-frame" key={`${lang}-${preview}`}>
            <img src={src} alt="" loading="lazy" />
            <span className="teaser-id">{step.id}</span>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

/* ---------------- Made with Frameyar ---------------- */

export function Showcase({ lang }: { lang: Lang }) {
  const t = STR[lang];
  const SHOWCASE = [
    { id: "promo", video: "/assets/videos/promo.mp4", poster: "/assets/posters/promo.webp", caption: t.showPromo },
    {
      id: "tour",
      video: lang === "fa" ? "/assets/videos/tour-fa.mp4" : "/assets/videos/tour-en.mp4",
      poster: lang === "fa" ? "/assets/posters/tour-fa.webp" : "/assets/posters/tour-en.webp",
      caption: t.showTour,
    },
  ];
  return (
    <section className="section" id="showcase">
      <div className="shell">
        <Reveal className="section-head wide">
          <p className="kicker">{t.showKicker}</p>
          <h2>
            {t.showTitle1}
            <br />
            <span className="grad-text">{t.showTitle2}</span>
          </h2>
        </Reveal>
        <div className="show-grid">
          {SHOWCASE.map((item, i) => (
            <Reveal as="figure" className="show-card" key={item.id} delay={90 * i}>
              <video
                src={item.video}
                poster={item.poster}
                controls
                playsInline
                preload="none"
              />
              <figcaption>{item.caption}</figcaption>
            </Reveal>
          ))}
        </div>
        <Reveal as="p" className="gallery-note" delay={120}>
          {t.showNote}
        </Reveal>
      </div>
    </section>
  );
}

/* ---------------- Templates gallery ---------------- */

interface Tpl {
  id: string;
  video: string;
  poster: string;
  portrait?: boolean;
}

const TEMPLATES: Tpl[] = [
  { id: "launch", video: "/assets/videos/launch.mp4", poster: "/assets/posters/launch.webp" },
  { id: "story", video: "/assets/videos/story.mp4", poster: "/assets/posters/story.webp", portrait: true },
  { id: "quote", video: "/assets/videos/quote.mp4", poster: "/assets/posters/quote.webp" },
  { id: "bilingual", video: "/assets/videos/bilingual.mp4", poster: "/assets/posters/bilingual.webp" },
  { id: "hero", video: "/assets/videos/hero.mp4", poster: "/assets/posters/hero.webp" },
  { id: "features", video: "/assets/videos/features.mp4", poster: "/assets/posters/features.webp" },
];

export function Templates({ lang }: { lang: Lang }) {
  const t = STR[lang];
  const captions: Record<string, string> = {
    launch: t.tplLaunch,
    story: t.tplStory,
    quote: t.tplQuote,
    bilingual: t.tplBilingual,
    hero: t.tplHero,
    features: t.tplFeatures,
  };

  return (
    <section className="section" id="templates">
      <div className="shell">
      <Reveal className="section-head wide">
        <p className="kicker">{t.tplKicker}</p>
        <h2>
          {t.tplTitle1}
          <br />
          <span className="grad-text">{t.tplTitle2}</span>
        </h2>
      </Reveal>

      <div className="gallery">
        {TEMPLATES.map((tpl, i) => (
          <GalleryCard key={tpl.id} tpl={tpl} caption={captions[tpl.id]} hint={t.tplHover} delay={70 * i} />
        ))}
      </div>

      <Reveal as="p" className="gallery-note" delay={120}>
        {t.tplNote}
      </Reveal>
      </div>
    </section>
  );
}

function GalleryCard({
  tpl,
  caption,
  hint,
  delay,
}: {
  tpl: Tpl;
  caption: string;
  hint: string;
  delay: number;
}) {
  const video = useRef<HTMLVideoElement>(null);
  const holder = useRef<HTMLDivElement>(null);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    const el = holder.current;
    const v = video.current;
    if (!el || !v || prefersReducedMotion()) return;
    let inView = false;
    const io = new IntersectionObserver(
      ([entry]) => {
        inView = entry.isIntersecting;
        if (inView) {
          v.play().catch(() => {});
          setPlaying(true);
        } else {
          v.pause();
          setPlaying(false);
        }
      },
      { threshold: 0.45 },
    );
    io.observe(el);
    // a play() issued before the media is ready can be dropped; retry when it can play
    const onReady = () => {
      if (inView) v.play().catch(() => {});
    };
    v.addEventListener("canplay", onReady);
    return () => {
      io.disconnect();
      v.removeEventListener("canplay", onReady);
    };
  }, []);

  const play = () => {
    video.current?.play().catch(() => {});
    setPlaying(true);
  };
  const stop = () => {
    const v = video.current;
    if (!v) return;
    const rect = holder.current?.getBoundingClientRect();
    if (!rect || rect.bottom < 0 || rect.top > window.innerHeight) {
      v.pause();
      setPlaying(false);
    }
  };

  return (
    <Reveal
      as="figure"
      className={`card-video ${tpl.portrait ? "portrait" : ""} ${playing ? "is-playing" : ""}`}
      delay={delay}
      onMouseEnter={play}
      onMouseLeave={stop}
      onTouchStart={play}
    >
      <div className="card-media" ref={holder}>
        <video src={tpl.video} poster={tpl.poster} muted loop playsInline preload="metadata" />
        <span className="card-hint">
          <svg width="13" height="13" viewBox="0 0 16 16" aria-hidden="true">
            <path d="M5.5 3.5 12 8l-6.5 4.5z" fill="currentColor" />
          </svg>
          {hint}
        </span>
      </div>
      <figcaption>{caption}</figcaption>
    </Reveal>
  );
}

/* ---------------- Open-source band + Join + Footer ---------------- */

export function OpenBand({ lang }: { lang: Lang }) {
  const t = STR[lang];
  return (
    <section className="band" id="open">
      <div className="shell band-in">
        <Reveal className="band-copy">
          <p className="kicker light">{t.openKicker}</p>
          <h2>{t.openTitle}</h2>
          <p className="band-body">{t.openBody}</p>
        </Reveal>
        <Reveal className="band-actions" delay={100}>
          <div className="band-dl">
            <a
              className="btn btn-primary"
              href={RELEASE}
              target="_blank"
              rel="noopener noreferrer"
            >
              {t.openDownload}
            </a>
            <p className="band-note">{t.openDownloadNote}</p>
          </div>
          <a
            className="btn btn-light"
            href={REPO}
            target="_blank"
            rel="noopener noreferrer"
          >
            {t.openCta}
          </a>
          <span className="band-facts">
            <span>Apache-2.0</span>
            <i />
            <span>{lang === "fa" ? "بدون تله‌متری" : "No telemetry"}</span>
          </span>
        </Reveal>
      </div>
    </section>
  );
}

export function Join({ lang, onOpenTour }: Props) {
  const t = STR[lang];
  return (
    <section className="section join" id="join">
      <div className="shell join-in">
      <Reveal className="join-copy">
        <p className="kicker">{t.joinKicker}</p>
        <h2>
          {t.joinTitle1}
          <br />
          <span className="grad-text">{t.joinTitle2}</span>
        </h2>
        <p className="join-body">{t.joinBody}</p>
        <div className="join-actions">
          <a
            className="btn btn-primary"
            href={REPO}
            target="_blank"
            rel="noopener noreferrer"
          >
            {t.joinRepo}
          </a>
          <button type="button" className="btn btn-ghost" onClick={onOpenTour}>
            {t.joinTour}
          </button>
        </div>
      </Reveal>
      <Reveal className="join-art" delay={120} aria-hidden="true">
        <div className="orbit orbit-1" />
        <div className="orbit orbit-2" />
        <img src="/assets/logo.svg" alt="" width={110} height={110} />
        <span className="spark">✦</span>
      </Reveal>
      </div>
    </section>
  );
}

export function Footer({ lang }: { lang: Lang }) {
  const t = STR[lang];
  return (
    <footer className="site-footer">
      <div className="shell footer-in">
        <span className="footer-made">{t.footerMade}</span>
        <span className="footer-stack">{t.footerStack}</span>
        <a href="#top" className="footer-top">
          ↑ {t.footerTop}
        </a>
      </div>
    </footer>
  );
}
