import { motion } from "motion/react";
import { EASE_OUT, VIEWPORT } from "./motion";

/** Fade-and-rise an element the first time it scrolls into view. */
export default function Reveal({ as = "div", delay = 0, y = 28, children, ...rest }) {
  const Tag = motion[as];
  return (
    <Tag
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={VIEWPORT}
      transition={{ duration: 0.9, ease: EASE_OUT, delay }}
      {...rest}
    >
      {children}
    </Tag>
  );
}
