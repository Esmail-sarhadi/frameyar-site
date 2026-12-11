import { useEffect, useRef } from "react";
import type { Lang } from "../i18n";
import { STR } from "../i18n";
import { prefersReducedMotion } from "../lang";

interface Props {
  lang: Lang;
  onOpenTour: () => void;
}

export default function Hero({ lang, onOpenTour }: Props) {
  const t = STR[lang];
  const cardRef = useRef<HTMLDivElement>(null);
  const wrapRef = useRef<HTMLDivElement>(null);

  // Subtle pointer parallax on the floating card (disabled for reduced motion).
  useEffect(() => {
    if (prefersReducedMotion()) return;
    const wrap = wrapRef.current;
    const card = cardRef.current;
    if (!wrap || !card) return;
    let raf = 0;
    const onMove = (e: PointerEvent) => {
      const r = wrap.getBoundingClientRect();
      const dx = (e.clientX - r.left) / r.width - 0.5;
      const dy = (e.clientY - r.top) / r.height - 0.5;
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        card.style.transform = `rotateX(${(-dy * 4).toFixed(2)}deg) rotateY(${(dx * 5).toFixed(2)}deg)`;
      });
    };
    const onLeave = () => {
      cancelAnimationFrame(raf);
      card.style.transform = "";
    };
    wrap.addEventListener("pointermove", onMove);
    wrap.addEventListener("pointerleave", onLeave);
    return () => {
      wrap.removeEventListener("pointermove", onMove);
      wrap.removeEventListener("pointerleave", onLeave);
      cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <section className="hero" id="top">
      <div className="hero-bg" aria-hidden="true">
        <span className="blob blob-a" />
        <span className="blob blob-b" />
        <span className="blob blob-c" />
      </div>

      <div className="shell hero-in">
        <div className="hero-copy">
          <p className="eyebrow">
            <span className="eyebrow-spark" aria-hidden="true">
              ✦
            </span>
            {t.heroEyebrow}
          </p>
          <h1 className="hero-title">
            {t.heroTitle1}
            <br />
            <em className="grad-text">{t.heroTitle2}</em>
          </h1>
          <p className="lead">{t.heroLead}</p>

          <div className="hero-actions">
            <button type="button" className="btn btn-primary btn-lg" onClick={onOpenTour}>
              <svg width="15" height="15" viewBox="0 0 16 16" aria-hidden="true">
                <circle cx="8" cy="8" r="6.4" stroke="currentColor" strokeWidth="1.5" fill="none" />
                <path d="M6.6 5.6 10.4 8l-3.8 2.4z" fill="currentColor" />
              </svg>
              {t.heroCtaTour}
            </button>
            <a className="btn btn-ghost btn-lg" href="#templates">
              {t.heroCtaWork}
            </a>
          </div>

          <ul className="proof">
            <li>
              <strong>{t.heroFact1}</strong>
              <span>{t.heroFact1Sub}</span>
            </li>
            <li>
              <strong>{t.heroFact2}</strong>
              <span>{t.heroFact2Sub}</span>
            </li>
            <li>
              <strong>{t.heroFact3}</strong>
              <span>{t.heroFact3Sub}</span>
            </li>
          </ul>
        </div>

        <div className="hero-stage" ref={wrapRef}>
          <div className="hero-card-tilt">
            <div className="hero-card" ref={cardRef}>
              <div className="browser-chrome">
                <span className="chrome-dots" aria-hidden="true">
                  <i />
                  <i />
                  <i />
                </span>
                <span className="chrome-url">frameyar · studio</span>
              </div>
              <img
                className="hero-shot"
                src="/tour/shots/en/welcome.png"
                alt="Frameyar Studio"
                width={1600}
                height={900}
              />
              <div className="stage-badge">
                <span className="pulse" aria-hidden="true" />
                {t.heroBadge}
              </div>
            </div>
          </div>

          <div className="chip chip-a">
            <video
              src="/assets/videos/hero.mp4"
              poster="/assets/posters/hero.webp"
              autoPlay
              muted
              loop
              playsInline
              preload="metadata"
              aria-hidden="true"
            />
            <span>{t.heroChipA}</span>
          </div>
          <div className="chip chip-b">{t.heroChipB}</div>
          <div className="chip chip-c">{t.heroChipC}</div>
        </div>
      </div>
    </section>
  );
}
