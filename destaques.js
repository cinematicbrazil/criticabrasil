
function normalizeHighlightTitle(title) {
  return String(title || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
}

function getHighlightScore(movie) {
  const reviews = typeof professionalReviews !== "undefined"
    ? professionalReviews
    : [];

  const movieReviews = reviews.filter(review =>
    normalizeHighlightTitle(review.movieTitle) ===
      normalizeHighlightTitle(movie.title) &&
    Number(review.movieYear) === Number(movie.year)
  );

  let totalPoints = 0;
  let totalWeight = 0;
  let count = 0;

  movieReviews.forEach(review => {
    let score;
    let maxScore;

    if (review.score !== null && review.score !== undefined) {
      score = Number(review.score);
      maxScore = Number(review.scoreMax) || 100;
    } else if (
      review.editorialScore !== null &&
      review.editorialScore !== undefined
    ) {
      score = Number(review.editorialScore);
      maxScore = Number(review.editorialScoreMax) || 100;
    } else {
      return;
    }

    if (!Number.isFinite(score) || maxScore <= 0) return;

    const weight = Number(review.weight) || 1;

    totalPoints += (score / maxScore) * 100 * weight;
    totalWeight += weight;
    count++;
  });

  if (totalWeight === 0) return null;

  return {
    average: totalPoints / totalWeight,
    count
  };
}

function getHighlightScoreClass(score) {
  if (score <= 48) return "score-red";
  if (score <= 60) return "score-yellow";
  return "score-green";
}

async function renderHighlights() {
  const grid = document.getElementById("highlightsGrid");
  if (!grid) return;

  const manualList = typeof manualMovies !== "undefined"
    ? manualMovies
    : [];

  const catalog = movies.map(movie => {
    const manual = manualList.find(item =>
      normalizeHighlightTitle(item.title) ===
        normalizeHighlightTitle(movie.title) &&
      Number(item.year) === Number(movie.year)
    );

    return manual
      ? { ...movie, ...manual, isManual: true }
      : { ...movie };
  });

  manualList.forEach(manual => {
    const exists = catalog.some(movie =>
      normalizeHighlightTitle(movie.title) ===
        normalizeHighlightTitle(manual.title) &&
      Number(movie.year) === Number(manual.year)
    );

    if (!exists) {
      catalog.push({ ...manual, isManual: true });
    }
  });

  const highlights = catalog
    .map(movie => ({
      ...movie,
      scoreData: getHighlightScore(movie)
    }))
    .filter(movie => movie.scoreData !== null)
    .sort((a, b) =>
      b.scoreData.average - a.scoreData.average
    )
    .slice(0, 5);

  grid.innerHTML = "";

  if (highlights.length === 0) {
    grid.textContent = "Os destaques serão exibidos assim que houver avaliações cadastradas.";
    return;
  }

  await Promise.all(highlights.map(async movie => {
    if (!movie.poster && !movie.poster_url && !movie.isManual) {
      try {
        const response = await fetch(
          `${API_URL}/search?query=${encodeURIComponent(movie.title)}`
        );

        if (response.ok) {
          const data = await response.json();

          const result = (data.results || []).find(item =>
            normalizeHighlightTitle(item.title) ===
              normalizeHighlightTitle(movie.title) &&
            String(item.year) === String(movie.year)
          );

          if (result) {
            movie.poster = result.poster_url;
            movie.tmdbId = result.id;
          }
        }
      } catch (error) {
        console.error(`Erro ao carregar cartaz de ${movie.title}:`, error);
      }
    }
  }));

highlights.forEach((movie, index) => {
    const card = document.createElement("a");
    card.className = "movie-card movie-card-clickable";

    if (movie.isManual) {
      card.href = `filme.html?manual=${encodeURIComponent(movie.id || movie.manualId || "")}`;
    } else if (movie.tmdbId) {
      card.href = `filme.html?id=${movie.tmdbId}`;
    } else {
      card.href = "catalogo.html";
    }

    const poster = document.createElement("div");
poster.className = "movie-poster";

const rank = document.createElement("span");
rank.className = "highlight-rank";
rank.textContent = `${index + 1}º`;
rank.setAttribute("aria-label", `${index + 1}º lugar no ranking`);

poster.appendChild(rank);

const posterUrl = movie.poster || movie.poster_url;

    if (posterUrl) {
      const image = document.createElement("img");
      image.src = posterUrl;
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

    const score = document.createElement("span");
    score.className =
      `movie-status review-score ${getHighlightScoreClass(movie.scoreData.average)}`;
    score.textContent = `${Math.round(movie.scoreData.average)}/100`;

    const count = document.createElement("p");
    count.className = "movie-review-count";
    count.textContent = `${movie.scoreData.count} avaliações`;

    info.append(title, year, score, count);
    card.append(poster, info);
    grid.appendChild(card);
  });
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", renderHighlights);
} else {
  renderHighlights();
}
