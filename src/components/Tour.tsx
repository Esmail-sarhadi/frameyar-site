import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { Lang } from "../i18n";
import { STR } from "../i18n";
import {
  TOUR_STEPS,
  TOUR_UI,
  shotUrl,
  stepRect,
  toFaDigits,
  type TourRect,
} from "../tourData";
import "./Tour.css";

interface Props {
  open: boolean;
  lang: Lang;
  startIndex?: number;
  onClose: () => void;
}

/** Padding around the highlighted rect, in normalized units, before computing zoom. */
const RECT_PAD = 0.014;

interface ZoomPlan {
  scale: number;
  tx: number;
  ty: number;
  hl: { left: number; top: number; width: number; height: number };
}

/**
 * Compute the zoom that frames `rect` inside a stage of `stageW` px (stage is 16:9,
 * the shot is 1600x900 so displayed image size == stage size). The padded rect is
 * scaled as large as fits, centred, and the pan is clamped so we never pan past the
 * image edges.
 */
function planZoom(rect: TourRect, stageW: number): ZoomPlan | null {
  if (stageW <= 0) return null;
  const stageH = (stageW * 9) / 16;
  const x0 = Math.max(0, rect.x - RECT_PAD);
  const y0 = Math.max(0, rect.y - RECT_PAD);
  const w0 = Math.min(1 - x0, rect.w + RECT_PAD * 2);
  const h0 = Math.min(1 - y0, rect.h + RECT_PAD * 2);

  const scale = Math.max(1, Math.min(1 / w0, 1 / h0));

  const cx = x0 + w0 / 2;
  const cy = y0 + h0 / 2;
  let tx = stageW / 2 - cx * stageW * scale;
  let ty = stageH / 2 - cy * stageH * scale;
  tx = Math.min(0, Math.max(tx, stageW * (1 - scale)));
  ty = Math.min(0, Math.max(ty, stageH * (1 - scale)));

  return {
    scale,
    tx,
    ty,
    hl: {
      left: rect.x * stageW * scale + tx,
      top: rect.y * stageH * scale + ty,
      width: rect.w * stageW * scale,
      height: rect.h * stageH * scale,
    },
  };
}

/**
 * Full-screen tour overlay. For every step it shows the locale screenshot on a stage;
 * when the step has a rect it zooms the image (transform-origin 0 0) so the rect fills
 * the stage, with a dimmed mask and a rounded highlight drawn over the region.
 */
export default function Tour({ open, lang, startIndex = 0, onClose }: Props) {
  const [step, setStep] = useState(() =>
    Math.min(Math.max(0, startIndex), TOUR_STEPS.length - 1),
  );
  const [entered, setEntered] = useState(false);
  const [stageW, setStageW] = useState(0);
  const stageRef = useRef<HTMLDivElement>(null);

  const total = TOUR_STEPS.length;
  const next = useCallback(() => setStep((v) => Math.min(total - 1, v + 1)), [total]);
  const prev = useCallback(() => setStep((v) => Math.max(0, v - 1)), []);
  const close = useCallback(() => onClose(), [onClose]);

  // Reset to the requested step whenever the tour reopens, then run the entrance.
  useEffect(() => {
    if (open) {
      setStep(Math.min(Math.max(0, startIndex), total - 1));
      const id = requestAnimationFrame(() => setEntered(true));
      return () => cancelAnimationFrame(id);
    }
    setEntered(false);
    return undefined;
  }, [open, startIndex, total]);

  // Keyboard: Esc closes; arrows follow the reading direction of the active locale.
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        close();
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        next();
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        prev();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, close, next, prev]);

  // Lock page scroll while open.
  useEffect(() => {
    if (!open) return;
    const before = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = before;
    };
  }, [open]);

  // Track the stage width so zoom px maths stay exact on resize.
  useEffect(() => {
    if (!open) return;
    const el = stageRef.current;
    if (!el) return;
    const ro = new ResizeObserver((entries) => {
      for (const e of entries) setStageW(e.contentRect.width);
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, [open]);

  const s = TOUR_STEPS[step];
  const primary = s[lang];
  const secondary = s[lang === "fa" ? "en" : "fa"];
  const rect = useMemo(() => stepRect(s, lang), [s, lang]);
  const plan = useMemo(
    () => (rect ? planZoom(rect, stageW) : null),
    [rect, stageW],
  );

  // Two-phase mount: render the step's frame unzoomed first, then apply the
  // transform on the next frame so the CSS transition animates the zoom.
  const [zoomLive, setZoomLive] = useState(false);
  const zoomKey = `${lang}-${step}`;
  const zoomKeyRef = useRef(zoomKey);
  useEffect(() => {
    if (zoomKeyRef.current !== zoomKey) {
      zoomKeyRef.current = zoomKey;
      setZoomLive(false);
      const id = requestAnimationFrame(() =>
        requestAnimationFrame(() => setZoomLive(true)),
      );
      return () => cancelAnimationFrame(id);
    }
    return undefined;
  }, [zoomKey]);
  const animateZoom = zoomLive && plan;

  const reduced =
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const countLabel =
    lang === "fa"
      ? `${toFaDigits(step + 1)} / ${toFaDigits(total)}`
      : `${step + 1} / ${total}`;

  if (!open) return null;

  return (
    <div
      className={`tour-overlay ${entered ? "is-open" : ""}`}
      role="dialog"
      aria-modal="true"
      aria-label={TOUR_UI.kicker[lang]}
    >
      <div className="tour-backdrop" onClick={close} />

      <div className="tour-shell">
        <header className="tour-top">
          <span className="tour-brand">
            <img src="/assets/logo.svg" alt="" width={22} height={22} />
            <span>{TOUR_UI.kicker[lang]}</span>
          </span>
          <span className="tour-count">{countLabel}</span>
          <button
            type="button"
            className="tour-close"
            onClick={close}
            aria-label={STR[lang].tourClose}
          >
            <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
              <path
                d="M3 3l10 10M13 3L3 13"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
              />
            </svg>
          </button>
        </header>

        <div className="tour-progress" aria-hidden="true">
          <span
            className="tour-progress-bar"
            style={{ width: `${((step + 1) / total) * 100}%` }}
          />
        </div>

        <div className="tour-main">
          <div className="tour-stage" ref={stageRef}>
            <div className={`tour-shot-holder ${plan ? "has-rect" : ""}`}>
              <img
                key={`${lang}-${step}`}
                className={`tour-shot ${plan ? "is-zoomed" : ""} ${
                  animateZoom && !reduced ? "is-animated" : ""
                }`}
                src={shotUrl(s, lang)}
                alt=""
                draggable={false}
                style={
                  plan && animateZoom
                    ? {
                        transform: `translate(${plan.tx}px, ${plan.ty}px) scale(${plan.scale})`,
                      }
                    : undefined
                }
              />
              {plan && animateZoom && (
                <span
                  className="tour-highlight"
                  style={{
                    left: `${plan.hl.left}px`,
                    top: `${plan.hl.top}px`,
                    width: `${plan.hl.width}px`,
                    height: `${plan.hl.height}px`,
                  }}
                />
              )}
            </div>
          </div>

          <aside className="tour-panel">
            <p className="tour-step-no">
              {lang === "fa"
                ? TOUR_UI.step_fa
                    .replace("{current}", toFaDigits(step + 1))
                    .replace("{total}", toFaDigits(total))
                : TOUR_UI.step_en
                    .replace("{current}", String(step + 1))
                    .replace("{total}", String(total))}
            </p>
            <h2 className="tour-title" key={`t-${lang}-${step}`}>
              {primary.title}
            </h2>
            <p className="tour-body" key={`b-${lang}-${step}`}>
              {primary.body}
            </p>
            <div
              className="tour-alt"
              lang={lang === "fa" ? "en" : "fa"}
              dir={lang === "fa" ? "ltr" : "rtl"}
              key={`alt-${lang}-${step}`}
            >
              <p className="tour-alt-title">{secondary.title}</p>
              <p className="tour-alt-body">{secondary.body}</p>
            </div>
            <div className="tour-actions">
              <button
                type="button"
                className="tour-btn ghost"
                onClick={prev}
                disabled={step === 0}
              >
                {TOUR_UI.prev[lang]}
              </button>
              <span className="tour-count-sm">{countLabel}</span>
              <button type="button" className="tour-btn solid" onClick={next}>
                {step === total - 1 ? TOUR_UI.done[lang] : TOUR_UI.next[lang]}
              </button>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
