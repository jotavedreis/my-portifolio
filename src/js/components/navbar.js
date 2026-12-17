const SCROLL_THRESHOLD = 40;

function resolveRoute(base, route) {
  return base === "." ? route : `${base}/${route}`;
}

export function initNavbar() {
  const nav = document.getElementById("nav");
  if (!nav) return;

  const base = document.body.dataset.base || ".";
  const currentPage = document.body.dataset.page || "home";

  nav.querySelectorAll("[data-route]").forEach((anchor) => {
    const route = anchor.getAttribute("data-route");
    if (route) {
      anchor.setAttribute("href", resolveRoute(base, route));
    }
  });

  nav.querySelectorAll("[data-link]").forEach((anchor) => {
    const isCurrent = anchor.dataset.link === currentPage;
    anchor.classList.toggle("active", isCurrent);

    if (isCurrent) {
      anchor.setAttribute("aria-current", "page");
    } else {
      anchor.removeAttribute("aria-current");
    }
  });

  const onScroll = () => {
    nav.classList.toggle("scrolled", window.scrollY > SCROLL_THRESHOLD);
  };

  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();
}
