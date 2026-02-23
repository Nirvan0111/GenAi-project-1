class RestaurantDataLayer {
  constructor(rawRecords) {
    this.records = Array.isArray(rawRecords) ? rawRecords.map(normalizeRestaurant) : [];
  }

  static fromRawRecords(rawRecords) {
    return new RestaurantDataLayer(rawRecords);
  }

  getAll() {
    return this.records;
  }

  /**
   * Basic query interface for Phase 2 and tests.
   * Accepts a predicate function and returns matching normalized records.
   */
  query(predicate) {
    if (typeof predicate !== "function") {
      return [...this.records];
    }
    return this.records.filter(predicate);
  }
}

function normalizeRestaurant(raw) {
  const rate = parseRating(raw?.rate);
  const cost = parseApproxCost(raw?.["approx_cost(for two people)"]);

  return {
    ...raw,
    normalizedRating: rate,
    normalizedCost: cost,
  };
}

function parseRating(rateStr) {
  if (!rateStr || typeof rateStr !== "string") return null;
  const trimmed = rateStr.trim().toUpperCase();
  if (!trimmed || trimmed === "NEW" || trimmed === "-" || trimmed === "N/A") {
    return null;
  }

  const match = trimmed.match(/([0-9]+(?:\.[0-9]+)?)/);
  if (!match) return null;
  const value = parseFloat(match[1]);
  if (Number.isNaN(value)) return null;
  return value;
}

function parseApproxCost(costStr) {
  if (!costStr || typeof costStr !== "string") {
    return { min: null, max: null, raw: costStr ?? null };
  }

  const cleaned = costStr
    .replace(/,/g, "")
    .replace(/[₹$]/g, "")
    .trim();

  if (!cleaned) {
    return { min: null, max: null, raw: costStr };
  }

  if (cleaned.includes("-")) {
    const [minPart, maxPart] = cleaned.split("-").map((part) => part.trim());
    const min = parseInt(minPart, 10);
    const max = parseInt(maxPart, 10);
    return {
      min: Number.isNaN(min) ? null : min,
      max: Number.isNaN(max) ? null : max,
      raw: costStr,
    };
  }

  const value = parseInt(cleaned, 10);
  if (Number.isNaN(value)) {
    return { min: null, max: null, raw: costStr };
  }

  return { min: value, max: value, raw: costStr };
}

module.exports = {
  RestaurantDataLayer,
  normalizeRestaurant,
  parseRating,
  parseApproxCost,
};

