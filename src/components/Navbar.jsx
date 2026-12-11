import { useCallback, useEffect, useState } from "react";
import { AnimatePresence, motion, useMotionValueEvent, useScroll, useSpring } from "motion/react";
import { ArrowUpRight } from "lucide-react";
import logoMark from "../assets/logo-mark.webp";
import { company, nav } from "../data/content";
import useActiveSection from "../hooks/useActiveSection";
import { EASE_IN_OUT, EASE_OUT } from "./ui/motion";
import "./Navbar.css";

const SECTION_IDS = nav.map((item) => item.href.slice(1));
const MENU_ORIGIN = "calc(100% - 52px) 47px";

export default function Navbar({ ready }) {
  const [scrolled, setScrolled] = useState(false);
  // True while the bar floats over the dark hero stage: it then wears light text
  // and the white logo instead of the usual light pill.
  const [onDark, setOnDark] = useState(true);
  const [open, setOpen] = useState(false);
  const { scrollY, scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, { stiffness: 140, damping: 28, mass: 0.4 });
  const active = useActiveSection(SECTION_IDS);

  const measure = useCallback(() => {
    const stage = document.getElementById("top");
    setOnDark(Boolean(stage) && stage.getBoundingClientRect().bottom > 92);
  }, []);

  useMotionValueEvent(scrollY, "change", (y) => {
    setScrolled(y > 24);
    measure();
  });

  useEffect(() => {
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, [measure]);

  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle("menu-open", open);
    if (!open) return;
    const onKey = (e) => e.key === "Escape" && setOpen(false);
    // Close the overlay if the window grows into the desktop layout.
    const desktop = window.matchMedia("(min-width: 980px)");
    const onResize = () => desktop.matches && setOpen(false);
    window.addEventListener("keydown", onKey);
    desktop.addEventListener("change", onResize);
    return () => {
      window.removeEventListener("keydown", onKey);
      desktop.removeEventListener("change", onResize);
      root.classList.remove("menu-open");
    };
  }, [open]);

  const headerClass = ["nav", scrolled && "is-scrolled", onDark && "is-dark", open && "is-open"]
    .filter(Boolean)
    .join(" ");

  return (
    <>
      <motion.div className="scroll-progress" style={{ scaleX: progress }} aria-hidden="true" />

      <motion.header
        className={headerClass}
        layoutRoot
        initial={{ y: -90, opacity: 0 }}
        animate={ready ? { y: 0, opacity: 1 } : { y: -90, opacity: 0 }}
        transition={{ duration: 0.9, ease: EASE_OUT, delay: 0.3 }}
      >
        <div className="nav__bar">
          <a className="nav__logo" href="#top" aria-label={`${company.name} home`}>
            <img src={logoMark} alt={company.name} width="360" height="181" />
          </a>

          <nav className="nav__links" aria-label="Primary">
            {nav.map((item) => {
              const isActive = active === item.href.slice(1);
              return (
                <a
                  key={item.href}
                  href={item.href}
                  className={isActive ? "is-active" : undefined}
                  aria-current={isActive ? "location" : undefined}
                >
                  {isActive && (
                    <motion.span
                      className="nav__pill"
                      layoutId="nav-pill"
                      transition={{ type: "spring", stiffness: 380, damping: 34 }}
                    />
                  )}
                  <span>{item.label}</span>
                </a>
              );
            })}
          </nav>

          <a className="nav__cta" href="#contact">
            Get a quote <ArrowUpRight size={17} strokeWidth={2.2} aria-hidden="true" />
          </a>

          <button
            type="button"
            className="nav__toggle"
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={open ? "Close menu" : "Open menu"}
            onClick={() => setOpen((v) => !v)}
          >
            <span />
            <span />
          </button>
        </div>
      </motion.header>

      <AnimatePresence>
        {open && (
          <motion.div
            id="mobile-menu"
            className="menu"
            initial={{ clipPath: `circle(0vmax at ${MENU_ORIGIN})` }}
            animate={{ clipPath: `circle(160vmax at ${MENU_ORIGIN})` }}
            exit={{ clipPath: `circle(0vmax at ${MENU_ORIGIN})` }}
            transition={{ duration: 0.75, ease: EASE_IN_OUT }}
          >
            <nav className="menu__links" aria-label="Mobile">
              {[...nav, { label: "Contact", href: "#contact" }].map((item, i) => (
                <motion.a
                  key={item.href}
                  href={item.href}
                  onClick={() => setOpen(false)}
                  initial={{ opacity: 0, y: 30 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, transition: { duration: 0.2 } }}
                  transition={{ duration: 0.7, ease: EASE_OUT, delay: 0.22 + i * 0.06 }}
                >
                  <small>0{i + 1}</small>
                  {item.label}
                </motion.a>
              ))}
            </nav>
            <motion.div
              className="menu__foot"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0, transition: { duration: 0.2 } }}
              transition={{ duration: 0.6, delay: 0.6 }}
            >
              <a href={`tel:${company.phone.replace(/\s+/g, "")}`}>{company.phone}</a>
              <a href={`mailto:${company.email}`}>{company.email}</a>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
