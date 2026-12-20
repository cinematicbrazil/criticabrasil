
/* ========================================
   CRÍTICABRASIL — ADICIONADOS RECENTEMENTE
======================================== */

// ========================================
// NORMALIZAR TÍTULOS
// ========================================

function normalizeRecentTitle(title) {
  return String(title || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "");
}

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
      catalog.push({
        ...manual,
        isManual: true
      });
    }
  });

  return catalog;
}

// ========================================
// ENCONTRAR FILME NO CATÁLOGO
// ========================================

function findRecentMovie(review, catalog) {
  const title = normalizeRecentTitle(review.movieTitle);
  const year = Number(review.movieYear || 0);

  return catalog.find(movie => {
    const sameTitle =
      normalizeRecentTitle(movie.title) === title;

    const sameYear =
      !year || Number(movie.year) === year;

    return sameTitle && sameYear;
  });
}

// ========================================
// OBTER FILMES COM CRÍTICAS RECENTES
// Cada crítica é uma entrada independente.
// ========================================

function getRecentReviewEntries(catalog) {
  const reviews =
    typeof professionalReviews !== "undefined" &&
    Array.isArray(professionalReviews)
      ? professionalReviews
      : [];

  return [...reviews]
    .reverse()
    .map(review => {
      const movie = findRecentMovie(review, catalog);

      if (!movie) return null;

      return {
        movie,
        review
      };
    })
    .filter(Boolean)
    .slice(0, 10);
}
// ========================================
// LINK PARA A PÁGINA DO FILME
// ========================================

function getRecentMovieUrl(movie) {
  if (movie.isManual) {
    const manualId = movie.manualId || movie.id;

    if (manualId) {
      return `filme.html?manual=${encodeURIComponent(manualId)}`;
    }
  }

  const movieId = movie.tmdbId || movie.id;

  if (movieId) {
    return `filme.html?id=${encodeURIComponent(movieId)}`;
  }

  return "catalogo.html";
}

// ========================================
// OBTER NOTA INDIVIDUAL DA CRÍTICA
// ========================================

function getIndividualReviewScore(review) {
  let score = null;
  let maxScore = 100;

  if (review.score !== undefined && review.score !== null) {
    score = Number(review.score);
    maxScore = Number(review.scoreMax || 100);
  } else if (
    review.editorialScore !== undefined &&
    review.editorialScore !== null
  ) {
    score = Number(review.editorialScore);
    maxScore = Number(review.editorialScoreMax || 100);
  }

  if (
    !Number.isFinite(score) ||
    !Number.isFinite(maxScore) ||
    maxScore <= 0
  ) {
    return null;
  }

  return Math.round((score / maxScore) * 100);
}

// ========================================
// CLASSIFICAÇÃO VISUAL DA NOTA
// ========================================

function getRecentScoreClass(score) {
  if (typeof getSharedScoreClass === "function") {
    return getSharedScoreClass(score);
  }

  if (score <= 48) return "score-red";
  if (score <= 60) return "score-yellow";

  return "score-green";
}

// ========================================
// CRIAR CARTAZ
// ========================================

function createRecentPoster(movie) {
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

  return poster;
}

// ========================================
// CARD DE FILME RECENTE
// ========================================

function createRecentMovieCard(movie) {
  const card = document.createElement("a");

  card.className = "movie-card movie-card-clickable";
  card.href = getRecentMovieUrl(movie);

  const poster = createRecentPoster(movie);

  const info = document.createElement("div");
  info.className = "movie-info";

  const title = document.createElement("h3");
  title.textContent = movie.title;

  const year = document.createElement("p");
  year.textContent =
    `${movie.year || "Ano não informado"} · ${movie.genre || "Filme brasileiro"}`;

  info.append(title, year);

  let scoreData = null;

  if (typeof getHighlightScore === "function") {
    scoreData = getHighlightScore(movie);
  }

  if (scoreData && Number.isFinite(Number(scoreData.average))) {
    const score = document.createElement("span");

    score.className =
      `movie-status review-score ${getRecentScoreClass(
        Math.round(scoreData.average)
      )}`;

    score.textContent =
      `${Math.round(scoreData.average)}/100`;

    info.appendChild(score);
  }

  const reviewCount =
    typeof getSharedMovieReviews === "function" &&
    typeof professionalReviews !== "undefined"
      ? getSharedMovieReviews(movie, professionalReviews) || []
      : [];

  if (reviewCount.length > 0) {
    const count = document.createElement("p");

    count.className = "movie-review-count";
    count.textContent =
      `${reviewCount.length} críticas cadastradas`;

    info.appendChild(count);
  } else {
    const status = document.createElement("span");

    status.className = "movie-status";
    status.textContent = "Novo no catálogo";

    info.appendChild(status);
  }

  card.append(poster, info);

  return card;
}

// ========================================
// CARD DE CRÍTICA INDIVIDUAL
// ========================================

function createRecentReviewCard(entry) {
  const movie = entry.movie;
  const review = entry.review;

  const card = document.createElement("a");

  card.className =
    "movie-card movie-card-clickable recent-review-card";

  // O clique leva à página do filme no CríticaBrasil
  card.href = getRecentMovieUrl(movie);

  const poster = createRecentPoster(movie);

  const info = document.createElement("div");
  info.className = "movie-info";

  // NOME DO FILME
  const title = document.createElement("h3");
  title.className = "recent-review-movie-title";
  title.textContent = movie.title;

  // PUBLICAÇÃO
  const outlet = document.createElement("p");
  outlet.className = "recent-review-outlet";
  outlet.textContent = review.outlet || "Publicação";

  // CRÍTICO
  const critic = document.createElement("p");
  critic.className = "recent-review-critic";
  critic.textContent = review.critic || "Redação";

  info.append(title, outlet, critic);

  // NOTA INDIVIDUAL DA PUBLICAÇÃO
  const scoreValue = getIndividualReviewScore(review);

  if (scoreValue !== null) {
    const score = document.createElement("span");

    score.className =
      `movie-status review-score recent-review-score ${
        getRecentScoreClass(scoreValue)
      }`;

    score.textContent = `${scoreValue}/100`;

    info.appendChild(score);
  } else {
    const qualitative = document.createElement("span");

    qualitative.className = "recent-review-qualitative";
    qualitative.textContent = "Crítica qualitativa";

    info.appendChild(qualitative);
  }

  // DATA/ANO DO FILME
  const year = document.createElement("p");
  year.className = "recent-review-year";
  year.textContent = movie.year || "";

  info.appendChild(year);

  card.append(poster, info);

  return card;
}

// ========================================
// CARREGAR CARTAZES
// ========================================

async function loadRecentPosters(movieList) {
  if (typeof loadHighlightPoster !== "function") {
    return;
  }

  const uniqueMovies = [
    ...new Map(
      movieList.map(movie => [
        `${normalizeRecentTitle(movie.title)}-${movie.year}`,
        movie
      ])
    ).values()
  ];

  await Promise.all(
    uniqueMovies.map(movie => loadHighlightPoster(movie))
  );
}

// ========================================
// CONFIGURAR CARROSSEL
// ========================================

function setupRecentCarousel(grid) {
  if (!grid || grid.dataset.carouselReady === "true") {
    return;
  }

  grid.dataset.carouselReady = "true";

  const carousel = document.createElement("div");
  carousel.className = "recent-carousel";

  const viewport = document.createElement("div");
  viewport.className = "recent-carousel-viewport";

  const previous = document.createElement("button");
  previous.className = "recent-arrow recent-arrow-prev";
  previous.type = "button";
  previous.textContent = "‹";
  previous.setAttribute("aria-label", "Itens anteriores");

  const next = document.createElement("button");
  next.className = "recent-arrow recent-arrow-next";
  next.type = "button";
  next.textContent = "›";
  next.setAttribute("aria-label", "Próximos itens");

  grid.classList.remove("movie-grid");
  grid.classList.add("recent-track");

  grid.parentNode.insertBefore(carousel, grid);

  carousel.append(previous, viewport, next);
  viewport.appendChild(grid);

  let timer = null;
  let isDragging = false;
  let startX = 0;
  let scrollStart = 0;
  let moved = false;

  function getStep() {
    const card = grid.querySelector(".movie-card");

    if (!card) return 200;

    const styles = getComputedStyle(grid);
    const gap = parseFloat(styles.columnGap) || 20;

    return card.getBoundingClientRect().width + gap;
  }

  function moveNext() {
    const maxScroll =
      viewport.scrollWidth - viewport.clientWidth;

    if (maxScroll <= 5) return;

    if (viewport.scrollLeft >= maxScroll - 10) {
      viewport.scrollTo({
        left: 0,
        behavior: "smooth"
      });
    } else {
      viewport.scrollBy({
        left: getStep(),
        behavior: "smooth"
      });
    }
  }

  function movePrevious() {
    const maxScroll =
      viewport.scrollWidth - viewport.clientWidth;

    if (maxScroll <= 5) return;

    if (viewport.scrollLeft <= 5) {
      viewport.scrollTo({
        left: maxScroll,
        behavior: "smooth"
      });
    } else {
      viewport.scrollBy({
        left: -getStep(),
        behavior: "smooth"
      });
    }
  }

  function stopAutoplay() {
    if (timer) {
      clearInterval(timer);
      timer = null;
    }
  }

  function startAutoplay() {
    stopAutoplay();
    timer = setInterval(moveNext, 3500);
  }

  previous.addEventListener("click", () => {
    movePrevious();
    startAutoplay();
  });

  next.addEventListener("click", () => {
    moveNext();
    startAutoplay();
  });

  carousel.addEventListener("mouseenter", stopAutoplay);
  carousel.addEventListener("mouseleave", startAutoplay);

  carousel.addEventListener("focusin", stopAutoplay);
  carousel.addEventListener("focusout", startAutoplay);

  // ARRASTAR COM O MOUSE
  viewport.addEventListener("pointerdown", event => {
    if (event.pointerType !== "mouse" || event.button !== 0) {
      return;
    }

    isDragging = true;
    moved = false;
    startX = event.clientX;
    scrollStart = viewport.scrollLeft;

    viewport.classList.add("is-dragging");
    viewport.setPointerCapture(event.pointerId);

    stopAutoplay();
  });

  viewport.addEventListener("pointermove", event => {
    if (!isDragging) return;

    const distance = event.clientX - startX;

    if (Math.abs(distance) > 5) {
      moved = true;
    }

    viewport.scrollLeft = scrollStart - distance;
  });

  function finishDragging() {
    if (!isDragging) return;

    isDragging = false;
    viewport.classList.remove("is-dragging");

    if (moved) {
      viewport.dataset.dragged = "true";

      setTimeout(() => {
        delete viewport.dataset.dragged;
      }, 100);
    }

    startAutoplay();
  }

  viewport.addEventListener("pointerup", finishDragging);
  viewport.addEventListener("pointercancel", finishDragging);

  viewport.addEventListener("click", event => {
    if (viewport.dataset.dragged === "true") {
      event.preventDefault();
      event.stopPropagation();
    }
  }, true);

  startAutoplay();
}

// ========================================
// RENDERIZAR SEÇÕES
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

  // FILMES RECENTES
  const recentMovies = catalog.slice(0, 10);

  // CRÍTICAS INDIVIDUAIS RECENTES
  const recentEntries = getRecentReviewEntries(catalog);

  // CARREGAR CARTAZES DOS DOIS CARROSSÉIS
  const allMovies = [
    ...recentMovies,
    ...recentEntries.map(entry => entry.movie)
  ];

  await loadRecentPosters(allMovies);

  // LIMPAR GRIDS
  moviesGrid.innerHTML = "";
  reviewsGrid.innerHTML = "";

  // PRIMEIRO CARROSSEL: FILMES
  if (recentMovies.length > 0) {
    recentMovies.forEach(movie => {
      moviesGrid.appendChild(
        createRecentMovieCard(movie)
      );
    });
  } else {
    moviesGrid.textContent = "Nenhum filme cadastrado ainda.";
  }

  // SEGUNDO CARROSSEL: CRÍTICAS INDIVIDUAIS
  if (recentEntries.length > 0) {
    recentEntries.forEach(entry => {
      reviewsGrid.appendChild(
        createRecentReviewCard(entry)
      );
    });
  } else {
    reviewsGrid.textContent = "Nenhuma crítica cadastrada ainda.";
  }

  setupRecentCarousel(moviesGrid);
  setupRecentCarousel(reviewsGrid);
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
