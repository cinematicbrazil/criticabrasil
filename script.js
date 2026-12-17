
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

const grid = document.getElementById("movieGrid");
const search = document.getElementById("searchInput");

function renderMovies(items) {
  if (!grid) return;

  grid.innerHTML = "";

  items.forEach(movie => {
    const card = document.createElement("article");
    card.className = "movie-card";

    const poster = document.createElement("div");
    poster.className = "movie-poster";
    poster.textContent = movie.title;

    const info = document.createElement("div");
    info.className = "movie-info";

    const title = document.createElement("h3");
    title.textContent = movie.title;

    const year = document.createElement("p");
    year.textContent = `${movie.year} · ${movie.genre}`;

    const director = document.createElement("p");
    director.textContent = `Direção: ${movie.director}`;

    const status = document.createElement("span");
    status.className = "movie-status";
    status.textContent = "Aguardando avaliações";

    info.append(title, year, director, status);
    card.append(poster, info);
    grid.appendChild(card);
  });
}

if (search) {
  search.addEventListener("input", event => {
    const query = event.target.value
      .trim()
      .toLocaleLowerCase("pt-BR");

    const filtered = movies.filter(movie =>
      movie.title.toLocaleLowerCase("pt-BR").includes(query)
    );

    renderMovies(filtered);
  });
}

renderMovies(movies);


