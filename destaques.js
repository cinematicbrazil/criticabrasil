
function normalizeHighlightTitle(title) {
  return String(title || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
}

// ========================================
// SISTEMA CENTRAL DE NOTAS
// ========================================

function getHighlightScore(movie) {
  const reviews = typeof professionalReviews !== "undefined"
    ? professionalReviews
    : [];

  if (typeof getSharedMovieScore !== "function") {
    console.error("Sistema central de notas não carregado.");
    return null;
  }

  return getSharedMovieScore(movie, reviews);
}

function getHighlightScoreClass(score) {
  if (typeof getSharedScoreClass === "function") {
    return getSharedScoreClass(score);
  }

  if (score <= 48) return "score-red";
  if (score <= 60) return "score-yellow";
  return "score-green";
}

// ========================================
// SELO IPÊ
// ========================================

function getHighlightIpeSeal(movie) {
  const reviews = typeof professionalReviews !== "undefined"
    ? professionalReviews
    : [];

  if (typeof getIpeSealEligibility !== "function") {
    console.error("Sistema de elegibilidade do Selo Ipê não carregado.");
    return { eligible: false };
  }

  return getIpeSealEligibility(movie, reviews);
}

// ========================================
// CARREGAR CARTAZES
// ========================================

async function loadHighlightPoster(movie) {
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
          normalizeHighlightTitle(item.title) ===
            normalizeHighlightTitle(movie.title) &&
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
// DESTAQUES DA CRÍTICA PROFISSIONAL
// ========================================

async function renderHighlights() {
  const grid = document.getElementById("highlightsGrid");

  if (!grid) return;

  if (typeof movies === "undefined" || !Array.isArray(movies)) {
    console.error("Catálogo de filmes não carregado.");
    return;
  }

  const manualList = typeof manualMovies !== "undefined" &&
    Array.isArray(manualMovies)
      ? manualMovies
      : [];

  const catalog = movies.map(movie => {
    const manual = manualList.find(item =>
      normalizeHighlightTitle(item.title) ===
        normalizeHighlightTitle(movie.title) &&
      Number(item.year) === Number(movie.year)
    );

    const merged = manual
      ? { ...movie, ...manual, isManual: true }
      : { ...movie };

    if (
      normalizeHighlightTitle(merged.title) === "manas"
    ) {
      merged.tmdbId = 1256408;
    }

    return merged;
  });

  // Adicionar filmes cadastrados manualmente.

  manualList.forEach(manual => {
    const exists = catalog.some(movie =>
      normalizeHighlightTitle(movie.title) ===
        normalizeHighlightTitle(manual.title) &&
      Number(movie.year) === Number(manual.year)
    );

    if (!exists) {
      catalog.push({
        ...manual,
        isManual: true
      });
    }
  });

  // ========================================
  // CALCULAR MÉDIAS E RANKING
  // ========================================

  const highlights = catalog
    .map(movie => ({
      ...movie,
      scoreData: getHighlightScore(movie)
    }))
    .filter(movie =>
      movie.scoreData !== null &&
      movie.scoreData.count > 0
    )
    .sort((a, b) => {
      const scoreDifference =
        b.scoreData.average - a.scoreData.average;

      if (scoreDifference !== 0) {
        return scoreDifference;
      }

      return b.scoreData.count - a.scoreData.count;
    })
    .slice(0, 5);

  grid.innerHTML = "";

  if (highlights.length === 0) {
    grid.textContent =
      "Os destaques serão exibidos assim que houver avaliações cadastradas.";

    return;
  }

  // ========================================
  // CARREGAR CARTAZES
  // ========================================

  await Promise.all(
    highlights.map(movie => loadHighlightPoster(movie))
  );

  // ========================================
  // RENDERIZAR CARTÕES
  // ========================================

  grid.innerHTML = "";

  highlights.forEach((movie, index) => {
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

    const rank = document.createElement("span");
    rank.className = "highlight-rank";
    rank.textContent = `${index + 1}º`;

    rank.setAttribute(
      "aria-label",
      `${index + 1}º lugar no ranking`
    );

    poster.appendChild(rank);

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

    // ========================================
    // ADICIONAR SELO IPÊ
    // ========================================

    const ipeSeal = getHighlightIpeSeal(movie);

    if (ipeSeal.eligible) {
      const seal = document.createElement("img");

      seal.src = "selo-ipe.png";
      seal.alt = "Selo Ipê — Excelência da Crítica";
      seal.className = "ipe-seal";
      seal.title = "Selo Ipê — Excelência da Crítica";
      seal.loading = "lazy";

      poster.appendChild(seal);
    }

    // ========================================
    // INFORMAÇÕES
    // ========================================

    const info = document.createElement("div");
    info.className = "movie-info";

    const title = document.createElement("h3");
    title.textContent = movie.title;

    const year = document.createElement("p");
    year.textContent =
      `${movie.year || "Ano não informado"} · ${movie.genre || "Filme brasileiro"}`;

    const score = document.createElement("span");

    score.className =
      `movie-status review-score ${
        getHighlightScoreClass(movie.scoreData.average)
      }`;

    score.textContent =
      `${Math.round(movie.scoreData.average)}/100`;

    const count = document.createElement("p");

    count.className = "movie-review-count";

    count.textContent =
      `${movie.scoreData.count} avaliações`;

    info.append(title, year, score, count);

    card.append(poster, info);

    grid.appendChild(card);
  });
}

// ========================================
// INICIALIZAÇÃO
// ========================================

if (document.readyState === "loading") {
  document.addEventListener(
    "DOMContentLoaded",
    renderHighlights
  );
} else {
  renderHighlights();
}
