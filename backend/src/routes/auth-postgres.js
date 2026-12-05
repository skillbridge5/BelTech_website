/**
 * BelTech Auth Routes - PostgreSQL Implementation
 * Migrated from Supabase to standalone PostgreSQL
 * 
 * Preserves:
 * - All existing endpoints and API contracts
 * - Local admin fallback mechanism
 * - Login rate limiting
 * - JWT authentication
 */

import { Router } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { pool } from "../db/postgres.js";
import { requireAuth } from "../middleware/auth.js";
import {
  ensureLocalAdmin,
  findLocalAdminByEmail,
  findLocalAdminById,
  updateLocalAdmin,
} from "../lib/adminStore.js";

const router = Router();
const loginAttempts = new Map();
const LOGIN_WINDOW_MS = 15 * 60 * 1000;
const LOGIN_MAX_ATTEMPTS = 10;

function loginAttemptKey(req, email) {
  const ip = String(req.ip || req.headers["x-forwarded-for"] || "unknown").split(",")[0].trim();
  return `${ip}:${String(email || "").toLowerCase()}`;
}

function isLoginRateLimited(key) {
  const now = Date.now();
  const entry = loginAttempts.get(key);
  if (!entry || now - entry.startedAt > LOGIN_WINDOW_MS) return false;
  return entry.count >= LOGIN_MAX_ATTEMPTS;
}

function recordLoginFailure(key) {
  const now = Date.now();
  const entry = loginAttempts.get(key);
  if (!entry || now - entry.startedAt > LOGIN_WINDOW_MS) {
    loginAttempts.set(key, { count: 1, startedAt: now });
    return;
  }
  entry.count += 1;
}

function clearLoginFailures(key) {
  loginAttempts.delete(key);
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
  if (code === '3D000') return true; // invalid_catalog_name (database doesn't exist)
  if (code === '28P01') return true; // invalid_password (connection auth failed)
  if (code === '28000') return true; // invalid_authorization_specification
  
  // Message patterns
  if (msg.includes('connect econnrefused')) return true;
  if (msg.includes('connection refused')) return true;
  if (msg.includes('does not exist')) return true;
  if (msg.includes('relation') && msg.includes('does not exist')) return true;
  
  return false;
}

/**
 * Try to fetch admin from PostgreSQL
 */
async function tryPostgresAdmin(email) {
  try {
    const result = await pool.query(
      'SELECT id, email, password_hash FROM admins WHERE email = $1 LIMIT 1',
      [email.toLowerCase()]
    );
    
    if (result.rows.length === 0) {
      return { unavailable: false, data: null };
    }
    
    return { unavailable: false, data: result.rows[0] };
  } catch (error) {
    if (isDatabaseError(error)) {
      return { unavailable: true, error };
    }
    return { unavailable: false, error };
  }
}

/**
 * Ensure the admin user exists (seeded from env vars on first run)
 */
export const seedAdmin = async () => {
  const email = process.env.ADMIN_EMAIL;
  const password = process.env.ADMIN_PASSWORD;
  if (!email || !password) return;

  // Always ensure a local fallback admin for development
  try {
    await ensureLocalAdmin(email, password);
  } catch (err) {
    console.error("Seed local admin error:", err.message);
  }

  try {
    // Check if admin already exists in PostgreSQL
    const result = await pool.query(
      'SELECT id FROM admins WHERE email = $1 LIMIT 1',
      [email.toLowerCase()]
    );

    if (result.rows.length > 0) {
      return; // Already exists
    }

    // Create admin in PostgreSQL
    const hash = await bcrypt.hash(password, 10);
    await pool.query(
      'INSERT INTO admins (email, password_hash) VALUES ($1, $2)',
      [email.toLowerCase(), hash]
    );
    
    console.log(`Admin seeded in PostgreSQL: ${email}`);
  } catch (error) {
    if (isDatabaseError(error)) {
      console.error("Seed admin: PostgreSQL unavailable", error.message);
      console.log(`Using local admin fallback: ${email}`);
    } else {
      console.error("Seed admin: error", error.message);
    }
  }
};

/**
 * POST /auth/login
 */
router.post("/login", async (req, res) => {
  const { email, password } = req.body || {};
  if (!email || !password) {
    return res.status(400).json({ message: "Email and password are required" });
  }

  const normalized = email.toLowerCase();
  const attemptKey = loginAttemptKey(req, normalized);
  if (isLoginRateLimited(attemptKey)) {
    return res.status(429).json({ message: "Too many login attempts. Try again later." });
  }

  // Prefer local .env admin for local development (PostgreSQL might be a placeholder)
  if (
    process.env.ADMIN_EMAIL &&
    process.env.ADMIN_PASSWORD &&
    normalized === process.env.ADMIN_EMAIL.toLowerCase()
  ) {
    const local = await ensureLocalAdmin(
      process.env.ADMIN_EMAIL,
      process.env.ADMIN_PASSWORD
    );
    if (local) {
      const validLocal = await bcrypt.compare(password, local.password_hash);
      if (validLocal) {
        clearLoginFailures(attemptKey);
        const token = jwt.sign(
          { sub: local.id, email: local.email, source: "local" },
          process.env.JWT_SECRET,
          { expiresIn: process.env.JWT_EXPIRES_IN || "7d" }
        );
        return res.json({ token });
      }
    }
  }

  // Try PostgreSQL admin
  const pg = await tryPostgresAdmin(normalized);
  if (!pg.unavailable && pg.data) {
    const valid = await bcrypt.compare(password, pg.data.password_hash);
    if (valid) {
      clearLoginFailures(attemptKey);
      const token = jwt.sign(
        { sub: pg.data.id, email: pg.data.email, source: "postgres" },
        process.env.JWT_SECRET,
        { expiresIn: process.env.JWT_EXPIRES_IN || "7d" }
      );
      return res.json({ token });
    }
  }

  // Last resort: any stored local admin for this email
  const local = await findLocalAdminByEmail(normalized);
  if (local) {
    const valid = await bcrypt.compare(password, local.password_hash);
    if (valid) {
      clearLoginFailures(attemptKey);
      const token = jwt.sign(
        { sub: local.id, email: local.email, source: "local" },
        process.env.JWT_SECRET,
        { expiresIn: process.env.JWT_EXPIRES_IN || "7d" }
      );
      return res.json({ token });
    }
  }

  recordLoginFailure(attemptKey);
  return res.status(401).json({ message: "Invalid credentials" });
});

/**
 * PUT /auth/account — update the logged-in admin's email and/or password
 */
router.put("/account", requireAuth, async (req, res) => {
  const { currentPassword, email, password } = req.body || {};
  const source = req.user.source || "postgres";

  let admin = null;

  if (source === "local") {
    admin = await findLocalAdminById(req.user.sub);
  } else {
    try {
      const result = await pool.query(
        'SELECT id, email, password_hash FROM admins WHERE id = $1 LIMIT 1',
        [req.user.sub]
      );
      
      if (result.rows.length === 0) {
        return res.status(401).json({ message: "Admin not found" });
      }
      
      admin = result.rows[0];
    } catch (error) {
      if (isDatabaseError(error)) {
        return res.status(503).json({ 
          message: "Admin account store unavailable. Try again later." 
        });
      }
      return res.status(401).json({ message: error.message });
    }
  }

  if (!admin) {
    return res.status(401).json({ message: "Admin not found" });
  }

  const valid = await bcrypt.compare(currentPassword || "", admin.password_hash);
  if (!valid) {
    return res.status(401).json({ message: "Current password is incorrect" });
  }

  const newEmail =
    typeof email === "string" && email.trim() ? email.trim().toLowerCase() : null;
  const newPassword = typeof password === "string" && password ? password : null;

  if (newEmail === admin.email) {
    return res
      .status(400)
      .json({ message: "New email is the same as the current one" });
  }

  if (!newEmail && !newPassword) {
    return res
      .status(400)
      .json({ message: "Provide a new email or a new password" });
  }

  let updated;
  
  if (source === "local") {
    const updates = {};
    if (newEmail) updates.email = newEmail;
    if (newPassword) updates.password_hash = await bcrypt.hash(newPassword, 10);
    updated = await updateLocalAdmin(admin.id, updates);
  } else {
    try {
      // Build dynamic UPDATE query
      const updates = [];
      const values = [];
      let paramIndex = 1;
      
      if (newEmail) {
        updates.push(`email = $${paramIndex++}`);
        values.push(newEmail);
      }
      
      if (newPassword) {
        const hash = await bcrypt.hash(newPassword, 10);
        updates.push(`password_hash = $${paramIndex++}`);
        values.push(hash);
      }
      
      values.push(admin.id);
      
      const result = await pool.query(
        `UPDATE admins SET ${updates.join(', ')} WHERE id = $${paramIndex} RETURNING id, email`,
        values
      );
      
      if (result.rows.length === 0) {
        return res.status(500).json({ message: "Failed to update account" });
      }
      
      updated = result.rows[0];
    } catch (error) {
      if (isDatabaseError(error)) {
        return res.status(503).json({ 
          message: "Admin account store unavailable. Try again later." 
        });
      }
      return res.status(500).json({ message: error.message });
    }
  }

  if (!updated) {
    return res.status(500).json({ message: "Failed to update account" });
  }

  const token = jwt.sign(
    { sub: updated.id, email: updated.email, source },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || "7d" }
  );

  return res.json({ data: { email: updated.email }, token });
});

export default router;
