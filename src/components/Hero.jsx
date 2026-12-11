import { useRef } from "react";
import {
  motion,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from "motion/react";
import { ArrowDown } from "lucide-react";
import { hero } from "../data/content";
import Button from "./ui/Button";
import Magnetic from "./ui/Magnetic";
import { EASE_OUT } from "./ui/motion";
import HeroVisual from "./HeroVisual";
import "./Hero.css";

// The headline, split into words so each one can rise on its own.
// `accent: true` sets that word in the italic serif.
const TITLE = [
  [{ text: "Where" }, { text: "waste" }],
  [{ text: "finds" }, { text: "purpose", accent: true }],
];
const WORDS_PER_LINE = 2;

// Specks of vapour drifting up the stage. Their positions come from a fixed
// formula (not Math.random) so the page looks the same on every visit.
const MOTES = Array.from({ length: 16 }, (_, i) => {
  const pick = (n) => {
    const x = Math.sin((i + 1) * 12.9898 + n * 78.233) * 43758.5453;
    return x - Math.floor(x);
  };
  return {
    "--x": `${(3 + pick(1) * 94).toFixed(1)}%`,
    "--s": `${(1.5 + pick(2) * 2.5).toFixed(1)}px`,
    "--d": `${(12 + pick(3) * 13).toFixed(1)}s`,
    "--delay": `${(-pick(4) * 24).toFixed(1)}s`,
    "--dx": `${((pick(5) - 0.5) * 90).toFixed(0)}px`,
    "--o": (0.25 + pick(6) * 0.45).toFixed(2),
  };
});

const SPOT_SPRING = { stiffness: 120, damping: 22, mass: 0.5 };

export default function Hero({ ready }) {
  const ref = useRef(null);
  const stageRef = useRef(null);
  const reduce = useReducedMotion();

  // Scrolling away: the stage sinks back and dims while its contents drift apart.
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const stageScale = useTransform(scrollYProgress, [0, 1], [1, reduce ? 1 : 0.93]);
  const shade = useTransform(scrollYProgress, [0, 1], [0, 0.6]);
  const copyY = useTransform(scrollYProgress, [0, 1], [0, reduce ? 0 : -80]);
  const copyOpacity = useTransform(scrollYProgress, [0, 0.8], [1, 0.1]);
  const visualY = useTransform(scrollYProgress, [0, 1], [0, reduce ? 0 : 110]);
  const visualScale = useTransform(scrollYProgress, [0, 1], [1, reduce ? 1 : 0.86]);

  // Where the pointer is over the stage. -0.5..0.5 for the visual, pixels for the spotlight.
  const pointerX = useMotionValue(0);
  const pointerY = useMotionValue(0);
  const spotTargetX = useMotionValue(0);
  const spotTargetY = useMotionValue(0);
  const spotX = useSpring(spotTargetX, SPOT_SPRING);
  const spotY = useSpring(spotTargetY, SPOT_SPRING);
  const spotOpacity = useMotionValue(0);

  const onPointerMove = (e) => {
    const stage = stageRef.current;
    if (e.pointerType === "touch" || !stage) return;
    const box = stage.getBoundingClientRect();
    const unscale = stage.offsetWidth / box.width; // the stage shrinks a little on scroll
    pointerX.set((e.clientX - box.left) / box.width - 0.5);
    pointerY.set((e.clientY - box.top) / box.height - 0.5);
    spotTargetX.set((e.clientX - box.left) * unscale);
    spotTargetY.set((e.clientY - box.top) * unscale);
    spotOpacity.set(1);
  };
  const onPointerLeave = () => {
    pointerX.set(0);
    pointerY.set(0);
    spotOpacity.set(0);
  };

  // Everything waits for `ready`, so the entrance plays as the preloader lifts.
  const rise = (delay) => ({
    initial: { opacity: 0, y: 28 },
    animate: ready ? { opacity: 1, y: 0 } : { opacity: 0, y: 28 },
    transition: { duration: 1, ease: EASE_OUT, delay },
  });

  return (
    <section className="hero" id="top" ref={ref}>
      <motion.div
        className="hero__stage"
        ref={stageRef}
        style={{ scale: stageScale }}
        onPointerMove={onPointerMove}
        onPointerLeave={onPointerLeave}
      >
        <motion.div
          className="hero__bg"
          initial={{ opacity: 0, scale: 1.12 }}
          animate={ready ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 1.12 }}
          transition={{ duration: 2.2, ease: EASE_OUT }}
          aria-hidden="true"
        >
          <span className="hero__aurora hero__aurora--a" />
          <span className="hero__aurora hero__aurora--b" />
          <span className="hero__aurora hero__aurora--c" />
          <span className="hero__lines" />
          <motion.span className="hero__spot" style={{ x: spotX, y: spotY, opacity: spotOpacity }} />
          {MOTES.map((style, i) => (
            <span className="hero__mote" style={style} key={i} />
          ))}
        </motion.div>

        <div className="container hero__grid">
          <motion.div className="hero__copy" style={{ y: copyY, opacity: copyOpacity }}>
            <motion.p className="hero__badge" {...rise(0.2)}>
              <span className="hero__badge-dot" />
              {hero.eyebrow}
            </motion.p>

            <h1 className="display hero__title">
              {TITLE.map((line, l) => (
                <span className="hero__line" key={l}>
                  {line.flatMap((word, w) => [
                    <span className="hero__word" key={word.text}>
                      <span className="hero__mask">
                        <motion.span
                          className="hero__word-inner"
                          initial={{ y: "112%", rotate: 4 }}
                          animate={ready ? { y: "0%", rotate: 0 } : { y: "112%", rotate: 4 }}
                          transition={{
                            duration: 1.15,
                            ease: EASE_OUT,
                            delay: 0.3 + (l * WORDS_PER_LINE + w) * 0.085,
                          }}
                        >
                          {word.accent ? <em className="serif hero__accent">{word.text}.</em> : word.text}
                        </motion.span>
                      </span>
                    </span>,
                    " ",
                  ])}
                </span>
              ))}
            </h1>

            <motion.p className="hero__lede" {...rise(0.7)}>
              {hero.lede}
            </motion.p>

            <motion.div className="hero__actions" {...rise(0.84)}>
              <Magnetic>
                <Button href="#contact" variant="lime">
                  Get a quote
                </Button>
              </Magnetic>
              <a className="link-arrow" href="#process">
                See how it works <ArrowDown size={17} strokeWidth={2.2} aria-hidden="true" />
              </a>
            </motion.div>
          </motion.div>

          <motion.div className="hero__visual" style={{ y: visualY, scale: visualScale }}>
            <HeroVisual ready={ready} pointerX={pointerX} pointerY={pointerY} />
          </motion.div>
        </div>

        <motion.div className="container hero__foot" {...rise(1.3)}>
          <dl className="hero__facts">
            {hero.facts.map((fact, i) => (
              <div key={fact.label}>
                <dt>
                  <span>0{i + 1}</span>
                  {fact.label}
                </dt>
                <dd>{fact.value}</dd>
              </div>
            ))}
          </dl>
          <a className="hero__scroll" href="#about">
            Scroll
            <i aria-hidden="true" />
          </a>
        </motion.div>

        <motion.div className="hero__shade" style={{ opacity: shade }} aria-hidden="true" />
      </motion.div>
    </section>
  );
}
