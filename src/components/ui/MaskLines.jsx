import { useRef } from "react";
import { motion, useInView } from "motion/react";
import { EASE_OUT, VIEWPORT } from "./motion";

/**
 * Heading whose lines slide up from behind a mask, one after another.
 * `lines` is an array of strings or JSX. Pass `play` to control it by hand
 * (the hero does, so it waits for the preloader); otherwise it plays on scroll.
 */
export default function MaskLines({ as: Tag = "h2", lines, className, delay = 0, play }) {
  const ref = useRef(null);
  // The heading itself is observed: the inner spans start fully clipped by
  // their mask, so an observer on them would never report them as visible.
  const inView = useInView(ref, VIEWPORT);
  const show = typeof play === "boolean" ? play : inView;

  return (
    <Tag ref={ref} className={className}>
      {lines.map((line, i) => (
        <span className="mask-line" key={i}>
          <motion.span
            className="mask-line__inner"
            initial={{ y: "115%" }}
            animate={{ y: show ? "0%" : "115%" }}
            transition={{ duration: 1.05, ease: EASE_OUT, delay: delay + i * 0.09 }}
          >
            {line}
          </motion.span>
        </span>
      ))}
    </Tag>
  );
}
