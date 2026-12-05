import dotenv from "dotenv";
dotenv.config();

import pkg from "pg";
const { Pool } = pkg;

// PostgreSQL connection configuration
const config = {
  connectionString: process.env.DATABASE_URL,
  ssl: process.env.DB_SSL === "true" || process.env.NODE_ENV === "production" 
    ? { rejectUnauthorized: false } 
    : undefined,
  max: 20, // Maximum pool size
  idleTimeoutMillis: 30000, // Close idle clients after 30 seconds
  connectionTimeoutMillis: 10000, // Return error after 10 seconds if unable to connect
};

// Create connection pool
export const pool = new Pool(config);

// Handle pool errors
pool.on("error", (err) => {
  console.error("[PostgreSQL] Unexpected pool error:", err.message);
});

// Health check function
export async function checkDatabaseHealth() {
  try {
    const result = await pool.query("SELECT NOW() as time, version() as version");
    return {
      healthy: true,
      timestamp: result.rows[0].time,
      version: result.rows[0].version,
    };
  } catch (error) {
    console.error("[PostgreSQL] Health check failed:", error.message);
    return {
      healthy: false,
      error: error.message,
    };
  }
}

// Graceful shutdown
export async function closePool() {
  try {
    await pool.end();
    console.log("[PostgreSQL] Connection pool closed");
  } catch (error) {
    console.error("[PostgreSQL] Error closing pool:", error.message);
  }
}

// Test connection on startup
(async () => {
  if (!process.env.DATABASE_URL || process.env.DATABASE_URL.includes("placeholder")) {
    console.warn("[PostgreSQL] DATABASE_URL not configured or is placeholder. Using fallback mode.");
    return;
  }

  try {
    const health = await checkDatabaseHealth();
    if (health.healthy) {
      console.log("[PostgreSQL] Connected successfully");
      console.log(`[PostgreSQL] Server time: ${health.timestamp}`);
    } else {
      console.error("[PostgreSQL] Connection failed:", health.error);
    }
  } catch (error) {
    console.error("[PostgreSQL] Startup connection test failed:", error.message);
  }
})();

// Handle process termination
process.on("SIGINT", async () => {
  await closePool();
  process.exit(0);
});

process.on("SIGTERM", async () => {
  await closePool();
  process.exit(0);
});

export default pool;
