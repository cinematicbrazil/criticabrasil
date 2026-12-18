
const API_URL = "https://criticabrasil-api.criticabrasilcb.workers.dev";

const params = new URLSearchParams(window.location.search);
const movieId = params.get("id");

const detailsContainer = document.getElementById("filmDetails");
const reviewsContainer = document.getElementById("professionalReviews");

async function loadFilm() {
  if (!movieId) {
    detailsContainer.innerHTML = "<p>Filme não identificado.</p>";
    return;
  }

  try {
    const response = await fetch(`${API_URL}/movie/${movieId}`);

    if (!response.ok) {
      throw new Error("Não foi possível consultar o filme.");
    }

    const movie = await response.json();

    const title = movie.title || "Título não disponível";
    const year = movie.year || "Ano não disponível";
    const overview = movie.overview || "Sinopse não disponível.";
    const director = movie.director || "Não informado";
    const genres = movie.genres?.join(", ") || "Não informado";
    const cast = movie.cast?.slice(0, 8).join(", ") || "Não informado";

    detailsContainer.innerHTML = `
      <div class="film-poster">
        ${
          movie.poster_url
            ? `<img src="${movie.poster_url}" alt="Cartaz de ${title}">`
            : "<div class='poster-placeholder'>Cartaz indisponível</div>"
        }
      </div>

      <div class="film-information">
        <span class="section-kicker">CINEMA BRASILEIRO</span>

        <h1>${title} <span>(${year})</span></h1>

        <div class="film-metadata">
          <p><strong>Direção:</strong> ${director}</p>
          <p><strong>Gênero:</strong> ${genres}</p>
        </div>

        <h2>Sinopse</h2>
        <p>${overview}</p>

        <h2>Elenco principal</h2>
        <p>${cast}</p>
      </div>
    `;

    document.title = `${title} | CríticaBrasil`;

  } catch (error) {
    console.error(error);
    detailsContainer.innerHTML = `
      <p>Não foi possível carregar as informações deste filme.</p>
    `;
  }
}

loadFilm();
