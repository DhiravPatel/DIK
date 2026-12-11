import { useRef, useState } from "react";
import { AnimatePresence, motion, useInView } from "motion/react";
import { products } from "../data/content";
import Button from "./ui/Button";
import MaskLines from "./ui/MaskLines";
import OilDrop from "./ui/OilDrop";
import Reveal from "./ui/Reveal";
import { EASE_OUT, VIEWPORT } from "./ui/motion";
import "./Products.css";

const { items } = products;
const COUNT_WORDS = ["No", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight"];
const pad = (n) => String(n).padStart(2, "0");

// Each part's start and end along the bar, as a percentage of the whole.
const total = items.reduce((sum, item) => sum + item.share, 0);
const parts = items.reduce((list, item) => {
  const from = list.length ? list[list.length - 1].to : 0;
  return [...list, { ...item, from, to: from + (item.share / total) * 100 }];
}, []);

/** Where the tooltip sits: centred on its segment, but pinned at the bar's ends. */
function tipPosition(part) {
  const mid = (part.from + part.to) / 2;
  if (mid < 25) return { left: `${part.from}%` };
  if (mid > 75) return { right: `${100 - part.to}%` };
  return { left: `${mid}%`, x: "-50%" };
}

function YieldBar({ active, setActive }) {
  const ref = useRef(null);
  const inView = useInView(ref, VIEWPORT);
  const current = parts.find((part) => part.key === active);
  const hover = (key) => ({
    onPointerEnter: () => setActive(key),
    onPointerLeave: () => setActive(null),
  });

  return (
    <Reveal as="figure" className="yield">
      <figcaption className="yield__title">{products.yieldTitle}</figcaption>

      <div className="yield__plot" ref={ref}>
        <AnimatePresence>
          {current && (
            <motion.div
              key={current.key}
              className="yield__tip"
              role="tooltip"
              style={tipPosition(current)}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 6 }}
              transition={{ duration: 0.16 }}
            >
              <strong>{current.share}%</strong>
              <span>
                <i style={{ background: current.color }} />
                {current.name}
              </span>
            </motion.div>
          )}
        </AnimatePresence>

        <div className={`yield__bar${active ? " has-active" : ""}`} role="list">
          {parts.map((part, i) => (
            <motion.div
              key={part.key}
              role="listitem"
              tabIndex={0}
              aria-label={`${part.name}: ${part.share}%`}
              className={`yield__seg${active === part.key ? " is-active" : ""}`}
              style={{ flexGrow: part.share, background: part.color }}
              initial={{ clipPath: "inset(0% 100% 0% 0%)" }}
              animate={{ clipPath: `inset(0% ${inView ? 0 : 100}% 0% 0%)` }}
              transition={{ duration: 1, ease: EASE_OUT, delay: 0.2 + i * 0.13 }}
              onFocus={() => setActive(part.key)}
              onBlur={() => setActive(null)}
              {...hover(part.key)}
            >
              <span className="yield__val" aria-hidden="true">
                {part.share}%
              </span>
            </motion.div>
          ))}
        </div>
      </div>

      <ul className="yield__legend" aria-hidden="true">
        {parts.map((part) => (
          <li key={part.key} className={active === part.key ? "is-active" : undefined} {...hover(part.key)}>
            <i style={{ background: part.color }} />
            {part.name}
            <b>{part.share}%</b>
          </li>
        ))}
      </ul>

      <p className="yield__note">{products.yieldNote}</p>
    </Reveal>
  );
}

function ProductCard({ product, index, active, onHover }) {
  const Icon = product.icon;
  const featured = index === 0;
  const className = [
    "product",
    `product--${product.key}`,
    featured && "product--featured",
    active && "is-active",
  ]
    .filter(Boolean)
    .join(" ");

  // Feed the pointer position to CSS so the card can light up under the cursor.
  const onPointerMove = (e) => {
    const box = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty("--mx", `${e.clientX - box.left}px`);
    e.currentTarget.style.setProperty("--my", `${e.clientY - box.top}px`);
  };

  return (
    <Reveal
      as="article"
      className={className}
      delay={index * 0.08}
      whileHover={{ y: -6, transition: { duration: 0.4, ease: EASE_OUT } }}
      onPointerMove={onPointerMove}
      onPointerEnter={() => onHover(product.key)}
      onPointerLeave={() => onHover(null)}
    >
      <header className="product__head">
        <span className="product__key">
          <i style={{ background: product.color }} />
          {pad(index + 1)} · {product.aka}
        </span>
        <span className="product__icon">
          <Icon size={20} strokeWidth={1.8} aria-hidden="true" />
        </span>
      </header>

      {featured && (
        <div className="product__art" aria-hidden="true">
          <OilDrop />
        </div>
      )}

      <div className="product__body">
        <h3 className="display product__name">{product.name}</h3>
        <p className="product__text">{product.text}</p>
        <ul className="product__uses">
          {product.uses.map((use) => (
            <li key={use}>{use}</li>
          ))}
        </ul>
        {featured && (
          <Button href="#contact" variant="lime">
            Request pricing
          </Button>
        )}
      </div>
    </Reveal>
  );
}

export default function Products() {
  // Hovering a bar segment, a legend entry or a card highlights the same output everywhere.
  const [active, setActive] = useState(null);

  return (
    <section className="section products" id="products">
      <div className="container">
        <header className="section-head">
          <div>
            <Reveal>
              <p className="eyebrow">
                <span>(03)</span> What we make
              </p>
            </Reveal>
            <MaskLines
              className="display section-title"
              lines={[
                "One waste stream.",
                <>
                  {COUNT_WORDS[items.length] ?? items.length} <em className="serif">useful</em> outputs.
                </>,
              ]}
            />
          </div>
          <Reveal as="p" className="section-lede" delay={0.15}>
            {products.lede}
          </Reveal>
        </header>

        <YieldBar active={active} setActive={setActive} />

        <div className="products__grid">
          {items.map((product, i) => (
            <ProductCard
              key={product.key}
              product={product}
              index={i}
              active={active === product.key}
              onHover={setActive}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
