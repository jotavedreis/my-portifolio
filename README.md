# Jotave — Portfólio Pessoal

Portfólio pessoal de **João Vitor (Jotave)**, estudante de Engenharia de Software na UEPA com foco em **Backend & Cloud**.

Desenvolvido com **HTML, CSS e JavaScript puros (ES Modules)**, sem frameworks ou etapas de build, com telas separadas, componentes reutilizáveis e design adaptado para desktop e celular.

## Telas

- **Início** (`index.html`) — Apresentação principal com fundo estrelado em `<canvas>`, efeito de inclinação 3D no quadro e animação `SplitText` com física de mola no título.
- **Sobre** (`pages/about.html`) — Trajetória pessoal, formação e resumo rápido.
- **Currículo** (`pages/resume.html`) — Linha do tempo acadêmica, certificações, skills e link para o LinkedIn.
- **Projetos** (`pages/projects.html`) — Galeria centralizada e dinâmica com filtros por categoria gerados automaticamente a partir dos dados.

## Estrutura do Projeto

```text
my-portifolio/
├── index.html                  # Tela inicial
├── pages/
│   ├── about.html              # Tela Sobre
│   ├── resume.html             # Tela Currículo
│   └── projects.html           # Tela Projetos
├── assets/
│   ├── favicon/                # Ícones e site.webmanifest
│   └── images/                 # Imagens otimizadas do site
└── src/
    ├── components/             # Fragmentos HTML compartilhados (header, footer, icons)
    ├── css/
    │   ├── common.css          # Entrada dos estilos globais
    │   ├── base/               # Variáveis, reset, layout e preferências de movimento
    │   ├── components/         # Botões, menu flutuante, rodapé e SplitText
    │   └── pages/              # Estilos específicos de cada tela
    └── js/
        ├── core/               # Loader de fragmentos, utilitários de movimento e bootstrap
        ├── components/         # Comportamento do menu e rodapé
        ├── data/               # Fonte centralizada de projetos (projects.js)
        ├── effects/            # Estrelas em canvas, tilt 3D e SplitText
        └── pages/              # Scripts de entrada por tela
```

## Como rodar localmente

Como o projeto utiliza módulos ES (`type="module"`) e `fetch()` para carregar os componentes compartilhados (`header`, `footer` e `icons`), abra-o por meio de um servidor HTTP local:

```bash
python3 -m http.server 8000
```

Depois acesse `http://localhost:8000` (ou use a extensão **Live Server** no VS Code).

Para testar em um celular na mesma rede Wi-Fi:

```bash
python3 -m http.server 8000 --bind 0.0.0.0
```

## Como adicionar novos projetos

Os projetos são renderizados dinamicamente a partir de `src/js/data/projects.js`. Para incluir uma nova obra, adicione um novo objeto ao array `PROJECTS`:

```js
{
  id: "nome-do-projeto",
  number: "#02",
  category: "Backend",
  title: "Nome do Projeto",
  description: "Resumo curto do projeto.",
  tags: ["Node.js", "PostgreSQL"],
  image: "assets/images/imagem.jpg",
  imageAlt: "Descrição da imagem",
  imagePosition: "50% 50%",
  link: "https://github.com/jotavedreis/repositorio",
  linkLabel: "Ver no GitHub",
}
```

Os filtros de categoria, o contador e a centralização do layout se atualizam automaticamente.

## Contato

- **GitHub:** [github.com/jotavedreis](https://github.com/jotavedreis)
- **LinkedIn:** [linkedin.com/in/joaovitor-reis](https://www.linkedin.com/in/joaovitor-reis)
- **Instagram:** [@jotavetechz](https://www.instagram.com/jotavetechz)
