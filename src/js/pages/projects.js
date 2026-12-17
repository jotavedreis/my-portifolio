import { initApp } from "../core/app.js";
import { PROJECTS } from "../data/projects.js";

const ALL_CATEGORY = "Todos";
const STAGGER_DELAYS_MS = [0, 45, 85, 120];

function resolveAssetPath(base, path) {
  return base === "." ? path : `${base}/${path}`;
}

function getCategories(projects) {
  const unique = new Set(projects.map((project) => project.category));
  return [ALL_CATEGORY, ...unique];
}

function createProjectCard(project, index, base) {
  const article = document.createElement("article");
  article.className = "project project-enter";
  article.style.setProperty(
    "--enter-delay",
    `${STAGGER_DELAYS_MS[Math.min(index, STAGGER_DELAYS_MS.length - 1)]}ms`
  );

  const meta = document.createElement("span");
  meta.className = "num";
  meta.textContent = `${project.number} · ${project.category}`;

  const media = document.createElement("div");
  media.className = "duo";

  const img = document.createElement("img");
  img.src = resolveAssetPath(base, project.image);
  img.alt = project.imageAlt;
  img.loading = "lazy";
  img.style.objectPosition = project.imagePosition || "50% 50%";
  media.appendChild(img);

  const title = document.createElement("h3");
  title.textContent = project.title;

  const description = document.createElement("p");
  description.textContent = project.description;

  const tagsList = document.createElement("ul");
  tagsList.className = "tags";
  for (const tag of project.tags) {
    const li = document.createElement("li");
    li.textContent = tag;
    tagsList.appendChild(li);
  }

  article.append(meta, media, title, description, tagsList);

  if (project.link) {
    const anchor = document.createElement("a");
    anchor.className = "project-link";
    anchor.href = project.link;
    anchor.target = "_blank";
    anchor.rel = "noopener noreferrer";
    anchor.innerHTML = `${project.linkLabel || "Ver projeto"} <span class="arrow" aria-hidden="true">↗</span>`;
    article.appendChild(anchor);
  } else if (project.status) {
    const status = document.createElement("span");
    status.className = "project-status";
    status.textContent = project.status;
    article.appendChild(status);
  }

  return article;
}

function initProjectsPage() {
  const filtersContainer = document.getElementById("projectsFilters");
  const gridContainer = document.getElementById("projectsGrid");
  const countEl = document.getElementById("projectsCount");

  if (!filtersContainer || !gridContainer) return;

  const base = document.body.dataset.base || "..";
  const categories = getCategories(PROJECTS);
  let activeCategory = ALL_CATEGORY;

  function renderFilters() {
    filtersContainer.innerHTML = "";

    for (const category of categories) {
      const count =
        category === ALL_CATEGORY
          ? PROJECTS.length
          : PROJECTS.filter((item) => item.category === category).length;

      const button = document.createElement("button");
      button.type = "button";
      button.className = "filter-btn";
      button.dataset.category = category;
      button.setAttribute("aria-pressed", String(category === activeCategory));
      button.classList.toggle("active", category === activeCategory);
      button.innerHTML = `<span>${category}</span><span class="filter-count">${count}</span>`;

      button.addEventListener("click", () => {
        if (activeCategory === category) return;
        activeCategory = category;
        updateView();
      });

      filtersContainer.appendChild(button);
    }
  }

  function renderGrid() {
    const visibleProjects =
      activeCategory === ALL_CATEGORY
        ? PROJECTS
        : PROJECTS.filter((project) => project.category === activeCategory);

    gridContainer.dataset.count = String(visibleProjects.length);
    gridContainer.innerHTML = "";

    const fragment = document.createDocumentFragment();
    visibleProjects.forEach((project, index) => {
      fragment.appendChild(createProjectCard(project, index, base));
    });
    gridContainer.appendChild(fragment);

    if (countEl) {
      const total = PROJECTS.length;
      const shown = visibleProjects.length;
      const label = shown === 1 ? "obra exibida" : "obras exibidas";
      countEl.textContent =
        activeCategory === ALL_CATEGORY
          ? `${shown} ${label}`
          : `${shown} de ${total} · ${activeCategory}`;
    }
  }

  function updateView() {
    filtersContainer.querySelectorAll(".filter-btn").forEach((button) => {
      const isSelected = button.dataset.category === activeCategory;
      button.classList.toggle("active", isSelected);
      button.setAttribute("aria-pressed", String(isSelected));
    });

    renderGrid();
  }

  renderFilters();
  renderGrid();
}

initApp(() => {
  initProjectsPage();
});
