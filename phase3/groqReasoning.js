const Groq = require("groq-sdk");

const groqClient = new Groq({
  apiKey: process.env.GROQ_API_KEY,
});

/**
 * Phase 3: LLM Reasoning Service (Groq)
 *
 * Given top-N restaurants and user preferences, calls Groq to generate
 * structured reasoning for each restaurant.
 *
 * @param {Array<Object>} restaurants - Normalized restaurant records from Phase 2.
 *   Expected fields (used in prompt): name, location, cuisines, normalizedRating,
 *   normalizedCost, dish_liked, approx_cost(for two people), url.
 * @param {Object} userPreferences - The original user filters/preferences.
 *   Example: { priceRange: {min, max}, location, minRating, cuisineType }.
 * @returns {Promise<Array<{ name: string, reasoning: string }>>}
 */
async function generateGroqReasoning(restaurants, userPreferences = {}) {
  if (!Array.isArray(restaurants) || restaurants.length === 0) {
    return [];
  }

  if (!process.env.GROQ_API_KEY) {
    throw new Error("GROQ_API_KEY is not set");
  }

  const systemPrompt =
    "You are an assistant that explains restaurant recommendations clearly and concisely. " +
    "Given a set of candidate restaurants and user preferences, you must explain why each restaurant is a good fit. " +
    "Respond ONLY with JSON in the specified format.";

  const userPrompt = buildUserPrompt(restaurants, userPreferences);

  const response = await groqClient.chat.completions.create({
    model: "llama-3.3-70b-versatile",
    temperature: 0.3,
    response_format: { type: "json_object" },
    messages: [
      { role: "system", content: systemPrompt },
      { role: "user", content: userPrompt },
    ],
  });

  const content = response?.choices?.[0]?.message?.content;
  if (!content) {
    throw new Error("Groq response did not contain content");
  }

  let parsed;
  try {
    parsed = JSON.parse(content);
  } catch (err) {
    throw new Error("Failed to parse Groq JSON response");
  }

  if (!parsed || !Array.isArray(parsed.recommendations)) {
    throw new Error("Groq JSON response missing 'recommendations' array");
  }

  const byName = new Map(restaurants.map((r) => [String(r.name), r]));

  return parsed.recommendations
    .filter((item) => item && typeof item.name === "string" && typeof item.reasoning === "string")
    .filter((item) => byName.has(String(item.name)))
    .map((item) => ({
      name: item.name,
      reasoning: item.reasoning,
    }));
}

function buildUserPrompt(restaurants, userPreferences) {
  const prefsSummary = summarizePreferences(userPreferences);

  const restaurantSummaries = restaurants.map((r, index) => {
    const cost = r.normalizedCost || {};
    const costRange =
      typeof cost.min === "number" && typeof cost.max === "number"
        ? `${cost.min}-${cost.max}`
        : "unknown";

    return {
      index,
      name: r.name,
      location: r.location || r["listed_in(city)"] || null,
      cuisines: r.cuisines || null,
      rating: r.normalizedRating ?? null,
      costRange,
      dishLiked: r.dish_liked || null,
    };
  });

  return JSON.stringify(
    {
      instructions:
        "For each restaurant, provide a short explanation (1–3 sentences) of why it matches the user's preferences. " +
        "Return JSON with the shape: { \"recommendations\": [ { \"name\": string, \"reasoning\": string } ] }.",
      userPreferences: prefsSummary,
      candidates: restaurantSummaries,
    },
    null,
    2
  );
}

function summarizePreferences(prefs = {}) {
  const summary = {};

  if (prefs.priceRange && (prefs.priceRange.min != null || prefs.priceRange.max != null)) {
    summary.priceRange = prefs.priceRange;
  }
  if (prefs.location) {
    summary.location = prefs.location;
  }
  if (prefs.minRating != null) {
    summary.minRating = prefs.minRating;
  }
  if (prefs.cuisineType) {
    summary.cuisineType = prefs.cuisineType;
  }

  return summary;
}

module.exports = {
  generateGroqReasoning,
};

