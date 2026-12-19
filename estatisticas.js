
document.addEventListener("DOMContentLoaded", async () => {
  const reviews = Array.isArray(window.professionalReviews)
    ? window.professionalReviews
    : [];

  const manualList = Array.isArray(window.manualMovies)
    ? window.manualMovies
    : [];

  const catalogList = Array.isArray(window.catalog)
    ? window.catalog
    : [];

  const allMovies = [...catalogList];

  function normalize(value) {
    return String(value || "")
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase()
      .replace(/[^a-z0-9]/g, "");
  }

  function uniqueBy(items, keyFunction) {
    const seen = new Set();

    return items.filter(item => {
      const key = keyFunction(item);
      if (!key || seen.has(key)) return false;
      seen.add(key);
      return true;
    });
  }

  function getMovieScore(movie) {
    if (typeof getSharedMovieScore !== "function") return null;

    const result = getSharedMovieScore(movie, reviews);

    if (!result || !Number.isFinite(result.average)) return null;

    return result.average;
  }

  function getReviewCount(movie) {
    if (typeof getSharedMovieReviews !== "function") return 0;

    return getSharedMovieReviews(movie, reviews).length;
  }

  function getPublicationName(review) {
    return String(
      review.publication ||
      review.source ||
      review.outlet ||
      review.website ||
      ""
    ).trim();
  }

  function renderTable(containerId, headers, rows) {
    const container = document.getElementById(containerId);

    if (!container) return;

    if (!rows.length) {
      container.innerHTML =
        '<div class="stats-empty">Nenhum dado disponível para este ranking.</div>';
      return;
    }

    const table = document.createElement("div");
    table.className = "stats-table-wrapper";

    const tableElement = document.createElement("table");
    tableElement.className = "stats-table";

    const thead = document.createElement("thead");
    const headerRow = document.createElement("tr");

    headers.forEach(header => {
      const th = document.createElement("th");
      th.textContent = header;
      headerRow.appendChild(th);
    });

    thead.appendChild(headerRow);
    tableElement.appendChild(thead);

    const tbody = document.createElement("tbody");

    rows.forEach(row => {
      const tr = document.createElement("tr");

      row.forEach(value => {
        const td = document.createElement("td");
        td.textContent = value;
        tr.appendChild(td);
      });

      tbody.appendChild(tr);
    });

    tableElement.appendChild(tbody);
    table.appendChild(tableElement);

    container.replaceChildren(table);
  }

  function formatScore(value) {
    return value.toFixed(1).replace(".", ",");
  }

  function setText(id, value) {
    const element = document.getElementById(id);
    if (element) element.textContent = value;
  }

  const evaluatedMovies = allMovies
    .map(movie => ({
      movie,
      score: getMovieScore(movie),
      reviewCount: getReviewCount(movie)
    }))
    .filter(item => item.score !== null);

  const publicationNames = uniqueBy(
    reviews.map(getPublicationName).filter(Boolean),
    normalize
  );

  const averageGeneral = evaluatedMovies.length
    ? evaluatedMovies.reduce((sum, item) => sum + item.score, 0) /
      evaluatedMovies.length
    : null;

  setText("total-filmes", allMovies.length);
  setText("total-criticas", reviews.length);
  setText("total-publicacoes", publicationNames.length);
  setText(
    "media-geral",
    averageGeneral === null ? "—" : formatScore(averageGeneral)
  );

  const bestMovies = [...evaluatedMovies]
    .sort((a, b) => b.score - a.score)
    .slice(0, 20);

  renderTable(
    "ranking-filmes",
    ["Posição", "Filme", "Ano", "Média", "Críticas"],
    bestMovies.map((item, index) => [
      index + 1,
      item.movie.title || "Título não disponível",
      item.movie.year || "—",
      formatScore(item.score),
      item.reviewCount
    ])
  );

  // Os rankings de profissionais serão preenchidos
  // após a validação dos nomes e da nacionalidade.
  [
    "ranking-atores",
    "ranking-atrizes",
    "ranking-diretores",
    "ranking-diretoras"
  ].forEach(id => {
    const container = document.getElementById(id);
    if (container) {
      container.innerHTML =
        '<div class="stats-empty">Ranking aguardando a validação dos profissionais brasileiros.</div>';
    }
  });

  const publicationCounts = {};

  reviews.forEach(review => {
    const name = getPublicationName(review);
    if (!name) return;

    const key = normalize(name);

    if (!publicationCounts[key]) {
      publicationCounts[key] = {
        name,
        count: 0
      };
    }

    publicationCounts[key].count++;
  });

  const topPublications = Object.values(publicationCounts)
    .sort((a, b) => b.count - a.count)
    .slice(0, 20);

  renderTable(
    "ranking-publicacoes",
    ["Posição", "Publicação", "Críticas"],
    topPublications.map((item, index) => [
      index + 1,
      item.name,
      item.count
    ])
  );

  // Recupera os créditos do TMDB para uso na próxima etapa.
  const movieCredits = [];

  if (typeof API_URL === "string") {
    for (const movie of allMovies) {
      if (!movie.tmdbId) continue;

      try {
        const response = await fetch(
          `${API_URL}/movie/${movie.tmdbId}`
        );

        if (!response.ok) continue;

        const data = await response.json();

        movieCredits.push({
          movie,
          cast: data.cast || [],
          directors: data.directors || (
            data.director ? [data.director] : []
          )
        });
      } catch (error) {
        console.warn("Não foi possível obter créditos:", movie.title);
      }
    }
  }

  window.criticabrasilStatistics = {
    evaluatedMovies,
    movieCredits,
    reviews,
    publicationCounts
  };
});
