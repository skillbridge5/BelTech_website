/**
 * BelTech Analytics Routes - PostgreSQL Implementation
 * Migrated from Supabase to standalone PostgreSQL
 * 
 * Preserves:
 * - All existing endpoints and API contracts
 * - Local file fallback mechanism (analytics-store.json)
 * - Event tracking and aggregation logic
 * - Live visitor tracking
 */

import { Router } from "express";
import { randomUUID } from "crypto";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { pool } from "../db/postgres.js";
import { requireAuth } from "../middleware/auth.js";

const router = Router();

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const STORE_PATH = path.join(__dirname, "../../data/analytics-store.json");

const SOURCE_KEYS = ["direct", "organic", "social", "referral"];
const EVENT_TYPES = new Set(["click", "cta", "outbound", "scroll", "form", "section", "pageview", "heartbeat", "end", "dwell"]);

function emptyStore() {
  return { sessions: [], pageviews: [], sections: [], events: [] };
}

function readStore() {
  try {
    if (!fs.existsSync(STORE_PATH)) return emptyStore();
    const raw = fs.readFileSync(STORE_PATH, "utf8");
    const parsed = JSON.parse(raw);
    return {
      sessions: Array.isArray(parsed.sessions) ? parsed.sessions : [],
      pageviews: Array.isArray(parsed.pageviews) ? parsed.pageviews : [],
      sections: Array.isArray(parsed.sections) ? parsed.sections : [],
      events: Array.isArray(parsed.events) ? parsed.events : [],
    };
  } catch {
    return emptyStore();
  }
}

function writeStore(store) {
  const dir = path.dirname(STORE_PATH);
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(STORE_PATH, JSON.stringify(store, null, 2));
}

function detectPlatform(referrer = "", utmSource = "", utmMedium = "", utmCampaign = "") {
  const ref = String(referrer || "").toLowerCase();
  const src = String(utmSource || "").toLowerCase().trim();
  const med = String(utmMedium || "").toLowerCase().trim();

  // 1. Check explicit UTM source first (100% reliable across apps)
  if (src) {
    if (src.includes("telegram") || src === "tg") return { key: "telegram", name: "Telegram" };
    if (src.includes("linkedin") || src.includes("lnkd")) return { key: "linkedin", name: "LinkedIn" };
    if (src.includes("tiktok") || src === "tt") return { key: "tiktok", name: "TikTok" };
    if (src.includes("facebook") || src === "fb" || src === "meta") return { key: "facebook", name: "Facebook" };
    if (src.includes("instagram") || src === "ig") return { key: "instagram", name: "Instagram" };
    if (src.includes("whatsapp") || src === "wa") return { key: "whatsapp", name: "WhatsApp" };
    if (src.includes("youtube") || src === "yt") return { key: "youtube", name: "YouTube" };
    if (
      src.includes("email") ||
      src.includes("newsletter") ||
      src.includes("signature") ||
      med.includes("email") ||
      med.includes("newsletter")
    ) {
      return { key: "email", name: "Email Newsletter" };
    }
    if (src.includes("twitter") || src === "x" || src === "x.com" || src.includes("tweet")) {
      return { key: "twitter", name: "X (Twitter)" };
    }
    return {
      key: src.replace(/[^a-z0-9_-]/g, "") || "custom",
      name: src.charAt(0).toUpperCase() + src.slice(1),
    };
  }

  // 2. Check HTTP Referrer domains if no UTM provided
  if (ref) {
    if (ref.includes("t.me") || ref.includes("telegram.")) return { key: "telegram", name: "Telegram" };
    if (ref.includes("linkedin.") || ref.includes("lnkd.in")) return { key: "linkedin", name: "LinkedIn" };
    if (ref.includes("tiktok.")) return { key: "tiktok", name: "TikTok" };
    if (ref.includes("facebook.") || ref.includes("fb.me") || ref.includes("fb.com")) return { key: "facebook", name: "Facebook" };
    if (ref.includes("instagram.")) return { key: "instagram", name: "Instagram" };
    if (ref.includes("whatsapp.") || ref.includes("wa.me")) return { key: "whatsapp", name: "WhatsApp" };
    if (ref.includes("youtube.") || ref.includes("youtu.be")) return { key: "youtube", name: "YouTube" };
    if (ref.includes("mail.google.") || ref.includes("outlook.live.") || ref.includes("mail.yahoo.")) return { key: "email", name: "Email" };
    if (ref.includes("twitter.") || ref.includes("t.co") || ref.includes("x.com")) return { key: "twitter", name: "X (Twitter)" };
  }

  return null;
}

function detectSource(referrer = "", utmSource = "", utmMedium = "", platform = null) {
  const ref = String(referrer || "").toLowerCase();
  const utm = `${utmSource || ""} ${utmMedium || ""}`.toLowerCase();

  if (platform) {
    if (platform.key === "email") return "referral";
    return "social";
  }

  if (utm.includes("google") || utm.includes("bing") || utm.includes("organic") || utm.includes("cpc") || utm.includes("seo")) {
    return utm.includes("cpc") || utm.includes("paid") ? "referral" : "organic";
  }
  if (
    utm.includes("facebook") ||
    utm.includes("twitter") ||
    utm.includes("linkedin") ||
    utm.includes("instagram") ||
    utm.includes("tiktok") ||
    utm.includes("telegram") ||
    utm.includes("whatsapp") ||
    utm.includes("youtube") ||
    utm.includes("social")
  ) {
    return "social";
  }
  if (!ref) return "direct";
  if (ref.includes("google.") || ref.includes("bing.") || ref.includes("duckduckgo.") || ref.includes("yahoo.")) return "organic";
  if (
    ref.includes("facebook.") ||
    ref.includes("twitter.") ||
    ref.includes("t.co") ||
    ref.includes("linkedin.") ||
    ref.includes("instagram.") ||
    ref.includes("tiktok.") ||
    ref.includes("t.me") ||
    ref.includes("telegram.") ||
    ref.includes("whatsapp.") ||
    ref.includes("wa.me") ||
    ref.includes("youtube.")
  ) {
    return "social";
  }
  return "referral";
}

function detectDevice(ua = "") {
  const s = String(ua || "").toLowerCase();
  if (/ipad|tablet|kindle|playbook|silk/.test(s)) return "tablet";
  if (/mobi|iphone|android.*mobile|windows phone/.test(s)) return "mobile";
  return "desktop";
}

function startOfLocalDay(ts = Date.now()) {
  const d = new Date(ts);
  d.setHours(0, 0, 0, 0);
  return d.getTime();
}

function startOfLocalWeek(ts = Date.now()) {
  const d = new Date(startOfLocalDay(ts));
  // Monday as first day of week
  const day = d.getDay();
  const diff = day === 0 ? 6 : day - 1;
  d.setDate(d.getDate() - diff);
  return d.getTime();
}

function startOfLocalMonth(ts = Date.now()) {
  const d = new Date(ts);
  d.setDate(1);
  d.setHours(0, 0, 0, 0);
  return d.getTime();
}

function startOfLocalYear(ts = Date.now()) {
  const d = new Date(ts);
  d.setMonth(0, 1);
  d.setHours(0, 0, 0, 0);
  return d.getTime();
}

function daysBetween(start, end) {
  return Math.max(1, Math.floor((end - start) / (24 * 60 * 60 * 1000)) + 1);
}

function rangeWindow(range) {
  const now = Date.now();
  const todayStart = startOfLocalDay(now);

  // Aliases for older clients
  const normalized =
    range === "daily"
      ? "today"
      : range === "weekly"
        ? "week"
        : range === "monthly"
          ? "month"
          : range;

  if (normalized === "today") {
    const hours = Math.min(24, new Date(now).getHours() + 1);
    return { start: todayStart, buckets: hours, mode: "hour" };
  }

  if (normalized === "week") {
    const start = startOfLocalWeek(now);
    return { start, buckets: daysBetween(start, todayStart), mode: "day" };
  }

  if (normalized === "year") {
    const start = startOfLocalYear(now);
    const monthIndex = new Date(now).getMonth(); // 0-11
    return { start, buckets: monthIndex + 1, mode: "month" };
  }

  // month (default)
  const start = startOfLocalMonth(now);
  return { start, buckets: daysBetween(start, todayStart), mode: "day" };
}

function formatBucketLabel(date, mode) {
  if (mode === "hour") {
    return date.toLocaleTimeString("en-US", { hour: "numeric", hour12: true });
  }
  if (mode === "month") {
    return date.toLocaleDateString("en-US", { month: "short" });
  }
  return date.toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

function bucketKey(date, mode) {
  if (mode === "hour") {
    return `${date.getFullYear()}-${date.getMonth()}-${date.getDate()}-${date.getHours()}`;
  }
  if (mode === "month") {
    return `${date.getFullYear()}-${date.getMonth()}`;
  }
  return `${date.getFullYear()}-${date.getMonth()}-${date.getDate()}`;
}

function advanceBucket(startTs, index, mode) {
  const d = new Date(startTs);
  if (mode === "hour") {
    d.setHours(d.getHours() + index, 0, 0, 0);
  } else if (mode === "month") {
    d.setMonth(d.getMonth() + index, 1);
    d.setHours(12, 0, 0, 0);
  } else {
    d.setDate(d.getDate() + index);
    d.setHours(12, 0, 0, 0);
  }
  return d;
}

/**
 * Check if error is a PostgreSQL database connection or missing table error
 */
function isDatabaseError(error) {
  const code = error?.code;
  const msg = String(error?.message || error || "").toLowerCase();
  
  // Connection errors
  if (code === 'ECONNREFUSED' || code === 'ENOTFOUND' || code === 'ETIMEDOUT') return true;
  
  // PostgreSQL errors
  if (code === '42P01') return true; // undefined_table
  if (code === '3D000') return true; // invalid_catalog_name
  if (code === '28P01') return true; // invalid_password
  if (code === '28000') return true; // invalid_authorization_specification
  
  // Message patterns
  if (msg.includes('connect econnrefused')) return true;
  if (msg.includes('connection refused')) return true;
  if (msg.includes('does not exist')) return true;
  if (msg.includes('relation') && msg.includes('does not exist')) return true;
  
  return false;
}

let pgCache = { checkedAt: 0, ok: false };

async function postgresAvailable() {
  if (Date.now() - pgCache.checkedAt < 60_000) return pgCache.ok;
  
  try {
    await pool.query('SELECT 1 FROM analytics_sessions LIMIT 1');
    pgCache = { checkedAt: Date.now(), ok: true };
    return true;
  } catch (error) {
    pgCache = { checkedAt: Date.now(), ok: false };
    if (!isDatabaseError(error)) {
      console.warn("analytics postgres check:", error.message);
    }
    return false;
  }
}

function isEngaged(session) {
  return (
    (session.duration_ms || 0) >= 15000 ||
    (session.max_scroll || 0) >= 50 ||
    (session.click_count || 0) >= 1 ||
    (session.pageview_count || 0) > 1
  );
}

function pruneStore(store) {
  // Keep ~14 months so "This Year" still has history
  const cutoff = Date.now() - 420 * 24 * 60 * 60 * 1000;
  store.sessions = store.sessions.filter((s) => new Date(s.started_at).getTime() >= cutoff);
  store.pageviews = store.pageviews.filter((p) => new Date(p.viewed_at).getTime() >= cutoff);
  store.sections = store.sections.filter((s) => new Date(s.viewed_at).getTime() >= cutoff);
  store.events = (store.events || []).filter((e) => new Date(e.created_at).getTime() >= cutoff).slice(0, 5000);
  return store;
}

function upsertSessionFile(payload) {
  const store = pruneStore(readStore());
  const now = new Date().toISOString();
  let session = store.sessions.find(
    (s) => s.id === payload.sessionId || (s.visitor_id === payload.visitorId && s.is_active)
  );

  if (!session) {
    session = {
      id: payload.sessionId || randomUUID(),
      visitor_id: payload.visitorId,
      started_at: now,
      ended_at: null,
      last_seen_at: now,
      duration_ms: 0,
      bounced: true,
      source: payload.source,
      referrer: payload.referrer || "",
      utm_source: payload.utmSource || "",
      utm_medium: payload.utmMedium || "",
      utm_campaign: payload.utmCampaign || "",
      utm_content: payload.utmContent || "",
      platform: payload.platformName || "",
      platform_key: payload.platformKey || "",
      country: payload.country || "Unknown",
      city: payload.city || "Unknown",
      device: payload.device,
      landing_page: payload.path || "/",
      current_page: payload.path || "/",
      is_active: true,
      pageview_count: 0,
      max_scroll: 0,
      click_count: 0,
      language: payload.language || "en",
    };
    store.sessions.unshift(session);
  } else {
    if (!session.platform && payload.platformName) {
      session.platform = payload.platformName;
      session.platform_key = payload.platformKey;
    }
    if (!session.utm_campaign && payload.utmCampaign) {
      session.utm_campaign = payload.utmCampaign;
    }
    if (!session.utm_source && payload.utmSource) {
      session.utm_source = payload.utmSource;
    }
    if (!session.utm_content && payload.utmContent) {
      session.utm_content = payload.utmContent;
    }
  }

  session.last_seen_at = now;
  session.is_active = true;
  session.current_page = payload.path || session.current_page;
  session.device = payload.device || session.device;
  if (payload.country && payload.country !== "Unknown") session.country = payload.country;
  if (payload.city && payload.city !== "Unknown") session.city = payload.city;
  if (payload.language) session.language = payload.language;
  if (payload.durationMs != null) session.duration_ms = Math.max(session.duration_ms || 0, payload.durationMs);
  if (payload.scrollDepth != null) session.max_scroll = Math.max(session.max_scroll || 0, payload.scrollDepth);
  if (payload.clickCount != null) session.click_count = Math.max(session.click_count || 0, payload.clickCount);
  if (payload.pageview) {
    session.pageview_count = (session.pageview_count || 0) + 1;
    if (session.pageview_count > 1) session.bounced = false;
  }
  if (isEngaged(session)) session.bounced = session.pageview_count <= 1 && (session.click_count || 0) === 0 && (session.max_scroll || 0) < 25;
  if (payload.end) {
    session.is_active = false;
    session.ended_at = now;
    if (payload.durationMs != null) session.duration_ms = payload.durationMs;
  }

  writeStore(store);
  return session;
}

async function upsertSessionPostgres(payload) {
  const now = new Date().toISOString();
  
  try {
    // Try to find existing active session
    let session;
    if (payload.sessionId) {
      const result = await pool.query(
        'SELECT * FROM analytics_sessions WHERE id = $1 LIMIT 1',
        [payload.sessionId]
      );
      session = result.rows[0] || null;
    }
    
    if (!session) {
      const result = await pool.query(
        'SELECT * FROM analytics_sessions WHERE visitor_id = $1 AND is_active = true ORDER BY last_seen_at DESC LIMIT 1',
        [payload.visitorId]
      );
      session = result.rows[0] || null;
    }
    
    if (!session) {
      // Create new session
      const sessionId = payload.sessionId || randomUUID();
      const result = await pool.query(
        `INSERT INTO analytics_sessions (
          id, visitor_id, started_at, last_seen_at, duration_ms, bounced, 
          source, referrer, utm_source, utm_medium, utm_campaign, utm_content,
          platform, platform_key, country, city, device, landing_page, 
          current_page, is_active, pageview_count, max_scroll, click_count, language
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $19, $20, $21, $22, $23, $24)
        RETURNING *`,
        [
          sessionId,
          payload.visitorId,
          now,
          now,
          0,
          true,
          payload.source,
          payload.referrer || "",
          payload.utmSource || "",
          payload.utmMedium || "",
          payload.utmCampaign || "",
          payload.utmContent || "",
          payload.platformName || "",
          payload.platformKey || "",
          payload.country || "Unknown",
          payload.city || "Unknown",
          payload.device,
          payload.path || "/",
          payload.path || "/",
          true,
          0,
          0,
          0,
          payload.language || "en"
        ]
      );
      return result.rows[0];
    } else {
      // Update existing session
      const updates = {
        last_seen_at: now,
        is_active: !payload.end,
        current_page: payload.path || session.current_page,
        device: payload.device || session.device,
        country: (payload.country && payload.country !== "Unknown") ? payload.country : session.country,
        city: (payload.city && payload.city !== "Unknown") ? payload.city : session.city,
        language: payload.language || session.language,
        duration_ms: payload.durationMs != null ? Math.max(session.duration_ms || 0, payload.durationMs) : session.duration_ms,
        max_scroll: payload.scrollDepth != null ? Math.max(session.max_scroll || 0, payload.scrollDepth) : session.max_scroll,
        click_count: payload.clickCount != null ? Math.max(session.click_count || 0, payload.clickCount) : session.click_count,
        pageview_count: payload.pageview ? (session.pageview_count || 0) + 1 : session.pageview_count,
        platform: (!session.platform && payload.platformName) ? payload.platformName : session.platform,
        platform_key: (!session.platform_key && payload.platformKey) ? payload.platformKey : session.platform_key,
        utm_campaign: (!session.utm_campaign && payload.utmCampaign) ? payload.utmCampaign : session.utm_campaign,
        utm_source: (!session.utm_source && payload.utmSource) ? payload.utmSource : session.utm_source,
        utm_content: (!session.utm_content && payload.utmContent) ? payload.utmContent : session.utm_content,
      };
      
      if (payload.end) {
        updates.ended_at = now;
        if (payload.durationMs != null) {
          updates.duration_ms = payload.durationMs;
        }
      }
      
      // Calculate bounced status
      const newPageviewCount = updates.pageview_count;
      const newClickCount = updates.click_count;
      const newMaxScroll = updates.max_scroll;
      const newDurationMs = updates.duration_ms;
      
      const engaged = newDurationMs >= 15000 || newMaxScroll >= 50 || newClickCount >= 1 || newPageviewCount > 1;
      updates.bounced = engaged ? (newPageviewCount <= 1 && newClickCount === 0 && newMaxScroll < 25) : true;
      
      const result = await pool.query(
        `UPDATE analytics_sessions SET
          last_seen_at = $1, is_active = $2, current_page = $3, device = $4,
          country = $5, city = $6, language = $7, duration_ms = $8, max_scroll = $9,
          click_count = $10, pageview_count = $11, platform = $12, platform_key = $13,
          utm_campaign = $14, utm_source = $15, utm_content = $16, bounced = $17,
          ended_at = $18
        WHERE id = $19
        RETURNING *`,
        [
          updates.last_seen_at,
          updates.is_active,
          updates.current_page,
          updates.device,
          updates.country,
          updates.city,
          updates.language,
          updates.duration_ms,
          updates.max_scroll,
          updates.click_count,
          updates.pageview_count,
          updates.platform,
          updates.platform_key,
          updates.utm_campaign,
          updates.utm_source,
          updates.utm_content,
          updates.bounced,
          updates.ended_at || session.ended_at,
          session.id
        ]
      );
      return result.rows[0];
    }
  } catch (error) {
    if (isDatabaseError(error)) {
      throw error; // Let caller handle fallback
    }
    throw error;
  }
}

function insertPageviewFile(row) {
  const store = pruneStore(readStore());
  store.pageviews.unshift(row);
  writeStore(store);
}

async function insertPageviewPostgres(row) {
  await pool.query(
    `INSERT INTO analytics_pageviews (id, visitor_id, session_id, path, title, viewed_at, dwell_ms, scroll_depth)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
    [row.id, row.visitor_id, row.session_id, row.path, row.title, row.viewed_at, row.dwell_ms, row.scroll_depth]
  );
}

function insertSectionFile(row) {
  const store = pruneStore(readStore());
  const existing = store.sections.find(
    (s) =>
      s.visitor_id === row.visitor_id &&
      s.path === row.path &&
      s.section_id === row.section_id &&
      Date.now() - new Date(s.viewed_at).getTime() < 60_000
  );
  if (existing) {
    existing.dwell_ms = Math.max(existing.dwell_ms || 0, row.dwell_ms || 0);
    existing.viewed_at = row.viewed_at;
  } else {
    store.sections.unshift(row);
  }
  writeStore(store);
}

async function insertSectionPostgres(row) {
  // Try to update existing recent section view, otherwise insert
  const result = await pool.query(
    `SELECT id, dwell_ms FROM analytics_sections 
     WHERE visitor_id = $1 AND path = $2 AND section_id = $3 
       AND viewed_at > NOW() - INTERVAL '1 minute'
     ORDER BY viewed_at DESC LIMIT 1`,
    [row.visitor_id, row.path, row.section_id]
  );
  
  if (result.rows.length > 0) {
    const existing = result.rows[0];
    const newDwell = Math.max(existing.dwell_ms || 0, row.dwell_ms || 0);
    await pool.query(
      'UPDATE analytics_sections SET dwell_ms = $1, viewed_at = $2 WHERE id = $3',
      [newDwell, row.viewed_at, existing.id]
    );
  } else {
    await pool.query(
      `INSERT INTO analytics_sections (id, visitor_id, session_id, path, section_id, dwell_ms, viewed_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7)`,
      [row.id, row.visitor_id, row.session_id, row.path, row.section_id, row.dwell_ms, row.viewed_at]
    );
  }
}

function insertEventFile(row) {
  const store = pruneStore(readStore());
  store.events = store.events || [];
  store.events.unshift(row);
  if (store.events.length > 5000) store.events = store.events.slice(0, 5000);

  // keep session engagement counters fresh
  const session = store.sessions.find((s) => s.id === row.session_id || (s.visitor_id === row.visitor_id && s.is_active));
  if (session) {
    session.last_seen_at = row.created_at;
    if (row.scroll_depth != null) session.max_scroll = Math.max(session.max_scroll || 0, row.scroll_depth);
    if (row.type === "click" || row.type === "cta" || row.type === "outbound") {
      session.click_count = (session.click_count || 0) + 1;
      if (session.pageview_count <= 1) session.bounced = false;
    }
    session.current_page = row.path || session.current_page;
  }
  writeStore(store);
}

// Note: We're not creating an analytics_events table in schema since original code 
// just stores events in file. If you want to persist events to PostgreSQL, 
// add analytics_events table to schema and uncomment this:
// async function insertEventPostgres(row) {
//   await pool.query(
//     `INSERT INTO analytics_events (id, visitor_id, session_id, type, label, path, href, scroll_depth, created_at, meta)
//      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)`,
//     [row.id, row.visitor_id, row.session_id, row.type, row.label, row.path, row.href, row.scroll_depth, row.created_at, row.meta]
//   );
// }

async function loadRangeData(range) {
  const { start } = rangeWindow(range);
  const startDate = new Date(start).toISOString();
  
  const pgAvailable = await postgresAvailable();
  
  if (pgAvailable) {
    try {
      const sessionsResult = await pool.query(
        'SELECT * FROM analytics_sessions WHERE started_at >= $1 ORDER BY started_at DESC',
        [startDate]
      );
      
      const pageviewsResult = await pool.query(
        'SELECT * FROM analytics_pageviews WHERE viewed_at >= $1 ORDER BY viewed_at DESC',
        [startDate]
      );
      
      const sectionsResult = await pool.query(
        'SELECT * FROM analytics_sections WHERE viewed_at >= $1 ORDER BY viewed_at DESC',
        [startDate]
      );
      
      return {
        sessions: sessionsResult.rows,
        pageviews: pageviewsResult.rows,
        sections: sectionsResult.rows,
        events: [], // Events only stored in file
        source: "postgres",
      };
    } catch (error) {
      if (isDatabaseError(error)) {
        console.warn("PostgreSQL unavailable, using file fallback");
        // Fall through to file fallback
      } else {
        throw error;
      }
    }
  }
  
  // File fallback
  const store = readStore();
  return {
    sessions: store.sessions.filter((s) => new Date(s.started_at).getTime() >= start),
    pageviews: store.pageviews.filter((p) => new Date(p.viewed_at).getTime() >= start),
    sections: store.sections.filter((s) => new Date(s.viewed_at).getTime() >= start),
    events: (store.events || []).filter((e) => new Date(e.created_at).getTime() >= start),
    source: "file",
  };
}

function buildSummary(range, data) {
  const { start, buckets, mode } = rangeWindow(range);
  const { sessions, pageviews, sections, events } = data;

  const uniqueVisitors = new Set(sessions.map((s) => s.visitor_id)).size;
  const totalPageviews = pageviews.length;
  const avgSessionDuration =
    sessions.length === 0
      ? 0
      : Math.round(sessions.reduce((sum, s) => sum + (s.duration_ms || 0), 0) / sessions.length);

  const bounced = sessions.filter((s) => s.bounced && !isEngaged(s)).length;
  const bounceRate =
    sessions.length === 0 ? 0 : Math.round((bounced / sessions.length) * 1000) / 10;

  const engagedSessions = sessions.filter(isEngaged).length;
  const engagementRate =
    sessions.length === 0 ? 0 : Math.round((engagedSessions / sessions.length) * 1000) / 10;

  const avgScrollDepth =
    sessions.length === 0
      ? 0
      : Math.round(sessions.reduce((sum, s) => sum + (s.max_scroll || 0), 0) / sessions.length);

  const totalClicks = events.filter((e) => ["click", "cta", "outbound"].includes(e.type)).length;
  const ctaClicks = events.filter((e) => e.type === "cta").length;

  const trendMap = new Map();
  for (let i = 0; i < buckets; i++) {
    const d = advanceBucket(start, i, mode);
    const key = bucketKey(d, mode);
    trendMap.set(key, {
      label: formatBucketLabel(d, mode),
      visitors: 0,
      pageviews: 0,
      engaged: 0,
      _visitorSet: new Set(),
      _engagedSet: new Set(),
    });
  }

  for (const pv of pageviews) {
    const d = new Date(pv.viewed_at);
    const bucket = trendMap.get(bucketKey(d, mode));
    if (!bucket) continue;
    bucket.pageviews += 1;
    if (pv.visitor_id) bucket._visitorSet.add(pv.visitor_id);
  }
  for (const s of sessions) {
    const d = new Date(s.started_at);
    const bucket = trendMap.get(bucketKey(d, mode));
    if (!bucket) continue;
    bucket._visitorSet.add(s.visitor_id);
    if (isEngaged(s)) bucket._engagedSet.add(s.visitor_id);
  }

  const trafficTrend = [...trendMap.values()].map(
    ({ label, pageviews: pv, _visitorSet, _engagedSet }) => ({
      label,
      pageviews: pv,
      visitors: _visitorSet.size,
      engaged: _engagedSet.size,
    })
  );

  const sourceCounts = Object.fromEntries(SOURCE_KEYS.map((k) => [k, 0]));
  for (const s of sessions) {
    const key = SOURCE_KEYS.includes(s.source) ? s.source : "direct";
    sourceCounts[key] += 1;
  }
  const sourceTotal = Object.values(sourceCounts).reduce((a, b) => a + b, 0) || 1;
  const trafficSources = SOURCE_KEYS.map((key) => ({
    name: key === "organic" ? "Organic Search" : key.charAt(0).toUpperCase() + key.slice(1),
    key,
    value: sourceCounts[key],
    percent: Math.round((sourceCounts[key] / sourceTotal) * 1000) / 10,
  }));

  // Granular Social Media & Campaign Breakdown
  const platformMap = new Map();
  let totalSocialSessions = 0;

  for (const s of sessions) {
    const isSocialOrCampaign =
      s.source === "social" ||
      Boolean(s.platform) ||
      Boolean(s.platform_key) ||
      Boolean(s.utm_source) ||
      Boolean(s.utm_campaign);

    if (!isSocialOrCampaign) continue;

    const platName = s.platform || (s.utm_source ? s.utm_source.charAt(0).toUpperCase() + s.utm_source.slice(1) : "Other Social");
    const platKey = s.platform_key || (s.utm_source ? s.utm_source.toLowerCase().replace(/[^a-z0-9_-]/g, "") : "other");
    const campaignName = s.utm_campaign || s.utm_content || "Direct / Bio Link";

    totalSocialSessions += 1;

    if (!platformMap.has(platKey)) {
      platformMap.set(platKey, {
        name: platName,
        key: platKey,
        visitors: 0,
        campaigns: new Map(),
      });
    }

    const platEntry = platformMap.get(platKey);
    platEntry.visitors += 1;
    platEntry.campaigns.set(campaignName, (platEntry.campaigns.get(campaignName) || 0) + 1);
  }

  const socialPlatforms = Array.from(platformMap.values())
    .map((p) => {
      const posts = Array.from(p.campaigns.entries())
        .map(([campaign, count]) => ({
          campaign,
          visitors: count,
          percent: Math.round((count / (p.visitors || 1)) * 1000) / 10,
        }))
        .sort((a, b) => b.visitors - a.visitors);

      return {
        platform: p.name,
        key: p.key,
        visitors: p.visitors,
        percent: Math.round((p.visitors / (totalSocialSessions || 1)) * 1000) / 10,
        posts,
      };
    })
    .sort((a, b) => b.visitors - a.visitors);

  // Cross-platform top campaigns
  const campaignGlobalMap = new Map();
  for (const s of sessions) {
    if (!s.utm_campaign && !s.utm_source && !s.platform) continue;
    const camp = s.utm_campaign || s.utm_content || "Direct / Bio Link";
    const plat = s.platform || (s.utm_source ? s.utm_source.charAt(0).toUpperCase() + s.utm_source.slice(1) : "Social");
    const campKey = `${plat}:::${camp}`;
    if (!campaignGlobalMap.has(campKey)) {
      campaignGlobalMap.set(campKey, {
        campaign: camp,
        platform: plat,
        visitors: 0,
      });
    }
    campaignGlobalMap.get(campKey).visitors += 1;
  }

  const topCampaigns = Array.from(campaignGlobalMap.values())
    .map((c) => ({
      ...c,
      percent: Math.round((c.visitors / (totalSocialSessions || 1)) * 1000) / 10,
    }))
    .sort((a, b) => b.visitors - a.visitors)
    .slice(0, 10);

  const socialBreakdown = {
    totalSocialSessions,
    platforms: socialPlatforms,
    topCampaigns,
  };

  const deviceCounts = { desktop: 0, mobile: 0, tablet: 0 };
  for (const s of sessions) {
    const key = deviceCounts[s.device] != null ? s.device : "desktop";
    deviceCounts[key] += 1;
  }
  const deviceTotal = Object.values(deviceCounts).reduce((a, b) => a + b, 0) || 1;
  const devices = Object.entries(deviceCounts).map(([key, value]) => ({
    name: key.charAt(0).toUpperCase() + key.slice(1),
    key,
    value,
    percent: Math.round((value / deviceTotal) * 1000) / 10,
  }));

  const scrollBuckets = [
    { key: "0-24", label: "0–24%", min: 0, max: 24, value: 0 },
    { key: "25-49", label: "25–49%", min: 25, max: 49, value: 0 },
    { key: "50-74", label: "50–74%", min: 50, max: 74, value: 0 },
    { key: "75-99", label: "75–99%", min: 75, max: 99, value: 0 },
    { key: "100", label: "100%", min: 100, max: 100, value: 0 },
  ];
  for (const s of sessions) {
    const depth = s.max_scroll || 0;
    const bucket = scrollBuckets.find((b) => depth >= b.min && depth <= b.max);
    if (bucket) bucket.value += 1;
  }
  const scrollDistribution = scrollBuckets.map(({ key, label, value }) => ({
    key,
    label,
    value,
    percent: Math.round((value / (sessions.length || 1)) * 1000) / 10,
  }));

  const ctaMap = new Map();
  for (const e of events) {
    if (!["cta", "click", "outbound"].includes(e.type)) continue;
    const label = e.label || "unknown";
    const prev = ctaMap.get(label) || { label, count: 0, type: e.type, path: e.path };
    prev.count += 1;
    if (e.type === "cta") prev.type = "cta";
    ctaMap.set(label, prev);
  }
  const topCtas = [...ctaMap.values()].sort((a, b) => b.count - a.count).slice(0, 10);

  const pageMap = new Map();
  for (const pv of pageviews) {
    const pathKey = pv.path || "/";
    if (!pageMap.has(pathKey)) {
      pageMap.set(pathKey, {
        path: pathKey,
        pageviews: 0,
        dwellTotal: 0,
        dwellCount: 0,
        scrollTotal: 0,
        scrollCount: 0,
        clicks: 0,
      });
    }
    const row = pageMap.get(pathKey);
    row.pageviews += 1;
    if (pv.dwell_ms > 0) {
      row.dwellTotal += pv.dwell_ms;
      row.dwellCount += 1;
    }
    if (pv.scroll_depth != null) {
      row.scrollTotal += pv.scroll_depth;
      row.scrollCount += 1;
    }
  }

  for (const e of events) {
    if (!pageMap.has(e.path || "/")) continue;
    if (["click", "cta", "outbound"].includes(e.type)) {
      pageMap.get(e.path || "/").clicks += 1;
    }
  }

  for (const s of sessions) {
    const landing = pageMap.get(s.landing_page);
    if (landing && s.max_scroll != null) {
      landing.scrollTotal += s.max_scroll;
      landing.scrollCount += 1;
    }
  }

  const sectionByPath = new Map();
  const sectionGlobal = new Map();
  for (const sec of sections) {
    const pathKey = sec.path || "/";
    if (!sectionByPath.has(pathKey)) sectionByPath.set(pathKey, new Map());
    const inner = sectionByPath.get(pathKey);
    const prev = inner.get(sec.section_id) || { sectionId: sec.section_id, dwellMs: 0, hits: 0 };
    prev.dwellMs += sec.dwell_ms || 0;
    prev.hits += 1;
    inner.set(sec.section_id, prev);

    const g = sectionGlobal.get(sec.section_id) || { sectionId: sec.section_id, dwellMs: 0, hits: 0 };
    g.dwellMs += sec.dwell_ms || 0;
    g.hits += 1;
    sectionGlobal.set(sec.section_id, g);
  }

  const topPages = [...pageMap.values()]
    .map((p) => {
      const secs = [...(sectionByPath.get(p.path)?.values() || [])]
        .sort((a, b) => b.dwellMs - a.dwellMs)
        .slice(0, 4)
        .map((s) => ({
          sectionId: s.sectionId.startsWith("#") ? s.sectionId : `#${s.sectionId}`,
          dwellMs: s.dwellMs,
          hits: s.hits,
        }));
      return {
        path: p.path,
        pageviews: p.pageviews,
        avgDwellMs: p.dwellCount ? Math.round(p.dwellTotal / p.dwellCount) : 0,
        avgScrollDepth: p.scrollCount ? Math.round(p.scrollTotal / p.scrollCount) : 0,
        clicks: p.clicks,
        topSections: secs,
      };
    })
    .sort((a, b) => b.pageviews - a.pageviews)
    .slice(0, 15);

  const topSections = [...sectionGlobal.values()]
    .map((s) => ({
      sectionId: s.sectionId.startsWith("#") ? s.sectionId : `#${s.sectionId}`,
      dwellMs: s.dwellMs,
      hits: s.hits,
    }))
    .sort((a, b) => b.dwellMs - a.dwellMs)
    .slice(0, 8);

  const recentEvents = [...events]
    .sort((a, b) => new Date(b.created_at) - new Date(a.created_at))
    .slice(0, 30)
    .map((e) => ({
      id: e.id,
      type: e.type,
      label: e.label || e.type,
      path: e.path || "/",
      createdAt: e.created_at,
      href: e.href || "",
    }));

  return {
    range,
    kpis: {
      uniqueVisitors,
      totalPageviews,
      avgSessionDuration,
      bounceRate,
      engagementRate,
      avgScrollDepth,
      totalClicks,
      ctaClicks,
    },
    trafficTrend,
    trafficSources,
    socialBreakdown,
    devices,
    scrollDistribution,
    topCtas,
    topPages,
    topSections,
    recentEvents,
  };
}

async function loadLiveVisitors() {
  const cutoff = new Date(Date.now() - 5 * 60 * 1000).toISOString();
  
  const pgAvailable = await postgresAvailable();
  
  if (pgAvailable) {
    try {
      const result = await pool.query(
        `SELECT * FROM analytics_sessions 
         WHERE is_active = true AND last_seen_at >= $1 
         ORDER BY last_seen_at DESC 
         LIMIT 30`,
        [cutoff]
      );
      
      return result.rows.map((s) => ({
        id: s.id,
        visitorId: s.visitor_id,
        location: `${s.city || "Unknown"}, ${s.country || "Unknown"}`,
        country: s.country || "Unknown",
        city: s.city || "Unknown",
        device: s.device || "desktop",
        currentPage: s.current_page || "/",
        lastSeenAt: s.last_seen_at,
        durationMs: s.duration_ms || 0,
        scrollDepth: s.max_scroll || 0,
        clickCount: s.click_count || 0,
        engaged: isEngaged(s),
      }));
    } catch (error) {
      if (isDatabaseError(error)) {
        console.warn("PostgreSQL unavailable for live visitors, using file fallback");
        // Fall through to file fallback
      } else {
        throw error;
      }
    }
  }
  
  // File fallback
  const cutoffMs = Date.now() - 5 * 60 * 1000;
  const sessions = readStore()
    .sessions.filter((s) => s.is_active && new Date(s.last_seen_at).getTime() >= cutoffMs)
    .sort((a, b) => new Date(b.last_seen_at) - new Date(a.last_seen_at))
    .slice(0, 30);

  return sessions.map((s) => ({
    id: s.id,
    visitorId: s.visitor_id,
    location: `${s.city || "Unknown"}, ${s.country || "Unknown"}`,
    country: s.country || "Unknown",
    city: s.city || "Unknown",
    device: s.device || "desktop",
    currentPage: s.current_page || "/",
    lastSeenAt: s.last_seen_at,
    durationMs: s.duration_ms || 0,
    scrollDepth: s.max_scroll || 0,
    clickCount: s.click_count || 0,
    engaged: isEngaged(s),
  }));
}

/**
 * POST /analytics/collect - Track analytics events
 */
router.post("/collect", async (req, res) => {
  try {
    const b = req.body || {};
    const visitorId = String(b.visitorId || "").slice(0, 80);
    if (!visitorId) return res.status(400).json({ message: "visitorId required" });

    const pathName = String(b.path || "/").slice(0, 300);
    const title = String(b.title || "").slice(0, 300);
    const referrer = String(b.referrer || "").slice(0, 500);
    const utmSource = String(b.utmSource || "").slice(0, 100);
    const utmMedium = String(b.utmMedium || "").slice(0, 100);
    const utmCampaign = String(b.utmCampaign || "").slice(0, 150);
    const utmContent = String(b.utmContent || "").slice(0, 150);
    const country = String(b.country || "Unknown").slice(0, 80);
    const city = String(b.city || "Unknown").slice(0, 80);
    const language = String(b.language || "en").slice(0, 20);
    const durationMs = Math.max(0, Math.min(Number(b.durationMs) || 0, 24 * 60 * 60 * 1000));
    const dwellMs = Math.max(0, Math.min(Number(b.dwellMs) || 0, 60 * 60 * 1000));
    const scrollDepth = Math.max(0, Math.min(Number(b.scrollDepth) || 0, 100));
    const clickCount = Math.max(0, Math.min(Number(b.clickCount) || 0, 100000));
    const sectionId = String(b.sectionId || "").replace(/^#/, "").slice(0, 120);
    const label = String(b.label || "").slice(0, 160);
    const href = String(b.href || "").slice(0, 400);
    const type = String(b.type || "pageview");
    if (!EVENT_TYPES.has(type)) return res.status(400).json({ message: "Unknown event type" });

    const device = detectDevice(req.headers["user-agent"] || b.userAgent || "");
    const platform = detectPlatform(referrer, utmSource, utmMedium, utmCampaign);
    const source = detectSource(referrer, utmSource, utmMedium, platform);
    const sessionId = b.sessionId ? String(b.sessionId).slice(0, 80) : null;
    const now = new Date().toISOString();

    const sessionPayload = {
      visitorId,
      sessionId,
      path: pathName,
      source,
      referrer,
      utmSource,
      utmMedium,
      utmCampaign,
      utmContent,
      platformName: platform?.name || "",
      platformKey: platform?.key || "",
      country,
      city,
      language,
      device,
      durationMs,
      scrollDepth,
      clickCount,
    };

    if (type === "heartbeat" || type === "pageview" || type === "end") {
      let session;
      const pgAvailable = await postgresAvailable();
      
      if (pgAvailable) {
        try {
          session = await upsertSessionPostgres({
            ...sessionPayload,
            pageview: type === "pageview",
            end: type === "end",
          });
        } catch (error) {
          if (isDatabaseError(error)) {
            console.warn("PostgreSQL unavailable, using file fallback");
            session = upsertSessionFile({
              ...sessionPayload,
              pageview: type === "pageview",
              end: type === "end",
            });
          } else {
            throw error;
          }
        }
      } else {
        session = upsertSessionFile({
          ...sessionPayload,
          pageview: type === "pageview",
          end: type === "end",
        });
      }

      if (type === "pageview") {
        const pageviewRow = {
          id: randomUUID(),
          visitor_id: visitorId,
          session_id: session.id,
          path: pathName,
          title,
          viewed_at: now,
          dwell_ms: 0,
          scroll_depth: 0,
        };
        
        if (pgAvailable) {
          try {
            await insertPageviewPostgres(pageviewRow);
          } catch (error) {
            if (isDatabaseError(error)) {
              insertPageviewFile(pageviewRow);
            } else {
              throw error;
            }
          }
        } else {
          insertPageviewFile(pageviewRow);
        }
        
        // Track pageview event in file (events not in PostgreSQL schema)
        insertEventFile({
          id: randomUUID(),
          visitor_id: visitorId,
          session_id: session.id,
          type: "pageview",
          label: title || pathName,
          path: pathName,
          href: "",
          scroll_depth: 0,
          created_at: now,
        });
      }

      if ((type === "dwell" || type === "heartbeat") && (dwellMs > 0 || durationMs > 0 || scrollDepth > 0)) {
        if (pgAvailable) {
          try {
            await pool.query(
              `UPDATE analytics_pageviews 
               SET dwell_ms = GREATEST(dwell_ms, $1), scroll_depth = GREATEST(scroll_depth, $2)
               WHERE session_id = $3 AND path = $4`,
              [dwellMs || 0, scrollDepth || 0, session.id, pathName]
            );
          } catch (error) {
            if (isDatabaseError(error)) {
              const store = readStore();
              const latest = store.pageviews.find((p) => p.session_id === session.id && p.path === pathName);
              if (latest) {
                latest.dwell_ms = Math.max(latest.dwell_ms || 0, dwellMs || 0);
                latest.scroll_depth = Math.max(latest.scroll_depth || 0, scrollDepth || 0);
                writeStore(store);
              }
            } else {
              throw error;
            }
          }
        } else {
          const store = readStore();
          const latest = store.pageviews.find((p) => p.session_id === session.id && p.path === pathName);
          if (latest) {
            latest.dwell_ms = Math.max(latest.dwell_ms || 0, dwellMs || 0);
            latest.scroll_depth = Math.max(latest.scroll_depth || 0, scrollDepth || 0);
            writeStore(store);
          }
        }
      }

      return res.json({ ok: true, sessionId: session.id });
    }

    if (type === "section" && sectionId) {
      let session;
      const pgAvailable = await postgresAvailable();
      
      if (pgAvailable) {
        try {
          session = await upsertSessionPostgres(sessionPayload);
        } catch (error) {
          if (isDatabaseError(error)) {
            session = upsertSessionFile(sessionPayload);
          } else {
            throw error;
          }
        }
      } else {
        session = upsertSessionFile(sessionPayload);
      }
      
      const sectionRow = {
        id: randomUUID(),
        visitor_id: visitorId,
        session_id: session.id,
        path: pathName,
        section_id: sectionId,
        dwell_ms: dwellMs,
        viewed_at: now,
      };
      
      if (pgAvailable) {
        try {
          await insertSectionPostgres(sectionRow);
        } catch (error) {
          if (isDatabaseError(error)) {
            insertSectionFile(sectionRow);
          } else {
            throw error;
          }
        }
      } else {
        insertSectionFile(sectionRow);
      }
      
      return res.json({ ok: true, sessionId: session.id });
    }

    if (["click", "cta", "outbound", "scroll", "form"].includes(type)) {
      let session;
      const pgAvailable = await postgresAvailable();
      
      if (pgAvailable) {
        try {
          session = await upsertSessionPostgres({
            ...sessionPayload,
            clickCount: type === "scroll" ? clickCount : Math.max(clickCount, 1),
          });
        } catch (error) {
          if (isDatabaseError(error)) {
            session = upsertSessionFile({
              ...sessionPayload,
              clickCount: type === "scroll" ? clickCount : Math.max(clickCount, 1),
            });
          } else {
            throw error;
          }
        }
      } else {
        session = upsertSessionFile({
          ...sessionPayload,
          clickCount: type === "scroll" ? clickCount : Math.max(clickCount, 1),
        });
      }

      // Events always stored in file
      insertEventFile({
        id: randomUUID(),
        visitor_id: visitorId,
        session_id: session.id,
        type,
        label: label || type,
        path: pathName,
        href,
        scroll_depth: scrollDepth,
        created_at: now,
        meta: b.meta || null,
      });

      if (type === "scroll") {
        if (pgAvailable) {
          try {
            await pool.query(
              `UPDATE analytics_pageviews 
               SET scroll_depth = GREATEST(scroll_depth, $1)
               WHERE session_id = $2 AND path = $3`,
              [scrollDepth, session.id, pathName]
            );
          } catch (error) {
            if (isDatabaseError(error)) {
              const store = readStore();
              const latest = store.pageviews.find((p) => p.session_id === session.id && p.path === pathName);
              if (latest) {
                latest.scroll_depth = Math.max(latest.scroll_depth || 0, scrollDepth);
                writeStore(store);
              }
            } else {
              throw error;
            }
          }
        } else {
          const store = readStore();
          const latest = store.pageviews.find((p) => p.session_id === session.id && p.path === pathName);
          if (latest) {
            latest.scroll_depth = Math.max(latest.scroll_depth || 0, scrollDepth);
            writeStore(store);
          }
        }
      }

      return res.json({ ok: true, sessionId: session.id });
    }

    if (type === "dwell") return res.json({ ok: true });

    return res.status(400).json({ message: "Unknown event type" });
  } catch (err) {
    console.error("analytics collect error:", err);
    return res.status(500).json({ message: err.message || "Failed to collect analytics" });
  }
});

/**
 * GET /analytics/summary - Get analytics summary for a time range
 */
router.get("/summary", requireAuth, async (req, res) => {
  try {
    const allowed = ["today", "week", "month", "year", "daily", "weekly", "monthly"];
    const range = allowed.includes(req.query.range) ? req.query.range : "week";
    const data = await loadRangeData(range);
    const summary = buildSummary(range, data);
    return res.json({ data: { ...summary, storage: data.source } });
  } catch (err) {
    console.error("analytics summary error:", err);
    return res.status(500).json({ message: err.message || "Failed to load analytics" });
  }
});

/**
 * GET /analytics/live - Get live visitors
 */
router.get("/live", requireAuth, async (req, res) => {
  try {
    const visitors = await loadLiveVisitors();
    return res.json({ data: { visitors } });
  } catch (err) {
    console.error("analytics live error:", err);
    return res.status(500).json({ message: err.message || "Failed to load live visitors" });
  }
});

export default router;
