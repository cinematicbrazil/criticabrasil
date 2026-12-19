
document.addEventListener("DOMContentLoaded", async () => {
  // Acessa as variáveis globais declaradas nos outros arquivos.
  const reviews =
    typeof professionalReviews !== "undefined"
      ? professionalReviews
      : [];

  const allMovies =
    typeof catalog !== "undefined" && Array.isArray(catalog)
      ? catalog
      : typeof movies !== "undefined" && Array.isArray(movies)
        ? movies
        : [];

  const api =
    typeof API_URL !== "undefined"
      ? API_URL
      : "";

  function normalize(value) {
    return String(value || "")
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase()
      .replace(/[^a-z0-9]/g, "");
  }

  function getMovieScore(movie) {
    if (typeof getSharedMovieScore !== "function") return null;

    const result = getSharedMovieScore(movie, reviews);

    return result && Number.isFinite(result.average)
      ? result.average
      : null;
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
      review.site ||
      ""
    ).trim();
  }

  function setText(id, value) {
    const element = document.getElementById(id);
    if (element) element.textContent = value;
  }

  function formatScore(value) {
    return value.toFixed(1).replace(".", ",");
  }

  function renderTable(containerId, headers, rows) {
    const container = document.getElementById(containerId);
    if (!container) return;

    if (!rows.length) {
      container.textContent = "Nenhum dado disponível.";
      return;
    }

    const wrapper = document.createElement("div");
    wrapper.className = "stats-table-wrapper";

    const table = document.createElement("table");
    table.className = "stats-table";

    const thead = document.createElement("thead");
    const headerRow = document.createElement("tr");

    headers.forEach(header => {
      const th = document.createElement("th");
      th.textContent = header;
      headerRow.appendChild(th);
    });

    thead.appendChild(headerRow);
    table.appendChild(thead);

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

    table.appendChild(tbody);
    wrapper.appendChild(table);
    container.replaceChildren(wrapper);
  }

  // Filmes com avaliações válidas.
  const evaluatedMovies = allMovies
    .map(movie => ({
      movie,
      score: getMovieScore(movie),
      reviewCount: getReviewCount(movie)
    }))
    .filter(item => item.score !== null);

  // Publicações.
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

  // Indicadores gerais.
  const averageGeneral = evaluatedMovies.length
    ? evaluatedMovies.reduce((sum, item) => sum + item.score, 0) /
      evaluatedMovies.length
    : null;

  setText("total-filmes", allMovies.length);
  setText("total-criticas", reviews.length);
  setText("total-publicacoes", Object.keys(publicationCounts).length);
  setText(
    "media-geral",
    averageGeneral === null ? "—" : formatScore(averageGeneral)
  );

  // Ranking de filmes.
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

  // Ranking de publicações.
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

  // Os rankings de profissionais serão preenchidos
  // após a validação da nacionalidade dos nomes.
  [
    "ranking-atores",
    "ranking-atrizes",
    "ranking-diretores",
    "ranking-diretoras"
  ].forEach(id => {
    const element = document.getElementById(id);

    if (element) {
      element.textContent =
        "Ranking aguardando a validação dos profissionais brasileiros.";
    }
  });

  // Busca os créditos dos filmes no TMDB.
  async function loadCredits(movie) {
    if (!api) return null;

    try {
      let tmdbId = movie.tmdbId;

      // Resolve o ID quando o catálogo ainda não o possui.
      if (!tmdbId) {
        const searchResponse = await fetch(
          `${api}/search?query=${encodeURIComponent(movie.title)}`
        );

        if (!searchResponse.ok) return null;

        const searchData = await searchResponse.json();
        const results = searchData.results || [];

        const movieYear = Number(
          movie.year || movie.release_date?.slice(0, 4)
        );

        const match = results.find(result =>
          normalize(result.title) === normalize(movie.title) &&
          (!movieYear || Number(result.year) === movieYear)
        );

        if (!match) return null;
        tmdbId = match.id;
      }

      const response = await fetch(`${api}/movie/${tmdbId}`);
      if (!response.ok) return null;

      const data = await response.json();

      return {
        title: movie.title,
        year: movie.year,
        cast: data.cast || [],
        directors: data.directors || (
          data.director ? [data.director] : []
        )
      };

    } catch (error) {
      console.warn("Falha ao consultar créditos:", movie.title);
      return null;
    }
  }

  // Limita as consultas simultâneas para evitar sobrecarga.
  const credits = [];

  for (let i = 0; i < allMovies.length; i += 4) {
    const batch = allMovies.slice(i, i + 4);

    const results = await Promise.all(
      batch.map(loadCredits)
    );

    credits.push(...results.filter(Boolean));
  }

  window.criticabrasilStatistics = {
    evaluatedMovies,
    movieCredits: credits,
    reviews,
    publicationCounts
  };

  console.log("CríticaBrasil — estatísticas carregadas:", {
    filmes: allMovies.length,
    filmesAvaliados: evaluatedMovies.length,
    criticas: reviews.length,
    publicacoes: Object.keys(publicationCounts).length,
    filmesComCreditos: credits.length
  });
});
