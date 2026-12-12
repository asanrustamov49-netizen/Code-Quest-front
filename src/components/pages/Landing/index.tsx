import { Reveal } from "@/components/ui/Reveal";
import { Footer } from "@/components/layout/Footer";
import { CatBand } from "./CatBand";
import { Features } from "./Features";
import { FinalCta } from "./FinalCta";
import { Hero } from "./Hero";
import { LandingHeader } from "./LandingHeader";
import { MentorSection } from "./MentorSection";
import { Practice } from "./Practice";
import { ProjectsSection } from "./ProjectsSection";
import { QuizTry } from "./QuizTry";
import { PathPreview } from "./PathPreview";

/** Лендинг (F1): открывается без входа, кнопки ведут на /auth. */
export default function Landing() {
  return (
    <div className="flex min-h-dvh flex-1 flex-col">
      <LandingHeader />
      <main id="main" className="flex-1">
        <Hero />
        <Reveal className="lazy-section">
          <Features />
        </Reveal>
        <Reveal className="lazy-section">
          <Practice />
        </Reveal>
        <Reveal className="lazy-section">
          <QuizTry />
        </Reveal>
        <Reveal className="lazy-section">
          <CatBand />
        </Reveal>
        <Reveal className="lazy-section">
          <MentorSection />
        </Reveal>
        <Reveal className="lazy-section">
          <PathPreview />
        </Reveal>
        <Reveal className="lazy-section">
          <ProjectsSection />
        </Reveal>
        <Reveal className="lazy-section">
          <FinalCta />
        </Reveal>
      </main>
      <Footer />
    </div>
  );
}
