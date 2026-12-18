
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
// SISTEMA DE NOTAS — ESCALA 0 A 100
// ========================================

function normalizeScore(review) {
  const score = Number(review.score);
  const max = Number(review.scoreMax);

  if (
    review.score === null ||
    review.score === undefined ||
    review.score === "" ||
    !Number.isFinite(score) ||
    !Number.isFinite(max) ||
    max <= 0 ||
    score < 0 ||
    score > max
  ) {
    return null;
  }

  return (score / max) * 100;
}

function formatScore(score) {
  return score.toLocaleString("pt-BR", {
    minimumFractionDigits: 0,
    maximumFractionDigits: 1
  });
}

function getScoreClass(score) {
  if (score <= 48) return "score-red";
  if (score <= 60) return "score-yellow";
  return "score-green";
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
// MÉDIA PONDERADA
// ========================================

function calculateWeightedAverage(scoredReviews) {
  let totalPoints = 0;
  let totalWeight = 0;

  scoredReviews.forEach(item => {
    const weight = Number(item.review.weight);

    const validWeight =
      Number.isFinite(weight) && weight > 0
        ? weight
        : 1;

    totalPoints += item.normalizedScore * validWeight;
    totalWeight += validWeight;
  });

  if (totalWeight === 0) return null;

  return totalPoints / totalWeight;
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

  const scoredReviews = reviews
    .map(review => ({
      review,
      normalizedScore: normalizeScore(review)
    }))
    .filter(item => item.normalizedScore !== null);

  // Exibir média ponderada.

  if (scoredReviews.length > 0) {
    const average = calculateWeightedAverage(scoredReviews);

    const averageBox = document.createElement("div");
    averageBox.className = "review-average";
    averageBox.classList.add(getScoreClass(average));

    const averageTitle = document.createElement("strong");
    averageTitle.textContent = "MÉDIA PONDERADA DA CRÍTICA PROFISSIONAL";

    const averageScore = document.createElement("div");
    averageScore.className = "review-average-score";
    averageScore.textContent = formatScore(average);

    const averageScale = document.createElement("span");
    averageScale.className = "review-average-scale";
    averageScale.textContent = "/100";

    const averageCount = document.createElement("p");
    averageCount.className = "review-average-count";
    averageCount.textContent =
      `${scoredReviews.length} avaliação(ões) profissional(is) com nota`;

    averageBox.append(
      averageTitle,
      averageScore,
      averageScale,
      averageCount
    );

    reviewsContainer.appendChild(averageBox);
  }

  // Criar cartões individuais.

  reviews.forEach(review => {
    const card = document.createElement("article");
    card.className = "review-card";

    const outlet = document.createElement("h3");
    outlet.className = "review-outlet";
    outlet.textContent = review.outlet || "Veículo não informado";

    const critic = document.createElement("p");
    critic.className = "review-critic";
    critic.textContent = review.critic
      ? `Por ${review.critic}`
      : "Autoria não informada";

    const score = document.createElement("p");
    score.className = "review-score";

    const normalizedScore = normalizeScore(review);

    if (normalizedScore !== null) {
      score.classList.add(getScoreClass(normalizedScore));
      score.textContent =
        `Nota CríticaBrasil: ${formatScore(normalizedScore)}/100`;

      const originalScore = document.createElement("p");
      originalScore.className = "review-original-score";
      originalScore.textContent =
        `Nota original: ${review.originalScore || `${review.score}/${review.scoreMax}`}`;

      card.append(outlet, critic, score, originalScore);

    } else if (
      review.score !== null &&
      review.score !== undefined &&
      review.score !== ""
    ) {
      score.textContent = "Nota sem escala válida";
      card.append(outlet, critic, score);

    } else {
      score.textContent = "Nota não publicada";
      card.append(outlet, critic, score);
    }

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
