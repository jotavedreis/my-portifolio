import { initApp } from "../core/app.js";
import { initHeroTilt } from "../effects/hero-tilt.js";
import { initStarsCanvas } from "../effects/stars-canvas.js";
import { createSplitText } from "../effects/split-text.js";

function initHeroTitle() {
  const title = document.getElementById("heroTitle");
  if (!title) return;

  createSplitText(title, {
    effect: "rise",
    splitType: "chars",
    delay: 50,
    duration: 1.25,
    staggerFrom: "start",
    trigger: "view",
    hoverEffect: "lift",
    loop: false,
    loopDelay: 1.5,
    mask: false,
    threshold: 0.1,
    rootMargin: "0px",
  });
}

initApp(() => {
  initHeroTitle();
  initHeroTilt();
  initStarsCanvas();
});
