import { Router } from "express";
import { requireAuth } from "../middleware/auth.js";
import {
  getInsights,
  getInsightById,
  createInsight,
  updateInsight,
  deleteInsight,
} from "../db/repository-postgres.js";

const router = Router();

// In-memory cache for public insights listing (60-second TTL)
let insightsCache = {
  data: null,
  timestamp: 0,
  ttl: 60000, // 60 seconds
};

function getCachedInsights() {
  const now = Date.now();
  if (insightsCache.data && (now - insightsCache.timestamp) < insightsCache.ttl) {
    return insightsCache.data;
  }
  return null;
}

function setCachedInsights(data) {
  insightsCache.data = data;
  insightsCache.timestamp = Date.now();
}

function invalidateInsightsCache() {
  insightsCache.data = null;
  insightsCache.timestamp = 0;
}

const sanitize = (body = {}) => {
  let date = new Date().toISOString();
  if (body.date) {
    const parsed = new Date(body.date);
    if (!isNaN(parsed.getTime())) {
      date = parsed.toISOString();
    }
  }
  return {
    title: String(body.title ?? "").trim(),
    description: String(body.description ?? "").trim(),
    detail: String(body.detail ?? "").trim(),
    date,
    image_url: String(body.imageUrl ?? body.image_url ?? "").trim(),
  };
};

// GET /insights (public)
// The list omits article bodies. Those bodies can contain embedded images and
// make the blog index so large that the page gives up before any post renders.
router.get("/", async (req, res) => {
  try {
    // Check cache first (only for non-full requests)
    if (req.query.full !== "1") {
      const cached = getCachedInsights();
      if (cached) {
        return res.json(cached);
      }
    }

    const insights = await getInsights();
    const payload =
      req.query.full === "1"
        ? insights
        : insights.map(({ detail, ...summary }) => summary);
    
    const response = { data: { insights: payload } };
    
    // Cache the response (only for non-full requests)
    if (req.query.full !== "1") {
      setCachedInsights(response);
    }
    
    return res.json(response);
  } catch (err) {
    console.error("GET /insights error:", err);
    return res.status(500).json({ message: "Failed to load insights" });
  }
});

// GET /insights/all/list (public - alias for compatibility)
router.get("/all/list", async (req, res) => {
  try {
    // Check cache first
    const cached = getCachedInsights();
    if (cached) {
      return res.json(cached);
    }

    const insights = await getInsights();
    // Return without full content (omit detail field)
    const payload = insights.map(({ detail, ...summary }) => summary);
    
    const response = { data: { insights: payload } };
    setCachedInsights(response);
    
    return res.json(response);
  } catch (err) {
    console.error("GET /insights/all/list error:", err);
    return res.status(500).json({ message: "Failed to load insights" });
  }
});

// GET /insights/:id (public)
router.get("/:id", async (req, res) => {
  try {
    const insight = await getInsightById(req.params.id);
    if (!insight) return res.status(404).json({ message: "Insight not found" });
    return res.json({ data: insight });
  } catch (err) {
    console.error("GET /insights/:id error:", err);
    return res.status(500).json({ message: "Failed to load insight" });
  }
});

// POST /insights (admin)
router.post("/", requireAuth, async (req, res) => {
  try {
    const body = sanitize(req.body);
    if (!body.title) {
      return res.status(400).json({ message: "Title is required" });
    }
    const created = await createInsight(body);
    invalidateInsightsCache(); // Clear cache after creation
    return res.status(201).json({ data: created });
  } catch (err) {
    console.error("POST /insights error:", err);
    return res.status(500).json({ message: "Failed to create insight" });
  }
});

// PUT /insights/:id (admin)
router.put("/:id", requireAuth, async (req, res) => {
  try {
    const body = sanitize(req.body);
    const updated = await updateInsight(req.params.id, body);
    if (!updated) return res.status(404).json({ message: "Insight not found" });
    invalidateInsightsCache(); // Clear cache after update
    return res.json({ data: updated });
  } catch (err) {
    console.error("PUT /insights/:id error:", err);
    return res.status(500).json({ message: "Failed to update insight" });
  }
});

// DELETE /insights/:id (admin)
router.delete("/:id", requireAuth, async (req, res) => {
  try {
    const deleted = await deleteInsight(req.params.id);
    if (!deleted) return res.status(404).json({ message: "Insight not found" });
    invalidateInsightsCache(); // Clear cache after deletion
    return res.status(204).send();
  } catch (err) {
    console.error("DELETE /insights/:id error:", err);
    return res.status(500).json({ message: "Failed to delete insight" });
  }
});

export default router;
