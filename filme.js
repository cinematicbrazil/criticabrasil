
const API_URL = "https://criticabrasil-api.criticabrasilcb.workers.dev";

const params = new URLSearchParams(window.location.search);
const movieId = params.get("id");
const manualId = params.get("manual");
const titleParam = params.get("titulo");
const yearParam = params.get("ano");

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

function normalizeValue(score, max) {
  const value = Number(score);
  const maximum = Number(
    max === null || max === undefined || max === ""
      ? 100
      : max
  );

  if (
    score === null ||
    score === undefined ||
    score === "" ||
    !Number.isFinite(value) ||
    !Number.isFinite(maximum) ||
    maximum <= 0 ||
    value < 0 ||
    value > maximum
  ) {
    return null;
  }

  return (value / maximum) * 100;
}

function normalizeScore(review) {
  return normalizeValue(review.score, review.scoreMax);
}

function normalizeEditorialScore(review) {
  return normalizeValue(
    review.editorialScore,
    review.editorialScoreMax
  );
}

function formatScore(score) {
  return String(Math.round(score));
}

function getScoreClass(score) {
  if (typeof getSharedScoreClass === "function") {
    return getSharedScoreClass(score);
  }

  if (score <= 48) return "score-red";
  if (score <= 60) return "score-yellow";
  return "score-green";
}

// ========================================
// IDENTIFICAR CRÍTICAS DO FILME
// ========================================

function getMovieReviews(movie) {
  if (
    typeof professionalReviews === "undefined" ||
    typeof getSharedMovieReviews !== "function"
  ) {
    return [];
  }

  return getSharedMovieReviews(movie, professionalReviews);
}

// ========================================
// DEFINIR NOTA UTILIZADA NA MÉDIA
// ========================================

function getReviewEvaluation(review) {
  if (typeof getSharedReviewScore !== "function") {
    return null;
  }

  const normalizedScore = getSharedReviewScore(review);

  if (normalizedScore === null) {
    return null;
  }

  const originalScore = normalizeScore(review);

  return {
    normalizedScore,
    type: originalScore !== null ? "original" : "editorial"
  };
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
// RÉGUA DE DISTRIBUIÇÃO DAS AVALIAÇÕES
// ========================================

function createScoreDistribution(scoredReviews) {
  const total = scoredReviews.length;

  const counts = {
    green: scoredReviews.filter(
      item => item.normalizedScore >= 61
    ).length,

    yellow: scoredReviews.filter(
      item =>
        item.normalizedScore >= 49 &&
        item.normalizedScore < 61
    ).length,

    red: scoredReviews.filter(
      item => item.normalizedScore < 49
    ).length
  };

  const distribution = document.createElement("div");
  distribution.className = "film-score-distribution";

  const title = document.createElement("strong");
  title.className = "film-distribution-title";
  title.textContent = "DISTRIBUIÇÃO DAS AVALIAÇÕES";

  const bar = document.createElement("div");
  bar.className = "film-distribution-bar";
  bar.setAttribute("role", "img");
  bar.setAttribute(
    "aria-label",
    `${counts.green} avaliações positivas, ${counts.yellow} mistas e ${counts.red} negativas.`
  );

  const colors = [
    { name: "green", count: counts.green },
    { name: "yellow", count: counts.yellow },
    { name: "red", count: counts.red }
  ];

  colors.forEach(item => {
    if (item.count === 0) return;

    const segment = document.createElement("div");
    segment.className =
      `film-distribution-segment ${item.name}`;

    segment.style.width =
      `${(item.count / total) * 100}%`;

    bar.appendChild(segment);
  });

  const legend = document.createElement("div");
  legend.className = "film-distribution-legend";

  const labels = [
    { name: "Positivas", color: "green", count: counts.green },
    { name: "Mistas", color: "yellow", count: counts.yellow },
    { name: "Negativas", color: "red", count: counts.red }
  ];

  labels.forEach(item => {
    const line = document.createElement("div");
    line.className = "film-distribution-item";

    const dot = document.createElement("span");
    dot.className = `distribution-dot ${item.color}`;

    const value = document.createElement("span");

    const percentage = Math.round(
      (item.count / total) * 100
    );

    value.textContent =
      `${item.name}: ${item.count} (${percentage}%)`;

    line.append(dot, value);
    legend.appendChild(line);
  });

  distribution.append(title, bar, legend);

  return distribution;
}

// ========================================
// QUADRO DA MÉDIA AO LADO DAS INFORMAÇÕES
// ========================================

function createFilmAverage(movie) {
  const reviews = getMovieReviews(movie);

  const scoredReviews = reviews
    .map(review => {
      const evaluation = getReviewEvaluation(review);

      if (!evaluation) return null;

      return {
        review,
        normalizedScore: evaluation.normalizedScore,
        type: evaluation.type
      };
    })
    .filter(Boolean);

  const averageBox = document.createElement("aside");
  averageBox.className = "film-average-box";

  const averageTitle = document.createElement("span");
  averageTitle.className = "film-average-title";
  averageTitle.textContent =
    "MÉDIA PONDERADA DA CRÍTICA PROFISSIONAL";

  averageBox.appendChild(averageTitle);

  if (scoredReviews.length === 0) {
    const unavailable = document.createElement("strong");
    unavailable.className = "film-average-unavailable";
    unavailable.textContent = "—";

    const message = document.createElement("p");
    message.textContent =
      "Ainda não há avaliações cadastradas para este filme.";

    averageBox.append(unavailable, message);

    return averageBox;
  }

  const originalCount = scoredReviews.filter(
    item => item.type === "original"
  ).length;

  const editorialCount = scoredReviews.filter(
    item => item.type === "editorial"
  ).length;

  const sharedResult =
    typeof getSharedMovieScore === "function"
      ? getSharedMovieScore(movie, professionalReviews)
      : null;

  const average = sharedResult
    ? sharedResult.average
    : calculateWeightedAverage(scoredReviews);

  if (average === null || !Number.isFinite(average)) {
    const unavailable = document.createElement("strong");
    unavailable.className = "film-average-unavailable";
    unavailable.textContent = "—";

    averageBox.appendChild(unavailable);
    return averageBox;
  }

  // A COR DA NOTA NÃO É MAIS APLICADA AO QUADRO INTEIRO.

  const score = document.createElement("strong");
  score.className = "film-average-score";
  score.classList.add(getScoreClass(Math.round(average)));
  score.textContent = formatScore(average);

  const scale = document.createElement("span");
  scale.className = "film-average-scale";
  scale.textContent = "/100";

  const count = document.createElement("p");
  count.className = "film-average-count";
  count.textContent =
    `${scoredReviews.length} avaliação(ões) consideradas`;

  const breakdown = document.createElement("p");
  breakdown.className = "film-average-breakdown";
  breakdown.textContent =
    `${originalCount} nota(s) publicada(s) · ` +
    `${editorialCount} nota(s) editorial(is)`;

  const distribution = createScoreDistribution(scoredReviews);

  const explanation = document.createElement("p");
  explanation.className = "film-average-explanation";
  explanation.textContent =
    "Cada crítica participa uma única vez da média. " +
    "Quando não há nota publicada pelo veículo, utiliza-se " +
    "a avaliação editorial CríticaBrasil.";

  averageBox.append(
    score,
    scale,
    count,
    breakdown,
    distribution,
    explanation
  );

  return averageBox;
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

  // PÔSTER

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

  // INFORMAÇÕES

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

  // MÉDIA AO LADO DAS INFORMAÇÕES

  const averageSummary = createFilmAverage(movie);

  detailsContainer.append(
    posterContainer,
    information,
    averageSummary
  );

  document.title = `${title} | CríticaBrasil`;

  renderProfessionalReviews(movie);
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

  // ORDENAR CRÍTICAS DA MAIOR PARA A MENOR

  const sortedReviews = [...reviews].sort((a, b) => {
    const scoreA = getReviewEvaluation(a)?.normalizedScore ?? -1;
    const scoreB = getReviewEvaluation(b)?.normalizedScore ?? -1;

    return scoreB - scoreA;
  });

  // CARTÕES INDIVIDUAIS

  sortedReviews.forEach(review => {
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

    card.append(outlet, critic);

    // NOTA PUBLICADA PELO VEÍCULO

    const originalNormalized = normalizeScore(review);

    if (originalNormalized !== null) {
      const originalLabel = document.createElement("p");
      originalLabel.className = "review-score";
      originalLabel.classList.add(
        getScoreClass(originalNormalized)
      );

      originalLabel.textContent =
        `Nota publicada: ${formatScore(originalNormalized)}/100`;

      const originalDescription = document.createElement("p");
      originalDescription.className = "review-original-score";

      originalDescription.textContent =
        `Nota original do veículo: ${
          review.originalScore ||
          `${review.score}/${review.scoreMax ?? 100}`
        }`;

      card.append(originalLabel, originalDescription);

    } else if (
      review.score !== null &&
      review.score !== undefined &&
      review.score !== ""
    ) {
      const invalidLabel = document.createElement("p");
      invalidLabel.className = "review-original-score";
      invalidLabel.textContent =
        "Nota original informada sem escala válida.";

      card.appendChild(invalidLabel);
    }

    // NOTA EDITORIAL CRÍTICABRASIL

    const editorialNormalized = normalizeEditorialScore(review);

    if (editorialNormalized !== null) {
      const editorialLabel = document.createElement("p");
      editorialLabel.className = "review-score";
      editorialLabel.classList.add(
        getScoreClass(editorialNormalized)
      );

      editorialLabel.textContent =
        `Nota editorial CríticaBrasil: ${formatScore(editorialNormalized)}/100`;

      card.appendChild(editorialLabel);

      const editorialDescription = document.createElement("p");
      editorialDescription.className = "review-original-score";
      editorialDescription.textContent =
        "Avaliação editorial própria, baseada no conteúdo da crítica publicada.";

      card.appendChild(editorialDescription);
    }

    // NENHUMA NOTA DISPONÍVEL

    if (
      originalNormalized === null &&
      editorialNormalized === null
    ) {
      const noScore = document.createElement("p");
      noScore.className = "review-original-score";
      noScore.textContent =
        "Nota não publicada e sem avaliação editorial.";

      card.appendChild(noScore);
    }

    // LINK PARA A CRÍTICA ORIGINAL

    const reviewUrl = review.reviewUrl || review.url;

    if (reviewUrl) {
      try {
        const url = new URL(reviewUrl);

        if (
          url.protocol === "https:" ||
          url.protocol === "http:"
        ) {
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

async function initializeFilmPage() {
  if (manualId) {
    loadManualFilm();
    return;
  }

  if (movieId) {
    await loadTmdbFilm();
    return;
  }

  if (titleParam) {
    const manualMovie = manualMovies?.find(movie =>
      normalizeTitle(movie.title) === normalizeTitle(titleParam) &&
      (!yearParam || String(movie.year) === String(yearParam))
    );

    if (manualMovie) {
      renderFilm(manualMovie);
      return;
    }

    await loadFilmByTitle(titleParam, yearParam);
    return;
  }

  detailsContainer.textContent = "Filme não identificado.";
}

async function loadFilmByTitle(title, year) {
  try {
    const response = await fetch(
      `${API_URL}/search?query=${encodeURIComponent(title)}`
    );

    if (!response.ok) {
      throw new Error("Erro ao pesquisar filme.");
    }

    const data = await response.json();

    const results = Array.isArray(data.results)
      ? data.results
      : [];

    const movie = results.find(item =>
      normalizeTitle(item.title || item.name) === normalizeTitle(title) &&
      (
        !year ||
        !item.year ||
        String(item.year) === String(year)
      )
    );

    if (!movie || !movie.id) {
      detailsContainer.textContent =
        "Não foi possível localizar este filme.";
      return;
    }

    const filmResponse = await fetch(
      `${API_URL}/movie/${encodeURIComponent(movie.id)}`
    );

    if (!filmResponse.ok) {
      throw new Error("Erro ao carregar filme.");
    }

    const filmData = await filmResponse.json();

    renderFilm(filmData);

  } catch (error) {
    console.error("Erro ao localizar filme:", error);

    detailsContainer.textContent =
      "Não foi possível carregar as informações deste filme.";
  }
}

initializeFilmPage();
