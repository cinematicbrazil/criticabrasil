
/* ========================================
   CRÍTICABRASIL — ADICIONADOS RECENTEMENTE
   Sistema automático
======================================== */

function normalizeRecentTitle(title) {
  return String(title || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "");
}

// ========================================
// MONTAR CATÁLOGO COMPLETO
// ========================================

function getRecentCatalog() {
  const mainList = Array.isArray(movies) ? movies : [];
  const manualList = Array.isArray(manualMovies)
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
      catalog.push({
        ...manual,
        isManual: true
      });
    }
  });

  return catalog;
}

// ========================================
// DESCOBRIR FILMES COM CRÍTICAS RECENTES
// ========================================

function getRecentReviewedMovies(catalog) {
  const reviews = Array.isArray(professionalReviews)
    ? professionalReviews
    : [];

  const recent = [];
  const seen = new Set();

  reviews.forEach(review => {
    const title = normalizeRecentTitle(review.movieTitle);
    const year = Number(review.movieYear || 0);

    if (!title) return;

    const key = `${title}-${year}`;

    if (seen.has(key)) return;

    seen.add(key);

    const movie = catalog.find(item => {
      const sameTitle =
        normalizeRecentTitle(item.title) === title;

      const sameYear =
        !year || Number(item.year) === year;

      return sameTitle && sameYear;
    });

    if (movie) {
      recent.push(movie);
    }
  });

  return recent.slice(0, 6);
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

  // CARTAZ
  const poster = document.createElement("div");
  poster.className = "movie-poster";

  const posterUrl = movie.poster || movie.poster_url;

  if (posterUrl) {
    const img = document.createElement("img");
    img.src = posterUrl;
    img.alt = `Cartaz de ${movie.title}`;
    img.loading = "lazy";
    poster.appendChild(img);
  } else {
    const placeholder = document.createElement("div");
    placeholder.className = "poster-placeholder";
    placeholder.textContent = movie.title;
    poster.appendChild(placeholder);
  }

  // INFORMAÇÕES
  const info = document.createElement("div");
  info.className = "movie-info";

  const title = document.createElement("h3");
  title.textContent = movie.title;

  const year = document.createElement("p");
  year.textContent =
    `${movie.year || "Ano não informado"} · ${movie.genre || "Filme brasileiro"}`;

  info.append(title, year);

  // CRÍTICAS DO FILME
  const movieReviews =
    typeof getSharedMovieReviews === "function"
      ? getSharedMovieReviews(movie, professionalReviews)
      : [];

  const scoreData =
    typeof getHighlightScore === "function"
      ? getHighlightScore(movie)
      : null;

  if (scoreData) {
    const score = document.createElement("span");

    score.className =
      `movie-status review-score ${
        getHighlightScoreClass(scoreData.average)
      }`;

    score.textContent =
      `${Math.round(scoreData.average)}/100`;

    info.appendChild(score);
  }

  const count = document.createElement("p");
  count.className = "movie-review-count";

  if (type === "reviews") {
    count.textContent =
      `${movieReviews.length} críticas cadastradas`;
  } else if (movieReviews.length > 0) {
    count.textContent =
      `${movieReviews.length} críticas cadastradas`;
  } else {
    const status = document.createElement("span");
    status.className = "movie-status";
    status.textContent = "Novo no catálogo";
    info.appendChild(status);
  }

  if (type === "reviews" || movieReviews.length > 0) {
    info.appendChild(count);
  }

  card.append(poster, info);

  return card;
}

// ========================================
// RENDERIZAR AS DUAS SEÇÕES
// ========================================

async function renderRecentSections() {
  const moviesGrid =
    document.getElementById("recentMoviesGrid");

  const reviewsGrid =
    document.getElementById("recentReviewsGrid");

  if (!moviesGrid || !reviewsGrid) return;

  if (
    typeof movies === "undefined" ||
    typeof professionalReviews === "undefined"
  ) {
    console.error("Dados do CríticaBrasil não carregados.");
    return;
  }

  const catalog = getRecentCatalog();

  // A ordem do catálogo determina os filmes recentes.
  const recentMovies = catalog.slice(0, 6);

  // A ordem de cadastro das críticas determina os filmes recentes.
  const recentReviews = getRecentReviewedMovies(catalog);

  // Reaproveitar o carregador de cartazes dos destaques.
  if (typeof loadHighlightPoster === "function") {
    await Promise.all([
      ...recentMovies.map(movie => loadHighlightPoster(movie)),
      ...recentReviews.map(movie => loadHighlightPoster(movie))
    ]);
  }

  moviesGrid.innerHTML = "";
  reviewsGrid.innerHTML = "";

  if (recentMovies.length) {
    recentMovies.forEach(movie => {
      moviesGrid.appendChild(
        createRecentCard(movie, "movies")
      );
    });
  } else {
    moviesGrid.textContent =
      "Nenhum filme cadastrado ainda.";
  }

  if (recentReviews.length) {
    recentReviews.forEach(movie => {
      reviewsGrid.appendChild(
        createRecentCard(movie, "reviews")
      );
    });
  } else {
    reviewsGrid.textContent =
      "Nenhuma crítica cadastrada ainda.";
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
}
