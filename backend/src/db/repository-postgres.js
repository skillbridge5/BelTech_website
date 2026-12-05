/**
 * BelTech Repository - PostgreSQL Implementation
 * Migrated from Supabase to standalone PostgreSQL
 * 
 * Preserves:
 * - All existing function signatures
 * - Local JSON fallback mechanisms
 * - Insights pending synchronization
 * - Error handling and retry logic
 */

import { pool } from "./postgres.js";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { randomUUID } from "crypto";
import os from "os";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const STORE_PATH = path.join(__dirname, "../../data/content-store.json");

// ===== INSIGHTS STORE PATH =====
let INSIGHTS_STORE_PATH = null;
let insightsStoreInitialized = false;

function initInsightsStorePath() {
  if (insightsStoreInitialized) return INSIGHTS_STORE_PATH;
  insightsStoreInitialized = true;

  const candidates = [
    process.env.INSIGHTS_STORE_PATH,
    path.join(os.homedir(), "beltech-data", "insights-store.json"),
    path.join(__dirname, "../../data/insights-store.json"),
  ];

  for (const candidate of candidates) {
    if (!candidate) continue;
    try {
      const dir = path.dirname(candidate);
      if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
      // Test write
      fs.writeFileSync(candidate, JSON.stringify({ insights: [] }, null, 2), { flag: "a+" });
      INSIGHTS_STORE_PATH = candidate;
      console.log(`[Insights] Using store: ${candidate}`);
      return candidate;
    } catch (err) {
      // Try next candidate
    }
  }

  throw new Error("[Insights] Could not initialize any writable insights store path");
}

function readInsightsStore() {
  const storePath = initInsightsStorePath();
  try {
    if (!fs.existsSync(storePath)) return [];
    const raw = fs.readFileSync(storePath, "utf8");
    if (!raw.trim()) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed.insights) ? parsed.insights : [];
  } catch (err) {
    console.error("[Insights] Failed to read insights store, attempting recovery:", err.message);
    const bakPath = storePath + ".bak";
    if (fs.existsSync(bakPath)) {
      try {
        const bakRaw = fs.readFileSync(bakPath, "utf8");
        const bakParsed = JSON.parse(bakRaw);
        const recovered = Array.isArray(bakParsed.insights) ? bakParsed.insights : [];
        console.log(`[Insights] Recovered ${recovered.length} insights from backup`);
        writeInsightsStore(recovered);
        return recovered;
      } catch (bakErr) {
        console.error("[Insights] Backup also corrupted:", bakErr.message);
      }
    }
    const corruptPath = `${storePath}.corrupt-${Date.now()}`;
    try {
      fs.copyFileSync(storePath, corruptPath);
      console.log(`[Insights] Corrupt file saved to ${corruptPath}`);
    } catch {}
    return [];
  }
}

function writeInsightsStore(insights) {
  const storePath = initInsightsStorePath();
  const dir = path.dirname(storePath);
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });

  if (fs.existsSync(storePath)) {
    try {
      const current = fs.readFileSync(storePath, "utf8");
      if (current.trim()) {
        JSON.parse(current);
        fs.writeFileSync(storePath + ".bak", current);
      }
    } catch {}
  }

  const content = JSON.stringify({ insights: Array.isArray(insights) ? insights : [] }, null, 2);
  const tmpPath = storePath + ".tmp";
  fs.writeFileSync(tmpPath, content);
  fs.renameSync(tmpPath, storePath);
}

let insightsPostgresCooldown = { until: 0 };
let pendingSyncLock = false;

// ===== DATABASE ERROR DETECTION =====
function isDatabaseError(error) {
  const msg = String(error?.message || error || "").toLowerCase();
  const code = error?.code;
  return (
    msg.includes("econnrefused") ||
    msg.includes("enotfound") ||
    msg.includes("timeout") ||
    msg.includes("connection") ||
    msg.includes("does not exist") ||
    code === "ECONNREFUSED" ||
    code === "ETIMEDOUT" ||
    code === "42P01" || // undefined_table
    code === "42703" || // undefined_column
    code === "23505" // unique_violation is not an error we should retry
  );
}

function hasConfiguredDatabase() {
  const url = process.env.DATABASE_URL || "";
  if (!url) return false;
  const lower = url.toLowerCase();
  if (
    lower.includes("placeholder") ||
    lower.includes("change-this") ||
    lower.includes("example") ||
    url.length < 20
  ) {
    return false;
  }
  return true;
}

// ===== DATABASE AVAILABILITY CHECKS =====
let databaseCheck = { checkedAt: 0, available: false, warned: false };

export async function isDatabaseAvailable() {
  if (!hasConfiguredDatabase()) {
    if (!databaseCheck.warned) {
      console.log("[Database] Using local content store (DATABASE_URL not configured)");
      databaseCheck.warned = true;
    }
    return false;
  }
  
  if (Date.now() - databaseCheck.checkedAt < 60_000) {
    return databaseCheck.available;
  }

  try {
    const result = await pool.query("SELECT 1 as test");
    const ok = result.rows.length > 0;
    databaseCheck = { checkedAt: Date.now(), available: ok, warned: true };
    if (!ok && !databaseCheck.warned) {
      console.warn("[Database] PostgreSQL check failed, using local fallback");
    }
    return ok;
  } catch (err) {
    console.error("[Database] PostgreSQL unavailable:", err.message);
    databaseCheck = { checkedAt: Date.now(), available: false, warned: true };
    return false;
  }
}

async function isInsightsPostgresAvailable() {
  if (!hasConfiguredDatabase()) return false;
  if (Date.now() < insightsPostgresCooldown.until) return false;
  
  try {
    const result = await pool.query("SELECT 1 FROM insights LIMIT 1");
    return true;
  } catch (err) {
    if (isDatabaseError(err)) {
      console.error("[Insights] PostgreSQL unavailable, cooling down for 15s:", err.message);
      insightsPostgresCooldown.until = Date.now() + 15000;
    }
    return false;
  }
}

// ===== PENDING INSIGHTS SYNCHRONIZATION =====
async function syncPendingInsights() {
  if (pendingSyncLock) return;
  if (!(await isInsightsPostgresAvailable())) return;
  pendingSyncLock = true;

  try {
    const local = readInsightsStore();
    const pending = local.filter((item) => item._pending);
    if (pending.length === 0) {
      pendingSyncLock = false;
      return;
    }

    console.log(`[Insights] Syncing ${pending.length} pending insight(s) to PostgreSQL`);
    
    for (const item of pending) {
      try {
        // Check if exists
        const checkResult = await pool.query(
          "SELECT id FROM insights WHERE id = $1",
          [item.id]
        );

        let synced = null;
        if (checkResult.rows.length > 0) {
          // Update existing
          const result = await pool.query(
            `UPDATE insights 
             SET title = $1, description = $2, detail = $3, date = $4, image_url = $5
             WHERE id = $6
             RETURNING *`,
            [
              item.title || "",
              item.description || "",
              item.detail || "",
              item.date || new Date().toISOString(),
              item.image_url || "",
              item.id
            ]
          );
          synced = result.rows[0];
        } else {
          // Insert new
          const result = await pool.query(
            `INSERT INTO insights (id, title, description, detail, date, image_url, created_at)
             VALUES ($1, $2, $3, $4, $5, $6, $7)
             RETURNING *`,
            [
              item.id,
              item.title || "",
              item.description || "",
              item.detail || "",
              item.date || new Date().toISOString(),
              item.image_url || "",
              item.created_at || new Date().toISOString()
            ]
          );
          synced = result.rows[0];
        }

        if (synced) {
          const idx = local.findIndex((x) => x.id === item.id);
          if (idx >= 0) {
            local[idx] = { ...synced, _pending: undefined };
          }
        }
      } catch (err) {
        console.error(`[Insights] Failed to sync pending insight ${item.id}:`, err.message);
      }
    }

    writeInsightsStore(local);
  } finally {
    pendingSyncLock = false;
  }
}

// ===== LOCAL STORE HELPERS =====
function readStore() {
  const empty = { products: [], solutions: [], testimonials: [], insights: [], contacts: [] };
  try {
    if (!fs.existsSync(STORE_PATH)) return empty;
    const raw = fs.readFileSync(STORE_PATH, "utf8");
    const parsed = JSON.parse(raw);
    return {
      products: Array.isArray(parsed.products) ? parsed.products : [],
      solutions: Array.isArray(parsed.solutions) ? parsed.solutions : [],
      testimonials: Array.isArray(parsed.testimonials) ? parsed.testimonials : [],
      insights: Array.isArray(parsed.insights) ? parsed.insights : [],
      contacts: Array.isArray(parsed.contacts) ? parsed.contacts : [],
    };
  } catch (err) {
    console.error("Failed to read content store:", err);
    return empty;
  }
}

function writeStore(store) {
  const dir = path.dirname(STORE_PATH);
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(STORE_PATH, JSON.stringify(store, null, 2));
}

function normalizeKey(value) {
  return String(value || "").trim().toLowerCase();
}

function sharesIdentity(a, b) {
  const idA = normalizeKey(a?.id);
  const idB = normalizeKey(b?.id);
  if (idA && idA === idB) return true;

  const titleA = normalizeKey(a?.title || a?.name);
  const titleB = normalizeKey(b?.title || b?.name);
  if (titleA && titleA === titleB) return true;

  const linkA = normalizeKey(a?.link);
  const linkB = normalizeKey(b?.link);
  if (linkA && linkA === linkB) return true;

  return false;
}

function mergeContent(remoteRows, localRows) {
  const merged = [];
  for (const row of localRows || []) {
    if (!row || typeof row !== "object") continue;
    if (!merged.some((existing) => sharesIdentity(row, existing))) merged.push(row);
  }
  for (const row of remoteRows || []) {
    if (!row || typeof row !== "object") continue;
    const idx = merged.findIndex((existing) => sharesIdentity(row, existing));
    if (idx === -1) merged.push(row);
    else merged[idx] = { ...merged[idx], ...row };
  }
  return merged;
}

function sortByPriority(rows) {
  return [...rows].sort((a, b) => {
    const priorityA = a.priority ?? 0;
    const priorityB = b.priority ?? 0;
    if (priorityA !== priorityB) return priorityA - priorityB;
    return (
      new Date(b.created_at || b.createdAt || 0).getTime() -
      new Date(a.created_at || a.createdAt || 0).getTime()
    );
  });
}

function sortByDate(rows) {
  return [...rows].sort(
    (a, b) =>
      new Date(b.date || b.created_at || b.createdAt || 0).getTime() -
      new Date(a.date || a.created_at || a.createdAt || 0).getTime()
  );
}

function upsertLocal(collection, row) {
  const store = readStore();
  const list = store[collection];
  if (!Array.isArray(list) || !row?.id) return;
  const idx = list.findIndex((item) => item.id === row.id);
  if (idx >= 0) list[idx] = { ...list[idx], ...row };
  else list.unshift(row);
  writeStore(store);
}

function removeLocal(collection, id) {
  const store = readStore();
  const list = store[collection];
  if (!Array.isArray(list)) return false;
  const next = list.filter((item) => item.id !== id);
  if (next.length === list.length) return false;
  store[collection] = next;
  writeStore(store);
  return true;
}

// ===== MAPPER FUNCTIONS =====
export const mapProduct = (row) => ({
  _id: row.id,
  id: row.id,
  title: row.title || "",
  description: row.description || "",
  detail: row.detail || row.content || "",
  kicker: row.kicker || "",
  modules: row.modules || "",
  flow: row.flow || "",
  imageUrl: row.image_url || "",
  image_url: row.image_url || "",
  link: row.link || "",
  priority: row.priority ?? 0,
  createdAt: row.created_at || new Date().toISOString(),
});

export const mapSolution = (row) => ({
  _id: row.id,
  id: row.id,
  title: row.title || "",
  description: row.description || "",
  detail: row.detail || "",
  situation: row.situation || "",
  built: row.built || "",
  impact: row.impact || "",
  imageUrl: row.image_url || "",
  image_url: row.image_url || "",
  link: row.link || "",
  priority: row.priority ?? 0,
  createdAt: row.created_at || new Date().toISOString(),
});

export const mapInsight = (row) => ({
  _id: row.id,
  id: row.id,
  title: row.title || "",
  description: row.description || "",
  detail: row.detail || "",
  date: row.date || new Date().toISOString(),
  imageUrl: row.image_url || "",
  image_url: row.image_url || "",
  createdAt: row.created_at || new Date().toISOString(),
});

export const mapTestimonial = (row) => ({
  _id: row.id,
  id: row.id,
  name: row.name || "",
  testimonial: row.testimonial || "",
  imageUrl: row.image_url || "",
  image_url: row.image_url || "",
  priority: row.priority ?? 0,
  createdAt: row.created_at || new Date().toISOString(),
});

export const mapContact = (row) => ({
  id: row.id,
  _id: row.id,
  name: row.name || "",
  last_name: row.last_name || "",
  lastName: row.last_name || "",
  email: row.email || "",
  phone: row.phone || "",
  organization: row.organization || "",
  message: row.message || "",
  status: row.status || "new",
  created_at: row.created_at || new Date().toISOString(),
  createdAt: row.created_at || new Date().toISOString(),
});

// ======================== PRODUCTS ========================

export async function getProducts() {
  if (await isDatabaseAvailable()) {
    try {
      const result = await pool.query(
        "SELECT * FROM products ORDER BY priority ASC, created_at DESC"
      );
      if (result.rows.length > 0) {
        const merged = mergeContent(result.rows, readStore().products);
        return sortByPriority(merged).map(mapProduct);
      }
    } catch (err) {
      if (isDatabaseError(err)) {
        console.error("[Products] PostgreSQL error:", err.message);
        databaseCheck.available = false;
      }
    }
  }

  return sortByPriority(readStore().products).map(mapProduct);
}

export async function getProductById(id) {
  if (await isDatabaseAvailable()) {
    try {
      const result = await pool.query(
        "SELECT * FROM products WHERE id = $1",
        [id]
      );
      if (result.rows.length > 0) {
        return mapProduct(result.rows[0]);
      }
    } catch (err) {
      console.error("[Products] getProductById error:", err.message);
    }
  }

  const store = readStore();
  const row = store.products.find((p) => p.id === id);
  return row ? mapProduct(row) : null;
}

export async function createProduct(payload) {
  const row = {
    id: randomUUID(),
    title: payload.title || "",
    description: payload.description || "",
    kicker: payload.kicker || "",
    detail: payload.detail || payload.content || "",
    modules: payload.modules || "",
    flow: payload.flow || "",
    image_url: payload.image_url || payload.imageUrl || "",
    link: payload.link || "",
    priority: typeof payload.priority === "number" ? Math.round(payload.priority) : 0,
    created_at: new Date().toISOString(),
  };

  let createdProduct = null;

  if (await isDatabaseAvailable()) {
    try {
      const result = await pool.query(
        `INSERT INTO products (id, title, description, kicker, detail, modules, flow, image_url, link, priority, created_at)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
         RETURNING *`,
        [
          row.id,
          row.title,
          row.description,
          row.kicker,
          row.detail,
          row.modules,
          row.flow,
          row.image_url,
          row.link,
          row.priority,
          row.created_at
        ]
      );
      
      if (result.rows.length > 0) {
        createdProduct = mapProduct(result.rows[0]);
      }
    } catch (err) {
      console.error("[Products] createProduct error:", err.message);
    }
  }

  const store = readStore();
  const storeRow = createdProduct ? { ...row, id: createdProduct.id } : row;
  store.products.unshift(storeRow);
  writeStore(store);

  return createdProduct || mapProduct(row);
}

export async function updateProduct(id, updates) {
  let updatedProduct = null;

  if (await isDatabaseAvailable()) {
    try {
      const setClauses = [];
      const values = [];
      let paramIndex = 1;

      if (updates.title !== undefined) {
        setClauses.push(`title = $${paramIndex++}`);
        values.push(updates.title);
      }
      if (updates.description !== undefined) {
        setClauses.push(`description = $${paramIndex++}`);
        values.push(updates.description);
      }
      if (updates.kicker !== undefined) {
        setClauses.push(`kicker = $${paramIndex++}`);
        values.push(updates.kicker);
      }
      if (updates.detail !== undefined) {
        setClauses.push(`detail = $${paramIndex++}`);
        values.push(updates.detail);
      }
      if (updates.modules !== undefined) {
        setClauses.push(`modules = $${paramIndex++}`);
        values.push(updates.modules);
      }
      if (updates.flow !== undefined) {
        setClauses.push(`flow = $${paramIndex++}`);
        values.push(updates.flow);
      }
      if (updates.image_url !== undefined || updates.imageUrl !== undefined) {
        setClauses.push(`image_url = $${paramIndex++}`);
        values.push(updates.image_url ?? updates.imageUrl);
      }
      if (updates.link !== undefined) {
        setClauses.push(`link = $${paramIndex++}`);
        values.push(updates.link);
      }
      if (updates.priority !== undefined) {
        setClauses.push(`priority = $${paramIndex++}`);
        values.push(updates.priority);
      }

      if (setClauses.length > 0) {
        values.push(id);
        const result = await pool.query(
          `UPDATE products SET ${setClauses.join(", ")} WHERE id = $${paramIndex} RETURNING *`,
          values
        );
        
        if (result.rows.length > 0) {
          updatedProduct = mapProduct(result.rows[0]);
        }
      }
    } catch (err) {
      console.error("[Products] updateProduct error:", err.message);
    }
  }

  const store = readStore();
  const idx = store.products.findIndex((p) => p.id === id);
  if (idx >= 0) {
    store.products[idx] = {
      ...store.products[idx],
      ...(updates.title !== undefined && { title: updates.title }),
      ...(updates.description !== undefined && { description: updates.description }),
      ...(updates.kicker !== undefined && { kicker: updates.kicker }),
      ...(updates.detail !== undefined && { detail: updates.detail }),
      ...(updates.modules !== undefined && { modules: updates.modules }),
      ...(updates.flow !== undefined && { flow: updates.flow }),
      ...((updates.image_url !== undefined || updates.imageUrl !== undefined) && {
        image_url: updates.image_url ?? updates.imageUrl,
      }),
      ...(updates.link !== undefined && { link: updates.link }),
      ...(updates.priority !== undefined && { priority: updates.priority }),
    };
    writeStore(store);
    return mapProduct(store.products[idx]);
  }

  return updatedProduct;
}

export async function deleteProduct(id) {
  let remoteDeleted = false;
  let remoteChecked = false;

  if (await isDatabaseAvailable()) {
    remoteChecked = true;
    try {
      const result = await pool.query(
        "DELETE FROM products WHERE id = $1 RETURNING id",
        [id]
      );
      remoteDeleted = result.rows.length > 0;
    } catch (err) {
      if (isDatabaseError(err)) {
        console.error("[Products] deleteProduct error:", err.message);
        databaseCheck.available = false;
      } else {
        throw err;
      }
    }
  }

  const localDeleted = removeLocal("products", id);
  if (remoteChecked) return remoteDeleted || localDeleted;
  return localDeleted;
}

// ======================== SOLUTIONS ========================

export async function getSolutions() {
  if (await isDatabaseAvailable()) {
    try {
      const result = await pool.query(
        "SELECT * FROM solutions ORDER BY priority ASC, created_at DESC"
      );
      if (result.rows.length > 0) {
        const merged = mergeContent(result.rows, readStore().solutions);
        return sortByPriority(merged).map(mapSolution);
      }
    } catch (err) {
      if (isDatabaseError(err)) {
        console.error("[Solutions] PostgreSQL error:", err.message);
        databaseCheck.available = false;
      }
    }
  }

  return sortByPriority(readStore().solutions).map(mapSolution);
}

export async function getSolutionById(id) {
  if (await isDatabaseAvailable()) {
    try {
      const result = await pool.query(
        "SELECT * FROM solutions WHERE id = $1",
        [id]
      );
      if (result.rows.length > 0) {
        return mapSolution(result.rows[0]);
      }
    } catch (err) {
      console.error("[Solutions] getSolutionById error:", err.message);
    }
  }

  const store = readStore();
  const row = store.solutions.find((s) => s.id === id);
  return row ? mapSolution(row) : null;
}

export async function createSolution(payload) {
  const row = {
    id: randomUUID(),
    title: payload.title || "",
    description: payload.description || "",
    detail: payload.detail || "",
    situation: payload.situation || "",
    built: payload.built || "",
    impact: payload.impact || "",
    image_url: payload.image_url || payload.imageUrl || "",
    link: payload.link || "",
    priority: typeof payload.priority === "number" ? Math.round(payload.priority) : 0,
    created_at: new Date().toISOString(),
  };

  let created = null;

  if (await isDatabaseAvailable()) {
    try {
      const result = await pool.query(
        `INSERT INTO solutions (id, title, description, detail, situation, built, impact, image_url, link, priority, created_at)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
         RETURNING *`,
        [
          row.id,
          row.title,
          row.description,
          row.detail,
          row.situation,
          row.built,
          row.impact,
          row.image_url,
          row.link,
          row.priority,
          row.created_at
        ]
      );
      
      if (result.rows.length > 0) {
        created = mapSolution(result.rows[0]);
      }
    } catch (err) {
      console.error("[Solutions] createSolution error:", err.message);
    }
  }

  const storeRow = created ? { ...row, id: created.id } : row;
  upsertLocal("solutions", storeRow);
  return created || mapSolution(storeRow);
}

export async function updateSolution(id, updates) {
  let updated = null;

  if (await isDatabaseAvailable()) {
    try {
      const setClauses = [];
      const values = [];
      let paramIndex = 1;

      if (updates.title !== undefined) {
        setClauses.push(`title = $${paramIndex++}`);
        values.push(updates.title);
      }
      if (updates.description !== undefined) {
        setClauses.push(`description = $${paramIndex++}`);
        values.push(updates.description);
      }
      if (updates.detail !== undefined) {
        setClauses.push(`detail = $${paramIndex++}`);
        values.push(updates.detail);
      }
      if (updates.situation !== undefined) {
        setClauses.push(`situation = $${paramIndex++}`);
        values.push(updates.situation);
      }
      if (updates.built !== undefined) {
        setClauses.push(`built = $${paramIndex++}`);
        values.push(updates.built);
      }
      if (updates.impact !== undefined) {
        setClauses.push(`impact = $${paramIndex++}`);
        values.push(updates.impact);
      }
      if (updates.image_url !== undefined || updates.imageUrl !== undefined) {
        setClauses.push(`image_url = $${paramIndex++}`);
        values.push(updates.image_url ?? updates.imageUrl);
      }
      if (updates.link !== undefined) {
        setClauses.push(`link = $${paramIndex++}`);
        values.push(updates.link);
      }
      if (updates.priority !== undefined) {
        setClauses.push(`priority = $${paramIndex++}`);
        values.push(updates.priority);
      }

      if (setClauses.length > 0) {
        values.push(id);
        const result = await pool.query(
          `UPDATE solutions SET ${setClauses.join(", ")} WHERE id = $${paramIndex} RETURNING *`,
          values
        );
        
        if (result.rows.length > 0) {
          updated = mapSolution(result.rows[0]);
        }
      }
    } catch (err) {
      console.error("[Solutions] updateSolution error:", err.message);
    }
  }

  const store = readStore();
  const idx = store.solutions.findIndex((s) => s.id === id);
  if (idx >= 0) {
    store.solutions[idx] = {
      ...store.solutions[idx],
      ...(updates.title !== undefined && { title: updates.title }),
      ...(updates.description !== undefined && { description: updates.description }),
      ...(updates.detail !== undefined && { detail: updates.detail }),
      ...(updates.situation !== undefined && { situation: updates.situation }),
      ...(updates.built !== undefined && { built: updates.built }),
      ...(updates.impact !== undefined && { impact: updates.impact }),
      ...((updates.image_url !== undefined || updates.imageUrl !== undefined) && {
        image_url: updates.image_url ?? updates.imageUrl,
      }),
      ...(updates.link !== undefined && { link: updates.link }),
      ...(updates.priority !== undefined && { priority: updates.priority }),
    };
    writeStore(store);
    return mapSolution(store.solutions[idx]);
  }

  if (updated) {
    upsertLocal("solutions", {
      id: updated.id,
      title: updated.title,
      description: updated.description,
      detail: updated.detail,
      situation: updated.situation,
      built: updated.built,
      impact: updated.impact,
      image_url: updated.imageUrl,
      link: updated.link,
      priority: updated.priority,
      created_at: updated.createdAt,
    });
  }
  return updated;
}

export async function deleteSolution(id) {
  let remoteDeleted = false;
  let remoteChecked = false;

  if (await isDatabaseAvailable()) {
    remoteChecked = true;
    try {
      const result = await pool.query(
        "DELETE FROM solutions WHERE id = $1 RETURNING id",
        [id]
      );
      remoteDeleted = result.rows.length > 0;
    } catch (err) {
      if (isDatabaseError(err)) {
        console.error("[Solutions] deleteSolution error:", err.message);
        databaseCheck.available = false;
      } else {
        throw err;
      }
    }
  }

  const localDeleted = removeLocal("solutions", id);
  if (remoteChecked) return remoteDeleted || localDeleted;
  return localDeleted;
}

// ======================== INSIGHTS ========================

export async function getInsights() {
  let remote = [];
  let remoteSuccess = false;

  if (await isInsightsPostgresAvailable()) {
    try {
      // Optimized: SELECT only columns needed for listing (excludes large 'detail' field)
      const result = await pool.query(
        "SELECT id, title, description, date, image_url, created_at FROM insights ORDER BY date DESC"
      );

      if (result.rows.length >= 0) {
        remote = result.rows;
        remoteSuccess = true;
        void syncPendingInsights();
      }
    } catch (err) {
      console.error("[Insights] PostgreSQL read error:", err.message);
      
      // Retry once
      try {
        const retryResult = await pool.query(
          "SELECT id, title, description, date, image_url, created_at FROM insights ORDER BY date DESC"
        );
        remote = retryResult.rows;
        remoteSuccess = true;
        void syncPendingInsights();
      } catch (retryErr) {
        console.error("[Insights] Retry also failed:", retryErr.message);
        insightsPostgresCooldown.until = Date.now() + 15000;
      }
    }
  }

  const local = readInsightsStore();
  const legacy = readStore().insights || [];

  // Merge by id only, remote wins unless _pending
  const byId = new Map();

  for (const row of legacy) {
    if (row?.id) byId.set(row.id, row);
  }
  for (const row of local) {
    if (!row?.id) continue;
    if (row._pending) {
      byId.set(row.id, row);
    } else if (!byId.has(row.id)) {
      byId.set(row.id, row);
    }
  }
  for (const row of remote) {
    if (!row?.id) continue;
    const existing = byId.get(row.id);
    if (!existing || !existing._pending) {
      byId.set(row.id, row);
    }
  }

  const merged = Array.from(byId.values());

  // Save to mirror only if changed
  const currentLocal = readInsightsStore();
  const currentSig = JSON.stringify(currentLocal.map((x) => ({ id: x.id, title: x.title, _pending: x._pending })));
  const mergedSig = JSON.stringify(merged.map((x) => ({ id: x.id, title: x.title, _pending: x._pending })));
  if (currentSig !== mergedSig) {
    writeInsightsStore(merged);
  }

  return sortByDate(merged).map(mapInsight);
}

export async function getInsightById(id) {
  if (await isInsightsPostgresAvailable()) {
    try {
      const result = await pool.query(
        "SELECT * FROM insights WHERE id = $1",
        [id]
      );
      if (result.rows.length > 0) {
        return mapInsight(result.rows[0]);
      }
    } catch (err) {
      console.error("[Insights] getInsightById error:", err.message);
    }
  }

  const local = readInsightsStore();
  const row = local.find((i) => i.id === id);
  if (row) return mapInsight(row);

  const legacy = readStore().insights || [];
  const legacyRow = legacy.find((i) => i.id === id);
  return legacyRow ? mapInsight(legacyRow) : null;
}

export async function createInsight(payload) {
  const row = {
    id: randomUUID(),
    title: payload.title || "",
    description: payload.description || "",
    detail: payload.detail || "",
    date: payload.date || new Date().toISOString(),
    image_url: payload.image_url || payload.imageUrl || "",
    created_at: new Date().toISOString(),
  };

  let createdInsight = null;
  const hasDb = hasConfiguredDatabase();

  if (hasDb && (await isInsightsPostgresAvailable())) {
    try {
      const result = await pool.query(
        `INSERT INTO insights (id, title, description, detail, date, image_url, created_at)
         VALUES ($1, $2, $3, $4, $5, $6, $7)
         RETURNING *`,
        [
          row.id,
          row.title,
          row.description,
          row.detail,
          row.date,
          row.image_url,
          row.created_at
        ]
      );
      
      if (result.rows.length > 0) {
        createdInsight = mapInsight(result.rows[0]);
      }
    } catch (err) {
      console.error("[Insights] createInsight error:", err.message);
    }
  }

  const local = readInsightsStore();
  if (createdInsight) {
    local.unshift({ ...row, id: createdInsight.id });
  } else if (hasDb) {
    local.unshift({ ...row, _pending: true });
  } else {
    local.unshift(row);
  }
  writeInsightsStore(local);

  return createdInsight || mapInsight(row);
}

export async function updateInsight(id, updates) {
  let updatedInsight = null;
  const hasDb = hasConfiguredDatabase();

  if (hasDb && (await isInsightsPostgresAvailable())) {
    try {
      const setClauses = [];
      const values = [];
      let paramIndex = 1;

      if (updates.title !== undefined) {
        setClauses.push(`title = $${paramIndex++}`);
        values.push(updates.title);
      }
      if (updates.description !== undefined) {
        setClauses.push(`description = $${paramIndex++}`);
        values.push(updates.description);
      }
      if (updates.detail !== undefined) {
        setClauses.push(`detail = $${paramIndex++}`);
        values.push(updates.detail);
      }
      if (updates.date !== undefined) {
        setClauses.push(`date = $${paramIndex++}`);
        values.push(updates.date);
      }
      if (updates.image_url !== undefined || updates.imageUrl !== undefined) {
        setClauses.push(`image_url = $${paramIndex++}`);
        values.push(updates.image_url ?? updates.imageUrl);
      }

      if (setClauses.length > 0) {
        values.push(id);
        const result = await pool.query(
          `UPDATE insights SET ${setClauses.join(", ")} WHERE id = $${paramIndex} RETURNING *`,
          values
        );
        
        if (result.rows.length > 0) {
          updatedInsight = mapInsight(result.rows[0]);
        }
      }
    } catch (err) {
      console.error("[Insights] updateInsight error:", err.message);
    }
  }

  const local = readInsightsStore();
  const idx = local.findIndex((i) => i.id === id);
  if (idx >= 0) {
    local[idx] = {
      ...local[idx],
      ...(updates.title !== undefined && { title: updates.title }),
      ...(updates.description !== undefined && { description: updates.description }),
      ...(updates.detail !== undefined && { detail: updates.detail }),
      ...(updates.date !== undefined && { date: updates.date }),
      ...((updates.image_url !== undefined || updates.imageUrl !== undefined) && {
        image_url: updates.image_url ?? updates.imageUrl,
      }),
    };
    if (updatedInsight) {
      delete local[idx]._pending;
    } else if (hasDb) {
      local[idx]._pending = true;
    }
    writeInsightsStore(local);
    return mapInsight(local[idx]);
  }

  return updatedInsight;
}

export async function deleteInsight(id) {
  let remoteDeleted = false;
  let remoteChecked = false;
  const hasDb = hasConfiguredDatabase();

  if (hasDb) {
    if (!(await isInsightsPostgresAvailable())) {
      throw new Error("Cannot delete insight: PostgreSQL is currently unavailable");
    }
    remoteChecked = true;
    try {
      const result = await pool.query(
        "DELETE FROM insights WHERE id = $1 RETURNING id",
        [id]
      );
      remoteDeleted = result.rows.length > 0;
    } catch (err) {
      console.error("[Insights] deleteInsight error:", err.message);
      throw err;
    }
  }

  const local = readInsightsStore();
  const filtered = local.filter((i) => i.id !== id);
  const localDeleted = filtered.length < local.length;
  if (localDeleted) writeInsightsStore(filtered);

  const legacyDeleted = removeLocal("insights", id);

  if (remoteChecked) return remoteDeleted || localDeleted || legacyDeleted;
  return localDeleted || legacyDeleted;
}

// ======================== TESTIMONIALS ========================

export async function getTestimonials() {
  if (await isDatabaseAvailable()) {
    try {
      const result = await pool.query(
        "SELECT * FROM testimonials ORDER BY priority ASC, created_at DESC"
      );
      if (result.rows.length > 0) {
        const merged = mergeContent(result.rows, readStore().testimonials);
        return sortByPriority(merged).map(mapTestimonial);
      }
    } catch (err) {
      if (isDatabaseError(err)) {
        console.error("[Testimonials] PostgreSQL error:", err.message);
        databaseCheck.available = false;
      }
    }
  }

  return sortByPriority(readStore().testimonials).map(mapTestimonial);
}

export async function getTestimonialById(id) {
  if (await isDatabaseAvailable()) {
    try {
      const result = await pool.query(
        "SELECT * FROM testimonials WHERE id = $1",
        [id]
      );
      if (result.rows.length > 0) {
        return mapTestimonial(result.rows[0]);
      }
    } catch (err) {
      console.error("[Testimonials] getTestimonialById error:", err.message);
    }
  }

  const store = readStore();
  const row = store.testimonials.find((t) => t.id === id);
  return row ? mapTestimonial(row) : null;
}

export async function createTestimonial(payload) {
  const row = {
    id: randomUUID(),
    name: payload.name || "",
    testimonial: payload.testimonial || "",
    image_url: payload.image_url || payload.imageUrl || "",
    priority: typeof payload.priority === "number" ? Math.round(payload.priority) : 0,
    created_at: new Date().toISOString(),
  };

  let created = null;

  if (await isDatabaseAvailable()) {
    try {
      const result = await pool.query(
        `INSERT INTO testimonials (id, name, testimonial, image_url, priority, created_at)
         VALUES ($1, $2, $3, $4, $5, $6)
         RETURNING *`,
        [
          row.id,
          row.name,
          row.testimonial,
          row.image_url,
          row.priority,
          row.created_at
        ]
      );
      
      if (result.rows.length > 0) {
        created = mapTestimonial(result.rows[0]);
      }
    } catch (err) {
      console.error("[Testimonials] createTestimonial error:", err.message);
    }
  }

  const storeRow = created ? { ...row, id: created.id } : row;
  upsertLocal("testimonials", storeRow);
  return created || mapTestimonial(storeRow);
}

export async function updateTestimonial(id, updates) {
  let updated = null;

  if (await isDatabaseAvailable()) {
    try {
      const setClauses = [];
      const values = [];
      let paramIndex = 1;

      if (updates.name !== undefined) {
        setClauses.push(`name = $${paramIndex++}`);
        values.push(updates.name);
      }
      if (updates.testimonial !== undefined) {
        setClauses.push(`testimonial = $${paramIndex++}`);
        values.push(updates.testimonial);
      }
      if (updates.image_url !== undefined || updates.imageUrl !== undefined) {
        setClauses.push(`image_url = $${paramIndex++}`);
        values.push(updates.image_url ?? updates.imageUrl);
      }
      if (updates.priority !== undefined) {
        setClauses.push(`priority = $${paramIndex++}`);
        values.push(updates.priority);
      }

      if (setClauses.length > 0) {
        values.push(id);
        const result = await pool.query(
          `UPDATE testimonials SET ${setClauses.join(", ")} WHERE id = $${paramIndex} RETURNING *`,
          values
        );
        
        if (result.rows.length > 0) {
          updated = mapTestimonial(result.rows[0]);
        }
      }
    } catch (err) {
      console.error("[Testimonials] updateTestimonial error:", err.message);
    }
  }

  const store = readStore();
  const idx = store.testimonials.findIndex((t) => t.id === id);
  if (idx >= 0) {
    store.testimonials[idx] = {
      ...store.testimonials[idx],
      ...(updates.name !== undefined && { name: updates.name }),
      ...(updates.testimonial !== undefined && { testimonial: updates.testimonial }),
      ...((updates.image_url !== undefined || updates.imageUrl !== undefined) && {
        image_url: updates.image_url ?? updates.imageUrl,
      }),
      ...(updates.priority !== undefined && { priority: updates.priority }),
    };
    writeStore(store);
    return mapTestimonial(store.testimonials[idx]);
  }

  if (updated) {
    upsertLocal("testimonials", {
      id: updated.id,
      name: updated.name,
      testimonial: updated.testimonial,
      image_url: updated.imageUrl,
      priority: updated.priority,
      created_at: updated.createdAt,
    });
  }
  return updated;
}

export async function deleteTestimonial(id) {
  let remoteDeleted = false;
  let remoteChecked = false;

  if (await isDatabaseAvailable()) {
    remoteChecked = true;
    try {
      const result = await pool.query(
        "DELETE FROM testimonials WHERE id = $1 RETURNING id",
        [id]
      );
      remoteDeleted = result.rows.length > 0;
    } catch (err) {
      if (isDatabaseError(err)) {
        console.error("[Testimonials] deleteTestimonial error:", err.message);
        databaseCheck.available = false;
      } else {
        throw err;
      }
    }
  }

  const localDeleted = removeLocal("testimonials", id);
  if (remoteChecked) return remoteDeleted || localDeleted;
  return localDeleted;
}

// ======================== CONTACTS ========================

export async function getContacts({ page = 1, limit = 10 } = {}) {
  const safePage = Math.max(1, parseInt(page, 10) || 1);
  const safeLimit = Math.min(100, Math.max(1, parseInt(limit, 10) || 10));
  const offset = (safePage - 1) * safeLimit;

  if (await isDatabaseAvailable()) {
    try {
      const countResult = await pool.query("SELECT COUNT(*) FROM contacts");
      const totalCount = parseInt(countResult.rows[0].count, 10);

      const result = await pool.query(
        "SELECT * FROM contacts ORDER BY created_at DESC LIMIT $1 OFFSET $2",
        [safeLimit, offset]
      );

      if (result.rows.length >= 0) {
        return {
          contacts: result.rows.map(mapContact),
          totalCount,
          page: safePage,
          limit: safeLimit,
          count: totalCount,
        };
      }
    } catch (err) {
      if (isDatabaseError(err)) {
        console.error("[Contacts] PostgreSQL error:", err.message);
        databaseCheck.available = false;
      }
    }
  }

  const store = readStore();
  const sorted = [...store.contacts].sort(
    (a, b) => new Date(b.created_at || 0).getTime() - new Date(a.created_at || 0).getTime()
  );
  const totalCount = sorted.length;
  const sliced = sorted.slice(offset, offset + safeLimit);

  return {
    contacts: sliced.map(mapContact),
    totalCount,
    page: safePage,
    limit: safeLimit,
    count: totalCount,
  };
}

export async function getContactById(id) {
  if (await isDatabaseAvailable()) {
    try {
      const result = await pool.query(
        "SELECT * FROM contacts WHERE id = $1",
        [id]
      );
      if (result.rows.length > 0) {
        return mapContact(result.rows[0]);
      }
    } catch (err) {
      console.error("[Contacts] getContactById error:", err.message);
    }
  }

  const store = readStore();
  const row = store.contacts.find((c) => c.id === id);
  return row ? mapContact(row) : null;
}

export async function createContact(payload) {
  const row = {
    id: randomUUID(),
    name: payload.name || "",
    last_name: payload.last_name || payload.lastName || "",
    email: payload.email || "",
    phone: payload.phone || "",
    organization: payload.organization || "",
    message: payload.message || "",
    status: payload.status || "new",
    created_at: new Date().toISOString(),
  };

  if (await isDatabaseAvailable()) {
    try {
      const result = await pool.query(
        `INSERT INTO contacts (id, name, last_name, email, phone, organization, message, status, created_at)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
         RETURNING *`,
        [
          row.id,
          row.name,
          row.last_name,
          row.email,
          row.phone,
          row.organization,
          row.message,
          row.status,
          row.created_at
        ]
      );
      
      if (result.rows.length > 0) {
        return mapContact(result.rows[0]);
      }
    } catch (err) {
      console.error("[Contacts] createContact error:", err.message);
    }
  }

  const store = readStore();
  store.contacts.unshift(row);
  writeStore(store);
  return mapContact(row);
}

export async function updateContactStatus(id, status) {
  if (await isDatabaseAvailable()) {
    try {
      const result = await pool.query(
        "UPDATE contacts SET status = $1 WHERE id = $2 RETURNING *",
        [status, id]
      );
      if (result.rows.length > 0) {
        return mapContact(result.rows[0]);
      }
    } catch (err) {
      console.error("[Contacts] updateContactStatus error:", err.message);
    }
  }

  const store = readStore();
  const idx = store.contacts.findIndex((c) => c.id === id);
  if (idx < 0) return null;

  store.contacts[idx] = {
    ...store.contacts[idx],
    status,
  };
  writeStore(store);
  return mapContact(store.contacts[idx]);
}

export async function deleteContact(id) {
  let remoteDeleted = false;
  let remoteChecked = false;

  if (await isDatabaseAvailable()) {
    remoteChecked = true;
    try {
      const result = await pool.query(
        "DELETE FROM contacts WHERE id = $1 RETURNING id",
        [id]
      );
      remoteDeleted = result.rows.length > 0;
    } catch (err) {
      if (isDatabaseError(err)) {
        console.error("[Contacts] deleteContact error:", err.message);
        databaseCheck.available = false;
      } else {
        throw err;
      }
    }
  }

  const localDeleted = removeLocal("contacts", id);
  if (remoteChecked) return remoteDeleted || localDeleted;
  return localDeleted;
}
