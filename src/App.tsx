import { useCallback, useEffect, useState } from "react";
import { useLangState } from "./lang";
import Header from "./components/Header";
import Hero from "./components/Hero";
import Tour from "./components/Tour";
import {
  Marquee,
  Why,
  Features,
  How,
  TourTeaser,
  Templates,
  Showcase,
  OpenBand,
  Join,
  Footer,
} from "./components/Sections";

export default function App() {
  const [lang, setLang] = useLangState();
  const [tourOpen, setTourOpen] = useState(false);
  const [tourStart, setTourStart] = useState(0);

  const openTour = useCallback((at = 0) => {
    setTourStart(at);
    setTourOpen(true);
  }, []);

  // Deep link: /#tour opens the overlay directly.
  useEffect(() => {
    if (window.location.hash === "#tour") openTour();
  }, [openTour]);

  return (
    <>
      <a className="skip" href="#main">
        {lang === "fa" ? "پرش به محتوا" : "Skip to content"}
      </a>
      <Header
        lang={lang}
        onToggleLang={() => setLang(lang === "fa" ? "en" : "fa")}
        onOpenTour={() => openTour()}
      />
      <main id="main">
        <Hero lang={lang} onOpenTour={() => openTour()} />
        <Marquee lang={lang} />
        <Why lang={lang} />
        <Features lang={lang} />
        <How lang={lang} />
        <TourTeaser lang={lang} onOpenTour={() => openTour()} />
        <Templates lang={lang} />
        <Showcase lang={lang} />
        <OpenBand lang={lang} />
        <Join lang={lang} onOpenTour={() => openTour()} />
      </main>
      <Footer lang={lang} />
      <Tour
        open={tourOpen}
        lang={lang}
        startIndex={tourStart}
        onClose={() => setTourOpen(false)}
      />
    </>
  );
}
