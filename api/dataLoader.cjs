const fs = require("node:fs/promises");
const path = require("node:path");

const CACHE_PATH = path.resolve(__dirname, "zomato.cache.json");

async function loadZomatoRecords({ maxRows = 2000, useCache = true } = {}) {
  if (useCache) {
    const cached = await tryReadCache();
    if (cached) return cached;
  }

  const rows = await fetchRowsFromHuggingFace({ maxRows });
  if (useCache) {
    await writeCache(rows);
  }
  return rows;
}

async function fetchRowsFromHuggingFace({ maxRows }) {
  const dataset = "ManikaSaini/zomato-restaurant-recommendation";
  const config = "default";
  const split = "train";

  const all = [];
  let offset = 0;
  const pageSize = 100; // HF datasets-server default-friendly

  while (all.length < maxRows) {
    const length = Math.min(pageSize, maxRows - all.length);
    const url =
      "https://datasets-server.huggingface.co/rows" +
      `?dataset=${encodeURIComponent(dataset)}` +
      `&config=${encodeURIComponent(config)}` +
      `&split=${encodeURIComponent(split)}` +
      `&offset=${offset}` +
      `&length=${length}`;

    const res = await fetch(url, {
      headers: { "user-agent": "genai-project-1/1.0" },
    });
    if (!res.ok) {
      const text = await res.text().catch(() => "");
      throw new Error(`HuggingFace rows fetch failed: ${res.status} ${text}`.trim());
    }

    const json = await res.json();
    const rows = Array.isArray(json?.rows) ? json.rows : [];
    if (rows.length === 0) break;

    for (const r of rows) {
      // datasets-server rows look like: { row: { ...columns }, ... }
      all.push(r.row ?? r);
    }

    offset += rows.length;
    if (rows.length < length) break;
  }

  return all;
}

async function tryReadCache() {
  try {
    const content = await fs.readFile(CACHE_PATH, "utf8");
    const parsed = JSON.parse(content);
    if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    return null;
  } catch {
    return null;
  }
}

async function writeCache(records) {
  try {
    await fs.writeFile(CACHE_PATH, JSON.stringify(records, null, 2), "utf8");
  } catch {
    // Cache is best-effort; ignore failures.
  }
}

module.exports = {
  loadZomatoRecords,
};

