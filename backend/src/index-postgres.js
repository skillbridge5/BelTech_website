/**
 * BelTech Backend - PostgreSQL Version
 * Updated to use PostgreSQL instead of Supabase
 */

import dotenv from "dotenv";
dotenv.config();
import express from "express";
import cors from "cors";
import authRoutes, { seedAdmin } from "./routes/auth-postgres.js";
import solutionRoutes from "./routes/solutions.js";
import insightRoutes from "./routes/insights.js";
import contactRoutes from "./routes/contacts.js";
import uploadRoutes from "./routes/upload.js";
import testimonialRoutes from "./routes/testimonials.js";
import productRoutes from "./routes/products.js";
import analyticsRoutes from "./routes/analytics-postgres.js";
import { pool } from "./db/postgres.js";

import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();
const PORT = process.env.PORT || 4000;

app.use(cors({
  origin: [
    'https://beltechisolns.et',
    'https://www.beltechisolns.et',
    'https://beltechsolns.et',
    'https://www.beltechsolns.et',
    'http://localhost:5173',
    'http://localhost:5174',
    'http://localhost:3000'
  ],
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'Accept']
}));
app.use(express.json({ limit: "10mb" }));

// Published content changes in the admin and must not be served from a stale cache.
const publishedPrefixes = ["/api/products", "/api/insights", "/api/testimonials", "/api/solutions"];
app.use((req, res, next) => {
  if (req.method === "GET" && publishedPrefixes.some((prefix) => req.path.startsWith(prefix))) {
    res.set("Cache-Control", "no-store");
  }
  next();
});
app.use("/uploads", express.static(path.join(__dirname, "../uploads")));

// Root + health (root 404 confused operators; keep a clear status payload)
app.get("/", (_req, res) =>
  res.json({
    service: "BelTech API",
    status: "ok",
    version: "2.0.0-postgres",
    health: "/api/health",
  })
);

app.get("/api/health", async (req, res) => {
  try {
    // Test database connection
    await pool.query('SELECT 1');
    res.json({ status: "ok", database: "connected" });
  } catch (error) {
    res.status(503).json({ 
      status: "degraded", 
      database: "disconnected",
      error: error.message 
    });
  }
});

app.use("/api/auth", authRoutes);
app.use("/api/solutions", solutionRoutes);
app.use("/api/insights", insightRoutes);
app.use("/api/contact", contactRoutes);
app.use("/api/upload", uploadRoutes);
app.use("/api/testimonials", testimonialRoutes);
app.use("/api/products", productRoutes);
app.use("/api/analytics", analyticsRoutes);

app.use((req, res) => res.status(404).json({ message: "Not found" }));

// Graceful shutdown
process.on('SIGTERM', async () => {
  console.log('SIGTERM received, closing PostgreSQL pool...');
  await pool.end();
  process.exit(0);
});

process.on('SIGINT', async () => {
  console.log('SIGINT received, closing PostgreSQL pool...');
  await pool.end();
  process.exit(0);
});

// Seed admin user before listening (non-blocking)
seedAdmin();

app.listen(PORT, () => {
  console.log(`BelTech backend running on port ${PORT} (PostgreSQL)`);
});
