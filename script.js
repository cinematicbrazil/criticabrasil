
const API_URL = "https://criticabrasil-api.criticabrasilcb.workers.dev";

// ========================================
// CATÁLOGO DE FILMES
// ========================================

const movies = [
  { title: "Ainda Estou Aqui", year: 2024, genre: "Drama", director: "Walter Salles" },
  { title: "Tia Virgínia", year: 2023, genre: "Drama", director: "Fabio Meira" },
  { title: "Se eu Fosse Vivo... Vivia", year: 2026, genre: "Drama", director: "André Novais Oliveira" },
  { title: "Talismã", year: 2026, genre: "Comédia / Drama", director: "Thaís Fujinaga" },
  { title: "Velhos Bandidos", year: 2026, genre: "Comédia / Ação", director: " Cláudio Torres" },
  { title: "A Margem do Rio", year: 2026, genre: "Drama/ Suspense/ Romance", director: "Enock Carvalho e Matheus Farias"},
  { title: "As Dez Vantagens de Morrer Depois de Você", year: 2026, genre: "Drama", director: "Diego freitas" },
  { title: "Ato Noturno", year: 2026, genre: "Drama / Thriller", director: "Filipe Matzembacher e  Marcio Reolon" },
  { title: "Loucas pra Casar", year: 2015, genre: "Comédia", director: "Roberto Santucci" },
  { title: "Dona Lurdes: O Filme", year: 2024, genre: "Comédia / Drama", director: "Cristiano Marques" },
  { title: "Perrengue Fashion", year: 2025, genre: "Comédia / Aventura", director: "Flávia Lacerda" },
  { title: "O Shaolin do Sertão", year: 2016, genre: "Comédia", director: "Halder Gomes" },
  { title: "Pecadora", year: 2026, genre: "Drama Erótico / Romance", director: "Dainara Toffoli" },
  { title: "Bem-Vinda a Quixeramobim", year: 2022, genre: "Comédia", director: "Halder Gomes" },
  { title: "Bingo: O Rei das Manhãs", year: 2017, genre: "Comédia / Drama", director: "Daniel Rezende" },
  { title: "Verão da Lata", year: 2026, genre: "Comédia / Crime", director: "Santiago Dellape" },
  { title: "Yellow Cake", year: 2026, genre: "Ficção Científica / Drama / Comédia", director: "Tiago Melo" },
  { title: "Marido de Aluguel", year: 2026, genre: "Comédia", director: "Paulo Fontenelle" },
  { title: "Precisamos Falar", year: 2026, genre: "Drama / Mistério", director: "Rebeca Diniz e Pedro Waddington" },
  { title: "Barba Ensopada de Sangue", year: 2026, genre: "Thriller", director: "Aly Muritiba" },
  { title: "Antártida", year: 2026, genre: "Crime / Drama / Mistério", director: "Bruno Safadi" },
  { title: "A Sogra Perfeita 2", year: 2025, genre: "Comédia", director: "Bianca Paranhos e Cris D'Amato" },
  { title: "Fogaréu", year: 2026, genre: "Drama", director: "Flávia Neves" },
  { title: "O Agente Secreto", year: 2025, genre: "Drama / Suspense", director: "Kleber Mendonça Filho" },
  { title: "Marte Um", year: 2022, genre: "Drama", director: "Gabriel Martins" },
  { title: "Pedágio", year: 2023, genre: "Drama", director: "Carolina Markowicz" },
  { title: "Se Eu Fosse Você 3", year: 2026, genre: "Comédia", director: "Anita Barbosa" },
  { title: "Retrato de um Certo Oriente", year: 2024, genre: "Drama", director: "Marcelo Gomes" },
  { title: "Motel Destino", year: 2024, genre: "Suspense", director: "Karim Aïnouz" },
  { title: "Que Horas Ela Volta?", year: 2015, genre: "Drama", director: "Anna Muylaert" },
  { title: "Aquarius", year: 2016, genre: "Drama", director: "Kleber Mendonça Filho" },
  { title: "Boi Neon", year: 2016, genre: "Drama", director: "Gabriel Mascaro" },
  { title: "Elis", year: 2016, genre: "Drama / Musical", director: "Hugo Prata" },
  { title: "O Último Azul", year: 2025, genre: "Drama", director: "Gabriel Mascaro" },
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
  { title: "Divino Amor", year: 2019, genre: "Drama / Ficção Científica", director: "Gabriel Mascaro" },
  { title: "A Vida Invisível", year: 2019, genre: "Drama", director: "Karim Aïnouz" },
  { title: "Bacurau", year: 2019, genre: "Faroeste / Suspense", director: "Kleber Mendonça Filho e Juliano Dornelles" },
  { title: "Minha Mãe é uma Peça 3", year: 2019, genre: "Comédia", director: "Susana Garcia" },
  { title: "Nada a Perder 2", year: 2019, genre: "Drama", director: "Alexandre Avancini" },
  { title: "Divaldo - O Mensageiro da Paz", year: 2019, genre: "Drama", director: "Clovis Mello" },
  { title: "Os Farofeiros 3", year: 2026, genre: "Comédia", director: "Roberto Santucci" },
  { title: "Pacarrete", year: 2019, genre: "Drama", director: "Allan Deberton" },
  { title: "A Febre", year: 2020, genre: "Drama", director: "Maya Da-Rin" },
  { title: "A Sombra do Pai", year: 2019, genre: "Drama / Terror", director: "Gabriela Amaral Almeida" },
  { title: "Marighella", year: 2021, genre: "Drama / Ação", director: "Wagner Moura" },
  { title: "Turma da Mônica: Lições", year: 2021, genre: "Aventura / Família", director: "Daniel Rezende" },
  { title: "Medida Provisória", year: 2022, genre: "Drama / Ficção Científica", director: "Lázaro Ramos" },
  { title: "Eduardo e Mônica", year: 2022, genre: "Romance", director: "René Sampaio" },
  { title: "Alemão 2", year: 2022, genre: "Ação / Suspense", director: "José Eduardo Belmonte" },
  { title: "Mato Seco em Chamas", year: 2023, genre: "Drama", director: "Adirley Queirós e Joana Pimenta" },
  { title: "Tô Ryca! 2", year: 2022, genre: "Comédia", director: "Pedro Antônio" },
  { title: "Carvão", year: 2022, genre: "Drama", director: "Carolina Markowicz" },
  { title: "Minha Irmã e Eu", year: 2023, genre: "Comédia", director: "Susana Garcia" },
  { title: "O Auto da Compadecida 2", year: 2024, genre: "Comédia / Aventura", director: "Guel Arraes e Flávia Lacerda" },
  { title: "Nosso Lar 2 - Os Mensageiros", year: 2024, genre: "Drama / Fantasia", director: "Wagner de Assis" },
  { title: "Os Farofeiros", year: 2018, genre: "Comédia", director: "Roberto Santucci" },
  { title: "Os Farofeiros 2", year: 2024, genre: "Comédia", director: "Roberto Santucci" },
  { title: "Vicentina Pede Desculpas", year: 2026, genre: "Drama", director: "Gabriel Martins" },
  { title: "Manas", year: 2025, genre: "Drama", director: "Mariana Brennand", tmdbId: 1256408 },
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
    String(item.title || "").toLocaleLowerCase("pt-BR") ===
      String(movie.title || "").toLocaleLowerCase("pt-BR") &&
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

manualList.forEach(manual => {
  const alreadyExists = catalog.some(movie =>
    String(movie.title || "").toLocaleLowerCase("pt-BR") ===
      String(manual.title || "").toLocaleLowerCase("pt-BR") &&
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
// CALCULAR NOTAS — SISTEMA CENTRAL
// ========================================

function getCatalogScore(movie) {
  const reviews = typeof professionalReviews !== "undefined"
    ? professionalReviews
    : [];

  return getSharedMovieScore(movie, reviews);
}

// ========================================
// CLASSES DE NOTAS
// ========================================

function getCatalogScoreClass(score) {
  return getSharedScoreClass(score);
}

// ========================================
// VERIFICAR SELO IPÊ
// ========================================

function getCatalogIpeSeal(movie) {
  const reviews = typeof professionalReviews !== "undefined"
    ? professionalReviews
    : [];

  if (typeof getIpeSealEligibility !== "function") {
    return { eligible: false };
  }

  return getIpeSealEligibility(movie, reviews);
}

// ========================================
// PREENCHER FILTROS
// ========================================

function populateFilters() {
  if (genreFilter) {
    const genres = [...new Set(
      catalog.flatMap(movie =>
        String(movie.genre || "")
          .split("/")
          .map(genre => genre.trim())
          .filter(Boolean)
      )
    )].sort((a, b) => a.localeCompare(b, "pt-BR"));

    genreFilter.innerHTML = '<option value="">Todos os gêneros</option>';

    genres.forEach(genre => {
      const option = document.createElement("option");
      option.value = genre;
      option.textContent = genre;
      genreFilter.appendChild(option);
    });
  }

  if (yearFilter) {
    const years = [...new Set(
      catalog.map(movie => Number(movie.year)).filter(Boolean)
    )].sort((a, b) => b - a);

    yearFilter.innerHTML = '<option value="">Todos os anos</option>';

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
      if (movie.isManual) return;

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
              movie.poster ||
              null;

            movie.overview = data.overview || movie.overview;
          }

          return;
        }

        const response = await fetch(
          `${API_URL}/search?query=${encodeURIComponent(movie.title)}`
        );

        if (!response.ok) {
          console.error(`Erro ao consultar ${movie.title}`);
          return;
        }

        const data = await response.json();

        const result = (data.results || []).find(item =>
          String(item.title || "").toLocaleLowerCase("pt-BR") ===
            String(movie.title || "").toLocaleLowerCase("pt-BR") &&
          String(item.year) === String(movie.year)
        );

        if (result) {
          movie.poster =
            result.poster_url ||
            result.poster ||
            null;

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
      const title = String(movie.title || "");
      const director = String(movie.director || "");
      const year = String(movie.year || "");
      const genre = String(movie.genre || "");

      const matchesSearch =
        title.toLocaleLowerCase("pt-BR").includes(query) ||
        director.toLocaleLowerCase("pt-BR").includes(query) ||
        year.includes(query);

      const genres = genre
        .split("/")
        .map(item => item.trim());

      const matchesGenre =
        !selectedGenre || genres.includes(selectedGenre);

      const matchesYear =
        !selectedYear || year === selectedYear;

      return matchesSearch && matchesGenre && matchesYear;
    })
    .sort((a, b) =>
      String(a.title || "").localeCompare(
        String(b.title || ""),
        "pt-BR",
        { sensitivity: "base" }
      )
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

    // ========================================
    // CARTAZ
    // ========================================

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

    // ========================================
    // SELO IPÊ AUTOMÁTICO
    // ========================================

    const ipeSeal = getCatalogIpeSeal(movie);

    if (ipeSeal.eligible) {
      poster.classList.add("has-ipe-seal");

      const seal = document.createElement("img");
      seal.src = "selo-ipe.png";
      seal.alt = "Selo Ipê — Excelência da Crítica";
      seal.className = "ipe-seal";
      seal.title = "Selo Ipê — Excelência da Crítica";
      seal.loading = "lazy";

      poster.appendChild(seal);
    }

    // ========================================
    // INFORMAÇÕES DO FILME
    // ========================================

    const info = document.createElement("div");
    info.className = "movie-info";

    const title = document.createElement("h3");
    title.textContent = movie.title;

    const year = document.createElement("p");
    year.textContent = `${movie.year} · ${movie.genre || "Gênero não informado"}`;

    const director = document.createElement("p");
    director.textContent = `Direção: ${movie.director || "Não informada"}`;

    // ========================================
    // NOTA CRÍTICABRASIL
    // ========================================

    const scoreData = getCatalogScore(movie);

    if (scoreData) {
      const status = document.createElement("span");

      status.className =
        `movie-status review-score ${getCatalogScoreClass(scoreData.average)}`;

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
