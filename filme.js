
const API_URL = "https://criticabrasil-api.criticabrasilcb.workers.dev";

const params = new URLSearchParams(window.location.search);
const movieId = params.get("id");
const manualId = params.get("manual");

const detailsContainer = document.getElementById("filmDetails");
const reviewsContainer = document.getElementById("professionalReviews");

// ========================================
// FORMATAR INFORMAÇÕES
// ========================================

function getYear(movie) {
  if (movie.year) return movie.year;

  if (movie.release_date) {
    return movie.release_date.substring(0, 4);
  }

  return "Ano não disponível";
}

function getNames(items) {
  if (!Array.isArray(items)) return "Não informado";

  return items
    .map(item => {
      if (typeof item === "string") return item;
      return item?.name || item?.original_name || "";
    })
    .filter(Boolean)
    .join(", ") || "Não informado";
}

// ========================================
// MONTAR PÁGINA DO FILME
// ========================================

function renderFilm(movie) {
  const title = movie.title || "Título não disponível";
  const year = getYear(movie);
  const overview = movie.overview || "Sinopse não disponível.";
  const director = movie.director || "Não informado";
  const genres = getNames(
    Array.isArray(movie.genres) ? movie.genres : movie.genre?.split("/").map(g => g.trim())
  );
  const cast = getNames(
    (movie.cast || []).slice(0, 8)
  );

  detailsContainer.replaceChildren();

  const posterContainer = document.createElement("div");
  posterContainer.className = "film-poster";

  const posterUrl = movie.poster_url || movie.poster;

  if (posterUrl) {
    const image = document.createElement("img");
    image.src = posterUrl;
    image.alt = `Cartaz de ${title}`;
    image.loading = "lazy";
    posterContainer.appendChild(image);
  } else {
    const placeholder = document.createElement("div");
    placeholder.className = "poster-placeholder";
    placeholder.textContent = "Cartaz indisponível";
    posterContainer.appendChild(placeholder);
  }

  const information = document.createElement("div");
  information.className = "film-information";

  const kicker = document.createElement("span");
  kicker.className = "section-kicker";
  kicker.textContent = "CINEMA BRASILEIRO";

  const heading = document.createElement("h1");
  heading.append(
    document.createTextNode(title + " "),
    document.createElement("span")
  );
  heading.lastElementChild.textContent = `(${year})`;

  const metadata = document.createElement("div");
  metadata.className = "film-metadata";

  const directorParagraph = document.createElement("p");
  const directorLabel = document.createElement("strong");
  directorLabel.textContent = "Direção: ";
  directorParagraph.append(directorLabel, document.createTextNode(director));

  const genreParagraph = document.createElement("p");
  const genreLabel = document.createElement("strong");
  genreLabel.textContent = "Gênero: ";
  genreParagraph.append(genreLabel, document.createTextNode(genres));

  metadata.append(directorParagraph, genreParagraph);

  const synopsisHeading = document.createElement("h2");
  synopsisHeading.textContent = "Sinopse";

  const synopsis = document.createElement("p");
  synopsis.textContent = overview;

  const castHeading = document.createElement("h2");
  castHeading.textContent = "Elenco principal";

  const castParagraph = document.createElement("p");
  castParagraph.textContent = cast;

  information.append(
    kicker,
    heading,
    metadata,
    synopsisHeading,
    synopsis,
    castHeading,
    castParagraph
  );

  detailsContainer.append(posterContainer, information);

  document.title = `${title} | CríticaBrasil`;
}

// ========================================
// CARREGAR FILME MANUAL
// ========================================

function loadManualFilm() {
  if (typeof manualMovies === "undefined") {
    detailsContainer.textContent =
      "O cadastro manual de filmes não foi carregado.";
    return;
  }

  const movie = manualMovies.find(item => item.id === manualId);

  if (!movie) {
    detailsContainer.textContent =
      "Filme não encontrado no cadastro manual.";
    return;
  }

  renderFilm(movie);
}

// ========================================
// CARREGAR FILME DO TMDB
// ========================================

async function loadTmdbFilm() {
  if (!movieId) {
    detailsContainer.textContent = "Filme não identificado.";
    return;
  }

  try {
    const response = await fetch(
      `${API_URL}/movie/${encodeURIComponent(movieId)}`
    );

    if (!response.ok) {
      throw new Error("Não foi possível consultar o filme.");
    }

    const movie = await response.json();

    renderFilm(movie);

  } catch (error) {
    console.error("Erro ao carregar filme:", error);

    detailsContainer.textContent =
      "Não foi possível carregar as informações deste filme.";
  }
}

// ========================================
// INICIALIZAÇÃO
// ========================================

if (manualId) {
  loadManualFilm();
} else {
  loadTmdbFilm();
}
