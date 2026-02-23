const { RestaurantDataLayer } = require("../../phase1/dataLayer");
const {
  filterAndRank,
  passesPriceFilter,
  passesLocationFilter,
  passesRatingFilter,
  passesCuisineFilter,
  computeScore,
} = require("../filterAndRank");

describe("Phase 2: Filter & Rank Service", () => {
  const baseRecords = [
    {
      name: "Budget Bites",
      rate: "3.8/5",
      "approx_cost(for two people)": "300",
      location: "Indiranagar",
      "listed_in(city)": "Bangalore",
      cuisines: "North Indian, Chinese",
      votes: 120,
    },
    {
      name: "Fine Dine",
      rate: "4.6/5",
      "approx_cost(for two people)": "1200-1500",
      location: "Koramangala",
      "listed_in(city)": "Bangalore",
      cuisines: "Italian, Continental",
      votes: 450,
    },
    {
      name: "Casual Eatery",
      rate: "NEW",
      "approx_cost(for two people)": "500",
      location: "Whitefield",
      "listed_in(city)": "Bangalore",
      cuisines: "Fast Food",
      votes: 5,
    },
  ];

  const dataLayer = RestaurantDataLayer.fromRawRecords(baseRecords);

  describe("individual filter helpers", () => {
    const normalized = dataLayer.getAll();

    test("passesPriceFilter respects price range", () => {
      const cheap = normalized.find((r) => r.name === "Budget Bites");
      const expensive = normalized.find((r) => r.name === "Fine Dine");

      expect(passesPriceFilter(cheap, { min: 200, max: 400 })).toBe(true);
      expect(passesPriceFilter(expensive, { min: 200, max: 400 })).toBe(false);
      expect(passesPriceFilter(cheap, null)).toBe(true);
    });

    test("passesLocationFilter matches location, city, or address", () => {
      const restaurant = normalized.find((r) => r.name === "Fine Dine");

      expect(passesLocationFilter(restaurant, "Koramangala")).toBe(true);
      expect(passesLocationFilter(restaurant, "bangalore")).toBe(true);
      expect(passesLocationFilter(restaurant, "Indiranagar")).toBe(false);
      expect(passesLocationFilter(restaurant, "")).toBe(true);
    });

    test("passesRatingFilter applies minimum rating when provided", () => {
      const cheap = normalized.find((r) => r.name === "Budget Bites");
      const fine = normalized.find((r) => r.name === "Fine Dine");
      const casual = normalized.find((r) => r.name === "Casual Eatery");

      expect(passesRatingFilter(cheap, 3.5)).toBe(true);
      expect(passesRatingFilter(cheap, 4.0)).toBe(false);
      expect(passesRatingFilter(fine, 4.5)).toBe(true);
      expect(passesRatingFilter(casual, 3.0)).toBe(false); // NEW -> null rating
      expect(passesRatingFilter(cheap, null)).toBe(true);
    });

    test("passesCuisineFilter matches cuisine substring", () => {
      const cheap = normalized.find((r) => r.name === "Budget Bites");
      const fine = normalized.find((r) => r.name === "Fine Dine");

      expect(passesCuisineFilter(cheap, "North Indian")).toBe(true);
      expect(passesCuisineFilter(cheap, "italian")).toBe(false);
      expect(passesCuisineFilter(fine, "Italian")).toBe(true);
      expect(passesCuisineFilter(fine, "")).toBe(true);
    });
  });

  describe("computeScore", () => {
    test("higher rating and more votes yields higher score", () => {
      const [cheap, fine] = dataLayer.getAll();

      const cheapScore = computeScore(cheap);
      const fineScore = computeScore(fine);

      expect(fineScore).toBeGreaterThan(cheapScore);
    });

    test("handles missing rating or votes gracefully", () => {
      const noRating = { normalizedRating: null, votes: 10 };
      const noVotes = { normalizedRating: 4.0, votes: null };

      expect(() => computeScore(noRating)).not.toThrow();
      expect(() => computeScore(noVotes)).not.toThrow();
    });
  });

  describe("filterAndRank end-to-end", () => {
    test("applies all filters and returns ranked results", () => {
      const results = filterAndRank(dataLayer, {
        priceRange: { min: 200, max: 800 },
        location: "Bangalore",
        minRating: 3.5,
        cuisineType: "North Indian",
      });

      expect(results).toHaveLength(1);
      expect(results[0].name).toBe("Budget Bites");
      expect(typeof results[0]._score).toBe("number");
    });

    test("respects limit parameter for top-N", () => {
      const results = filterAndRank(dataLayer, {}, 1);
      expect(results).toHaveLength(1);

      const all = filterAndRank(dataLayer, {}, 10);
      expect(all.length).toBeLessThanOrEqual(3);
    });

    test("returns empty array when no restaurant matches filters", () => {
      const results = filterAndRank(dataLayer, {
        priceRange: { min: 5000, max: 6000 },
      });

      expect(results).toEqual([]);
    });
  });
});

