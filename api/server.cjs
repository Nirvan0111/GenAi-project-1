require("dotenv").config({ path: require("node:path").resolve(__dirname, "../.env") });
require("groq-sdk/shims/node");

const express = require("express");
const cors = require("cors");

const { RestaurantDataLayer } = require("../phase1/dataLayer");
const { filterAndRank } = require("../phase2/filterAndRank");
const { generateGroqReasoning } = require("../phase3/groqReasoning");
const { assembleRecommendations } = require("../phase4/responseAssembly");
const { loadZomatoRecords } = require("./dataLoader.cjs");

const PORT = process.env.API_PORT ? Number(process.env.API_PORT) : 4000;
const WEB_ORIGIN = process.env.WEB_ORIGIN || "http://localhost:3000";
const MAX_ROWS = process.env.DATA_MAX_ROWS ? Number(process.env.DATA_MAX_ROWS) : 2000;

async function main() {
  const app = express();
  app.use(cors({ origin: WEB_ORIGIN }));
  app.use(express.json({ limit: "1mb" }));

  let dataLayer = null;
  let loadError = null;

  async function ensureDataLayer() {
    if (dataLayer) return dataLayer;
    try {
      const raw = await loadZomatoRecords({ maxRows: MAX_ROWS, useCache: true });
      dataLayer = RestaurantDataLayer.fromRawRecords(raw);
      return dataLayer;
    } catch (err) {
      loadError = err;
      throw err;
    }
  }

  app.get("/health", async (req, res) => {
    try {
      await ensureDataLayer();
      res.json({
        ok: true,
        datasetLoaded: true,
        maxRows: MAX_ROWS,
        groqKeyPresent: Boolean(process.env.GROQ_API_KEY),
      });
    } catch (err) {
      res.status(500).json({
        ok: false,
        datasetLoaded: false,
        error: String(loadError || err),
        groqKeyPresent: Boolean(process.env.GROQ_API_KEY),
      });
    }
  });

  app.get("/api/cuisines", async (req, res) => {
    try {
      const raw = await loadZomatoRecords({ maxRows: MAX_ROWS, useCache: true });
      const cuisineSet = new Set();
      for (const r of raw) {
        if (r.cuisines) {
          String(r.cuisines).split(",").forEach((c) => {
            const t = c.trim();
            if (t) cuisineSet.add(t);
          });
        }
      }
      const cuisines = [...cuisineSet].sort();
      res.json({ cuisines });
    } catch (err) {
      res.status(500).json({ error: String(err) });
    }
  });

  app.post("/api/recommend", async (req, res) => {
    try {
      const body = req.body || {};
      const filters = {
        priceRange: body.priceRange || undefined,
        location: body.location || undefined,
        minRating: body.minRating != null ? Number(body.minRating) : undefined,
        cuisineType: body.cuisineType || undefined,
      };

      const limit = body.limit != null ? Number(body.limit) : 10;
      const reasoningEnabled = body.reasoningEnabled !== false;

      const layer = await ensureDataLayer();
      const ranked = filterAndRank(layer, filters, limit);

      const reasoning = reasoningEnabled ? await generateGroqReasoning(ranked, filters) : [];
      const payload = assembleRecommendations(ranked, reasoning);

      res.json(payload);
    } catch (err) {
      res.status(500).json({ error: String(err) });
    }
  });

  app.listen(PORT, () => {
    // eslint-disable-next-line no-console
    console.log(`API listening on http://localhost:${PORT}`);
    // eslint-disable-next-line no-console
    console.log(`CORS origin: ${WEB_ORIGIN}`);
  });
}

main().catch((err) => {
  // eslint-disable-next-line no-console
  console.error(err);
  process.exit(1);
});

