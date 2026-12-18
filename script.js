
const API_URL = "https://criticabrasil-api.criticabrasilcb.workers.dev";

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

let catalog = movies.map(movie => ({ ...movie }));

async function loadMovieData() {
  await Promise.all(
    catalog.map(async movie => {
      try {
        const response = await fetch(
          `${API_URL}/search?query=${encodeURIComponent(movie.title)}`
        );

        if (!response.ok) return;

        const data = await response.json();

        const result = (data.results || []).find(item =>
          item.title?.toLocaleLowerCase("pt-BR") ===
            movie.title.toLocaleLowerCase("pt-BR") &&
          String(item.year) === String(movie.year)
        );

        if (result) {
          movie.poster = result.poster_url;
          movie.overview = result.overview;
          movie.tmdbId = result.id;
        }

      } catch (error) {
        console.error(`Erro ao carregar ${movie.title}:`, error);
      }
    })
  );

  renderMovies(getFilteredMovies());
}

function getFilteredMovies() {
  const query = search
    ? search.value.trim().toLocaleLowerCase("pt-BR")
    : "";

  return catalog.filter(movie =>
    movie.title.toLocaleLowerCase("pt-BR").includes(query)
  );
}

function renderMovies(items) {
  if (!grid) return;

  grid.innerHTML = "";

  items.forEach(movie => {
    const card = document.createElement("article");
    card.className = "movie-card";

    if (movie.tmdbId) {
      card.classList.add("movie-card-clickable");
      card.setAttribute(
        "role",
        "link"
      );
      card.setAttribute(
        "tabindex",
        "0"
      );
      card.setAttribute(
        "aria-label",
        `Ver informações de ${movie.title}`
      );

      const openMovie = () => {
        window.location.href = `filme.html?id=${movie.tmdbId}`;
      };

      card.addEventListener("click", openMovie);

      card.addEventListener("keydown", event => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          openMovie();
        }
      });
    }

    const poster = document.createElement("div");
    poster.className = "movie-poster";

    if (movie.poster) {
      const image = document.createElement("img");
      image.src = movie.poster;
      image.alt = `Cartaz de ${movie.title}`;
      image.loading = "lazy";
      poster.appendChild(image);
    } else {
      poster.textContent = movie.title;
    }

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
  search.addEventListener("input", () => {
    renderMovies(getFilteredMovies());
  });
}

renderMovies(catalog);
loadMovieData();
