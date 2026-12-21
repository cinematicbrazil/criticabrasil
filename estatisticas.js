
document.addEventListener("DOMContentLoaded", async () => {
  try {
    // =====================================================
    // DADOS INICIAIS
    // =====================================================

    const reviews =
      typeof professionalReviews !== "undefined" &&
      Array.isArray(professionalReviews)
        ? professionalReviews
        : [];

    const moviesList =
      typeof catalog !== "undefined" && Array.isArray(catalog)
        ? catalog
        : typeof movies !== "undefined" && Array.isArray(movies)
          ? movies
          : [];

    const manualMoviesList =
      typeof manualMovies !== "undefined" &&
      Array.isArray(manualMovies)
        ? manualMovies
        : [];

    const api = "https://criticabrasil-api.criticabrasilcb.workers.dev";

    const MIN_MOVIES = 2;

    const BRAZILIAN_PEOPLE = {
      actors: [
        "Bruno Garcia", "Ghilherme Lobo", "João Bravo",
        "Marcos Veras", "Caco Monteiro", "Júlio Machado",
        "Rafael Raposo", "Reginaldo Myrupu",
        "Everton Johnatan Sodré", "André Edmildo Vaz Pimentel",
        "Wanderlei Lourinelson Wladmir", "Kayro Oliveira",
        "Chambinho do Acordeon", "Luiz Carlos Vasconcelos",
        "Tonico Pereira", "Joaquim Bruno", "Welinton Oliveira",
        "Paulo Gustavo", "Rodrigo Pandolfo", "Herson Capri",
        "Petrônio Gontijo", "Dalton Vigh", "Eduardo Galvão",
        "César Mello", "Leonardo Franco", "Raphael Viana",
        "Fabrício Boliveira", "Zé Mário Farias", "Julio Adrião",
        "Michel Bercovitch", "Felipe Rocha", "Renato Prieto",
        "Edson Celulari", "Felipe de Carolis",
        "Mouhamed Harfouch", "Rafael Sieg", "Fábio Lago",
        "Guilherme Winter", "Sérgio Marone", "Paulo Gorgulho",
        "Anderson Di Rizzi", "Marcelo Mello Jr.", "Maurício Manfrini",
        "Antônio Fragoso", "Nilton Bicudo",
        "Charles Paraventi", "Wallie Ruy", "Rafael Portugal"
      ],

      actresses: [
        "Regiane Alves", "Sonia Braga", "Maeve Jinkings",
        "Laila Garin", "Ana Cecília Costa",
        "Nina Medeiros", "Ingrid Guimarães", "Luciana Paes",
        "Rosa Peixoto", "Jalmira Kaisaro", "Jussara Brito",
        "Marta Anunciata Teles Soares", "Cláudia Ohana",
        "Eliana Figueiredo", "Mônica Martelli", "Mariana Xavier",
        "Samantha Schmütz", "Patricya Travassos", "Suely Franco",
        "Ilva Niño", "Day Mesquita", "Beth Goulart", "Giselle Itié",
        "Denise Del Vecchio", "Vera Zimmermann", "Glória Pires",
        "Luciana Fregolente", "Simone Mazzer",
        "Vanessa Gerbelli", "Fernanda Rodrigues",
        "Cacau Protásio", "Danielle Winits", "Elisa Pinheiro",
        "Aline Campos", "Camila Rodrigues", "Katiuscia Canoro",
        "Evelyn Castro"
      ],

      directors: [
        "Clovis Mello", "Kleber Mendonça Filho",
        "Gabriela Amaral Almeida", "Maya Da-Rin",
        "Roberto de Oliveira", "Jom Tob Azulay",
        "Diogo Fontes", "Marcos Carvalho", "Susana Garcia",
        "César Rodrigues", "Alexandre Avancini",
        "Roberto Santucci", "Roberto Berliner",
        "Juliano Dornelles", "Wagner de Assis", "Pedro Antônio"
      ]
    };

    // =====================================================
    // FUNÇÕES GERAIS
    // =====================================================

    function normalize(value) {
      return String(value || "")
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .toLowerCase()
        .replace(/[^a-z0-9]/g, "");
    }

    function setText(id, value) {
      const element = document.getElementById(id);
      if (element) element.textContent = value;
    }

    function formatScore(value) {
      return String(Math.round(Number(value) || 0));
    }

    function getMovieYear(movie) {
      return String(
        movie?.year ||
        movie?.release_date?.slice(0, 4) ||
        movie?.movieYear ||
        ""
      );
    }

    function getMovieTitle(movie) {
      return String(
        movie?.title ||
        movie?.movieTitle ||
        ""
      ).trim();
    }

    function movieScore(movie) {
      if (typeof getSharedMovieScore !== "function") {
        return null;
      }

      const result = getSharedMovieScore(movie, reviews);

      return result && Number.isFinite(Number(result.average))
        ? Number(result.average)
        : null;
    }

    function movieReviews(movie) {
      if (typeof getSharedMovieReviews !== "function") {
        return [];
      }

      const result = getSharedMovieReviews(movie, reviews);

      return Array.isArray(result) ? result : [];
    }

    function publicationName(review) {
      return String(
        review.publication ||
        review.source ||
        review.outlet ||
        review.website ||
        review.site ||
        ""
      ).trim();
    }

    // =====================================================
    // IDENTIFICAÇÃO E LINK DOS FILMES
    // =====================================================

    function findManualMovie(movie) {
      if (!movie) return null;

      const title = normalize(getMovieTitle(movie));
      const year = getMovieYear(movie);

      const byTitle = manualMoviesList.find(manual => {
        return (
          normalize(manual.title) === title &&
          String(manual.year || "") === year
        );
      });

      if (byTitle) return byTitle;

      if (movie.isManual || movie.manualId !== undefined) {
        const manualId = String(
          movie.manualId ?? movie.id ?? ""
        );

        return manualMoviesList.find(manual =>
          String(manual.id) === manualId
        ) || null;
      }

      return null;
    }

    function getMoviePageUrl(movie) {
      if (!movie) return "catalogo.html";

      if (movie.isManual && movie.manualId !== undefined) {
        return `filme.html?manual=${encodeURIComponent(movie.manualId)}`;
      }

      if (movie.manualId !== undefined && movie.manualId !== null) {
        return `filme.html?manual=${encodeURIComponent(movie.manualId)}`;
      }

      const manualMovie = findManualMovie(movie);

      if (manualMovie) {
        return `filme.html?manual=${encodeURIComponent(manualMovie.id)}`;
      }

      if (movie.tmdbId !== undefined && movie.tmdbId !== null) {
        return `filme.html?id=${encodeURIComponent(movie.tmdbId)}`;
      }

      if (
        movie.id !== undefined &&
        movie.id !== null &&
        /^\d+$/.test(String(movie.id))
      ) {
        return `filme.html?id=${encodeURIComponent(movie.id)}`;
      }

      const title = getMovieTitle(movie);
      const year = getMovieYear(movie);

      if (title && year) {
        return (
          `filme.html?titulo=${encodeURIComponent(title)}` +
          `&ano=${encodeURIComponent(year)}`
        );
      }

      return "catalogo.html";
    }

    // =====================================================
    // TABELAS
    // =====================================================

    function renderTable(id, headers, rows) {
      const container = document.getElementById(id);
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
      const header = document.createElement("tr");

      headers.forEach(label => {
        const th = document.createElement("th");
        th.textContent = label;
        header.appendChild(th);
      });

      thead.appendChild(header);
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

    // =====================================================
    // RECORDES DE FILMES — PÔSTERES
    // =====================================================

    // Converte os diferentes formatos de endereço de imagem
    // para uma URL que o navegador consiga carregar.
    function getMoviePoster(movie) {
      if (!movie) return "";

      const poster =
        movie.poster_path ||
        movie.poster ||
        movie.posterUrl ||
        movie.poster_url ||
        "";

      if (typeof poster !== "string" || !poster.trim()) {
        return "";
      }

      const path = poster.trim();

      if (/^https?:\/\//i.test(path)) {
        return path;
      }

      if (path.startsWith("//")) {
        return `https:${path}`;
      }

      // Caminhos locais.
      if (
        path.startsWith("./") ||
        path.startsWith("../") ||
        path.startsWith("assets/") ||
        path.startsWith("images/")
      ) {
        return path;
      }

      // Caminho relativo de imagem do TMDB.
      if (path.startsWith("/")) {
        return `https://image.tmdb.org/t/p/w500${path}`;
      }

      // Alguns objetos podem armazenar apenas o nome do arquivo.
      return `https://image.tmdb.org/t/p/w500/${path}`;
    }

    // Procura o pôster no próprio catálogo, no TMDB e,
    // por último, na busca por título e ano.
    async function resolveMoviePoster(movie) {
      const existingPoster = getMoviePoster(movie);

      if (existingPoster) {
        return existingPoster;
      }

      const title = getMovieTitle(movie);
      const year = getMovieYear(movie);

      if (!title) return "";

      try {
        // Primeiro tenta consultar o filme pelo ID TMDB.
        const manualMovie = findManualMovie(movie);

        let tmdbId = movie.tmdbId || null;

        if (
          !tmdbId &&
          !manualMovie &&
          !movie.isManual &&
          movie.id !== undefined &&
          /^\d+$/.test(String(movie.id))
        ) {
          tmdbId = movie.id;
        }

        if (tmdbId) {
          const detailsResponse = await fetch(
            `${api}/movie/${encodeURIComponent(tmdbId)}`
          );

          if (detailsResponse.ok) {
            const details = await detailsResponse.json();
            const poster = getMoviePoster(details);

            if (poster) return poster;
          }
        }

        // Se não encontrou pelo ID, procura pelo título.
        const searchResponse = await fetch(
          `${api}/search?query=${encodeURIComponent(title)}`
        );

        if (!searchResponse.ok) return "";

        const searchData = await searchResponse.json();

        const results = Array.isArray(searchData.results)
          ? searchData.results
          : [];

        const exactMatches = results.filter(result =>
          normalize(result.title) === normalize(title)
        );

        const match =
          exactMatches.find(result => {
            const resultYear = String(
              result.year ||
              result.release_date?.slice(0, 4) ||
              ""
            );

            return (
              !year ||
              !resultYear ||
              resultYear === year
            );
          }) ||
          exactMatches[0];

        if (!match) return "";

        return getMoviePoster(match);

      } catch (error) {
        console.warn(
          "Erro ao buscar pôster:",
          title,
          error
        );

        return "";
      }
    }

    // Monta cada card de recorde.
    async function renderMovieRecord(recordId, item, value) {
      const titleElement =
        document.getElementById(`titulo-${recordId}`);

      const valueElement =
        document.getElementById(`valor-${recordId}`);

      const yearElement =
        document.getElementById(`ano-${recordId}`);

      const posterElement =
        document.getElementById(`poster-${recordId}`);

      const linkElement =
        document.getElementById(`link-${recordId}`);

      if (
        !titleElement ||
        !valueElement ||
        !yearElement ||
        !posterElement ||
        !linkElement
      ) {
        console.warn(
          `Elementos HTML não encontrados para o recorde: ${recordId}`
        );
        return;
      }

      if (!item || !item.movie) {
        titleElement.textContent = "Dados indisponíveis";
        valueElement.textContent = "—";
        yearElement.textContent = "";
        posterElement.removeAttribute("src");
        posterElement.style.display = "none";
        linkElement.hidden = true;
        return;
      }

      const movie = item.movie;
      const title = getMovieTitle(movie);
      const year = getMovieYear(movie);
      const pageUrl = getMoviePageUrl(movie);

      titleElement.textContent = title || "Título não disponível";
      valueElement.textContent = value;
      yearElement.textContent = year || "Ano não informado";

      // Esconde a imagem enquanto procura o pôster.
      posterElement.style.display = "none";
      posterElement.removeAttribute("src");
      posterElement.alt = `Cartaz de ${title || "filme"}`;
      posterElement.loading = "lazy";

      const poster = await resolveMoviePoster(movie);

      if (poster && posterElement.isConnected) {
        posterElement.onerror = async () => {
          posterElement.onerror = null;

          console.warn(
            `Imagem do pôster não carregou: ${title}`,
            poster
          );

          // Segunda tentativa: busca novamente pelo título.
          try {
            const searchResponse = await fetch(
              `${api}/search?query=${encodeURIComponent(title)}`
            );

            if (!searchResponse.ok) {
              posterElement.style.display = "none";
              return;
            }

            const searchData = await searchResponse.json();

            const results = Array.isArray(searchData.results)
              ? searchData.results
              : [];

            const match = results.find(result =>
              normalize(result.title) === normalize(title)
            );

            const alternativePoster = getMoviePoster(match);

            if (
              alternativePoster &&
              alternativePoster !== poster &&
              posterElement.isConnected
            ) {
              posterElement.onerror = () => {
                posterElement.style.display = "none";
              };

              posterElement.src = alternativePoster;
              posterElement.style.display = "block";
            } else {
              posterElement.style.display = "none";
            }

          } catch (error) {
            console.warn(
              `Falha na segunda tentativa de pôster: ${title}`,
              error
            );

            posterElement.style.display = "none";
          }
        };

        posterElement.src = poster;
        posterElement.style.display = "block";

      } else {
        posterElement.style.display = "none";

        console.warn(
          `Pôster não encontrado para: ${title}`
        );
      }

      linkElement.href = pageUrl;
      linkElement.textContent = "Ver filme";
      linkElement.hidden = false;
      linkElement.style.display = "inline-block";

      linkElement.setAttribute(
        "aria-label",
        `Ver página de ${title || "filme"}`
      );

      console.log(
        `Recorde ${recordId}:`,
        title,
        "Pôster:",
        poster || "não encontrado",
        "Link:",
        pageUrl
      );
    }

    async function renderMovieRecords(
      moviesWithReviews,
      evaluatedMovies
    ) {
      const titleSort = (a, b) =>
        getMovieTitle(a.movie).localeCompare(
          getMovieTitle(b.movie),
          "pt-BR"
        );

      const highest = [...evaluatedMovies].sort((a, b) =>
        b.score - a.score ||
        b.reviewCount - a.reviewCount ||
        titleSort(a, b)
      )[0];

      const lowest = [...evaluatedMovies].sort((a, b) =>
        a.score - b.score ||
        b.reviewCount - a.reviewCount ||
        titleSort(a, b)
      )[0];

      const mostReviews = [...moviesWithReviews].sort((a, b) =>
        b.reviewCount - a.reviewCount ||
        (b.score ?? -1) - (a.score ?? -1) ||
        titleSort(a, b)
      )[0];

      const mostPublications = [...moviesWithReviews].sort((a, b) =>
        b.publicationCount - a.publicationCount ||
        b.reviewCount - a.reviewCount ||
        (b.score ?? -1) - (a.score ?? -1) ||
        titleSort(a, b)
      )[0];

      await Promise.all([
        renderMovieRecord(
          "maior-media",
          highest,
          highest ? `${formatScore(highest.score)}/100` : "—"
        ),

        renderMovieRecord(
          "menor-media",
          lowest,
          lowest ? `${formatScore(lowest.score)}/100` : "—"
        ),

        renderMovieRecord(
          "mais-criticas",
          mostReviews,
          mostReviews ? `${mostReviews.reviewCount} críticas` : "—"
        ),

        renderMovieRecord(
          "mais-publicacoes",
          mostPublications,
          mostPublications
            ? `${mostPublications.publicationCount} veículos`
            : "—"
        )
      ]);
    }

    // =====================================================
    // DADOS GERAIS
    // =====================================================

    const moviesWithReviews = moviesList
      .map(movie => {
        const associatedReviews = movieReviews(movie);

        const publicationNames = new Set(
          associatedReviews
            .map(publicationName)
            .filter(Boolean)
            .map(normalize)
        );

        return {
          movie,
          score: movieScore(movie),
          reviewCount: associatedReviews.length,
          publicationCount: publicationNames.size
        };
      })
      .filter(item => item.reviewCount > 0);

    const evaluatedMovies = moviesWithReviews
      .filter(item => item.score !== null);

    // Aguarda a tentativa de carregar os quatro pôsteres.
    await renderMovieRecords(moviesWithReviews, evaluatedMovies);

    // =====================================================
    // PUBLICAÇÕES
    // =====================================================

    const publicationCounts = {};

    reviews.forEach(review => {
      const name = publicationName(review);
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

    // Média aritmética simples das médias dos filmes.
    const averageGeneral = evaluatedMovies.length
      ? evaluatedMovies.reduce(
          (sum, item) => sum + item.score,
          0
        ) / evaluatedMovies.length
      : null;

    setText("total-filmes", moviesList.length);
    setText("total-criticas", reviews.length);

    setText(
      "total-publicacoes",
      Object.keys(publicationCounts).length
    );

    setText(
      "media-geral",
      averageGeneral === null
        ? "—"
        : formatScore(averageGeneral)
    );

    // =====================================================
    // RANKING DE FILMES
    // =====================================================

    renderTable(
      "ranking-filmes",
      ["Posição", "Filme", "Ano", "Média", "Críticas"],
      [...evaluatedMovies]
        .sort((a, b) =>
          b.score - a.score ||
          b.reviewCount - a.reviewCount ||
          getMovieTitle(a.movie).localeCompare(
            getMovieTitle(b.movie),
            "pt-BR"
          )
        )
        .slice(0, 10)
        .map((item, index) => [
          index + 1,
          getMovieTitle(item.movie) || "Título não disponível",
          getMovieYear(item.movie) || "—",
          formatScore(item.score),
          item.reviewCount
        ])
    );

    // =====================================================
    // RANKING DE PUBLICAÇÕES
    // =====================================================

    renderTable(
      "ranking-publicacoes",
      ["Posição", "Publicação", "Críticas"],
      Object.values(publicationCounts)
        .sort((a, b) =>
          b.count - a.count ||
          a.name.localeCompare(b.name, "pt-BR")
        )
        .slice(0, 10)
        .map((item, index) => [
          index + 1,
          item.name,
          item.count
        ])
    );

    // =====================================================
    // BUSCA OS CRÉDITOS DOS FILMES
    // =====================================================

    async function loadCredits(movie) {
      try {
        const title = getMovieTitle(movie);
        const year = Number(getMovieYear(movie));

        if (!title) return null;

        const manualMovie = findManualMovie(movie);

        let tmdbId = movie.tmdbId || null;

        if (
          !tmdbId &&
          !manualMovie &&
          !movie.isManual &&
          movie.id !== undefined &&
          /^\d+$/.test(String(movie.id))
        ) {
          tmdbId = movie.id;
        }

        if (!tmdbId) {
          const searchResponse = await fetch(
            `${api}/search?query=${encodeURIComponent(title)}`
          );

          if (!searchResponse.ok) return null;

          const searchData = await searchResponse.json();

          const match = (searchData.results || []).find(result => {
            const sameTitle =
              normalize(result.title) === normalize(title);

            const resultYear = Number(result.year || 0);

            const sameYear =
              !year ||
              !resultYear ||
              resultYear === year;

            return sameTitle && sameYear;
          });

          if (match) {
            tmdbId = match.id;
          }
        }

        let data = null;

        if (tmdbId) {
          const response = await fetch(
            `${api}/movie/${encodeURIComponent(tmdbId)}`
          );

          if (response.ok) {
            data = await response.json();
          }
        }

        return {
          movie,
          score: movieScore(movie),

          cast: Array.isArray(data?.castDetails)
            ? data.castDetails
            : [],

          directors: Array.isArray(data?.directorDetails)
            ? data.directorDetails
            : [],

          manualCast: Array.isArray(movie.cast)
            ? movie.cast
            : typeof movie.cast === "string"
              ? movie.cast.split(",").map(name => name.trim())
              : [],

          manualDirector: movie.director || ""
        };

      } catch (error) {
        console.warn(
          "Erro ao carregar créditos:",
          getMovieTitle(movie),
          error
        );

        return null;
      }
    }

    // Consultas em lotes para não disparar dezenas de requisições.
    const credits = [];

    for (let i = 0; i < moviesList.length; i += 4) {
      const batch = moviesList.slice(i, i + 4);

      const results = await Promise.all(
        batch.map(loadCredits)
      );

      credits.push(...results.filter(Boolean));
    }

    // =====================================================
    // CACHE DAS CONSULTAS DE PROFISSIONAIS
    // =====================================================

    const personDataCache = new Map();

    async function getPersonData(personId) {
      if (!personId) return null;

      if (!personDataCache.has(personId)) {
        const promise = fetch(
          `${api}/person/${encodeURIComponent(personId)}`
        )
          .then(response => {
            if (!response.ok) return null;
            return response.json();
          })
          .catch(error => {
            console.warn(
              "Erro ao consultar profissional:",
              personId,
              error
            );

            return null;
          });

        personDataCache.set(personId, promise);
      }

      return personDataCache.get(personId);
    }

    // =====================================================
    // FOTOGRAFIAS — WIKIDATA / WIKIMEDIA COMMONS
    // =====================================================

    const wikidataPhotoCache = new Map();

    async function getWikidataPhoto(personName) {
      const normalizedName = normalize(personName);

      if (!normalizedName) return null;

      if (wikidataPhotoCache.has(normalizedName)) {
        return wikidataPhotoCache.get(normalizedName);
      }

      const promise = (async () => {
        try {
          const searchParams = new URLSearchParams({
            action: "wbsearchentities",
            search: personName,
            language: "pt",
            uselang: "pt",
            type: "item",
            limit: "8",
            format: "json",
            origin: "*"
          });

          const searchResponse = await fetch(
            `https://www.wikidata.org/w/api.php?${searchParams}`
          );

          if (!searchResponse.ok) return null;

          const searchData = await searchResponse.json();

          const exactMatch = (searchData.search || []).find(item =>
            normalize(item.label) === normalizedName
          );

          if (!exactMatch) return null;

          const entityParams = new URLSearchParams({
            action: "wbgetentities",
            ids: exactMatch.id,
            props: "claims",
            format: "json",
            origin: "*"
          });

          const entityResponse = await fetch(
            `https://www.wikidata.org/w/api.php?${entityParams}`
          );

          if (!entityResponse.ok) return null;

          const entityData = await entityResponse.json();
          const entity = entityData.entities?.[exactMatch.id];

          const fileName =
            entity?.claims?.P18?.[0]?.mainsnak?.datavalue?.value;

          if (!fileName || typeof fileName !== "string") {
            return null;
          }

          return (
            "https://commons.wikimedia.org/wiki/Special:FilePath/" +
            encodeURIComponent(fileName.replace(/ /g, "_")) +
            "?width=600"
          );

        } catch (error) {
          console.warn(
            "Erro ao buscar fotografia no Wikidata:",
            personName,
            error
          );

          return null;
        }
      })();

      wikidataPhotoCache.set(normalizedName, promise);

      return promise;
    }

    async function completeRankingPhotos(ranking) {
      const topFive = ranking.slice(0, 5);

      await Promise.all(
        topFive.map(async person => {
          if (person.photo) return;

          const alternativePhoto =
            await getWikidataPhoto(person.name);

          if (alternativePhoto) {
            person.photo = alternativePhoto;
            person.photoSource = "Wikimedia Commons";
          }
        })
      );
    }

    // =====================================================
    // VERIFICAÇÃO DE NACIONALIDADE
    // =====================================================

    function isBrazilianBirthplace(place) {
      return /\b(brasil|brazil)\b/i.test(
        String(place || "")
      );
    }

    // =====================================================
    // CONSTRUÇÃO DOS RANKINGS PROFISSIONAIS
    // =====================================================

    async function buildRanking(category, type) {
      const manualNames = new Set(
        BRAZILIAN_PEOPLE[category].map(normalize)
      );

      const people = new Map();

      function addPerson(person, movie, score) {
        const isObject =
          typeof person === "object" &&
          person !== null;

        const name = String(
          isObject ? person.name || "" : person || ""
        ).trim();

        if (!name) return;

        const id =
          isObject && person.id
            ? String(person.id)
            : null;

        const isManualBrazilian =
          manualNames.has(normalize(name));

        if (!id && !isManualBrazilian) return;

        const gender = Number(
          isObject ? person.gender : 0
        );

        const key = normalize(name);

        if (!people.has(key)) {
          people.set(key, {
            id,
            name,
            photo: isObject
              ? person.profile_url || null
              : null,
            gender,
            manual: isManualBrazilian,
            movies: new Map()
          });
        }

        const entry = people.get(key);

        if (!entry.id && id) {
          entry.id = id;
        }

        if (
          !entry.photo &&
          isObject &&
          person.profile_url
        ) {
          entry.photo = person.profile_url;
        }

        if (!entry.gender && gender) {
          entry.gender = gender;
        }

        if (isManualBrazilian) {
          entry.manual = true;
        }

        const movieKey =
          `${normalize(getMovieTitle(movie))}-${getMovieYear(movie)}`;

        if (!entry.movies.has(movieKey)) {
          entry.movies.set(movieKey, {
            title: getMovieTitle(movie),
            year: getMovieYear(movie),
            score
          });
        }
      }

      credits.forEach(item => {
        if (item.score === null) return;

        if (type === "director") {
          item.directors.forEach(person => {
            addPerson(person, item.movie, item.score);
          });

          String(item.manualDirector)
            .split(/\s+e\s+/i)
            .map(name => name.trim())
            .filter(Boolean)
            .forEach(name => {
              addPerson(name, item.movie, item.score);
            });

        } else {
          item.cast.forEach(person => {
            addPerson(person, item.movie, item.score);
          });

          item.manualCast.forEach(name => {
            addPerson(name, item.movie, item.score);
          });
        }
      });

      const candidates = [...people.values()].filter(
        person => person.movies.size >= MIN_MOVIES
      );

      const verified = [];

      for (let i = 0; i < candidates.length; i += 4) {
        const batch = candidates.slice(i, i + 4);

        const results = await Promise.all(
          batch.map(async person => {
            if (person.manual) {
              return person;
            }

            if (!person.id) return null;

            const details = await getPersonData(person.id);

            if (!details) return null;

            if (
              !isBrazilianBirthplace(details.place_of_birth)
            ) {
              return null;
            }

            const gender = Number(
              details.gender || person.gender || 0
            );

            if (type === "actor" && gender !== 2) {
              return null;
            }

            if (type === "actress" && gender !== 1) {
              return null;
            }

            person.gender = gender;
            person.name = details.name || person.name;
            person.photo =
              details.profile_url || person.photo;

            return person;
          })
        );

        verified.push(...results.filter(Boolean));
      }

      return verified
        .map(person => {
          const associatedMovies = [
            ...person.movies.values()
          ];

          const average = associatedMovies.reduce(
            (sum, movie) => sum + movie.score,
            0
          ) / associatedMovies.length;

          return {
            ...person,
            count: associatedMovies.length,
            average
          };
        })
        .filter(person => person.count >= MIN_MOVIES)
        .sort((a, b) =>
          b.average - a.average ||
          b.count - a.count ||
          a.name.localeCompare(b.name, "pt-BR")
        );
    }

    // =====================================================
    // EXIBIÇÃO DOS RANKINGS PROFISSIONAIS
    // =====================================================

    function renderProfessionalRanking(id, ranking) {
      const container = document.getElementById(id);
      if (!container) return;

      container.replaceChildren();

      if (!ranking.length) {
        container.textContent =
          "Nenhum profissional identificado com pelo menos dois filmes avaliados.";

        return;
      }

      const topFive = ranking.slice(0, 5);
      const searchablePeople = ranking.slice(5);

      const cards = document.createElement("div");
      cards.className = "professional-top-five";

      topFive.forEach((person, index) => {
        const card = document.createElement("article");
        card.className = "professional-card";

        if (person.photo) {
          const img = document.createElement("img");

          img.src = person.photo;
          img.alt = `Fotografia de ${person.name}`;
          img.loading = "lazy";
          img.referrerPolicy = "no-referrer";

          if (person.photoSource) {
            img.title = `Fotografia: ${person.photoSource}`;
          }

          img.onerror = async () => {
            if (img.dataset.fallbackAttempted === "true") {
              const noPhoto = document.createElement("div");
              noPhoto.className = "no-photo";
              noPhoto.textContent = "Foto indisponível";
              img.replaceWith(noPhoto);
              return;
            }

            img.dataset.fallbackAttempted = "true";

            const alternativePhoto =
              await getWikidataPhoto(person.name);

            if (
              alternativePhoto &&
              alternativePhoto !== img.src
            ) {
              img.src = alternativePhoto;
              img.title = "Fotografia: Wikimedia Commons";
            } else {
              const noPhoto = document.createElement("div");
              noPhoto.className = "no-photo";
              noPhoto.textContent = "Foto indisponível";
              img.replaceWith(noPhoto);
            }
          };

          card.appendChild(img);

        } else {
          const noPhoto = document.createElement("div");
          noPhoto.className = "no-photo";
          noPhoto.textContent = "Foto indisponível";
          card.appendChild(noPhoto);
        }

        const info = document.createElement("div");
        info.className = "professional-card-info";

        const name = document.createElement("strong");
        name.textContent = `${index + 1}. ${person.name}`;

        const films = document.createElement("span");
        films.textContent = `${person.count} filmes avaliados`;

        const average = document.createElement("span");
        average.textContent =
          `Média: ${formatScore(person.average)}`;

        info.append(name, films, average);
        card.appendChild(info);
        cards.appendChild(card);
      });

      container.appendChild(cards);

      // Pesquisa dos profissionais que não estão no Top 5.
      const searchArea = document.createElement("div");
      searchArea.className = "professional-search-area";

      const heading = document.createElement("h3");
      heading.textContent = "Pesquisar profissionais";

      const search = document.createElement("input");
      search.type = "search";
      search.className = "professional-search";
      search.placeholder = "Digite o nome do profissional...";
      search.setAttribute(
        "aria-label",
        "Pesquisar profissionais"
      );

      const list = document.createElement("ol");
      list.className = "professional-list";
      list.hidden = true;

      function showResults() {
        const query = normalize(search.value.trim());

        list.replaceChildren();

        if (!query) {
          list.hidden = true;
          return;
        }

        const matches = searchablePeople
          .map(person => ({
            person,
            position: ranking.indexOf(person) + 1
          }))
          .filter(item =>
            normalize(item.person.name).includes(query)
          );

        if (!matches.length) {
          const li = document.createElement("li");
          li.textContent = "Nenhum profissional encontrado.";
          list.appendChild(li);

        } else {
          matches.forEach(item => {
            const li = document.createElement("li");

            const name = document.createElement("span");
            name.textContent =
              `${item.position}. ${item.person.name} — ${item.person.count} filmes`;

            const average = document.createElement("span");
            average.className = "professional-average";
            average.textContent =
              formatScore(item.person.average);

            li.append(name, average);
            list.appendChild(li);
          });
        }

        list.hidden = false;
      }

      search.addEventListener("input", showResults);

      searchArea.append(heading, search);
      container.append(searchArea, list);
    }

    // =====================================================
    // EXECUÇÃO DOS TRÊS RANKINGS
    // =====================================================

    const [
      actorsRanking,
      actressesRanking,
      directorsRanking
    ] = await Promise.all([
      buildRanking("actors", "actor"),
      buildRanking("actresses", "actress"),
      buildRanking("directors", "director")
    ]);

    await Promise.all([
      completeRankingPhotos(actorsRanking),
      completeRankingPhotos(actressesRanking),
      completeRankingPhotos(directorsRanking)
    ]);

    renderProfessionalRanking("ranking-atores", actorsRanking);
    renderProfessionalRanking("ranking-atrizes", actressesRanking);
    renderProfessionalRanking("ranking-diretores", directorsRanking);

    // =====================================================
    // DISPONIBILIZA OS DADOS PARA OUTRAS FUNCIONALIDADES
    // =====================================================

    window.criticabrasilStatistics = {
      evaluatedMovies,
      moviesWithReviews,
      movieCredits: credits,
      reviews,
      publicationCounts,
      averageGeneral,

      records: {
        highest: [...evaluatedMovies].sort(
          (a, b) => b.score - a.score
        )[0] || null,

        lowest: [...evaluatedMovies].sort(
          (a, b) => a.score - b.score
        )[0] || null,

        mostReviews: [...moviesWithReviews].sort(
          (a, b) => b.reviewCount - a.reviewCount
        )[0] || null,

        mostPublications: [...moviesWithReviews].sort(
          (a, b) => b.publicationCount - a.publicationCount
        )[0] || null
      },

      professionalRankings: {
        actors: actorsRanking,
        actresses: actressesRanking,
        directors: directorsRanking
      }
    };

    // =====================================================
    // LOG FINAL
    // =====================================================

    console.log(
      "Estatísticas do CríticaBrasil carregadas.",
      {
        filmes: moviesList.length,
        filmesComCriticas: moviesWithReviews.length,
        filmesAvaliados: evaluatedMovies.length,
        criticas: reviews.length,
        publicacoes: Object.keys(publicationCounts).length,
        creditos: credits.length,
        atores: actorsRanking.length,
        atrizes: actressesRanking.length,
        diretores: directorsRanking.length
      }
    );

  } catch (error) {
    console.error(
      "Erro ao carregar estatísticas:",
      error
    );

    document.querySelectorAll(".stats-loading").forEach(element => {
      element.textContent =
        "Não foi possível carregar estas estatísticas. Tente atualizar a página.";

      element.classList.add("stats-error");
    });
  }
});
