import { ArrowUpRight } from "lucide-react";
import { industries } from "../data/content";
import MaskLines from "./ui/MaskLines";
import Reveal from "./ui/Reveal";
import "./Industries.css";

export default function Industries() {
  return (
    <section className="section industries" id="industries">
      <div className="container">
        <header className="section-head">
          <div>
            <Reveal>
              <p className="eyebrow">
                <span>(05)</span> Industries served
              </p>
            </Reveal>
            <MaskLines
              className="display section-title"
              lines={[
                "Fuel and feedstock",
                <>
                  for <em className="serif">heavy</em> industry.
                </>,
              ]}
            />
          </div>
          <Reveal as="p" className="section-lede" delay={0.15}>
            {industries.lede}
          </Reveal>
        </header>

        <ul className="industries__list">
          {industries.items.map((item, i) => (
            <Reveal as="li" key={item.name} delay={i * 0.05} y={20}>
              <a className="industry" href="#contact">
                <span className="industry__num">{String(i + 1).padStart(2, "0")}</span>
                <h3 className="display industry__name">{item.name}</h3>
                <p className="industry__use">{item.use}</p>
                <span className="industry__arrow" aria-hidden="true">
                  <ArrowUpRight size={22} strokeWidth={1.8} />
                </span>
              </a>
            </Reveal>
          ))}
        </ul>
      </div>
    </section>
  );
}
