/**
 * Phase 4: Response Assembly & API Contract
 *
 * Merges ranked restaurant records from Phase 2 with reasoning from Phase 3
 * into the final API contract:
 *
 * {
 *   recommendations: [
 *     {
 *       name,
 *       address,
 *       rating,
 *       cost,
 *       url,
 *       cuisines,
 *       location,
 *       reasoning
 *     }
 *   ]
 * }
 *
 * Notes:
 * - Does not call Groq or Phase 2 directly; it just merges data passed in.
 * - Handles missing reasoning gracefully by leaving `reasoning` empty.
 */

/**
 * @param {Array<Object>} rankedRestaurants - Output of Phase 2 (normalized records, may include _score).
 * @param {Array<{ name: string, reasoning: string }>} reasoningItems - Output of Phase 3.
 * @param {Object} [options]
 * @param {number} [options.limit] - Optional override to truncate recommendations.
 * @returns {{ recommendations: Array<Object> }}
 */
function assembleRecommendations(rankedRestaurants, reasoningItems = [], options = {}) {
  const list = Array.isArray(rankedRestaurants) ? rankedRestaurants : [];
  const reasons = Array.isArray(reasoningItems) ? reasoningItems : [];

  const reasoningByName = new Map(
    reasons
      .filter((r) => r && typeof r.name === "string")
      .map((r) => [r.name, r.reasoning || ""])
  );

  const mapped = list.map((r) => {
    const reasoning = reasoningByName.get(r.name) || "";

    return {
      name: r.name,
      address: r.address ?? null,
      rating: r.normalizedRating ?? null,
      cost: r.normalizedCost ?? null,
      url: r.url ?? null,
      cuisines: r.cuisines ?? null,
      location: r.location ?? r["listed_in(city)"] ?? null,
      reasoning,
    };
  });

  const limited =
    typeof options.limit === "number" && options.limit >= 0
      ? mapped.slice(0, options.limit)
      : mapped;

  return {
    recommendations: limited,
  };
}

module.exports = {
  assembleRecommendations,
};

