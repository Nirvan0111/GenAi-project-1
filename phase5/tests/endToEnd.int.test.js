/** @jest-environment node */

const path = require("path");
const dotenv = require("dotenv");

dotenv.config({ path: path.resolve(__dirname, "../../.env") });

const { RestaurantDataLayer } = require("../../phase1/dataLayer");
const { filterAndRank } = require("../../phase2/filterAndRank");
const { generateGroqReasoning } = require("../../phase3/groqReasoning");
const { assembleRecommendations } = require("../../phase4/responseAssembly");

describe("End-to-end integration: Phases 1–4", () => {
  jest.setTimeout(40000);

  test("produces final recommendations with reasoning", async () => {
    const rawRecords = [
      {
        name: "Test Bistro",
        rate: "4.5/5",
        "approx_cost(for two people)": "800-1000",
        location: "Indiranagar",
        "listed_in(city)": "Bangalore",
        cuisines: "Italian, Continental",
        dish_liked: "Pasta, Tiramisu",
        url: "http://example.com/test-bistro",
        address: "123 Food Street",
        votes: 250,
      },
      {
        name: "Spicy Treats",
        rate: "4.1/5",
        "approx_cost(for two people)": "400-600",
        location: "Koramangala",
        "listed_in(city)": "Bangalore",
        cuisines: "North Indian, Chinese",
        dish_liked: "Paneer Tikka, Momos",
        url: "http://example.com/spicy-treats",
        address: "45 Spice Avenue",
        votes: 180,
      },
    ];

    const dataLayer = RestaurantDataLayer.fromRawRecords(rawRecords);

    const filters = {
      priceRange: { min: 300, max: 1000 },
      location: "Bangalore",
      minRating: 4.0,
      cuisineType: "Italian",
    };

    const ranked = filterAndRank(dataLayer, filters, 5);
    expect(ranked.length).toBeGreaterThan(0);

    const reasoning = await generateGroqReasoning(ranked, filters);
    expect(Array.isArray(reasoning)).toBe(true);
    expect(reasoning.length).toBeGreaterThan(0);

    const finalResponse = assembleRecommendations(ranked, reasoning);

    expect(finalResponse).toHaveProperty("recommendations");
    expect(Array.isArray(finalResponse.recommendations)).toBe(true);
    expect(finalResponse.recommendations.length).toBeGreaterThan(0);

    const rec = finalResponse.recommendations[0];
    expect(typeof rec.name).toBe("string");
    expect(rec.name.length).toBeGreaterThan(0);
    expect(rec.rating).not.toBeNull();
    expect(rec.cost).not.toBeNull();
    expect(typeof rec.reasoning).toBe("string");
    expect(rec.reasoning.length).toBeGreaterThan(0);
  });
});

