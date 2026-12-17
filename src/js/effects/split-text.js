import { prefersReducedMotion, supportsHover } from "../core/motion.js";

const STIFFNESS = 180;
const DAMPING = 19;
const KICK = 0.024;

const DEFAULT_FROM = { opacity: 0, transform: "translate3d(0, 40px, 0)" };
const DEFAULT_TO = { opacity: 1, transform: "translate3d(0, 0, 0)" };

function getEffect(effect, em) {
  switch (effect) {
    case "fade":
      return {
        from: { opacity: 0 },
        to: { opacity: 1 },
        easing: "cubic-bezier(0.455, 0.03, 0.515, 0.955)",
      };
    case "blur": {
      const blurPx = Math.round(em * 1.4) / 10;
      return {
        from: { opacity: 0, filter: `blur(${blurPx}px)` },
        to: { opacity: 1, filter: "blur(0px)" },
        easing: "cubic-bezier(0.25, 0.46, 0.45, 0.94)",
      };
    }
    case "flip": {
      const perspective = Math.round(em * 6);
      return {
        from: { opacity: 0, transform: `perspective(${perspective}px) rotateX(-90deg)` },
        to: { opacity: 1, transform: `perspective(${perspective}px) rotateX(0deg)` },
        easing: "cubic-bezier(0.215, 0.61, 0.355, 1)",
        transformOrigin: "50% 100%",
      };
    }
    case "pop":
      return {
        from: { opacity: 0, transform: "scale(0.6)" },
        to: { opacity: 1, transform: "scale(1)" },
        easing: "cubic-bezier(0.34, 1.56, 0.64, 1)",
      };
    case "skew":
      return {
        from: { opacity: 0, transform: `translate3d(${(-em * 0.4).toFixed(1)}px, 0, 0) skewX(-24deg)` },
        to: { opacity: 1, transform: "translate3d(0, 0, 0) skewX(0deg)" },
        easing: "cubic-bezier(0.19, 1, 0.22, 1)",
        transformOrigin: "50% 100%",
      };
    case "wave":
      return {
        from: { opacity: 0, transform: `translate3d(0, ${(em * 0.45).toFixed(1)}px, 0)` },
        to: { opacity: 1, transform: "translate3d(0, 0, 0)" },
        easing: "cubic-bezier(0.22, 1.28, 0.36, 1)",
      };
    case "rise":
    default:
      return {
        from: { ...DEFAULT_FROM },
        to: { ...DEFAULT_TO },
        easing: "cubic-bezier(0.215, 0.61, 0.355, 1)",
      };
  }
}

function buildStaggerDelays(count, delayMs, staggerFrom) {
  if (count <= 0) return [];

  if (staggerFrom === "random") {
    const order = Array.from({ length: count }, (_, i) => i);
    for (let i = order.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [order[i], order[j]] = [order[j], order[i]];
    }
    const delays = new Array(count);
    order.forEach((pieceIndex, step) => {
      delays[pieceIndex] = step * delayMs;
    });
    return delays;
  }

  const mid = (count - 1) / 2;
  return Array.from({ length: count }, (_, i) => {
    switch (staggerFrom) {
      case "end":
        return (count - 1 - i) * delayMs;
      case "center":
        return Math.abs(i - mid) * delayMs;
      case "edges":
        return Math.min(i, count - 1 - i) * delayMs;
      case "start":
      default:
        return i * delayMs;
    }
  });
}

function splitElementText(el, splitType, mask) {
  const originalText = el.textContent || "";
  const splitChars = splitType.includes("chars");
  const tokens = originalText.split(/(\s+)/);
  const pieces = [];
  const movers = [];

  el.setAttribute("aria-label", originalText.trim());
  el.textContent = "";

  const fragment = document.createDocumentFragment();

  for (const token of tokens) {
    if (!token) continue;

    if (/^\s+$/.test(token)) {
      fragment.appendChild(document.createTextNode(token));
      continue;
    }

    if (!splitChars) {
      const wordSpan = document.createElement("span");
      wordSpan.className = "split-word";
      wordSpan.setAttribute("aria-hidden", "true");
      wordSpan.textContent = token;

      if (mask) {
        const maskSpan = document.createElement("span");
        maskSpan.className = "split-mask";
        maskSpan.appendChild(wordSpan);
        fragment.appendChild(maskSpan);
        movers.push(maskSpan);
      } else {
        fragment.appendChild(wordSpan);
        movers.push(wordSpan);
      }
      pieces.push(wordSpan);
      continue;
    }

    const wordWrapper = document.createElement("span");
    wordWrapper.className = "split-word";
    wordWrapper.setAttribute("aria-hidden", "true");

    for (const char of Array.from(token)) {
      const charSpan = document.createElement("span");
      charSpan.className = "split-char";
      charSpan.textContent = char;

      if (mask) {
        const maskSpan = document.createElement("span");
        maskSpan.className = "split-mask";
        maskSpan.appendChild(charSpan);
        wordWrapper.appendChild(maskSpan);
        movers.push(maskSpan);
      } else {
        wordWrapper.appendChild(charSpan);
        movers.push(charSpan);
      }
      pieces.push(charSpan);
    }

    fragment.appendChild(wordWrapper);
  }

  el.appendChild(fragment);
  return { originalText, pieces, movers };
}

/**
 * Port Vanilla JS do componente <SplitText /> (React Bits).
 * Suporta efeitos de revelação, stagger configurável, loop, triggers e física de mola no hover.
 */
export function createSplitText(el, options = {}) {
  if (!el) return { destroy() {} };

  const {
    effect = "rise",
    splitType = "chars",
    delay = 50,
    duration = 1.25,
    ease,
    staggerFrom = "start",
    trigger = "view",
    hoverEffect = "none",
    loop = false,
    loopDelay = 1.5,
    mask = false,
    from,
    to,
    accentColor,
    threshold = 0.1,
    rootMargin = "0px",
    onLetterAnimationComplete,
  } = options;

  if (prefersReducedMotion()) {
    onLetterAnimationComplete?.();
    return { destroy() {} };
  }

  const clip =
    hoverEffect === "none" &&
    (from !== undefined || to !== undefined || effect === "rise" || effect === "fade");

  el.classList.add("split-parent");
  if (clip) el.classList.add("split-clipped");
  if (trigger === "click") el.style.cursor = "pointer";
  el.dataset.splitState = "pending";

  const { originalText, pieces, movers } = splitElementText(el, splitType, mask);

  if (!pieces.length) {
    delete el.dataset.splitState;
    return { destroy() {} };
  }

  let destroyed = false;
  let revealed = false;
  let completedOnce = false;
  let isCycling = false;
  let loopTimer = null;
  let observer = null;
  let activeAnimations = [];

  let rafId = 0;
  let lastTime = 0;
  let centers = null;
  const springs = [];
  const kicks = [];
  const pointer = { x: 0, y: 0, inside: false };

  let em = parseFloat(getComputedStyle(el).fontSize) || 16;
  let lift = em * 0.2;

  const custom = from !== undefined || to !== undefined;
  let look = getEffect(effect, em);

  const canHover = supportsHover();

  function refreshMetrics() {
    em = parseFloat(getComputedStyle(el).fontSize) || 16;
    lift = em * 0.2;
    look = getEffect(effect, em);
    centers = null;
  }

  function clearActiveAnimations() {
    for (const anim of activeAnimations) {
      anim.cancel();
    }
    activeAnimations = [];
  }

  function playReveal() {
    if (destroyed) return Promise.resolve();
    refreshMetrics();

    const fromFrame = custom ? { ...(from || DEFAULT_FROM) } : look.from;
    const toFrame = custom ? { ...(to || DEFAULT_TO) } : look.to;
    const easing = ease || (custom ? "cubic-bezier(0.215, 0.61, 0.355, 1)" : look.easing);
    const delays = buildStaggerDelays(pieces.length, delay, staggerFrom);
    const durationMs = duration * 1000;
    const baseColor = getComputedStyle(el).color;

    delete el.dataset.splitState;

    const promises = pieces.map((node, index) => {
      if (look.transformOrigin) {
        node.style.transformOrigin = look.transformOrigin;
      }
      node.style.willChange = "transform, opacity";

      const startFrame = accentColor ? { ...fromFrame, color: accentColor } : fromFrame;
      const endFrame = accentColor ? { ...toFrame, color: baseColor } : toFrame;

      const animation = node.animate([startFrame, endFrame], {
        duration: durationMs,
        delay: delays[index],
        easing,
        fill: "backwards",
      });

      activeAnimations.push(animation);
      return animation.finished
        .then(() => {
          node.style.willChange = "";
          if (accentColor) node.style.color = "";
        })
        .catch(() => {});
    });

    return Promise.all(promises);
  }

  function playConceal() {
    if (destroyed) return Promise.resolve();

    const fromFrame = custom ? { ...(from || DEFAULT_FROM) } : look.from;
    const toFrame = custom ? { ...(to || DEFAULT_TO) } : look.to;
    const delays = buildStaggerDelays(pieces.length, delay, staggerFrom);
    const exitMs = Math.max(350, duration * 550);
    const baseColor = getComputedStyle(el).color;

    const promises = pieces.map((node, index) => {
      node.style.willChange = "transform, opacity";
      const startFrame = accentColor ? { ...toFrame, color: baseColor } : toFrame;
      const endFrame = accentColor ? { ...fromFrame, color: accentColor } : fromFrame;

      const animation = node.animate([startFrame, endFrame], {
        duration: exitMs,
        delay: delays[index],
        easing: "cubic-bezier(0.55, 0.085, 0.68, 0.53)",
        fill: "forwards",
      });

      activeAnimations.push(animation);
      return animation.finished.catch(() => {});
    });

    return Promise.all(promises);
  }

  function scheduleLoop() {
    clearTimeout(loopTimer);
    if (!loop || destroyed) return;
    loopTimer = setTimeout(() => {
      replayCycle();
    }, loopDelay * 1000);
  }

  async function replayCycle() {
    if (destroyed || isCycling || !revealed) return;
    isCycling = true;
    clearTimeout(loopTimer);
    clearActiveAnimations();

    await playConceal();
    if (destroyed) return;
    clearActiveAnimations();

    await playReveal();
    if (destroyed) return;

    isCycling = false;
    scheduleLoop();
  }

  async function startReveal() {
    if (destroyed || revealed) return;
    isCycling = true;
    await playReveal();
    if (destroyed) return;

    revealed = true;
    isCycling = false;

    if (!completedOnce) {
      completedOnce = true;
      onLetterAnimationComplete?.();
    }

    scheduleLoop();
  }

  function measureCenters() {
    const box = el.getBoundingClientRect();
    centers = movers.map((node, i) => {
      const rect = node.getBoundingClientRect();
      return {
        x: rect.left + rect.width / 2 - box.left,
        y: rect.top + rect.height / 2 - box.top - (springs[i]?.y || 0),
      };
    });
  }

  function tick(now) {
    rafId = 0;
    if (destroyed) return;

    const dt = Math.min(0.032, Math.max(0.001, (now - lastTime) / 1000));
    lastTime = now;

    const spots = hoverEffect === "lift" && pointer.inside && revealed ? centers : null;
    const radius = em * 1.15;
    let moving = false;

    for (let k = kicks.length - 1; k >= 0; k--) {
      if (now < kicks[k].at) continue;
      const spring = springs[kicks[k].index];
      if (spring) spring.v -= kicks[k].velocity;
      kicks.splice(k, 1);
    }

    movers.forEach((node, i) => {
      const spring = springs[i] || (springs[i] = { y: 0, v: 0 });
      const spot = spots?.[i];
      let target = 0;

      if (spot) {
        const dx = (spot.x - pointer.x) / radius;
        const dy = (spot.y - pointer.y) / (radius * 1.4);
        target = -lift * Math.exp(-(dx * dx + dy * dy) * 0.5);
      }

      spring.v += (STIFFNESS * (target - spring.y) - DAMPING * spring.v) * dt;
      spring.y += spring.v * dt;

      if (Math.abs(target - spring.y) < 0.02 && Math.abs(spring.v) < 0.05) {
        spring.y = target;
        spring.v = 0;
      } else {
        moving = true;
      }

      node.style.translate = Math.abs(spring.y) > 0.01 ? `0 ${spring.y.toFixed(2)}px` : "";
    });

    if (moving || kicks.length) {
      rafId = requestAnimationFrame(tick);
    }
  }

  function wake() {
    if (rafId || destroyed) return;
    lastTime = performance.now();
    rafId = requestAnimationFrame(tick);
  }

  function locate(event) {
    const box = el.getBoundingClientRect();
    pointer.x = event.clientX - box.left;
    pointer.y = event.clientY - box.top;
  }

  function onPointerEnter(event) {
    if (!canHover) return;
    locate(event);
    pointer.inside = true;
    if (!revealed) return;

    if (trigger === "hover") replayCycle();
    if (hoverEffect === "none") return;

    measureCenters();
    if (hoverEffect === "wave") {
      const now = performance.now();
      const speed = em * 9;
      const velocity = (em * 0.16) / KICK;
      centers.forEach((center, index) => {
        kicks.push({
          index,
          velocity,
          at: now + (Math.abs(center.x - pointer.x) / speed) * 1000,
        });
      });
    }
    wake();
  }

  function onPointerMove(event) {
    if (!canHover) return;
    locate(event);
    pointer.inside = true;
    if (!revealed || hoverEffect !== "lift") return;
    if (!centers) measureCenters();
    wake();
  }

  function onPointerLeave() {
    pointer.inside = false;
    wake();
  }

  function onClick() {
    if (trigger === "click") replayCycle();
  }

  function onResize() {
    centers = null;
    refreshMetrics();
  }

  el.addEventListener("pointerenter", onPointerEnter);
  el.addEventListener("pointermove", onPointerMove);
  el.addEventListener("pointerleave", onPointerLeave);
  el.addEventListener("click", onClick);
  window.addEventListener("resize", onResize);

  const waitForFonts =
    document.fonts && document.fonts.status !== "loaded"
      ? document.fonts.ready
      : Promise.resolve();

  waitForFonts.then(() => {
    if (destroyed) return;

    if (trigger === "load" || typeof IntersectionObserver === "undefined") {
      startReveal();
      return;
    }

    observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            observer.disconnect();
            observer = null;
            startReveal();
            break;
          }
        }
      },
      { threshold, rootMargin }
    );

    observer.observe(el);
  });

  return {
    destroy() {
      destroyed = true;
      cancelAnimationFrame(rafId);
      clearTimeout(loopTimer);
      clearActiveAnimations();
      observer?.disconnect();
      el.removeEventListener("pointerenter", onPointerEnter);
      el.removeEventListener("pointermove", onPointerMove);
      el.removeEventListener("pointerleave", onPointerLeave);
      el.removeEventListener("click", onClick);
      window.removeEventListener("resize", onResize);
      delete el.dataset.splitState;
      el.classList.remove("split-parent", "split-clipped");
      el.textContent = originalText;
    },
  };
}
