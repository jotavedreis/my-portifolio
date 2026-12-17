import { prefersReducedMotion, supportsHover } from "../core/motion.js";

const MAX_ROTATION_DEG = 5;

export function initHeroTilt() {
  const frame = document.getElementById("heroFrame");
  const hero = document.querySelector(".hero");

  if (!frame || !hero || prefersReducedMotion() || !supportsHover()) {
    return;
  }

  hero.addEventListener("mousemove", (event) => {
    const rect = hero.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width - 0.5;
    const y = (event.clientY - rect.top) / rect.height - 0.5;

    frame.style.transform = `perspective(1100px) rotateY(${x * MAX_ROTATION_DEG}deg) rotateX(${-y * MAX_ROTATION_DEG}deg)`;
  });

  hero.addEventListener("mouseleave", () => {
    frame.style.transform = "";
  });
}
