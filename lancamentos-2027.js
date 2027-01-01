
const lancamentos2027 = [
  {
    title: "Marta",
    director: "Andrucha Waddington",
    releaseDate: "2027-04-08",
    status: "Estreia marcada",
    poster: "",
    tmdbUrl: "",
    source: "https://telaviva.com.br/19/06/2026/conspiracao-aposta-em-cinebiografias-e-adaptacoes-literarias-para-os-proximos-anos/"
  },
  {
    title: "O Homem de Ouro",
    director: "Mauro Lima",
    releaseDate: "2027-01-07",
    status: "Estreia marcada",
    poster: "",
    tmdbUrl: "",
    source: "https://www.filmeb.com.br/calendario-de-estreias/nacionais"
  },
  {
    title: "Nosso Lar 3 - Vida Eterna",
    director: "Wagner de Assis",
    releaseDate: "2027-01-21",
    status: "Estreia marcada",
    poster: "",
    tmdbUrl: "",
    source: "https://www.filmeb.com.br/calendario-de-estreias/nacionais"
  },
  {
    title: "O Homem do Fraque Verde",
    director: "Petrônio Lorena",
    releaseDate: "2027-01-07",
    status: "Estreia marcada",
    poster: "",
    tmdbUrl: "",
    source: "https://www.filmeb.com.br/calendario-de-estreias/nacionais"
  },
  {
  title: "Bruna Surfistinha 2",
  director: "Marcus Baldini e Carol Minêm",
  releaseDate: "2027-02-25",
  status: "Estreia marcada",
  poster: "https://www.themoviedb.org/t/p/w1280/d6Mq47QP3mzI4PFZ0BIpjqBYpy9.jpg",
  tmdbUrl: "https://www.themoviedb.org/movie/1323717-bruna-surfistinha-2?language=pt-BR",
  source: "https://www.exibidor.com.br/filme/16138/bruna-surfistinha-2.html"
},
];

const launchGrid = document.getElementById("launchGrid");
const launchSearch = document.getElementById("launchSearch");
const launchFilter = document.getElementById("launchFilter");
const launchCount = document.getElementById("launchCount");

// Evita problemas com caracteres especiais nos dados.
function escapeHTML(value) {
  return String(value ?? "").replace(/[&<>"']/g, char => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#039;"
  })[char]);
}

// Formata a data para o padrão brasileiro.
function formatLaunchDate(date) {
  if (!date) return "Sem data divulgada";

  const parsed = new Date(date + "T12:00:00");

  if (Number.isNaN(parsed.getTime())) {
    return date;
  }

  return parsed.toLocaleDateString("pt-BR", {
    day: "2-digit",
    month: "long",
    year: "numeric"
  });
}

function renderLaunches() {
  const search = launchSearch.value.trim().toLowerCase();
  const filter = launchFilter.value;

  const filtered = lancamentos2027
    .filter(film => {
      const matchesSearch =
        film.title.toLowerCase().includes(search) ||
        (film.director || "").toLowerCase().includes(search);

      const matchesFilter =
        filter === "todos" || film.status === filter;

      return matchesSearch && matchesFilter;
    })
    .sort((a, b) => {
      if (!a.releaseDate) return 1;
      if (!b.releaseDate) return -1;

      return a.releaseDate.localeCompare(b.releaseDate);
    });

  launchCount.textContent =
    `${filtered.length} ${filtered.length === 1 ? "filme encontrado" : "filmes encontrados"}`;

  if (!filtered.length) {
    launchGrid.innerHTML = `
      <div class="launch-empty">
        Nenhum lançamento encontrado.<br>
        Tente alterar a busca ou o filtro.
      </div>
    `;
    return;
  }

  launchGrid.innerHTML = filtered.map(film => {
    const title = escapeHTML(film.title);
    const director = escapeHTML(film.director || "Não informado");
    const status = escapeHTML(film.status);
    const releaseDate = escapeHTML(formatLaunchDate(film.releaseDate));

    const statusClass = {
      "Festival": "festival",
      "Lançado": "released",
      "Estreia marcada": "scheduled"
    }[film.status] || "";

    // Se houver pôster, utiliza a imagem.
    // Caso contrário, cria uma capa com o título do filme.
    const posterHTML = film.poster
      ? `
        <img
          class="launch-poster"
          src="${escapeHTML(film.poster)}"
          alt="Pôster de ${title}"
          loading="lazy"
          onerror="this.outerHTML='<div class=&quot;launch-poster-placeholder&quot;><span>${title}</span></div>'"
        >
      `
      : `
        <div class="launch-poster-placeholder">
          <span>${title}</span>
        </div>
      `;

    return `
      <article class="launch-card">

        ${posterHTML}

        <div class="launch-info">

          <span class="launch-status ${statusClass}">
            ${status}
          </span>

          <h2>${title}</h2>

          <p>
            <strong>Direção:</strong> ${director}
          </p>

          <p>
            <strong>Estreia:</strong> ${releaseDate}
          </p>

          <div class="launch-links">

            ${film.tmdbUrl ? `
              <a
                href="${escapeHTML(film.tmdbUrl)}"
                target="_blank"
                rel="noopener noreferrer"
              >
                Ver no TMDB →
              </a>
            ` : ""}

            ${film.source ? `
              <a
                href="${escapeHTML(film.source)}"
                target="_blank"
                rel="noopener noreferrer"
              >
                Fonte →
              </a>
            ` : ""}

          </div>

        </div>
      </article>
    `;
  }).join("");
}

launchSearch.addEventListener("input", renderLaunches);
launchFilter.addEventListener("change", renderLaunches);

renderLaunches();
