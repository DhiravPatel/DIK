import { useRef } from "react";
import { motion, useMotionValue, useSpring, useTransform } from "motion/react";
import { Recycle, Thermometer } from "lucide-react";
import { company, hero } from "../data/content";
import OilDrop from "./ui/OilDrop";
import { EASE_IN_OUT, EASE_OUT } from "./ui/motion";
import "./HeroVisual.css";

const RING_TEXT = `${company.tagline} • `.repeat(3);
const WAVE = "M0 20 Q150 0 300 20 T600 20 T900 20 T1200 20 V40 H0 Z";
const CHIP_ICONS = [Thermometer, Recycle];
const SPRING = { stiffness: 70, damping: 18, mass: 0.6 };

/** The dark "reactor window": the brand drop hanging over a pool of oil. */
export default function HeroVisual({ ready }) {
  const ref = useRef(null);
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const sx = useSpring(mx, SPRING);
  const sy = useSpring(my, SPRING);

  // Layers drift by different amounts as the pointer moves: cheap depth.
  const dropX = useTransform(sx, (v) => v * 20);
  const dropY = useTransform(sy, (v) => v * 20);
  const chipAX = useTransform(sx, (v) => v * -34);
  const chipAY = useTransform(sy, (v) => v * -34);
  const chipBX = useTransform(sx, (v) => v * 26);
  const chipBY = useTransform(sy, (v) => v * 26);
  const chipMotion = [
    { x: chipAX, y: chipAY },
    { x: chipBX, y: chipBY },
  ];

  const onPointerMove = (e) => {
    if (e.pointerType === "touch" || !ref.current) return;
    const box = ref.current.getBoundingClientRect();
    mx.set((e.clientX - box.left) / box.width - 0.5);
    my.set((e.clientY - box.top) / box.height - 0.5);
  };
  const onPointerLeave = () => {
    mx.set(0);
    my.set(0);
  };

  return (
    <div className="hv" ref={ref} onPointerMove={onPointerMove} onPointerLeave={onPointerLeave}>
      <motion.div
        className="hv__shadow"
        initial={{ opacity: 0 }}
        animate={{ opacity: ready ? 1 : 0 }}
        transition={{ duration: 1.2, delay: 1 }}
        aria-hidden="true"
      />
      <motion.div
        className="hv__panel"
        initial={{ clipPath: "inset(100% 0% 0% 0% round 36px)" }}
        animate={{ clipPath: `inset(${ready ? 0 : 100}% 0% 0% 0% round 36px)` }}
        transition={{ duration: 1.25, ease: EASE_IN_OUT, delay: 0.15 }}
        aria-hidden="true"
      >
        <div className="hv__dots" />
        <div className="hv__glow" />
        <span className="hv__tag hv__tag--tl">{company.name} / Pyrolysis</span>
        <span className="hv__tag hv__tag--tr">Waste → Oil</span>

        <svg className="hv__ring" viewBox="0 0 400 400">
          <defs>
            <path id="hv-ring-path" d="M200 200 m-180 0 a180 180 0 1 1 360 0 a180 180 0 1 1 -360 0" />
          </defs>
          <text>
            <textPath href="#hv-ring-path" textLength="1128" lengthAdjust="spacing">
              {RING_TEXT}
            </textPath>
          </text>
        </svg>

        <motion.div
          className="hv__drop"
          style={{ x: dropX, y: dropY }}
          initial={{ opacity: 0, scale: 0.6 }}
          animate={ready ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 0.6 }}
          transition={{ duration: 1.1, ease: EASE_OUT, delay: 0.85 }}
        >
          <OilDrop />
        </motion.div>

        <div className="hv__drip">
          <i />
        </div>

        <motion.div
          className="hv__liquid"
          initial={{ y: "135%" }}
          animate={{ y: ready ? "0%" : "135%" }}
          transition={{ duration: 1.5, ease: EASE_OUT, delay: 0.7 }}
        >
          <svg className="hv__wave hv__wave--back" viewBox="0 0 1200 40" preserveAspectRatio="none">
            <path d={WAVE} />
          </svg>
          <svg className="hv__wave" viewBox="0 0 1200 40" preserveAspectRatio="none">
            <path d={WAVE} />
          </svg>
          <div className="hv__liquid-fill" />
          <div className="hv__ripple" />
          <span className="hv__tag hv__tag--bl">Tyre pyrolysis oil</span>
        </motion.div>
      </motion.div>

      {hero.chips.map((chip, i) => {
        const Icon = CHIP_ICONS[i % CHIP_ICONS.length];
        return (
          <motion.div
            key={chip.label}
            className={`hv__chip hv__chip--${i + 1}`}
            style={chipMotion[i % chipMotion.length]}
            initial={{ opacity: 0, scale: 0.85 }}
            animate={ready ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 0.85 }}
            transition={{ duration: 0.9, ease: EASE_OUT, delay: 1.25 + i * 0.15 }}
          >
            <div className="hv__chip-inner">
              <span className="hv__chip-icon">
                <Icon size={19} strokeWidth={2} aria-hidden="true" />
              </span>
              <span>
                <strong>{chip.value}</strong>
                <small>{chip.label}</small>
              </span>
            </div>
          </motion.div>
        );
      })}
    </div>
  );
}
