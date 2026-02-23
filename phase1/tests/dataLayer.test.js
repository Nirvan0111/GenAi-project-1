const {
  RestaurantDataLayer,
  normalizeRestaurant,
  parseRating,
  parseApproxCost,
} = require("../dataLayer");

describe("Phase 1: Data Ingestion & Storage Layer", () => {
  describe("parseRating", () => {
    test("parses standard rating format '4.1/5'", () => {
      expect(parseRating("4.1/5")).toBeCloseTo(4.1);
    });

    test("parses plain numeric rating", () => {
      expect(parseRating("3.9")).toBeCloseTo(3.9);
    });

    test("returns null for NEW, -, or empty", () => {
      expect(parseRating("NEW")).toBeNull();
      expect(parseRating("-")).toBeNull();
      expect(parseRating("")).toBeNull();
      expect(parseRating(null)).toBeNull();
    });
  });

  describe("parseApproxCost", () => {
    test("parses single numeric cost", () => {
      const result = parseApproxCost("300");
      expect(result).toEqual({ min: 300, max: 300, raw: "300" });
    });

    test("parses range cost", () => {
      const result = parseApproxCost("300-500");
      expect(result).toEqual({ min: 300, max: 500, raw: "300-500" });
    });

    test("parses cost with commas and currency symbols", () => {
      const result = parseApproxCost("₹1,200");
      expect(result).toEqual({ min: 1200, max: 1200, raw: "₹1,200" });
    });

    test("handles empty or invalid cost gracefully", () => {
      expect(parseApproxCost("")).toEqual({ min: null, max: null, raw: "" });
      expect(parseApproxCost(null)).toEqual({ min: null, max: null, raw: null });
    });
  });

  describe("normalizeRestaurant", () => {
    test("adds normalizedRating and normalizedCost fields", () => {
      const raw = {
        name: "Test Restaurant",
        rate: "4.5/5",
        "approx_cost(for two people)": "400",
      };

      const normalized = normalizeRestaurant(raw);

      expect(normalized).toHaveProperty("normalizedRating", 4.5);
      expect(normalized).toHaveProperty("normalizedCost");
      expect(normalized.normalizedCost).toEqual({ min: 400, max: 400, raw: "400" });
      // Original fields should be preserved
      expect(normalized.name).toBe("Test Restaurant");
    });
  });

  describe("RestaurantDataLayer", () => {
    const rawRecords = [
      {
        name: "A",
        rate: "4.0/5",
        "approx_cost(for two people)": "300",
        location: "Indiranagar",
      },
      {
        name: "B",
        rate: "NEW",
        "approx_cost(for two people)": "500-700",
        location: "Koramangala",
      },
    ];

    test("stores normalized records in memory", () => {
      const layer = RestaurantDataLayer.fromRawRecords(rawRecords);
      const all = layer.getAll();

      expect(all).toHaveLength(2);
      all.forEach((record) => {
        expect(record).toHaveProperty("normalizedRating");
        expect(record).toHaveProperty("normalizedCost");
      });
    });

    test("query returns filtered normalized records", () => {
      const layer = RestaurantDataLayer.fromRawRecords(rawRecords);

      const withRating = layer.query((r) => r.normalizedRating !== null);
      expect(withRating).toHaveLength(1);
      expect(withRating[0].name).toBe("A");

      const inKoramangala = layer.query((r) => r.location === "Koramangala");
      expect(inKoramangala).toHaveLength(1);
      expect(inKoramangala[0].name).toBe("B");
    });

    test("query with no predicate returns all normalized records", () => {
      const layer = RestaurantDataLayer.fromRawRecords(rawRecords);
      const all = layer.query();
      expect(all).toHaveLength(2);
    });
  });
});

