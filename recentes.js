
// ========================================
// CRÍTICABRASIL — ADICIONADOS RECENTEMENTE
// ========================================

function normalizeRecentTitle(title) {
  return String(title || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
}

// Filmes que entraram recentemente no catálogo.
// A ordem desta lista determina a ordem de exibição.
const recentMovieTitles = [
  "Tia Virgínia",
  "Loucas pra Casar",
  "Dona Lurdes: O Filme",
  "Perrengue Fashion",
  "O Shaolin do Sertão",
  "Bem-Vinda a Quixeramobim"
];

// Filmes que receberam novas críticas recentemente.
// Um filme só aparece se houver críticas cadastradas.
const recentReviewTitles = [
  "Tia Virgínia",
  "Bem-Vinda a Quixeramobim",
  "Bingo: O Rei das Manhãs",
  "Loucas pra Casar",
  "Dona Lurdes: O Filme",
  "Perrengue Fashion",
  "O Shaolin do Sertão"
];

// ========================================
// MONTAR CATÁLOGO
// ========================================

function getRecentCatalog() {
  const mainList =
    typeof movies !== "undefined" && Array.isArray(movies)
      ? movies
      : [];

  const manualList =
    typeof manualMovies !== "undefined" && Array.isArray(manualMovies)
      ? manualMovies
      : [];

  const catalog = mainList.map(movie => {
    const manual = manualList.find(item =>
      normalizeRecentTitle(item.title) ===
        normalizeRecentTitle(movie.title) &&
      Number(item.year) === Number(movie.year)
    );

    return manual
      ? { ...movie, ...manual, isManual: true }
      : { ...movie };
  });

  manualList.forEach(manual => {
    const exists = catalog.some(movie =>
      normalizeRecentTitle(movie.title) ===
        normalizeRecentTitle(manual.title) &&
      Number(movie.year) === Number(manual.year)
    );

    if (!exists) {
      catalog.push({ ...manual, isManual: true });
    }
  });

  return catalog;
}

// ========================================
// BUSCAR CARTAZES
// ========================================

async function loadRecentPoster(movie) {
  if (movie.poster || movie.poster_url) return;

  try {
    if (movie.tmdbId) {
      const response = await fetch(
        `${API_URL}/movie/${encodeURIComponent(movie.tmdbId)}`
      );

      if (response.ok) {
        const data = await response.json();

        movie.poster =
          data.poster_url ||
          data.poster ||
          null;

        if (movie.poster) return;
      }
    }

    if (!movie.isManual) {
      const response = await fetch(
        `${API_URL}/search?query=${encodeURIComponent(movie.title)}`
      );

      if (response.ok) {
        const data = await response.json();

        const result = (data.results || []).find(item =>
          normalizeRecentTitle(item.title) ===
            normalizeRecentTitle(movie.title) &&
          (
            !item.year ||
            !movie.year ||
            String(item.year) === String(movie.year)
          )
        );

        if (result) {
          movie.poster =
            result.poster_url ||
            result.poster ||
            null;

          if (result.id) {
            movie.tmdbId = result.id;
          }
        }
      }
    }
  } catch (error) {
    console.error(
      `Erro ao carregar cartaz de ${movie.title}:`,
      error
    );
  }
}

// ========================================
// NOTAS DA CRÍTICA
// ========================================

function getRecentScore(movie) {
  const reviews =
    typeof professionalReviews !== "undefined"
      ? professionalReviews
      : [];

  if (typeof getSharedMovieScore !== "function") {
    return null;
  }

  return getSharedMovieScore(movie, reviews);
}

function getRecentScoreClass(score) {
  if (typeof getSharedScoreClass === "function") {
    return getSharedScoreClass(score);
  }

  if (score <= 48) return "score-red";
  if (score <= 60) return "score-yellow";
  return "score-green";
}

// ========================================
// CRIAR CARD
// ========================================

function createRecentCard(movie, type) {
  const card = document.createElement("a");
  card.className = "movie-card movie-card-clickable";

  if (movie.isManual) {
    const manualId = movie.manualId || movie.id;

    card.href = manualId
      ? `filme.html?manual=${encodeURIComponent(manualId)}`
      : "catalogo.html";
  } else if (movie.tmdbId || movie.id) {
    card.href = `filme.html?id=${encodeURIComponent(
      movie.tmdbId || movie.id
    )}`;
  } else {
    card.href = "catalogo.html";
  }

  const poster = document.createElement("div");
  poster.className = "movie-poster";

  const posterUrl = movie.poster || movie.poster_url;

  if (posterUrl) {
    const image = document.createElement("img");
    image.src = posterUrl;
    image.alt = `Cartaz de ${movie.title}`;
    image.loading = "lazy";
    poster.appendChild(image);
  } else {
    const placeholder = document.createElement("div");
    placeholder.className = "poster-placeholder";
    placeholder.textContent = movie.title;
    poster.appendChild(placeholder);
  }

  const info = document.createElement("div");
  info.className = "movie-info";

  const title = document.createElement("h3");
  title.textContent = movie.title;

  const year = document.createElement("p");
  year.textContent =
    `${movie.year || "Ano não informado"} · ${movie.genre || "Filme brasileiro"}`;

  info.append(title, year);

  const scoreData = getRecentScore(movie);

  if (scoreData && scoreData.count > 0) {
    const score = document.createElement("span");

    score.className =
      `movie-status review-score ${
        getRecentScoreClass(scoreData.average)
      }`;

    score.textContent =
      `${Math.round(scoreData.average)}/100`;

    const count = document.createElement("p");
    count.className = "movie-review-count";

    count.textContent =
      type === "reviews"
        ? `${scoreData.count} críticas cadastradas`
        : `${scoreData.count} avaliações`;

    info.append(score, count);
  } else if (type === "movies") {
    const status = document.createElement("span");
    status.className = "movie-status";
    status.textContent = "Novo no catálogo";
    info.appendChild(status);
  }

  card.append(poster, info);

  return card;
}

// ========================================
// RENDERIZAR SEÇÕES
// ========================================

async function renderRecentSections() {
  const moviesGrid = document.getElementById("recentMoviesGrid");
  const reviewsGrid = document.getElementById("recentReviewsGrid");

  if (!moviesGrid || !reviewsGrid) return;

  const catalog = getRecentCatalog();

  const recentMovies = recentMovieTitles
    .map(title =>
      catalog.find(movie =>
        normalizeRecentTitle(movie.title) ===
        normalizeRecentTitle(title)
      )
    )
    .filter(Boolean)
    .slice(0, 6);

  const recentReviews = recentReviewTitles
    .map(title =>
      catalog.find(movie =>
        normalizeRecentTitle(movie.title) ===
        normalizeRecentTitle(title)
      )
    )
    .filter(Boolean)
    .filter(movie => {
      const scoreData = getRecentScore(movie);
      return scoreData && scoreData.count > 0;
    })
    .slice(0, 6);

  await Promise.all([
    ...recentMovies.map(loadRecentPoster),
    ...recentReviews.map(loadRecentPoster)
  ]);

  moviesGrid.innerHTML = "";
  reviewsGrid.innerHTML = "";

  if (recentMovies.length === 0) {
    moviesGrid.textContent =
      "Os filmes adicionados recentemente aparecerão aqui.";
  } else {
    recentMovies.forEach(movie => {
      moviesGrid.appendChild(createRecentCard(movie, "movies"));
    });
  }

  if (recentReviews.length === 0) {
    reviewsGrid.textContent =
      "As novas críticas cadastradas aparecerão aqui.";
  } else {
    recentReviews.forEach(movie => {
      reviewsGrid.appendChild(createRecentCard(movie, "reviews"));
    });
  }
}

// ========================================
// INICIALIZAÇÃO
// ========================================

if (document.readyState === "loading") {
  document.addEventListener(
    "DOMContentLoaded",
    renderRecentSections
  );
} else {
  renderRecentSections();
},
