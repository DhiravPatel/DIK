import { useRef } from "react";
import { motion, useMotionValue, useReducedMotion, useSpring } from "motion/react";

const SPRING = { stiffness: 220, damping: 16, mass: 0.4 };

/** Wraps a button so it leans towards the pointer while the pointer is over it. */
export default function Magnetic({ children, strength = 0.3 }) {
  const ref = useRef(null);
  const reduce = useReducedMotion();
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const sx = useSpring(x, SPRING);
  const sy = useSpring(y, SPRING);

  if (reduce) return children;

  const onPointerMove = (e) => {
    if (e.pointerType === "touch" || !ref.current) return;
    const box = ref.current.getBoundingClientRect();
    // measure from where the button rests, not from where it has already leaned to
    x.set((e.clientX - (box.left + box.width / 2 - sx.get())) * strength);
    y.set((e.clientY - (box.top + box.height / 2 - sy.get())) * strength);
  };
  const onPointerLeave = () => {
    x.set(0);
    y.set(0);
  };

  return (
    <motion.span
      ref={ref}
      className="magnetic"
      style={{ x: sx, y: sy, display: "inline-flex" }}
      onPointerMove={onPointerMove}
      onPointerLeave={onPointerLeave}
    >
      {children}
    </motion.span>
  );
}
