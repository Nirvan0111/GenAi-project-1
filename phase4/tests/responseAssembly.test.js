const { assembleRecommendations } = require("../responseAssembly");

describe("Phase 4: Response Assembly & API Contract", () => {
  const rankedRestaurants = [
    {
      name: "Budget Bites",
      address: "123 Main St",
      url: "http://example.com/budget-bites",
      location: "Indiranagar",
      "listed_in(city)": "Bangalore",
      cuisines: "North Indian, Chinese",
      normalizedRating: 3.8,
      normalizedCost: { min: 300, max: 300, raw: "300" },
      _score: 5.1,
    },
    {
      name: "Fine Dine",
      address: "456 High St",
      url: "http://example.com/fine-dine",
      location: "Koramangala",
      "listed_in(city)": "Bangalore",
      cuisines: "Italian, Continental",
      normalizedRating: 4.6,
      normalizedCost: { min: 1200, max: 1500, raw: "1200-1500" },
      _score: 7.3,
    },
  ];

  const reasoningItems = [
    {
      name: "Budget Bites",
      reasoning: "Good for budget-friendly North Indian meals in Indiranagar.",
    },
    {
      name: "Fine Dine",
      reasoning: "Great choice for upscale Italian dining with high ratings.",
    },
  ];

  test("assembles final API contract with merged reasoning", () => {
    const result = assembleRecommendations(rankedRestaurants, reasoningItems);

    expect(result).toHaveProperty("recommendations");
    expect(Array.isArray(result.recommendations)).toBe(true);
    expect(result.recommendations).toHaveLength(2);

    const [first, second] = result.recommendations;

    expect(first).toEqual({
      name: "Budget Bites",
      address: "123 Main St",
      rating: 3.8,
      cost: { min: 300, max: 300, raw: "300" },
      url: "http://example.com/budget-bites",
      cuisines: "North Indian, Chinese",
      location: "Indiranagar",
      reasoning: reasoningItems[0].reasoning,
    });

    expect(second.reasoning).toBe(reasoningItems[1].reasoning);
    expect(second.rating).toBe(4.6);
    expect(second.location).toBe("Koramangala");
  });

  test("handles missing or partial reasoning gracefully", () => {
    const partialReasoning = [
      {
        name: "Budget Bites",
        reasoning: "Only Budget Bites has explicit reasoning.",
      },
    ];

    const result = assembleRecommendations(rankedRestaurants, partialReasoning);

    expect(result.recommendations).toHaveLength(2);
    const [first, second] = result.recommendations;

    expect(first.reasoning).toBe("Only Budget Bites has explicit reasoning.");
    expect(second.reasoning).toBe(""); // no reasoning found for Fine Dine
  });

  test("falls back to city when location is missing", () => {
    const rankedWithMissingLocation = [
      {
        ...rankedRestaurants[0],
        location: null,
      },
    ];

    const result = assembleRecommendations(rankedWithMissingLocation, reasoningItems);

    expect(result.recommendations).toHaveLength(1);
    expect(result.recommendations[0].location).toBe("Bangalore");
  });

  test("applies limit option to recommendations", () => {
    const result = assembleRecommendations(rankedRestaurants, reasoningItems, { limit: 1 });

    expect(result.recommendations).toHaveLength(1);
    expect(result.recommendations[0].name).toBe("Budget Bites");
  });

  test("handles empty inputs safely", () => {
    const result = assembleRecommendations(null, null);

    expect(result).toHaveProperty("recommendations");
    expect(Array.isArray(result.recommendations)).toBe(true);
    expect(result.recommendations).toHaveLength(0);
  });
});

