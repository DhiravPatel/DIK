import { useRef } from "react";
import { motion, useScroll, useTransform } from "motion/react";
import { ArrowDown } from "lucide-react";
import { hero } from "../data/content";
import Button from "./ui/Button";
import MaskLines from "./ui/MaskLines";
import { EASE_OUT } from "./ui/motion";
import HeroVisual from "./HeroVisual";
import "./Hero.css";

export default function Hero({ ready }) {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const copyY = useTransform(scrollYProgress, [0, 1], [0, 60]);
  const copyOpacity = useTransform(scrollYProgress, [0, 0.85], [1, 0.2]);
  const visualY = useTransform(scrollYProgress, [0, 1], [0, -70]);

  // Everything waits for `ready` so the entrance plays as the preloader lifts.
  const rise = (delay) => ({
    initial: { opacity: 0, y: 26 },
    animate: ready ? { opacity: 1, y: 0 } : { opacity: 0, y: 26 },
    transition: { duration: 0.95, ease: EASE_OUT, delay },
  });

  return (
    <section className="hero" id="top" ref={ref}>
      <div className="hero__bg" aria-hidden="true" />

      <div className="container hero__grid">
        <motion.div className="hero__copy" style={{ y: copyY, opacity: copyOpacity }}>
          <motion.p className="eyebrow" {...rise(0.25)}>
            <span className="pulse-dot" />
            {hero.eyebrow}
          </motion.p>

          <MaskLines
            as="h1"
            className="display hero__title"
            play={ready}
            delay={0.3}
            lines={[
              "Where waste",
              <>
                finds <em className="serif">purpose</em>
                <span className="hero__dot">.</span>
              </>,
            ]}
          />

          <motion.p className="hero__lede" {...rise(0.6)}>
            {hero.lede}
          </motion.p>

          <motion.div className="hero__actions" {...rise(0.72)}>
            <Button href="#contact">Get a quote</Button>
            <a className="link-arrow" href="#process">
              See how it works <ArrowDown size={17} strokeWidth={2.2} aria-hidden="true" />
            </a>
          </motion.div>
        </motion.div>

        <motion.div className="hero__visual" style={{ y: visualY }}>
          <HeroVisual ready={ready} />
        </motion.div>
      </div>

      <motion.dl className="container hero__facts" {...rise(0.95)}>
        {hero.facts.map((fact) => (
          <div key={fact.label}>
            <dt>{fact.label}</dt>
            <dd>{fact.value}</dd>
          </div>
        ))}
      </motion.dl>
    </section>
  );
}
