import { motion } from "motion/react";
import { about, company } from "../data/content";
import Reveal from "./ui/Reveal";
import ScrollWords from "./ui/ScrollWords";
import { EASE_OUT, VIEWPORT } from "./ui/motion";
import "./About.css";

export default function About() {
  return (
    <section className="section about" id="about">
      <div className="container about__grid">
        <div className="about__aside">
          <Reveal>
            <p className="eyebrow">
              <span>(01)</span> About {company.name}
            </p>
          </Reveal>
          <Reveal className="about__def" delay={0.1}>
            <p className="about__term">
              py·rol·y·sis <span>noun</span>
            </p>
            <p>
              Breaking a material down with heat in the absence of oxygen. From the Greek{" "}
              <em>pyr</em>, fire, and <em>lysis</em>, separation.
            </p>
          </Reveal>
        </div>

        <div>
          <ScrollWords className="about__statement" segments={about.statement} />

          <ul className="about__pillars">
            {about.pillars.map((pillar, i) => {
              const Icon = pillar.icon;
              return (
                <Reveal as="li" className="pillar" key={pillar.title} delay={i * 0.1}>
                  <motion.span
                    className="pillar__line"
                    initial={{ scaleX: 0 }}
                    whileInView={{ scaleX: 1 }}
                    viewport={VIEWPORT}
                    transition={{ duration: 1.1, ease: EASE_OUT, delay: 0.1 + i * 0.1 }}
                  />
                  <div className="pillar__top">
                    <span className="pillar__num">0{i + 1}</span>
                    <span className="pillar__icon">
                      <Icon size={20} strokeWidth={1.8} aria-hidden="true" />
                    </span>
                  </div>
                  <h3 className="display pillar__title">{pillar.title}</h3>
                  <p>{pillar.text}</p>
                </Reveal>
              );
            })}
          </ul>
        </div>
      </div>
    </section>
  );
}
