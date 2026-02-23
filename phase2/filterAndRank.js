const { RestaurantDataLayer } = require("../phase1/dataLayer");

/**
 * Phase 2: Filter & Rank Service
 *
 * This module assumes Phase 1 has already normalized the dataset and exposes it
 * through RestaurantDataLayer.
 */

/**
 * @typedef {Object} UserFilters
 * @property {{ min?: number|null, max?: number|null }} [priceRange]
 * @property {string} [location] - Area/neighborhood or city substring.
 * @property {number} [minRating] - Minimum acceptable rating (e.g., 3.5).
 * @property {string} [cuisineType] - Cuisine substring to match in `cuisines`.
 */

/**
 * Applies filters and ranking to the given data layer.
 *
 * @param {RestaurantDataLayer} dataLayer
 * @param {UserFilters} filters
 * @param {number} [limit=20] - Max number of restaurants to return (top-N).
 * @returns {Array<Object>} Ranked list of normalized restaurant records with score.
 */
function filterAndRank(dataLayer, filters = {}, limit = 20) {
  const all = dataLayer.getAll();

  const filtered = all.filter((r) => {
    if (!passesPriceFilter(r, filters.priceRange)) return false;
    if (!passesLocationFilter(r, filters.location)) return false;
    if (!passesRatingFilter(r, filters.minRating)) return false;
    if (!passesCuisineFilter(r, filters.cuisineType)) return false;
    return true;
  });

  const scored = filtered
    .map((r) => ({
      ...r,
      _score: computeScore(r, filters),
    }))
    .sort((a, b) => b._score - a._score);

  return scored.slice(0, limit);
}

function passesPriceFilter(record, priceRange) {
  if (!priceRange || (priceRange.min == null && priceRange.max == null)) return true;

  const norm = record.normalizedCost || {};
  const minCost = typeof norm.min === "number" ? norm.min : null;
  const maxCost = typeof norm.max === "number" ? norm.max : minCost;

  if (minCost == null && maxCost == null) return false;

  const lower = priceRange.min != null ? priceRange.min : -Infinity;
  const upper = priceRange.max != null ? priceRange.max : Infinity;

  const avg = minCost != null && maxCost != null ? (minCost + maxCost) / 2 : minCost ?? maxCost;
  if (avg == null) return false;

  return avg >= lower && avg <= upper;
}

function passesLocationFilter(record, location) {
  if (!location) return true;
  const needle = location.trim().toLowerCase();
  if (!needle) return true;

  const candidates = [record.location, record["listed_in(city)"], record.address]
    .filter(Boolean)
    .map((x) => String(x).toLowerCase());

  return candidates.some((field) => field.includes(needle));
}

function passesRatingFilter(record, minRating) {
  if (minRating == null) return true;
  const rating = record.normalizedRating;
  if (rating == null) return false;
  return rating >= minRating;
}

function passesCuisineFilter(record, cuisineType) {
  if (!cuisineType) return true;
  const needle = cuisineType.trim().toLowerCase();
  if (!needle) return true;
  if (!record.cuisines) return false;
  return String(record.cuisines).toLowerCase().includes(needle);
}

/**
 * Compute a ranking score for a restaurant.
 *
 * Simple heuristic:
 * - Base on rating (0–5) and votes (popularity)
 * - Small cuisine/location relevance bonus already applied through filtering.
 */
function computeScore(record) {
  const rating = typeof record.normalizedRating === "number" ? record.normalizedRating : 0;
  const votes = typeof record.votes === "number" ? record.votes : 0;

  const ratingScore = rating; // 0–5
  const popularityScore = Math.log10(votes + 1); // diminishing returns

  return ratingScore * 2 + popularityScore; // weight rating higher than popularity
}

module.exports = {
  filterAndRank,
  passesPriceFilter,
  passesLocationFilter,
  passesRatingFilter,
  passesCuisineFilter,
  computeScore,
};

