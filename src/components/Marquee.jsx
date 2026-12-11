import "./Marquee.css";

const COPIES = 4; // the track slides by exactly one copy, so the loop is seamless

function DropGlyph() {
  return (
    <svg className="marquee__glyph" viewBox="0 0 20 26" aria-hidden="true">
      <path d="M10 1 C8 6 2 11 2 17 a8 8 0 0 0 16 0 C18 11 12 6 10 1 Z" fill="currentColor" />
    </svg>
  );
}

/** Endless horizontal strip of words. `tone` picks the colour treatment. */
export default function Marquee({ items, tone = "lime", duration = 40 }) {
  return (
    <div className={`marquee marquee--${tone}`}>
      <div className="marquee__track" style={{ animationDuration: `${duration}s` }}>
        {Array.from({ length: COPIES }, (_, copy) => (
          <ul className="marquee__row" key={copy} aria-hidden={copy > 0 ? "true" : undefined}>
            {items.map((item) => (
              <li key={item}>
                {item}
                <DropGlyph />
              </li>
            ))}
          </ul>
        ))}
      </div>
    </div>
  );
}
