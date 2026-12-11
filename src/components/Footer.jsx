import { ArrowUp } from "lucide-react";
import logoFull from "../assets/logo-full.webp";
import { company, hero, nav, products } from "../data/content";
import Marquee from "./Marquee";
import "./Footer.css";

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container footer__top">
        <div className="footer__brand">
          <img
            src={logoFull}
            alt={`${company.name}: ${company.tagline}`}
            width="840"
            height="503"
            loading="lazy"
          />
          <p>{hero.lede}</p>
        </div>

        <nav className="footer__col" aria-label="Footer">
          <h2>Explore</h2>
          {[...nav, { label: "Contact", href: "#contact" }].map((item) => (
            <a key={item.href} href={item.href}>
              {item.label}
            </a>
          ))}
        </nav>

        <div className="footer__col">
          <h2>Products</h2>
          {products.items.map((item) => (
            <a key={item.key} href="#products">
              {item.name}
            </a>
          ))}
        </div>

        <div className="footer__col">
          <h2>Reach us</h2>
          <a href={`tel:${company.phone.replace(/[^\d+]/g, "")}`}>{company.phone}</a>
          <a href={`mailto:${company.email}`}>{company.email}</a>
          <span>{company.address.join(", ")}</span>
        </div>
      </div>

      <div className="footer__marquee" aria-hidden="true">
        <Marquee tone="outline" items={[company.tagline]} duration={46} />
      </div>

      <div className="container footer__bottom">
        <span>
          © {new Date().getFullYear()} {company.name}. All rights reserved.
        </span>
        <a className="footer__top-link" href="#top">
          Back to top
          <span>
            <ArrowUp size={16} strokeWidth={2.2} aria-hidden="true" />
          </span>
        </a>
      </div>
    </footer>
  );
}
