import { useEffect, useState } from "react";

/**
 * Returns the id of whichever section currently sits under a line drawn a
 * little above the middle of the screen, or null when none of them does.
 */
export default function useActiveSection(ids) {
  const [active, setActive] = useState(null);
  const key = ids.join(",");

  useEffect(() => {
    const list = key.split(",");
    const visible = new Set();
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) visible.add(entry.target.id);
          else visible.delete(entry.target.id);
        }
        setActive(list.find((id) => visible.has(id)) ?? null);
      },
      { rootMargin: "-45% 0px -55% 0px" },
    );
    for (const id of list) {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    }
    return () => observer.disconnect();
  }, [key]);

  return active;
}
