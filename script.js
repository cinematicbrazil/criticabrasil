
const movies = [
  {
    title: "Ainda Estou Aqui",
    year: 2024,
    genre: "Drama",
    director: "Walter Salles"
  },
  {
    title: "O Agente Secreto",
    year: 2025,
    genre: "Drama / Suspense",
    director: "Kleber Mendonça Filho"
  },
  {
    title: "Marte Um",
    year: 2022,
    genre: "Drama",
    director: "Gabriel Martins"
  },
  {
    title: "Pedágio",
    year: 2023,
    genre: "Drama",
    director: "Carolina Markowicz"
  },
  {
    title: "Retrato de um Certo Oriente",
    year: 2024,
    genre: "Drama",
    director: "Marcelo Gomes"
  },
  {
    title: "Motel Destino",
    year: 2024,
    genre: "Suspense",
    director: "Karim Aïnouz"
  }
];

const grid = document.getElementById("movie-grid");
const search = document.getElementById("search");
const count = document.getElementById("movie-count");
const empty = document.getElementById("empty-message");

function renderMovies(items) {
  grid.innerHTML = "";

  count.textContent = `${items.length} filmes`;

  empty.hidden = items.length > 0;

  items.forEach(movie => {
    const card = document.createElement("article");
    card.className = "movie-card";

    const poster = document.createElement("div");
    poster.className = "poster-placeholder";
    poster.textContent = movie.title;

    const info = document.createElement("div");
    info.className = "movie-info";

    const title = document.createElement("h3");
    title.textContent = movie.title;

    const year = document.createElement("p");
    year.textContent = `${movie.year} · ${movie.genre}`;

    const director = document.createElement("p");
    director.textContent = `Direção: ${movie.director}`;

    const tag = document.createElement("span");
    tag.className = "movie-tag";
    tag.textContent = "Aguardando avaliações";

    info.append(title, year, director, tag);
    card.append(poster, info);
    grid.appendChild(card);
  });
}

search.addEventListener("input", event => {
  const query = event.target.value
    .trim()
    .toLocaleLowerCase("pt-BR");

  const filtered = movies.filter(movie =>
    movie.title.toLocaleLowerCase("pt-BR").includes(query)
  );

  renderMovies(filtered);
});

renderMovies(movies);

