import { prefersReducedMotion } from "../core/motion.js";

const MAX_STARS = 130;
const DENSITY_AREA = 14000;

export function initStarsCanvas() {
  const canvas = document.getElementById("stars");
  if (!canvas || prefersReducedMotion()) return;

  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  let stars = [];
  let width = 0;
  let height = 0;
  let rafId = null;

  function resize() {
    width = canvas.width = canvas.offsetWidth;
    height = canvas.height = canvas.offsetHeight;

    const count = Math.min(MAX_STARS, Math.floor((width * height) / DENSITY_AREA));
    stars = Array.from({ length: count }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      r: Math.random() * 1.3 + 0.3,
      phase: Math.random() * Math.PI * 2,
      speed: 0.008 + Math.random() * 0.02,
    }));
  }

  function draw() {
    ctx.clearRect(0, 0, width, height);

    for (const star of stars) {
      star.phase += star.speed;
      ctx.globalAlpha = 0.25 + Math.abs(Math.sin(star.phase)) * 0.65;
      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.arc(star.x, star.y, star.r, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.globalAlpha = 1;
    rafId = requestAnimationFrame(draw);
  }

  resize();
  draw();

  window.addEventListener("resize", resize);

  const observer = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (entry.isIntersecting && !rafId) {
        draw();
      } else if (!entry.isIntersecting && rafId) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
    }
  });

  observer.observe(canvas);
}
