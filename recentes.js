
/* ========================================
   CRÍTICABRASIL — ADICIONADOS RECENTEMENTE
   Carrosséis automáticos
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
// MONTAR CATÁLOGO COMPLETO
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
// DESCOBRIR FILMES COM CRÍTICAS RECENTES
// ========================================

function getRecentReviewedMovies(catalog) {
  const reviews =
    typeof professionalReviews !== "undefined" &&
    Array.isArray(professionalReviews)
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

  return recent.slice(0, 10);
}

// ========================================
// OBTER CRÍTICAS DO FILME
// ========================================

function getRecentMovieReviews(movie) {
  if (
    typeof getSharedMovieReviews === "function" &&
    typeof professionalReviews !== "undefined"
  ) {
    return getSharedMovieReviews(movie, professionalReviews) || [];
  }

  return [];
}

// ========================================
// OBTER NOTA DO FILME
// ========================================

function getRecentMovieScore(movie) {
  if (typeof getHighlightScore === "function") {
    return getHighlightScore(movie);
  }

  if (
    typeof getSharedMovieScore === "function" &&
    typeof professionalReviews !== "undefined"
  ) {
    return getSharedMovieScore(movie, professionalReviews);
  }

  return null;
}

function getRecentMovieScoreClass(score) {
  if (typeof getHighlightScoreClass === "function") {
    return getHighlightScoreClass(score);
  }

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

  // LINK PARA A PÁGINA DO FILME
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

  // CRÍTICAS CADASTRADAS
  const movieReviews = getRecentMovieReviews(movie);

  // NOTA DO FILME
  const scoreData = getRecentMovieScore(movie);

  if (scoreData && Number.isFinite(Number(scoreData.average))) {
    const score = document.createElement("span");

    score.className =
      `movie-status review-score ${
        getRecentMovieScoreClass(scoreData.average)
      }`;

    score.textContent =
      `${Math.round(scoreData.average)}/100`;

    info.appendChild(score);
  }

  // QUANTIDADE DE CRÍTICAS
  if (movieReviews.length > 0) {
    const count = document.createElement("p");

    count.className = "movie-review-count";
    count.textContent =
      `${movieReviews.length} críticas cadastradas`;

    info.appendChild(count);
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
  previous.setAttribute("aria-label", "Filmes anteriores");

  const next = document.createElement("button");
  next.className = "recent-arrow recent-arrow-next";
  next.type = "button";
  next.textContent = "›";
  next.setAttribute("aria-label", "Próximos filmes");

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

  // PAUSAR AO PASSAR O MOUSE
  carousel.addEventListener("mouseenter", stopAutoplay);
  carousel.addEventListener("mouseleave", startAutoplay);

  // PAUSAR AO USAR O TECLADO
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

  // IMPEDIR CLIQUE ACIDENTAL DEPOIS DO ARRASTE
  viewport.addEventListener("click", event => {
    if (viewport.dataset.dragged === "true") {
      event.preventDefault();
      event.stopPropagation();
    }
  }, true);

  // INICIAR MOVIMENTO AUTOMÁTICO
  startAutoplay();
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

  // FILMES MAIS RECENTES DO CATÁLOGO
  const recentMovies = catalog.slice(0, 10);

  // FILMES COM CRÍTICAS MAIS RECENTES
  const recentReviews = getRecentReviewedMovies(catalog);

  // CARREGAR CARTAZES
  if (typeof loadHighlightPoster === "function") {
    await Promise.all([
      ...recentMovies.map(movie => loadHighlightPoster(movie)),
      ...recentReviews.map(movie => loadHighlightPoster(movie))
    ]);
  }

  // LIMPAR CONTEÚDO ANTERIOR
  moviesGrid.innerHTML = "";
  reviewsGrid.innerHTML = "";

  // RENDERIZAR FILMES
  if (recentMovies.length > 0) {
    recentMovies.forEach(movie => {
      moviesGrid.appendChild(
        createRecentCard(movie, "movies")
      );
    });
  } else {
    moviesGrid.textContent =
      "Nenhum filme cadastrado ainda.";
  }

  // RENDERIZAR CRÍTICAS
  if (recentReviews.length > 0) {
    recentReviews.forEach(movie => {
      reviewsGrid.appendChild(
        createRecentCard(movie, "reviews")
      );
    });
  } else {
    reviewsGrid.textContent =
      "Nenhuma crítica cadastrada ainda.";
  }

  // ATIVAR CARROSSÉIS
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
