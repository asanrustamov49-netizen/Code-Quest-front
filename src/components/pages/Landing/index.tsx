import { Footer } from "@/components/layout/Footer";
import { FinalCta } from "./FinalCta";
import { Hero } from "./Hero";
import { LandingHeader } from "./LandingHeader";
import { Mentor } from "./Mentor";
import { PathPreview } from "./PathPreview";
import { Practice } from "./Practice";
import { Projects } from "./Projects";

/** Лендинг (F1): открывается без входа, кнопки ведут на /auth. */
export default function Landing() {
  return (
    <div className="flex min-h-dvh flex-1 flex-col">
      <LandingHeader />
      <main id="main" className="flex-1">
        <Hero />
        <PathPreview />
        <Practice />
        <Mentor />
        <Projects />
        <FinalCta />
      </main>
      <Footer />
    </div>
  );
}
