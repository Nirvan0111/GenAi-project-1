/** @jest-environment node */

const path = require("path");
const dotenv = require("dotenv");

// Load .env from project root
dotenv.config({ path: path.resolve(__dirname, "../../.env") });

const { generateGroqReasoning } = require("../groqReasoning");

describe("Phase 3 Integration: Groq Reasoning Service", () => {
  jest.setTimeout(30000);

  test("GROQ_API_KEY loads correctly from .env", () => {
    expect(process.env.GROQ_API_KEY).toBeDefined();
    expect(process.env.GROQ_API_KEY).toMatch(/^gsk_/);
  });

  test("LLM is called successfully and returns a valid recommendations array", async () => {
    const restaurants = [
      {
        name: "Test Bistro",
        location: "Indiranagar",
        "listed_in(city)": "Bangalore",
        cuisines: "Italian, Continental",
        normalizedRating: 4.5,
        normalizedCost: { min: 800, max: 1000, raw: "800-1000" },
        dish_liked: "Pasta, Tiramisu",
      },
      {
        name: "Spicy Treats",
        location: "Koramangala",
        "listed_in(city)": "Bangalore",
        cuisines: "North Indian, Chinese",
        normalizedRating: 4.1,
        normalizedCost: { min: 400, max: 600, raw: "400-600" },
        dish_liked: "Paneer Tikka, Momos",
      },
    ];

    const userPreferences = {
      priceRange: { min: 300, max: 900 },
      location: "Bangalore",
      minRating: 4.0,
      cuisineType: "Italian",
    };

    const result = await generateGroqReasoning(restaurants, userPreferences);

    expect(Array.isArray(result)).toBe(true);
    expect(result.length).toBeGreaterThan(0);

    for (const item of result) {
      expect(typeof item.name).toBe("string");
      expect(item.name.length).toBeGreaterThan(0);
      expect(typeof item.reasoning).toBe("string");
      expect(item.reasoning.length).toBeGreaterThan(0);
    }
  });
});

