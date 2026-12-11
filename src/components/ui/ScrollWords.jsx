import { Fragment, useRef } from "react";
import { motion, useScroll, useTransform } from "motion/react";

function Word({ progress, range, accent, children }) {
  const opacity = useTransform(progress, range, [0.16, 1]);
  return (
    <motion.span className={accent ? "serif" : undefined} style={{ opacity }}>
      {children}
    </motion.span>
  );
}

/**
 * A paragraph that "inks in" word by word as it is scrolled through.
 * `segments` is [{ text, accent? }]; accent phrases use the italic serif.
 */
export default function ScrollWords({ segments, className }) {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 0.82", "end 0.48"] });
  const words = segments.flatMap((segment) =>
    segment.text.split(" ").map((word) => ({ word, accent: segment.accent })),
  );
  const count = words.length;

  return (
    <p ref={ref} className={className}>
      {words.map(({ word, accent }, i) => (
        <Fragment key={i}>
          <Word
            progress={scrollYProgress}
            range={[i / count, Math.min(1, (i + 2) / count)]}
            accent={accent}
          >
            {word}
          </Word>{" "}
        </Fragment>
      ))}
    </p>
  );
}
