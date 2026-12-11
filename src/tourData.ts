import type { Lang } from "./i18n";

export interface TourRect {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface TourStep {
  id: string;
  shot: { fa: string; en: string };
  rect: { fa: TourRect | null; en: TourRect | null };
  fa: { title: string; body: string };
  en: { title: string; body: string };
}

interface TourJson {
  version: number;
  viewport: { width: number; height: number };
  rect_space: string;
  ui: {
    step_fa: string;
    step_en: string;
    prev: Record<Lang, string>;
    next: Record<Lang, string>;
    done: Record<Lang, string>;
    kicker: Record<Lang, string>;
  };
  steps: TourStep[];
}

import raw from "./tour.json";
const tour = raw as unknown as TourJson;

export const TOUR_STEPS: TourStep[] = tour.steps;
export const TOUR_UI = tour.ui;

/** URL of the step's screenshot for the given locale. Files live at /tour/shots/<locale>/<id>.png. */
export function shotUrl(step: TourStep, lang: Lang): string {
  return `/tour/shots/${lang}/${step.id}.png`;
}

/** Locale rect of the step; null means show the whole screenshot. */
export function stepRect(step: TourStep, lang: Lang): TourRect | null {
  return step.rect[lang] ?? null;
}

/** Persian digits for the step counter. */
const FA_DIGITS = ["۰", "۱", "۲", "۳", "۴", "۵", "۶", "۷", "۸", "۹"];
export function toFaDigits(n: number | string): string {
  return String(n).replace(/\d/g, (d) => FA_DIGITS[Number(d)]);
}

/** Count of steps that carry a zoom rect, for the site copy. */
export const TOUR_ZOOMED_STEPS = TOUR_STEPS.filter(
  (s) => s.rect.fa !== null || s.rect.en !== null,
).length;
