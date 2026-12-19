
const API_URL = "https://criticabrasil-api.criticabrasilcb.workers.dev";

// ========================================
// CATÁLOGO DE FILMES
// ========================================

const movies = [
  { title: "Ainda Estou Aqui", year: 2024, genre: "Drama", director: "Walter Salles" },
  { title: "O Agente Secreto", year: 2025, genre: "Drama / Suspense", director: "Kleber Mendonça Filho" },
  { title: "Marte Um", year: 2022, genre: "Drama", director: "Gabriel Martins" },
  { title: "Pedágio", year: 2023, genre: "Drama", director: "Carolina Markowicz" },
  { title: "Retrato de um Certo Oriente", year: 2024, genre: "Drama", director: "Marcelo Gomes" },
  { title: "Motel Destino", year: 2024, genre: "Suspense", director: "Karim Aïnouz" },
  { title: "Que Horas Ela Volta?", year: 2015, genre: "Drama", director: "Anna Muylaert" },
  { title: "Aquarius", year: 2016, genre: "Drama", director: "Kleber Mendonça Filho" },
  { title: "Boi Neon", year: 2016, genre: "Drama", director: "Gabriel Mascaro" },
  { title: "Elis", year: 2016, genre: "Drama / Musical", director: "Hugo Prata" },
  { title: "Nise - O Coração da Loucura", year: 2016, genre: "Drama", director: "Roberto Berliner" },
  { title: "Como Nossos Pais", year: 2017, genre: "Drama", director: "Laís Bodanzky" },
  { title: "O Roubo da Taça", year: 2016, genre: "Comédia", director: "Caito Ortiz" },
  { title: "Minha Melhor Amiga", year: 2026, genre: "Comédia", director: "Susana Garcia" },
  { title: "Minha Mãe é uma Peça 2", year: 2016, genre: "Comédia", director: "César Rodrigues" },
  { title: "Os Dez Mandamentos - O Filme", year: 2016, genre: "Drama", director: "Alexandre Avancini" },
  { title: "Tô Ryca!", year: 2016, genre: "Comédia", director: "Pedro Antônio" },
  { title: "Fala Sério, Mãe!", year: 2017, genre: "Comédia", director: "Pedro Vasconcelos" },
  { title: "Minha Vida em Marte", year: 2018, genre: "Comédia", director: "Susana Garcia" },
  { title: "Nada a Perder", year: 2018, genre: "Drama", director: "Alexandre Avancini" },
  { title: "As Boas Maneiras", year: 2018, genre: "Fantasia / Terror", director: "Juliana Rojas e Marco Dutra" },
  { title: "Arábia", year: 2018, genre: "Drama", director: "Affonso Uchôa e João Dumans" },
  { title: "O Animal Cordial", year: 2018, genre: "Terror / Suspense", director: "Gabriela Amaral Almeida" },
  { title: "Tungstênio", year: 2018, genre: "Drama", director: "Heitor Dhalia" },
  { title: "Temporada", year: 2019, genre: "Drama", director: "André Novais Oliveira" },
  { title: "Divino Amor", year: 2019, genre: "Drama / Ficção científica", director: "Gabriel Mascaro" },
  { title: "A Vida Invisível", year: 2019, genre: "Drama", director: "Karim Aïnouz" },
  { title: "Bacurau", year: 2019, genre: "Faroeste / Suspense", director: "Kleber Mendonça Filho e Juliano Dornelles" },
  { title: "Minha Mãe é uma Peça 3", year: 2019, genre: "Comédia", director: "Susana Garcia" },
  { title: "Nada a Perder 2", year: 2019, genre: "Drama", director: "Alexandre Avancini" },
  { title: "Divaldo - O Mensageiro da Paz", year: 2019, genre: "Drama", director: "Clovis Mello" },
  { title: "Os Farofeiros 3",  year: 2026,  genre: "Comédia", director: "Roberto Santucci" },
  { title: "Pacarrete", year: 2020, genre: "Drama", director: "Allan Deberton" },
  { title: "A Febre", year: 2020, genre: "Drama", director: "Maya Da-Rin" },
  { title: "A Sombra do Pai", year: 2019, genre: "Drama / Terror", director: "Gabriela Amaral Almeida" },
  { title: "Marighella", year: 2021, genre: "Drama / Ação", director: "Wagner Moura" },
  { title: "Turma da Mônica: Lições", year: 2021, genre: "Aventura / Família", director: "Daniel Rezende" },
  { title: "Medida Provisória", year: 2022, genre: "Drama / Ficção científica", director: "Lázaro Ramos" },
  { title: "Eduardo e Mônica", year: 2022, genre: "Romance", director: "René Sampaio" },
  { title: "Alemão 2", year: 2022, genre: "Ação / Suspense", director: "José Eduardo Belmonte" },
  { title: "Mato Seco em Chamas", year: 2023, genre: "Drama", director: "Adirley Queirós e Joana Pimenta" },
  { title: "Tô Ryca! 2", year: 2022, genre: "Comédia", director: "Pedro Antônio" },
  { title: "Carvão", year: 2022, genre: "Drama", director: "Carolina Markowicz" },
  { title: "Minha Irmã e Eu", year: 2023, genre: "Comédia", director: "Susana Garcia" },
  { title: "O Auto da Compadecida 2", year: 2024, genre: "Comédia / Aventura", director: "Guel Arraes e Flávia Lacerda" },
  { title: "Nosso Lar 2 - Os Mensageiros", year: 2024, genre: "Drama / Fantasia", director: "Wagner de Assis" },
  { title: "Os Farofeiros 2", year: 2024, genre: "Comédia", director: "Roberto Santucci" },
  { title: "Manas", year: 2025, genre: "Drama", director: "Mariana Brennand" },
  { title: "Feito Pipa", year: 2026, genre: "Drama", director: "Allan Deberton" },
  { title: "Homem com H", year: 2025, genre: "Drama / Musical", director: "Esmir Filho" },
  { title: "Vitória", year: 2025, genre: "Drama", director: "Andrucha Waddington" },
  { title: "Elis & Tom, Só Tinha de Ser com Você", year: 2023, genre: "Documentário", director: "Roberto de Oliveira e Jom Tob Azulay" },
  { title: "Luiz Gonzaga - Légua Tirana", year: 2025, genre: "Drama", director: "Diogo Fontes e Marcos Carvalho" }
];

// ========================================
// ELEMENTOS DA PÁGINA
// ========================================

const grid = document.getElementById("movieGrid");
const search = document.getElementById("searchInput");
const genreFilter = document.getElementById("genreFilter");
const yearFilter = document.getElementById("yearFilter");

// ========================================
// INTEGRAÇÃO DOS FILMES MANUAIS
// ========================================

const manualList = typeof manualMovies !== "undefined"
  ? manualMovies
  : [];

let catalog = movies.map(movie => {
  const manual = manualList.find(item =>
    item.title.toLocaleLowerCase("pt-BR") ===
      movie.title.toLocaleLowerCase("pt-BR") &&
    Number(item.year) === Number(movie.year)
  );

  if (manual) {
    return {
      ...movie,
      ...manual,
      isManual: true,
      manualId: manual.id
    };
  }

  return { ...movie };
});

// Inclui eventuais filmes manuais que ainda não estejam no catálogo principal.
manualList.forEach(manual => {
  const alreadyExists = catalog.some(movie =>
    movie.title.toLocaleLowerCase("pt-BR") ===
      manual.title.toLocaleLowerCase("pt-BR") &&
    Number(movie.year) === Number(manual.year)
  );

  if (!alreadyExists) {
    catalog.push({
      ...manual,
      isManual: true,
      manualId: manual.id
    });
  }
});

// ========================================
// CALCULAR NOTAS DO CRÍTICABRASIL
// ========================================

function normalizeTitle(title) {
  return String(title || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
}

function getCatalogScore(movie) {
  const reviews = typeof professionalReviews !== "undefined"
    ? professionalReviews
    : [];

  const movieReviews = reviews.filter(review =>
    normalizeTitle(review.movieTitle) === normalizeTitle(movie.title) &&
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

    const normalizedScore = (score / maxScore) * 100;
    const weight = Number(review.weight) || 1;

    totalPoints += normalizedScore * weight;
    totalWeight += weight;
    count++;
  });

  if (totalWeight === 0) return null;

  return {
    average: totalPoints / totalWeight,
    count
  };
}

// ========================================
// CLASSES DE NOTAS
// ========================================

function getCatalogScoreClass(score) {
  if (score <= 48) return "score-red";
  if (score <= 60) return "score-yellow";
  return "score-green";
}

// ========================================
// PREENCHER FILTROS
// ========================================

function populateFilters() {
  if (genreFilter) {
    const genres = [...new Set(
      catalog.flatMap(movie =>
        movie.genre.split("/").map(genre => genre.trim())
      )
    )].sort((a, b) => a.localeCompare(b, "pt-BR"));

    genres.forEach(genre => {
      const option = document.createElement("option");
      option.value = genre;
      option.textContent = genre;
      genreFilter.appendChild(option);
    });
  }

  if (yearFilter) {
    const years = [...new Set(
      catalog.map(movie => movie.year)
    )].sort((a, b) => b - a);

    years.forEach(year => {
      const option = document.createElement("option");
      option.value = String(year);
      option.textContent = year;
      yearFilter.appendChild(option);
    });
  }
}

// ========================================
// BUSCAR DADOS NO TMDB
// ========================================

async function loadMovieData() {
  await Promise.all(
    catalog.map(async movie => {

      // Filmes manuais não precisam consultar o TMDB.
      if (movie.isManual) return;

      try {
        const response = await fetch(
          `${API_URL}/search?query=${encodeURIComponent(movie.title)}`
        );

        if (!response.ok) {
          console.error(`Erro ao consultar ${movie.title}`);
          return;
        }

        const data = await response.json();

        const result = (data.results || []).find(item =>
          item.title?.toLocaleLowerCase("pt-BR") ===
            movie.title.toLocaleLowerCase("pt-BR") &&
          String(item.year) === String(movie.year)
        );

        if (result) {
          movie.poster = result.poster_url;
          movie.overview = result.overview;
          movie.tmdbId = result.id;
        }

      } catch (error) {
        console.error(`Erro ao carregar ${movie.title}:`, error);
      }
    })
  );

  renderMovies(getFilteredMovies());
}

// ========================================
// BUSCA E FILTROS COMBINADOS
// ========================================

function getFilteredMovies() {
  const query = search
    ? search.value.trim().toLocaleLowerCase("pt-BR")
    : "";

  const selectedGenre = genreFilter ? genreFilter.value : "";
  const selectedYear = yearFilter ? yearFilter.value : "";

  return catalog
    .filter(movie => {
      const matchesSearch =
        movie.title.toLocaleLowerCase("pt-BR").includes(query) ||
        movie.director.toLocaleLowerCase("pt-BR").includes(query) ||
        String(movie.year).includes(query);

      const genres = movie.genre
        .split("/")
        .map(genre => genre.trim());

      const matchesGenre =
        !selectedGenre || genres.includes(selectedGenre);

      const matchesYear =
        !selectedYear || String(movie.year) === selectedYear;

      return matchesSearch && matchesGenre && matchesYear;
    })
    .sort((a, b) =>
      a.title.localeCompare(b.title, "pt-BR", {
        sensitivity: "base"
      })
    );
}

// ========================================
// CRIAR CARTÕES DOS FILMES
// ========================================

function renderMovies(items) {
  if (!grid) return;

  grid.innerHTML = "";

  if (items.length === 0) {
    grid.textContent = "Nenhum filme encontrado.";
    return;
  }

  items.forEach(movie => {
    const isClickable = Boolean(movie.tmdbId || movie.isManual);

    const card = document.createElement(
      isClickable ? "a" : "article"
    );

    card.className = "movie-card";

    if (isClickable) {
      card.href = movie.isManual
        ? `filme.html?manual=${encodeURIComponent(movie.manualId)}`
        : `filme.html?id=${movie.tmdbId}`;

      card.classList.add("movie-card-clickable");

      card.setAttribute(
        "aria-label",
        `Ver informações de ${movie.title}`
      );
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
      poster.textContent = movie.title;
    }

    const info = document.createElement("div");
    info.className = "movie-info";

    const title = document.createElement("h3");
    title.textContent = movie.title;

    const year = document.createElement("p");
    year.textContent = `${movie.year} · ${movie.genre}`;

    const director = document.createElement("p");
    director.textContent = `Direção: ${movie.director}`;

    const scoreData = getCatalogScore(movie);

    if (scoreData) {
      const status = document.createElement("span");
      status.className = `movie-status review-score ${getCatalogScoreClass(scoreData.average)}`;
      status.textContent = `${Math.round(scoreData.average)}/100`;

      status.setAttribute(
        "aria-label",
        `Nota CríticaBrasil: ${Math.round(scoreData.average)} de 100`
      );

      const count = document.createElement("p");
      count.className = "movie-review-count";
      count.textContent = `${scoreData.count} avaliações`;

      info.append(title, year, director, status, count);
    } else {
      const status = document.createElement("span");
      status.className = "movie-status";
      status.textContent = "Aguardando avaliações";

      info.append(title, year, director, status);
    }

    card.append(poster, info);
    grid.appendChild(card);
  });
}

// ========================================
// EVENTOS DOS FILTROS E DA BUSCA
// ========================================

if (search) {
  search.addEventListener("input", () => {
    renderMovies(getFilteredMovies());
  });
}

if (genreFilter) {
  genreFilter.addEventListener("change", () => {
    renderMovies(getFilteredMovies());
  });
}

if (yearFilter) {
  yearFilter.addEventListener("change", () => {
    renderMovies(getFilteredMovies());
  });
}

// ========================================
// INICIALIZAÇÃO
// ========================================

if (grid) {
  populateFilters();
  renderMovies(getFilteredMovies());
  loadMovieData();
}
