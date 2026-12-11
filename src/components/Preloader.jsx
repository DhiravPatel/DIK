import { useEffect, useState } from "react";
import {
  AnimatePresence,
  animate,
  motion,
  useMotionValue,
  useReducedMotion,
  useTransform,
} from "motion/react";
import logoFull from "../assets/logo-full.webp";
import { company } from "../data/content";
import { EASE_IN_OUT } from "./ui/motion";
import "./Preloader.css";

/** Short intro: the logo fills up like a tank, then the curtain lifts. */
export default function Preloader({ onDone }) {
  const reduce = useReducedMotion();
  const [visible, setVisible] = useState(true);
  const progress = useMotionValue(0);
  const count = useTransform(progress, (v) => String(Math.round(v)).padStart(3, "0"));
  const fill = useTransform(progress, (v) => `inset(${100 - v}% 0% 0% 0%)`);
  const bar = useTransform(progress, (v) => v / 100);

  useEffect(() => {
    const root = document.documentElement;
    const finish = () => {
      root.classList.remove("is-loading");
      setVisible(false);
      onDone();
    };
    if (reduce) {
      finish();
      return;
    }
    root.classList.add("is-loading");
    const controls = animate(progress, 100, {
      duration: 1.5,
      ease: [0.65, 0, 0.35, 1],
      onComplete: finish,
    });
    return () => {
      controls.stop();
      root.classList.remove("is-loading");
    };
  }, [reduce, progress, onDone]);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          className="preloader"
          exit={{ y: "-100%" }}
          transition={{ duration: 0.9, ease: EASE_IN_OUT }}
          aria-hidden="true"
        >
          <div className="preloader__logo">
            <img className="preloader__ghost" src={logoFull} alt="" width="840" height="503" />
            <motion.img
              className="preloader__fill"
              src={logoFull}
              alt=""
              width="840"
              height="503"
              style={{ clipPath: fill }}
            />
          </div>
          <div className="preloader__meta">
            <motion.span>{count}</motion.span>
            <span>{company.descriptor}</span>
          </div>
          <motion.div className="preloader__bar" style={{ scaleX: bar }} />
        </motion.div>
      )}
    </AnimatePresence>
  );
}
