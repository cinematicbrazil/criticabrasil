
document.addEventListener("DOMContentLoaded", async () => {
  try {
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

    const api = typeof API_URL !== "undefined" ? API_URL : "";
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
      return String(Math.round(value));
    }

    function movieScore(movie) {
      if (typeof getSharedMovieScore !== "function") return null;

      const result = getSharedMovieScore(movie, reviews);

      return result && Number.isFinite(result.average)
        ? result.average
        : null;
    }

    function movieReviews(movie) {
      if (typeof getSharedMovieReviews !== "function") return [];

      const result = getSharedMovieReviews(movie, reviews);

      return Array.isArray(result) ? result : [];
    }

    function reviewCount(movie) {
      return movieReviews(movie).length;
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
    // ESTILOS DOS RANKINGS PROFISSIONAIS
    // =====================================================

    const style = document.createElement("style");

    style.textContent = `
      .professional-top-five {
        display: grid;
        grid-template-columns: repeat(5, minmax(0, 1fr));
        gap: 16px;
        margin: 22px 0 30px;
      }

      .professional-card {
        min-width: 0;
        text-align: center;
        border: 1px solid var(--border, #E4EAE5);
        border-radius: 12px;
        overflow: hidden;
        background: var(--white, #fff);
      }

      .professional-card img {
        width: 100%;
        aspect-ratio: 3 / 4;
        object-fit: cover;
        display: block;
        background: #eee;
      }

      .professional-card .no-photo {
        aspect-ratio: 3 / 4;
        display: flex;
        align-items: center;
        justify-content: center;
        background: var(--green-light, #EAF3ED);
        color: var(--muted, #68756C);
        font-size: 13px;
      }

      .professional-card-info {
        padding: 12px 8px;
      }

      .professional-card-info strong {
        display: block;
        font-size: 14px;
        margin-bottom: 6px;
      }

      .professional-card-info span {
        display: block;
        font-size: 12px;
        opacity: .75;
        margin-top: 4px;
      }

      .professional-search-area {
        margin: 25px 0 10px;
      }

      .professional-search-area h3 {
        margin: 0 0 12px;
        font-size: 16px;
      }

      .professional-search {
        width: 100%;
        box-sizing: border-box;
        padding: 13px 15px;
        border: 1px solid var(--border, #E4EAE5);
        border-radius: 8px;
        background: var(--white, #fff);
        color: var(--ink, #17251C);
        font-family: inherit;
        font-size: 13px;
        outline: none;
      }

      .professional-search:focus {
        border-color: #176B43;
        box-shadow: 0 0 0 2px rgba(23, 107, 67, 0.12);
      }

      .professional-list {
        list-style: none;
        padding: 0;
        margin: 12px 0 0;
        border-top: 1px solid var(--border, #E4EAE5);
      }

      .professional-list li {
        padding: 13px 8px;
        border-bottom: 1px solid var(--border, #E4EAE5);
        display: flex;
        justify-content: space-between;
        gap: 12px;
        font-size: 14px;
      }

      .professional-list li:last-child {
        border-bottom: none;
      }

      .professional-list .professional-average {
        white-space: nowrap;
        font-weight: 700;
        color: var(--green, #176B43);
      }

      .professional-list[hidden] {
        display: none;
      }

      @media(max-width: 700px) {
        .professional-top-five {
          grid-template-columns: repeat(3, minmax(0, 1fr));
          gap: 10px;
        }
      }

      @media(max-width: 420px) {
        .professional-top-five {
          grid-template-columns: repeat(2, minmax(0, 1fr));
        }

        .professional-list li {
          font-size: 12px;
        }
      }
    `;

    document.head.appendChild(style);

    // =====================================================
    // RECORDES DE FILMES
    // =====================================================

    function getMoviePoster(movie) {
      const poster =
        movie.poster_path ||
        movie.poster ||
        movie.posterUrl ||
        movie.poster_url ||
        "";

      if (!poster) return "";

      if (/^https?:\/\//i.test(poster)) {
        return poster;
      }

      return `https://image.tmdb.org/t/p/w500${
        poster.startsWith("/") ? poster : `/${poster}`
      }`;
    }

    function getMoviePageUrl(movie) {
      if (movie.manualId) {
        return `filme.html?manual=${encodeURIComponent(movie.manualId)}`;
      }

      const id = movie.tmdbId ||
        (
          typeof movie.id === "number" ||
          /^\d+$/.test(String(movie.id || ""))
            ? movie.id
            : null
        );

      if (id) {
        return `filme.html?id=${encodeURIComponent(id)}`;
      }

      if (movie.id) {
        return `filme.html?manual=${encodeURIComponent(movie.id)}`;
      }

      return "filme.html";
    }

    function renderMovieRecord(recordId, item, value) {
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
      ) return;

      if (!item) {
        titleElement.textContent = "Dados indisponíveis";
        valueElement.textContent = "—";
        yearElement.textContent = "";
        posterElement.removeAttribute("src");
        posterElement.style.display = "none";
        linkElement.hidden = true;
        return;
      }

      const movie = item.movie;

      const year =
        movie.year ||
        movie.release_date?.slice(0, 4) ||
        "";

      titleElement.textContent =
        movie.title || "Título não disponível";

      valueElement.textContent = value;

      yearElement.textContent =
        year || "Ano não informado";

      const poster = getMoviePoster(movie);

      if (poster) {
        posterElement.src = poster;
        posterElement.alt = `Cartaz de ${movie.title || "filme"}`;
        posterElement.style.display = "block";

        posterElement.onerror = () => {
          posterElement.style.display = "none";
        };
      } else {
        posterElement.removeAttribute("src");
        posterElement.style.display = "none";
      }

      linkElement.href = getMoviePageUrl(movie);
      linkElement.hidden = false;
    }

    function renderMovieRecords(moviesWithReviews, evaluatedMovies) {
      const titleSort = (a, b) =>
        String(a.movie.title || "").localeCompare(
          String(b.movie.title || ""),
          "pt-BR"
        );

      // Maior média.
      const highest = [...evaluatedMovies].sort((a, b) =>
        b.score - a.score ||
        b.reviewCount - a.reviewCount ||
        titleSort(a, b)
      )[0];

      // Menor média.
      const lowest = [...evaluatedMovies].sort((a, b) =>
        a.score - b.score ||
        b.reviewCount - a.reviewCount ||
        titleSort(a, b)
      )[0];

      // Maior quantidade de críticas.
      const mostReviews = [...moviesWithReviews].sort((a, b) =>
        b.reviewCount - a.reviewCount ||
        (b.score ?? -1) - (a.score ?? -1) ||
        titleSort(a, b)
      )[0];

      // Maior quantidade de publicações distintas.
      const mostPublications = [...moviesWithReviews].sort((a, b) =>
        b.publicationCount - a.publicationCount ||
        b.reviewCount - a.reviewCount ||
        (b.score ?? -1) - (a.score ?? -1) ||
        titleSort(a, b)
      )[0];

      renderMovieRecord(
        "maior-media",
        highest,
        highest ? `${formatScore(highest.score)}/100` : "—"
      );

      renderMovieRecord(
        "menor-media",
        lowest,
        lowest ? `${formatScore(lowest.score)}/100` : "—"
      );

      renderMovieRecord(
        "mais-criticas",
        mostReviews,
        mostReviews ? `${mostReviews.reviewCount} críticas` : "—"
      );

      renderMovieRecord(
        "mais-publicacoes",
        mostPublications,
        mostPublications
          ? `${mostPublications.publicationCount} veículos`
          : "—"
      );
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

    // Filmes com média calculável.
    const evaluatedMovies = moviesWithReviews
      .filter(item => item.score !== null);

    // Exibe os quatro recordes.
    renderMovieRecords(moviesWithReviews, evaluatedMovies);

    // Contagem de publicações.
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

    // Média aritmética simples das médias dos filmes avaliados.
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

    // Ranking dos filmes.
    renderTable(
      "ranking-filmes",
      ["Posição", "Filme", "Ano", "Média", "Críticas"],
      [...evaluatedMovies]
        .sort((a, b) =>
          b.score - a.score ||
          b.reviewCount - a.reviewCount
        )
        .slice(0, 10)
        .map((item, index) => [
          index + 1,
          item.movie.title || "Título não disponível",
          item.movie.year || "—",
          formatScore(item.score),
          item.reviewCount
        ])
    );

    // Top 10 de publicações.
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
      if (!api) return null;

      try {
        let tmdbId = movie.tmdbId;

        if (!tmdbId) {
          const searchResponse = await fetch(
            `${api}/search?query=${encodeURIComponent(movie.title || "")}`
          );

          if (!searchResponse.ok) return null;

          const searchData = await searchResponse.json();

          const year = Number(
            movie.year || movie.release_date?.slice(0, 4)
          );

          const match = (searchData.results || []).find(result =>
            normalize(result.title) === normalize(movie.title) &&
            (
              !year ||
              !result.year ||
              Number(result.year) === year
            )
          );

          if (match) tmdbId = match.id;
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
        console.warn("Erro nos créditos:", movie.title, error);
        return null;
      }
    }

    const credits = [];

    // Requisições em lotes.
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
    // BUSCA AUTOMÁTICA DE FOTOGRAFIAS NO WIKIDATA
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

          const imageClaim = entity?.claims?.P18?.[0];

          const fileName =
            imageClaim?.mainsnak?.datavalue?.value;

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

    function isBrazilianBirthplace(place) {
      return /\b(brasil|brazil)\b/i.test(
        String(place || "")
      );
    }

    // =====================================================
    // CONSTRUÇÃO DOS RANKINGS DE PROFISSIONAIS
    // =====================================================

    async function buildRanking(category, type) {
      const manualNames = new Set(
        BRAZILIAN_PEOPLE[category].map(normalize)
      );

      const people = new Map();

      function addPerson(person, movie, score, isManual = false) {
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

        if (
          !id &&
          (!isManual || !manualNames.has(normalize(name)))
        ) {
          return;
        }

        const gender = Number(
          isObject ? person.gender : 0
        );

        const isManualBrazilian =
          manualNames.has(normalize(name));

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

        const movieKey = String(
          movie.tmdbId ||
          movie.id ||
          `${normalize(movie.title)}-${movie.year || ""}`
        );

        if (!entry.movies.has(movieKey)) {
          entry.movies.set(movieKey, {
            title: movie.title,
            year: movie.year,
            score
          });
        }
      }

      credits.forEach(item => {
        if (item.score === null) return;

        if (type === "director") {
          item.directors.forEach(person => {
            addPerson(
              person,
              item.movie,
              item.score
            );
          });

          String(item.manualDirector)
            .split(/\s+e\s+/i)
            .map(name => name.trim())
            .filter(Boolean)
            .forEach(name => {
              addPerson(
                name,
                item.movie,
                item.score,
                true
              );
            });

        } else {
          item.cast.forEach(person => {
            addPerson(
              person,
              item.movie,
              item.score
            );
          });

          item.manualCast.forEach(name => {
            addPerson(
              name,
              item.movie,
              item.score,
              true
            );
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
            if (person.manual) return person;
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

      const searchablePeople = ranking.length > 5
        ? ranking.slice(5)
        : ranking;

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
            if (
              img.dataset.fallbackAttempted === "true"
            ) {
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
        films.textContent =
          `${person.count} filmes avaliados`;

        const average = document.createElement("span");
        average.textContent =
          `Média: ${formatScore(person.average)}`;

        info.append(name, films, average);

        card.appendChild(info);
        cards.appendChild(card);
      });

      container.appendChild(cards);

      const searchArea = document.createElement("div");
      searchArea.className = "professional-search-area";

      const heading = document.createElement("h3");
      heading.textContent = "Pesquisar profissionais";

      const search = document.createElement("input");

      search.type = "search";
      search.className = "professional-search";
      search.placeholder =
        "Digite o nome do profissional...";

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

          li.textContent =
            "Nenhum profissional encontrado.";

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

    // Completa as fotografias dos cinco primeiros.
    await Promise.all([
      completeRankingPhotos(actorsRanking),
      completeRankingPhotos(actressesRanking),
      completeRankingPhotos(directorsRanking)
    ]);

    // Exibe os rankings.
    renderProfessionalRanking(
      "ranking-atores",
      actorsRanking
    );

    renderProfessionalRanking(
      "ranking-atrizes",
      actressesRanking
    );

    renderProfessionalRanking(
      "ranking-diretores",
      directorsRanking
    );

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
