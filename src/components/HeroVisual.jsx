import { useCallback, useEffect, useRef, useState } from "react";
import { animate, motion, useReducedMotion, useSpring, useTransform } from "motion/react";
import { Recycle, Thermometer } from "lucide-react";
import { company, hero } from "../data/content";
import OilScene from "./OilScene";
import { EASE_OUT } from "./ui/motion";
import "./HeroVisual.css";

// The tagline as a band of letters that circles the drop, one element per letter.
const BAND = [...`${company.tagline} • `.toUpperCase().repeat(3)];
const CHIP_ICONS = [Thermometer, Recycle];
const SPRING = { stiffness: 70, damping: 18, mass: 0.6 };

/** A figure such as "≈ 450 °C": its number counts up from zero once `play` is true. */
function Figure({ value, play, delay }) {
  const ref = useRef(null);
  const reduce = useReducedMotion();
  const [before, digits, after] = value.split(/(\d+)/);

  useEffect(() => {
    const node = ref.current;
    if (!node || !digits || !play || reduce) return undefined;
    node.textContent = "0"; // the chip is still fading in, so nobody sees the jump to zero
    const controls = animate(0, Number(digits), {
      duration: 1.6,
      ease: EASE_OUT,
      delay,
      onUpdate: (v) => {
        node.textContent = String(Math.round(v));
      },
    });
    return () => controls.stop();
  }, [digits, play, reduce, delay]);

  if (!digits) return value;
  return (
    <>
      {before}
      <span ref={ref}>{digits}</span>
      {after}
    </>
  );
}

/**
 * One half of the band. The same ring is drawn twice: the far half sits behind the
 * drop and the near half in front of it, which is what makes it read as an orbit.
 */
function Band({ side, show, lean, pitch }) {
  const opacity = side === "front" ? 0.92 : 0.36;
  return (
    <motion.div
      className={`hv__band hv__band--${side}`}
      style={{ rotate: lean }}
      initial={{ opacity: 0 }}
      animate={{ opacity: show ? opacity : 0 }}
      transition={{ duration: 1.4, ease: "easeOut", delay: show ? 1.25 : 0 }}
      aria-hidden="true"
    >
      <motion.div className="hv__band-tilt" style={{ rotateX: pitch }}>
        <div className="hv__band-spin">
          {BAND.map((letter, i) =>
            letter === " " ? null : (
              <span key={i} style={{ "--a": `${((i / BAND.length) * 360).toFixed(2)}deg` }}>
                {letter}
              </span>
            ),
          )}
        </div>
      </motion.div>
    </motion.div>
  );
}

/**
 * The hero's centrepiece: the live oil drop with the tagline in orbit around it.
 * `pointerX`/`pointerY` are motion values running -0.5..0.5 across the hero.
 */
export default function HeroVisual({ ready, pointerX, pointerY }) {
  const sx = useSpring(pointerX, SPRING);
  const sy = useSpring(pointerY, SPRING);

  // Everything leans a little with the pointer, by different amounts: cheap depth.
  const lean = useTransform(sx, (v) => -9 + v * 7);
  const pitch = useTransform(sy, (v) => -16 - v * 9);
  const chipAX = useTransform(sx, (v) => v * -40);
  const chipAY = useTransform(sy, (v) => v * -36);
  const chipBX = useTransform(sx, (v) => v * 30);
  const chipBY = useTransform(sy, (v) => v * 28);
  const chipMotion = [
    { x: chipAX, y: chipAY },
    { x: chipBX, y: chipBY },
  ];

  // Each drip that lands sends a ripple across the pool.
  const [drips, setDrips] = useState(0);
  const onDrip = useCallback(() => setDrips((n) => n + 1), []);

  const fade = (delay) => ({
    initial: { opacity: 0 },
    animate: { opacity: ready ? 1 : 0 },
    transition: { duration: 1.2, ease: "easeOut", delay: ready ? delay : 0 },
  });

  return (
    <div className="hv">
      <motion.div className="hv__glow" {...fade(0.3)} aria-hidden="true" />
      <motion.div className="hv__pool" {...fade(1.1)} aria-hidden="true">
        {drips > 0 && (
          <span className="hv__ripple" key={drips}>
            <i />
            <i />
          </span>
        )}
      </motion.div>

      <Band side="back" show={ready} lean={lean} pitch={pitch} />
      <div className="hv__scene">
        <OilScene ready={ready} onDrip={onDrip} />
      </div>
      <Band side="front" show={ready} lean={lean} pitch={pitch} />

      <motion.div className="hv__frame" {...fade(1.5)} aria-hidden="true">
        <i />
        <i />
        <i />
        <i />
        <span className="hv__tag hv__tag--tl">{company.name} / Pyrolysis</span>
        <span className="hv__tag hv__tag--tr">Waste → Oil</span>
        <span className="hv__tag hv__tag--bl">Tyre pyrolysis oil</span>
      </motion.div>

      {hero.chips.map((chip, i) => {
        const Icon = CHIP_ICONS[i % CHIP_ICONS.length];
        return (
          <motion.div
            key={chip.label}
            className={`hv__chip hv__chip--${i + 1}`}
            style={chipMotion[i % chipMotion.length]}
            initial={{ opacity: 0, scale: 0.8 }}
            animate={ready ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 0.8 }}
            transition={{ duration: 0.9, ease: EASE_OUT, delay: ready ? 1.45 + i * 0.16 : 0 }}
          >
            <div className="hv__chip-inner">
              <span className="hv__chip-icon">
                <Icon size={19} strokeWidth={2} aria-hidden="true" />
              </span>
              <span>
                <strong>
                  <Figure value={chip.value} play={ready} delay={1.5 + i * 0.16} />
                </strong>
                <small>{chip.label}</small>
              </span>
            </div>
          </motion.div>
        );
      })}
    </div>
  );
}
