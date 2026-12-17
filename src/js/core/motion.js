export function prefersReducedMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export function supportsHover() {
  return window.matchMedia("(hover: hover)").matches;
}
