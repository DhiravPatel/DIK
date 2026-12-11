import { company, why } from "../data/content";
import Counter from "./ui/Counter";
import MaskLines from "./ui/MaskLines";
import Reveal from "./ui/Reveal";
import "./Why.css";

export default function Why() {
  return (
    <section className="why" id="why">
      <div className="why__panel">
        <div className="container">
          <header className="section-head">
            <div>
              <Reveal>
                <p className="eyebrow">
                  <span>(04)</span> Why {company.name}
                </p>
              </Reveal>
              <MaskLines
                className="display section-title"
                lines={[
                  "Every tyre we process",
                  <>
                    is one less <em className="serif">burned or buried.</em>
                  </>,
                ]}
              />
            </div>
            <Reveal as="p" className="section-lede" delay={0.15}>
              {why.lede}
            </Reveal>
          </header>

          <ul className="why__stats">
            {why.stats.map((stat, i) => (
              <Reveal as="li" className="stat" key={stat.label} delay={i * 0.08}>
                <p className="stat__value">
                  {stat.prefix && <span className="stat__unit">{stat.prefix}</span>}
                  <Counter from={stat.from} to={stat.to} />
                  {stat.suffix && <span className="stat__unit">{stat.suffix}</span>}
                </p>
                <p className="stat__label">{stat.label}</p>
              </Reveal>
            ))}
          </ul>

          <ul className="why__reasons">
            {why.reasons.map((reason, i) => {
              const Icon = reason.icon;
              return (
                <Reveal as="li" className="reason" key={reason.title} delay={i * 0.08}>
                  <span className="reason__icon">
                    <Icon size={20} strokeWidth={1.8} aria-hidden="true" />
                  </span>
                  <h3 className="display reason__title">{reason.title}</h3>
                  <p>{reason.text}</p>
                </Reveal>
              );
            })}
          </ul>
        </div>
      </div>
    </section>
  );
}
