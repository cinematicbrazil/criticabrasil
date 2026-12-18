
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

function normalizeTitle(title) {
  return String(title || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "");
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
    Array.isArray(movie.genres)
      ? movie.genres
      : movie.genre?.split("/").map(g => g.trim())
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

  directorParagraph.append(
    directorLabel,
    document.createTextNode(director)
  );

  const genreParagraph = document.createElement("p");
  const genreLabel = document.createElement("strong");

  genreLabel.textContent = "Gênero: ";

  genreParagraph.append(
    genreLabel,
    document.createTextNode(genres)
  );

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

  renderProfessionalReviews(movie);
}

// ========================================
// IDENTIFICAR CRÍTICAS DO FILME
// ========================================

function getMovieReviews(movie) {
  if (typeof professionalReviews === "undefined") {
    return [];
  }

  const title = normalizeTitle(movie.title);
  const year = String(getYear(movie));

  return professionalReviews.filter(review => {
    const reviewId = String(review.movieId || "");
    const reviewTmdbId = String(review.tmdbId || "");
    const reviewManualId = String(review.manualId || "");

    const idMatch =
      (movieId && reviewId === String(movieId)) ||
      (movieId && reviewTmdbId === String(movieId)) ||
      (manualId && reviewId === String(manualId)) ||
      (manualId && reviewManualId === String(manualId));

    const titleMatch =
      review.movieTitle &&
      normalizeTitle(review.movieTitle) === title;

    const yearMatch =
      !review.movieYear ||
      String(review.movieYear) === year;

    return Boolean(idMatch || (titleMatch && yearMatch));
  });
}

// ========================================
// EXIBIR CRÍTICAS PROFISSIONAIS
// ========================================

function renderProfessionalReviews(movie) {
  reviewsContainer.replaceChildren();

  const reviews = getMovieReviews(movie);

  if (reviews.length === 0) {
    const message = document.createElement("p");

    message.textContent =
      "Ainda não há críticas profissionais cadastradas para este filme.";

    reviewsContainer.appendChild(message);
    return;
  }

  // Calcular média somente quando todas as notas
  // publicadas utilizarem a mesma escala.

  const scoredReviews = reviews.filter(review =>
    review.score !== null &&
    review.score !== undefined &&
    review.score !== "" &&
    Number.isFinite(Number(review.score))
  );

  if (scoredReviews.length > 0) {
    const averageBox = document.createElement("div");
    averageBox.className = "review-average";

    const scales = scoredReviews.map(review =>
      Number(review.scoreMax)
    );

    const validScales = scales.every(scale =>
      Number.isFinite(scale) && scale > 0
    );

    const sameScale =
      validScales &&
      scales.every(scale => scale === scales[0]);

    if (sameScale) {
      const average =
        scoredReviews.reduce(
          (sum, review) => sum + Number(review.score),
          0
        ) / scoredReviews.length;

      averageBox.textContent =
        `Média da crítica profissional: ${average.toLocaleString("pt-BR", {
          minimumFractionDigits: 1,
          maximumFractionDigits: 2
        })} / ${scales[0]} (${scoredReviews.length} avaliações)`;

      reviewsContainer.appendChild(averageBox);

    } else {
      const message = document.createElement("p");

      message.className = "review-average-note";

      message.textContent =
        "As notas publicadas utilizam escalas diferentes ou não informadas. Média não calculada.";

      reviewsContainer.appendChild(message);
    }
  }

  // Criar os cartões de críticas.

  reviews.forEach(review => {
    const card = document.createElement("article");
    card.className = "review-card";

    const outlet = document.createElement("h3");
    outlet.className = "review-outlet";
    outlet.textContent = review.outlet || "Veículo não informado";

    const critic = document.createElement("p");
    critic.className = "review-critic";

    critic.textContent =
      review.critic
        ? `Por ${review.critic}`
        : "Autoria não informada";

    const score = document.createElement("p");
    score.className = "review-score";

    if (
      review.score !== null &&
      review.score !== undefined &&
      review.score !== "" &&
      Number.isFinite(Number(review.score))
    ) {
      const scoreValue = Number(review.score);
      const scoreMax = Number(review.scoreMax);

      score.textContent =
        Number.isFinite(scoreMax) && scoreMax > 0
          ? `Nota: ${scoreValue} / ${scoreMax}`
          : `Nota publicada: ${scoreValue}`;
    } else {
      score.textContent = "Nota não publicada";
    }

    card.append(outlet, critic, score);

    const reviewUrl = review.reviewUrl || review.url;

    if (reviewUrl) {
      try {
        const url = new URL(reviewUrl);

        if (url.protocol === "https:" || url.protocol === "http:") {
          const link = document.createElement("a");

          link.href = url.href;
          link.textContent = "Ler crítica original";
          link.target = "_blank";
          link.rel = "noopener noreferrer";
          link.className = "review-link";

          card.appendChild(link);
        }
      } catch (error) {
        console.warn("Link de crítica inválido:", reviewUrl);
      }
    }

    reviewsContainer.appendChild(card);
  });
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
