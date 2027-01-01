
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
];

const launchGrid = document.getElementById("launchGrid");
const launchSearch = document.getElementById("launchSearch");
const launchFilter = document.getElementById("launchFilter");
const launchCount = document.getElementById("launchCount");

function renderLaunches() {
  const search = launchSearch.value.trim().toLowerCase();
  const filter = launchFilter.value;

  const filtered = lancamentos2027.filter(film => {
    const matchesSearch =
      film.title.toLowerCase().includes(search) ||
      (film.director || "").toLowerCase().includes(search);

    const matchesFilter =
      filter === "todos" || film.status === filter;

    return matchesSearch && matchesFilter;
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
    const statusClass = {
      "Festival": "festival",
      "Lançado": "released",
      "Estreia marcada": "scheduled"
    }[film.status] || "";

    const poster = film.poster ||
      "https://placehold.co/400x600?text=Poster";

    return `
      <article class="launch-card">
        <img
          class="launch-poster"
          src="${poster}"
          alt="Pôster de ${film.title}"
          loading="lazy"
        >

        <div class="launch-info">
          <span class="launch-status ${statusClass}">
            ${film.status}
          </span>

          <h2>${film.title}</h2>

          <p><strong>Direção:</strong> ${film.director || "Não informado"}</p>
          <p><strong>Estreia:</strong> ${film.releaseDate || "Sem data divulgada"}</p>

          ${film.tmdbUrl ? `
            <a class="launch-link"
               href="${film.tmdbUrl}"
               target="_blank"
               rel="noopener noreferrer">
              Ver no TMDB →
            </a>
          ` : ""}

          ${film.source ? `
            <a class="launch-link"
               href="${film.source}"
               target="_blank"
               rel="noopener noreferrer">
              Fonte →
            </a>
          ` : ""}
        </div>
      </article>
    `;
  }).join("");
}

launchSearch.addEventListener("input", renderLaunches);
launchFilter.addEventListener("change", renderLaunches);

renderLaunches();
