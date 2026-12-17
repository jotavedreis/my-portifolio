/**
 * Carrega fragmentos HTML declarados com o atributo `data-include`
 * em paralelo e substitui os placeholders mantendo o HTML semântico limpo.
 */
export async function loadIncludes(root = document) {
  const placeholders = Array.from(root.querySelectorAll("[data-include]"));

  const fragments = await Promise.all(
    placeholders.map(async (placeholder) => {
      const path = placeholder.getAttribute("data-include");
      const response = await fetch(path);

      if (!response.ok) {
        throw new Error(`Falha ao carregar fragmento "${path}" (${response.status})`);
      }

      const html = await response.text();
      return { placeholder, html };
    })
  );

  for (const { placeholder, html } of fragments) {
    const template = document.createElement("template");
    template.innerHTML = html.trim();
    placeholder.replaceWith(template.content);
  }
}
