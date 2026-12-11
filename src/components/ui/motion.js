// Shared easing curves so every animation on the site moves the same way.
export const EASE_OUT = [0.16, 1, 0.3, 1];
export const EASE_IN_OUT = [0.76, 0, 0.24, 1];

// "0px 0px -12% 0px" = start a reveal once the element is 12% above the fold.
export const VIEWPORT = { once: true, margin: "0px 0px -12% 0px" };
