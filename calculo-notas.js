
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
// CALCULAR MÉDIA PONDERADA
// ========================================

function getSharedMovieScore(movie, reviews) {
  const movieReviews = getSharedMovieReviews(movie, reviews);

  let totalPoints = 0;
  let totalWeight = 0;
  let count = 0;

  movieReviews.forEach(review => {
    const score = getSharedReviewScore(review);

    if (score === null) return;

    const weight = Number(review.weight);
    const validWeight =
      Number.isFinite(weight) && weight > 0
        ? weight
        : 1;

    totalPoints += score * validWeight;
    totalWeight += validWeight;
    count++;
  });

  if (totalWeight === 0) return null;

  return {
    average: totalPoints / totalWeight,
    count
  };
}

// ========================================
// CLASSE VISUAL DA NOTA
// ========================================

function getSharedScoreClass(score) {

  const roundedScore = Math.round(score);

  if (score <= 48) return "score-red";
  if (score <= 60) return "score-yellow";
  return "score-green";
}
// ========================================
// SELO IPÊ — CRITÉRIOS DE ELEGIBILIDADE
// ========================================

function getIpeSealEligibility(movie, reviews) {
  const movieReviews = getSharedMovieReviews(movie, reviews);

  // Somente notas numéricas publicadas pelas fontes
  const numericReviews = movieReviews.filter(review => {
    return (
      review.score !== null &&
      review.score !== undefined &&
      review.score !== "" &&
      Number.isFinite(Number(review.score)) &&
      Number(review.scoreMax || 100) > 0
    );
  });

  // Evitar contar a mesma crítica duas vezes
  const uniqueReviews = [];
  const seenReviews = new Set();

  numericReviews.forEach(review => {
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
          review.score,
          review.scoreMax || 100,
          review.originalScore || ""
        ].join("|");

    if (seenReviews.has(identity)) return;

    seenReviews.add(identity);
    uniqueReviews.push(review);
  });

  // Calcular média ponderada somente das notas numéricas
  let totalPoints = 0;
  let totalWeight = 0;

  uniqueReviews.forEach(review => {
    const score = getSharedReviewScore(review);

    if (score === null) return;

    const weight = Number(review.weight);
    const validWeight =
      Number.isFinite(weight) && weight > 0
        ? weight
        : 1;

    totalPoints += score * validWeight;
    totalWeight += validWeight;
  });

  const average = totalWeight > 0
    ? totalPoints / totalWeight
    : 0;

  // Identificar publicações distintas
  const publications = new Set(
    uniqueReviews
      .map(review => normalizeReviewTitle(review.outlet))
      .filter(Boolean)
  );

  const count = uniqueReviews.length;
  const publicationCount = publications.size;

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
