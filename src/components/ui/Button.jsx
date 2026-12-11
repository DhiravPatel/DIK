import { ArrowUpRight } from "lucide-react";

/** Pill button with an arrow that swaps out on hover. A link if `href` is set. */
export default function Button({ href, variant = "primary", children, ...rest }) {
  const Tag = href ? "a" : "button";
  return (
    <Tag className={`btn btn--${variant}`} href={href} {...rest}>
      <span>{children}</span>
      <span className="btn__icon" aria-hidden="true">
        <ArrowUpRight size={18} strokeWidth={2.2} />
        <ArrowUpRight size={18} strokeWidth={2.2} />
      </span>
    </Tag>
  );
}
