import { loadIncludes } from "./loader.js";
import { initNavbar } from "../components/navbar.js";
import { initFooter } from "../components/footer.js";

function renderLoadError(error) {
  console.error(error);
  const target = document.querySelector("main") || document.body;
  const box = document.createElement("div");
  box.className = "load-error";
  box.setAttribute("role", "alert");
  box.innerHTML = `
    <strong>Não foi possível carregar os componentes da página.</strong>
    <p>
      Abra o projeto usando um servidor local (ex.: Live Server ou
      <code>python3 -m http.server</code>) para permitir o carregamento dos módulos e componentes HTML.
    </p>
  `;
  target.prepend(box);
}

/**
 * Inicializa os componentes compartilhados (ícones, menu e rodapé)
 * e executa o callback específico da página atual.
 */
export async function initApp(onReady) {
  try {
    await loadIncludes();
    initNavbar();
    initFooter();

    if (typeof onReady === "function") {
      onReady();
    }
  } catch (error) {
    renderLoadError(error);
  }
}
