const fs = require("fs");
const readline = require("readline");

const BASE_URL = "https://sehgalmotors.pk";
const OUT_FILE = "./scraped_products.ndjson";
const MAX_PAGES = 100; // 100 * 250 = 25,000 max (raise later if needed)
const DELAY_MS = 800;

const IGNORE_TAGS = new Set([
  "from erp",
  "featured",
  "new arrival",
  "sale",
  "best seller",
]);

const CATEGORY_RULES = [
  { category: "Paint Protection Film", match: /\b(ppf|paint protection|vinyl wrap|car wrap|tint|ceramic coating)\b/i },
  { category: "Horns", match: /\b(horn|horns|siren|hooter|buzzer)\b/i },
  { category: "Modifications", match: /\b(bull bar|roll bar|body kit|spoiler|diffuser|side step|roof rack|grille|grill|snorkel|skid plate|exhaust|fender|canopy)\b/i },
  { category: "LED & Lighting", match: /\b(led|hid|headlight|bulb|fog lamp|fog light|drl|tail light|brake lamp|ambient light|light bar|lighting)\b/i },
  { category: "Gadgets", match: /\b(extinguisher|dash ?cam|camera|charger|vacuum|inflator|compressor|holder|tracker|gps|music|stereo|audio|speaker|cable|sleeve|adapter|bluetooth|multimedia|android panel|inverter|jump starter|alarm|sensor)\b/i },
  { category: "Car Care", match: /\b(car care|micro ?fiber|towel|wash|shampoo|polish|wax|compound|cleaner|detailing|restorer|perfume|freshener|sponge|brush|chamois)\b/i },
  { category: "Interior", match: /\b(interior|floor mat|tpe|mats?|seat|steering|dashboard|sun ?shade|armrest|console|cushion|pillow|pedal|gear knob|organizer|key cover|trunk mat)\b/i },
  { category: "Exterior", match: /\b(exterior|wiper|mirror|door guard|visor|mud ?flap|top cover|car cover|emblem|decal|sticker|handle|garnish|chrome|antenna|number plate|deflector|weather strip)\b/i },
];

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

function cleanDescription(html = "") {
  return String(html || "")
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<iframe[\s\S]*?<\/iframe>/gi, " ")
    .replace(/<[^>]*>/g, " ")
    .replace(/&nbsp;|&ensp;|&emsp;/gi, " ")
    .replace(/&rsquo;|&#8217;|&#39;/gi, "'")
    .replace(/&amp;/gi, "&")
    .replace(/&quot;/gi, '"')
    .replace(/sehgal\s*motors(\.pk)?/gi, "DOOM Motors")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 300);
}

function classifyCategory(tags = [], vendor = "", title = "") {
  const vLow = String(vendor || "").toLowerCase().trim();
  const cleanTags = tags
    .map((t) => String(t).replace(/\s+/g, " ").trim())
    .filter((t) => {
      const low = t.toLowerCase();
      if (!low || IGNORE_TAGS.has(low)) return false;
      if (low === vLow || low === "sehgal motors") return false;
      if (/^min\s+\d+\s+off$/.test(low)) return false;
      return true;
    });

  const haystack = `${cleanTags.join(" ")} ${title}`;
  const hit = CATEGORY_RULES.find((r) => r.match.test(haystack));
  const subCategory = cleanTags[0]
    ? cleanTags[0].replace(/\b\w/g, (c) => c.toUpperCase())
    : "";

  return {
    category: hit ? hit.category : "Exterior",
    subCategory,
  };
}

function pickDealTag(tags = [], price = 0, compareAtPrice = 0) {
  const has60Tag = tags.some((t) => /min\s*60\s*off/i.test(String(t)));
  const pctOff =
    compareAtPrice > price && compareAtPrice > 0
      ? (compareAtPrice - price) / compareAtPrice
      : 0;

  if (has60Tag || pctOff >= 0.6) return "60-off";
  if (pctOff >= 0.5) return "half-price";
  if (price > 0 && price <= 799) return "under-799";
  if (price > 0 && price <= 999) return "under-999";
  return "";
}

function mapProduct(p, seenSkus, seenSlugs) {
  const v = p.variants?.[0] || {};
  const price = Math.max(0, Math.round(Number(v.price) || 0));
  const rawCompare = Math.round(Number(v.compare_at_price) || 0);
  const compareAtPrice = rawCompare > price ? rawCompare : 0;

  const title =
    String(p.title || "")
      .replace(/sehgal\s*motors(\.pk)?/gi, "DOOM Motors")
      .trim() || `Product ${p.id}`;

  const { category, subCategory } = classifyCategory(p.tags, p.vendor, title);

  let slug = String(p.handle || `product-${p.id}`).toLowerCase().trim();
  if (!slug || seenSlugs.has(slug)) slug = `${slug || "product"}-${p.id}`;
  seenSlugs.add(slug);

  let sku = String(v.sku || "").trim();
  if (!sku || seenSkus.has(sku)) {
    sku = sku ? `${sku}-${p.id}` : `DM-IMP-${p.id}`;
  }
  seenSkus.add(sku);

  const rawVendor = String(p.vendor || "").trim();
  const brand = /sehgal/i.test(rawVendor) ? "DOOM Motors" : rawVendor || "Maximus";

  return {
    title,
    slug,
    sku,
    price,
    compareAtPrice,
    category,
    subCategory,
    brand,
    images: (p.images || []).slice(0, 2).map((img) => img.src).filter(Boolean),
    stock: v.available ? 15 : 0,
    rating: 4.7,
    reviewCount: 0,
    reviews: [],
    compatibleVehicles: [],
    isTrending: false,
    isBestSeller: false,
    isFlashSale: false,
    dealTag: pickDealTag(p.tags, price, compareAtPrice),
    hornTone: "",
    description: cleanDescription(p.body_html),
    keyFeatures: [],
    specificFeatures: { material: "", quality: "", performance: "" },
    benefits: [],
    installSteps: [],
    availableBranches: [],
  };
}

async function fetchPageWithRetry(url, attempts = 3) {
  for (let i = 1; i <= attempts; i++) {
    try {
      const res = await fetch(url, { headers: { Accept: "application/json" } });
      if (res.status === 429 || res.status === 503) {
        const retryAfter = Number(res.headers.get("retry-after")) || i * 4;
        console.log(`Rate limited (${res.status}). Waiting ${retryAfter}s...`);
        await sleep(retryAfter * 1000);
        continue;
      }
      return res;
    } catch (err) {
      if (i === attempts) throw err;
      console.log(`Network blip (${err.message}). Retrying in ${i * 2}s...`);
      await sleep(i * 2000);
    }
  }
  return null;
}

async function scrapeToNdjson() {
  const stream = fs.createWriteStream(OUT_FILE, { flags: "w" });
  const seenIds = new Set();
  const seenSkus = new Set();
  const seenSlugs = new Set();
  let total = 0;

  for (let page = 1; page <= MAX_PAGES; page++) {
    const url = `${BASE_URL}/products.json?limit=250&page=${page}`;
    const res = await fetchPageWithRetry(url);
    if (!res || !res.ok) {
      console.log(`Stopped at page ${page} (HTTP ${res?.status ?? "no response"})`);
      break;
    }

    const contentType = res.headers.get("content-type") || "";
    if (!contentType.includes("application/json")) {
      console.log(`Page ${page} returned non-JSON — stopping.`);
      break;
    }

    const data = await res.json();
    const items = data.products || [];
    if (items.length === 0) {
      console.log(`Done! Reached end of catalog at page ${page}.`);
      break;
    }

    let added = 0;
    for (const p of items) {
      if (seenIds.has(p.id)) continue;
      seenIds.add(p.id);
      stream.write(JSON.stringify(mapProduct(p, seenSkus, seenSlugs)) + "\n");
      added++;
      total++;
    }

    if (added === 0) {
      console.log(`Page ${page} returned only duplicates (endpoint cap reached) — stopping.`);
      break;
    }

    console.log(`Page ${page}: +${added} (total: ${total})`);
    await sleep(DELAY_MS);
  }

  await new Promise((resolve, reject) => {
    stream.on("error", reject);
    stream.end(resolve);
  });

  const mb = (fs.statSync(OUT_FILE).size / (1024 * 1024)).toFixed(2);
  console.log(`Saved ${total} products to ${OUT_FILE} (${mb} MB).`);
}

async function importToMongo() {
  require("dotenv").config();
  const mongoose = require("mongoose");
  const Product = require("./src/models/Product");

  await mongoose.connect(process.env.MONGODB_URI);
  console.log("Connected to MongoDB.");

  const rl = readline.createInterface({
    input: fs.createReadStream(OUT_FILE),
    crlfDelay: Infinity,
  });

  const BATCH_SIZE = 1000;
  let ops = [];
  let processed = 0;
  let inserted = 0;
  let skipped = 0;

  async function flush() {
    if (!ops.length) return;
    const batchLen = ops.length;
    try {
      const res = await Product.bulkWrite(ops, { ordered: false });
      inserted += res.upsertedCount || 0;
    } catch (err) {
      const onlyDuplicates =
        Array.isArray(err.writeErrors) &&
        err.writeErrors.length > 0 &&
        err.writeErrors.every((e) => e.code === 11000);
      if (onlyDuplicates) {
        skipped += err.writeErrors.length;
        inserted += err.result?.upsertedCount ?? err.result?.nUpserted ?? 0;
      } else {
        throw err;
      }
    }
    processed += batchLen;
    console.log(`Processed ${processed} (inserted: ${inserted}, skipped dups: ${skipped})`);
    ops = [];
  }

  for await (const line of rl) {
    if (!line.trim()) continue;
    const doc = JSON.parse(line);
    ops.push({
      updateOne: {
        filter: { sku: doc.sku },
        update: { $setOnInsert: doc },
        upsert: true,
      },
    });
    if (ops.length >= BATCH_SIZE) await flush();
  }
  await flush();

  await mongoose.disconnect();
  console.log(`Bulk import complete. Inserted: ${inserted}, skipped duplicates: ${skipped}.`);
}

const mode = process.argv[2];
if (mode === "--import-only") {
  importToMongo().catch((err) => {
    console.error(err);
    process.exit(1);
  });
} else {
  scrapeToNdjson().catch((err) => {
    console.error(err);
    process.exit(1);
  });
}