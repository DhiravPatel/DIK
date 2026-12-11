import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useInView, useScroll, useSpring } from "motion/react";
import { process } from "../data/content";
import MaskLines from "./ui/MaskLines";
import Reveal from "./ui/Reveal";
import { EASE_OUT } from "./ui/motion";
import "./Process.css";

const { steps } = process;
const COUNT_WORDS = ["no", "one", "two", "three", "four", "five", "six", "seven", "eight"];
const pad = (n) => String(n).padStart(2, "0");

function Step({ step, index, state, onEnter }) {
  const ref = useRef(null);
  // True while this step straddles the horizontal middle of the screen.
  const atCentre = useInView(ref, { margin: "-50% 0px -50% 0px" });
  const Icon = step.icon;

  useEffect(() => {
    if (atCentre) onEnter(index);
  }, [atCentre, index, onEnter]);

  return (
    <li ref={ref} className={`step is-${state}`}>
      <span className="step__node" aria-hidden="true" />
      <Reveal>
        <div className="step__body">
          <span className="step__num">{pad(index + 1)}</span>
          <h3 className="display step__title">{step.title}</h3>
          <p className="step__text">{step.text}</p>
          <span className="step__meta">
            <Icon size={15} strokeWidth={2} aria-hidden="true" />
            {step.meta}
          </span>
        </div>
      </Reveal>
    </li>
  );
}

export default function Process() {
  const listRef = useRef(null);
  const [active, setActive] = useState(0);
  // 0 when the top of the list reaches mid-screen, 1 when its bottom does.
  const { scrollYProgress } = useScroll({ target: listRef, offset: ["start 50%", "end 50%"] });
  const progress = useSpring(scrollYProgress, { stiffness: 130, damping: 30, mass: 0.5 });
  const ActiveIcon = steps[active].icon;

  return (
    <section className="section process" id="process">
      <div className="process__glow" aria-hidden="true" />
      <div className="container">
        <header className="section-head">
          <div>
            <Reveal>
              <p className="eyebrow">
                <span>(02)</span> The process
              </p>
            </Reveal>
            <MaskLines
              className="display section-title"
              lines={[
                "From scrap to fuel",
                <>
                  in <em className="serif">{COUNT_WORDS[steps.length] ?? steps.length}</em> steps.
                </>,
              ]}
            />
          </div>
          <Reveal as="p" className="section-lede" delay={0.15}>
            {process.lede}
          </Reveal>
        </header>

        <div className="process__grid">
          <div className="process__sticky" aria-hidden="true">
            <div className="gauge">
              <svg className="gauge__svg" viewBox="0 0 320 320">
                <circle className="gauge__dash" cx="160" cy="160" r="156" />
                <circle className="gauge__track" cx="160" cy="160" r="140" />
                <motion.circle
                  className="gauge__fill"
                  cx="160"
                  cy="160"
                  r="140"
                  style={{ pathLength: progress }}
                />
              </svg>
              <div className="gauge__core">
                <AnimatePresence mode="wait" initial={false}>
                  <motion.div
                    key={active}
                    className="gauge__readout"
                    initial={{ opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -16 }}
                    transition={{ duration: 0.26, ease: EASE_OUT }}
                  >
                    <ActiveIcon size={30} strokeWidth={1.6} />
                    <span className="gauge__num">{pad(active + 1)}</span>
                    <span className="gauge__meta">{steps[active].meta}</span>
                  </motion.div>
                </AnimatePresence>
              </div>
            </div>
            <p className="gauge__caption">
              Stage {pad(active + 1)} / {pad(steps.length)}
              <span>{steps[active].title}</span>
            </p>
          </div>

          <ol className="process__steps" ref={listRef}>
            <li className="process__line" aria-hidden="true">
              <motion.span style={{ scaleY: progress }} />
            </li>
            {steps.map((step, i) => (
              <Step
                key={step.title}
                step={step}
                index={i}
                state={i === active ? "active" : i < active ? "done" : "todo"}
                onEnter={setActive}
              />
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
