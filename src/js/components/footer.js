export function initFooter() {
  const yearEl = document.getElementById("year");
  if (!yearEl) return;

  yearEl.textContent = String(new Date().getFullYear());
}
