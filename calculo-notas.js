
// ========================================
// CRÍTICABRASIL — SISTEMA CENTRAL DE NOTAS
// ========================================

function normalizeReviewTitle(title) {
  return String(title || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "");
}

// ========================================
// IDENTIFICAR CRÍTICAS DE UM FILME
// ========================================

function getSharedMovieReviews(movie, reviews) {
  if (!Array.isArray(reviews)) return [];

  const title = normalizeReviewTitle(movie.title);
  const year = Number(movie.year || movie.release_date?.substring(0, 4));
  const tmdbId = String(movie.tmdbId || movie.id || "");
  const manualId = String(movie.manualId || movie.id || "");

  return reviews.filter(review => {
    const reviewMovieId = String(review.movieId || "");
    const reviewTmdbId = String(review.tmdbId || "");
    const reviewManualId = String(review.manualId || "");

    const idMatch =
      (tmdbId && (
        reviewMovieId === tmdbId ||
        reviewTmdbId === tmdbId
      )) ||
      (manualId && (
        reviewMovieId === manualId ||
        reviewManualId === manualId
      ));

    const titleMatch =
      normalizeReviewTitle(review.movieTitle) === title;

    const yearMatch =
      !review.movieYear ||
      Number(review.movieYear) === year;

    return Boolean(idMatch || (titleMatch && yearMatch));
  });
}

// ========================================
// NORMALIZAR NOTAS
// ========================================

function getSharedReviewScore(review) {
  let score;
  let maxScore;

  if (
    review.score !== null &&
    review.score !== undefined &&
    review.score !== ""
  ) {
    score = Number(review.score);
    maxScore = Number(review.scoreMax || 100);
  } else if (
    review.editorialScore !== null &&
    review.editorialScore !== undefined &&
    review.editorialScore !== ""
  ) {
    score = Number(review.editorialScore);
    maxScore = Number(review.editorialScoreMax || 100);
  } else {
    return null;
  }

  if (
    !Number.isFinite(score) ||
    !Number.isFinite(maxScore) ||
    maxScore <= 0 ||
    score < 0 ||
    score > maxScore
  ) {
    return null;
  }

  return (score / maxScore) * 100;
}

// ========================================
// IDENTIFICAR REGISTROS PRÉ-AGREGADOS
// ========================================

function isPreAggregatedReview(review) {
  const critic = normalizeReviewTitle(review.critic);

  return (
    critic.includes("mediadoscriticosdoveiculo") ||
    critic.includes("mediadoscriticos") ||
    critic.includes("mediadoscriticas")
  );
}

// ========================================
// REMOVER DUPLICATAS
// ========================================

function getUniqueScoredReviews(reviews, numericOnly = false) {
  const uniqueReviews = [];
  const seenReviews = new Set();

  reviews.forEach(review => {
    const score = getSharedReviewScore(review);

    if (score === null) return;

    // O Selo Ipê considera somente notas numéricas publicadas.
    if (
      numericOnly &&
      (
        review.score === null ||
        review.score === undefined ||
        review.score === "" ||
        !Number.isFinite(Number(review.score))
      )
    ) {
      return;
    }

    const url = String(review.reviewUrl || "")
      .trim()
      .toLowerCase()
      .replace(/#.*$/, "")
      .replace(/\/$/, "");

    const identity = url
      ? `url:${url}`
      : [
          normalizeReviewTitle(review.outlet),
          normalizeReviewTitle(review.critic),
          review.score ?? "",
          review.scoreMax || 100,
          review.editorialScore ?? "",
          review.editorialScoreMax || 100
        ].join("|");

    if (seenReviews.has(identity)) return;

    seenReviews.add(identity);
    uniqueReviews.push(review);
  });

  return uniqueReviews;
}

// ========================================
// AGRUPAR CRÍTICAS POR PUBLICAÇÃO
// ========================================

function getPublicationAggregates(reviews) {
  const groups = new Map();

  reviews.forEach((review, index) => {
    const score = getSharedReviewScore(review);

    if (score === null) return;

    const outlet = normalizeReviewTitle(review.outlet);

    // Registros sem publicação identificada não são agrupados
    // artificialmente em um único veículo.
    const publicationKey = outlet
      ? outlet
      : `sempublicacao${index}`;

    if (!groups.has(publicationKey)) {
      groups.set(publicationKey, []);
    }

    groups.get(publicationKey).push({
      review,
      score
    });
  });

  const aggregates = [];

  groups.forEach(group => {
    // Se houver avaliações individuais e uma média já cadastrada
    // para o mesmo veículo, priorizar as avaliações individuais.
    const individualReviews = group.filter(
      item => !isPreAggregatedReview(item.review)
    );

    const selectedGroup = individualReviews.length > 0
      ? individualReviews
      : group;

    const total = selectedGroup.reduce(
      (sum, item) => sum + item.score,
      0
    );

    const average = total / selectedGroup.length;

    const weightValue = Number(
      selectedGroup[0].review.weight
    );

    const weight =
      Number.isFinite(weightValue) && weightValue > 0
        ? weightValue
        : 1;

    aggregates.push({
      outlet: selectedGroup[0].review.outlet || "Publicação não identificada",
      average,
      weight,
      count: selectedGroup.length,
      reviews: selectedGroup.map(item => item.review)
    });
  });

  return aggregates;
}

// ========================================
// CALCULAR MÉDIA PONDERADA POR PUBLICAÇÃO
// ========================================

function getSharedMovieScore(movie, reviews) {
  const movieReviews = getSharedMovieReviews(movie, reviews);

  const uniqueReviews = getUniqueScoredReviews(movieReviews);

  const publications = getPublicationAggregates(uniqueReviews);

  let totalPoints = 0;
  let totalWeight = 0;

  publications.forEach(publication => {
    totalPoints += publication.average * publication.weight;
    totalWeight += publication.weight;
  });

  if (totalWeight === 0) return null;

  return {
    average: totalPoints / totalWeight,

    // Quantidade de avaliações individuais únicas.
    count: uniqueReviews.length,

    // Quantidade de publicações que contribuíram para a média.
    publicationCount: publications.length,

    // Dados das médias internas de cada publicação.
    publications
  };
}

// ========================================
// CLASSE VISUAL DA NOTA
// ========================================

function getSharedScoreClass(score) {
  const roundedScore = Math.round(score);

  if (roundedScore <= 48) return "score-red";
  if (roundedScore <= 60) return "score-yellow";

  return "score-green";
}

// ========================================
// SELO IPÊ — CRITÉRIOS DE ELEGIBILIDADE
// ========================================

function getIpeSealEligibility(movie, reviews) {
  const movieReviews = getSharedMovieReviews(movie, reviews);

  // Somente notas numéricas publicadas pelas fontes.
  const uniqueReviews = getUniqueScoredReviews(
    movieReviews,
    true
  );

  // A média do selo também respeita a regra de uma contribuição
  // por publicação.
  const publications = getPublicationAggregates(uniqueReviews);

  let totalPoints = 0;
  let totalWeight = 0;

  publications.forEach(publication => {
    totalPoints += publication.average * publication.weight;
    totalWeight += publication.weight;
  });

  const average = totalWeight > 0
    ? totalPoints / totalWeight
    : 0;

  const publicationCount = publications.length;
  const count = uniqueReviews.length;

  return {
    eligible:
      count >= 10 &&
      publicationCount >= 5 &&
      average > 81,

    average,
    count,
    publicationCount
  };
}
