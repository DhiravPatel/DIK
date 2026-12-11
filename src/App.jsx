import { useCallback, useState } from "react";
import { MotionConfig } from "motion/react";
import { marquee } from "./data/content";
import About from "./components/About";
import Contact from "./components/Contact";
import Footer from "./components/Footer";
import Hero from "./components/Hero";
import Industries from "./components/Industries";
import Marquee from "./components/Marquee";
import Navbar from "./components/Navbar";
import Preloader from "./components/Preloader";
import Process from "./components/Process";
import Products from "./components/Products";
import Why from "./components/Why";

export default function App() {
  // Flips to true when the preloader finishes; the navbar and hero wait for it.
  const [ready, setReady] = useState(false);
  const onLoaded = useCallback(() => setReady(true), []);

  return (
    // reducedMotion="user": people who ask their OS for less motion get fades only.
    <MotionConfig reducedMotion="user">
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <Preloader onDone={onLoaded} />
      <Navbar ready={ready} />
      <main id="main">
        <Hero ready={ready} />
        <Marquee items={marquee} />
        <About />
        <Process />
        <Products />
        <Why />
        <Industries />
        <Contact />
      </main>
      <Footer />
    </MotionConfig>
  );
}
