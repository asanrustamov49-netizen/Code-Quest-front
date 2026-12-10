import { Reveal } from "@/components/ui/Reveal";
import { Footer } from "@/components/layout/Footer";
import { CatBand } from "./CatBand";
import { Features } from "./Features";
import { FinalCta } from "./FinalCta";
import { Hero } from "./Hero";
import { LandingHeader } from "./LandingHeader";
import { PathPreview } from "./PathPreview";

/** Лендинг (F1): открывается без входа, кнопки ведут на /auth. */
export default function Landing() {
  return (
    <div className="flex min-h-dvh flex-1 flex-col">
      <LandingHeader />
      <main id="main" className="flex-1">
        <Hero />
        <Reveal>
          <Features />
        </Reveal>
        <Reveal>
          <CatBand />
        </Reveal>
        <Reveal>
          <PathPreview />
        </Reveal>
        <Reveal>
          <FinalCta />
        </Reveal>
      </main>
      <Footer />
    </div>
  );
}
