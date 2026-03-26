import "dotenv/config";
import express from "express";
import helmet from "helmet";
import cookieParser from "cookie-parser";
import rateLimit from "express-rate-limit";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import crypto from "crypto";
import fs from "fs/promises";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DATA_PATH = path.join(__dirname, "data", "db.json");

const JWT_SECRET = process.env.ADMIN_JWT_SECRET || "change-this-secret-in-production";
const ADMIN_KEY_HASH = process.env.ADMIN_KEY_HASH || "$2a$12$L0PiB2mCi9WptP8fKQ/FjOlqUfkI8fQJQ9fWL4Wf1wytT2V5CP5ZC";
const MANAGER_KEY_HASH = process.env.MANAGER_KEY_HASH || "";
const PORT = Number(process.env.ADMIN_API_PORT || 8787);
const NODE_ENV = process.env.NODE_ENV || "development";
const IS_PROD = NODE_ENV === "production";

const SESSION_COOKIE = "admin_session";
const CSRF_COOKIE = "admin_csrf";
const SESSION_MAX_AGE_MS = 1000 * 60 * 30;
const LOCKOUT_AFTER_FAILS = 5;
const LOCKOUT_MS = 1000 * 60 * 15;

const failedLoginMap = new Map();

const app = express();
app.use(helmet({ contentSecurityPolicy: false }));
app.use(express.json({ limit: "1mb" }));
app.use(cookieParser());

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: "Too many login attempts. Try again later." },
});

function signSession(payload) {
  return jwt.sign(payload, JWT_SECRET, { expiresIn: "30m" });
}

function setSessionCookie(res, token) {
  res.cookie(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: IS_PROD,
    sameSite: "strict",
    maxAge: SESSION_MAX_AGE_MS,
    path: "/",
  });
}

function clearSessionCookie(res) {
  res.clearCookie(SESSION_COOKIE, {
    httpOnly: true,
    secure: IS_PROD,
    sameSite: "strict",
    path: "/",
  });
}

function setCsrfCookie(res, token) {
  res.cookie(CSRF_COOKIE, token, {
    httpOnly: false,
    secure: IS_PROD,
    sameSite: "strict",
    maxAge: SESSION_MAX_AGE_MS,
    path: "/",
  });
}

function clearCsrfCookie(res) {
  res.clearCookie(CSRF_COOKIE, {
    httpOnly: false,
    secure: IS_PROD,
    sameSite: "strict",
    path: "/",
  });
}

function getClientIp(req) {
  return req.ip || req.connection?.remoteAddress || "unknown";
}

function getLockState(ip) {
  const state = failedLoginMap.get(ip);
  if (!state) return { count: 0, lockUntil: 0 };
  if (state.lockUntil && Date.now() > state.lockUntil) {
    failedLoginMap.delete(ip);
    return { count: 0, lockUntil: 0 };
  }
  return state;
}

function recordFailedAttempt(ip) {
  const state = getLockState(ip);
  const count = state.count + 1;
  const lockUntil = count >= LOCKOUT_AFTER_FAILS ? Date.now() + LOCKOUT_MS : 0;
  failedLoginMap.set(ip, { count, lockUntil });
}

function clearFailedAttempts(ip) {
  failedLoginMap.delete(ip);
}

function normalizeId(prefix, id) {
  const cleaned = String(id || "").trim();
  return cleaned || `${prefix}-${Date.now()}`;
}

function toNumber(value, fallback = 0) {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
}

function formatCurrency(value) {
  return `$${value.toFixed(2).replace(/\.00$/, "")}`;
}

function effectivePrice(item) {
  const base = Math.max(0, toNumber(item.price, 0));
  const type = item.discountType || "none";
  const discountValue = Math.max(0, toNumber(item.discountValue, 0));

  if (type === "percentage") {
    return Math.max(0, base - (base * discountValue) / 100);
  }
  if (type === "fixed") {
    return Math.max(0, base - discountValue);
  }
  return base;
}

async function readDb() {
  const raw = await fs.readFile(DATA_PATH, "utf8");
  return JSON.parse(raw);
}

async function writeDb(db) {
  await fs.writeFile(DATA_PATH, JSON.stringify(db, null, 2), "utf8");
}

function authRequired(req, res, next) {
  const token = req.cookies?.[SESSION_COOKIE];
  if (!token) {
    return res.status(401).json({ error: "Unauthorized" });
  }

  try {
    const payload = jwt.verify(token, JWT_SECRET);
    req.auth = payload;

    // Rolling session extension based on activity
    const refreshed = signSession({ role: payload.role, iat: undefined });
    setSessionCookie(res, refreshed);

    return next();
  } catch {
    clearSessionCookie(res);
    return res.status(401).json({ error: "Unauthorized" });
  }
}

function adminOnly(req, res, next) {
  if (!req.auth || req.auth.role !== "admin") {
    return res.status(403).json({ error: "Forbidden" });
  }
  return next();
}

function csrfRequired(req, res, next) {
  const csrfCookie = req.cookies?.[CSRF_COOKIE];
  const csrfHeader = req.headers["x-csrf-token"];
  if (!csrfCookie || !csrfHeader || csrfCookie !== csrfHeader) {
    return res.status(403).json({ error: "Invalid CSRF token" });
  }
  return next();
}

app.post("/api/auth/login", loginLimiter, async (req, res) => {
  const ip = getClientIp(req);
  const lockState = getLockState(ip);

  if (lockState.lockUntil && Date.now() < lockState.lockUntil) {
    return res.status(429).json({ error: "Too many failed attempts. Access temporarily locked." });
  }

  const password = String(req.body?.password || req.body?.key || "");
  if (!password || password.length < 8) {
    recordFailedAttempt(ip);
    return res.status(400).json({ error: "Invalid password." });
  }

  const isAdmin = await bcrypt.compare(password, ADMIN_KEY_HASH);
  const isManager = MANAGER_KEY_HASH ? await bcrypt.compare(password, MANAGER_KEY_HASH) : false;

  if (!isAdmin && !isManager) {
    recordFailedAttempt(ip);
    return res.status(401).json({ error: "Invalid password." });
  }

  clearFailedAttempts(ip);
  const role = isAdmin ? "admin" : "manager";
  const token = signSession({ role });
  const csrfToken = crypto.randomBytes(24).toString("hex");
  setSessionCookie(res, token);
  setCsrfCookie(res, csrfToken);

  return res.json({ ok: true, role, csrfToken });
});

app.post("/api/auth/logout", (req, res) => {
  clearSessionCookie(res);
  clearCsrfCookie(res);
  return res.json({ ok: true });
});

app.get("/api/auth/session", (req, res) => {
  const token = req.cookies?.[SESSION_COOKIE];
  if (!token) {
    return res.json({ authenticated: false });
  }

  try {
    const payload = jwt.verify(token, JWT_SECRET);
    return res.json({
      authenticated: true,
      role: payload.role || "manager",
      csrfToken: req.cookies?.[CSRF_COOKIE] || "",
    });
  } catch {
    clearSessionCookie(res);
    clearCsrfCookie(res);
    return res.json({ authenticated: false });
  }
});

app.get("/api/public/site-data", async (_req, res) => {
  const db = await readDb();
  const menu = db.menu.map((item) => {
    const finalPrice = effectivePrice(item);
    return {
      ...item,
      priceDisplay: formatCurrency(finalPrice),
      originalPriceDisplay: formatCurrency(Math.max(0, toNumber(item.price, 0))),
      hasDiscount: finalPrice < toNumber(item.price, 0),
    };
  });

  return res.json({
    menu,
    categories: db.categories,
    cuisines: db.cuisines,
    gallery: db.gallery,
    content: db.content,
  });
});

app.post("/api/public/reservations", async (req, res) => {
  const body = req.body || {};
  const reservation = {
    id: normalizeId("res", body.id),
    name: String(body.name || "").trim(),
    email: String(body.email || "").trim(),
    phone: String(body.phone || "").trim(),
    date: String(body.date || "").trim(),
    time: String(body.time || "").trim(),
    guests: String(body.guests || "").trim(),
    specialRequest: String(body.specialRequest || "").trim(),
    status: "pending",
    createdAt: new Date().toISOString(),
  };

  if (!reservation.date || !reservation.time || !reservation.guests) {
    return res.status(400).json({ error: "Missing reservation details." });
  }

  const db = await readDb();
  db.reservations = [reservation, ...(db.reservations || [])];
  await writeDb(db);
  return res.status(201).json({ ok: true, reservation });
});

app.get("/api/admin/data", authRequired, async (_req, res) => {
  const db = await readDb();
  return res.json(db);
});

app.put("/api/admin/menu", authRequired, csrfRequired, async (req, res) => {
  const items = Array.isArray(req.body?.items) ? req.body.items : null;
  if (!items) return res.status(400).json({ error: "Invalid payload." });

  const db = await readDb();
  db.menu = items.map((item) => ({
    id: normalizeId("menu", item.id),
    name: String(item.name || "").trim(),
    description: String(item.description || "").trim(),
    detail: String(item.detail || "").trim(),
    price: Math.max(0, toNumber(item.price, 0)),
    categoryId: String(item.categoryId || ""),
    cuisineId: String(item.cuisineId || ""),
    image: String(item.image || "").trim(),
    badges: Array.isArray(item.badges) ? item.badges.map((x) => String(x).trim()).filter(Boolean) : [],
    discountType: ["none", "percentage", "fixed"].includes(item.discountType) ? item.discountType : "none",
    discountValue: Math.max(0, toNumber(item.discountValue, 0)),
    specialOffer: String(item.specialOffer || "").trim(),
  }));
  await writeDb(db);
  return res.json({ ok: true, menu: db.menu });
});

app.put("/api/admin/categories", authRequired, csrfRequired, adminOnly, async (req, res) => {
  const items = Array.isArray(req.body?.items) ? req.body.items : null;
  if (!items) return res.status(400).json({ error: "Invalid payload." });

  const db = await readDb();
  db.categories = items.map((item) => ({ id: normalizeId("cat", item.id), name: String(item.name || "").trim() }));
  await writeDb(db);
  return res.json({ ok: true, categories: db.categories });
});

app.put("/api/admin/cuisines", authRequired, csrfRequired, adminOnly, async (req, res) => {
  const items = Array.isArray(req.body?.items) ? req.body.items : null;
  if (!items) return res.status(400).json({ error: "Invalid payload." });

  const db = await readDb();
  db.cuisines = items.map((item) => ({ id: normalizeId("cui", item.id), name: String(item.name || "").trim() }));
  await writeDb(db);
  return res.json({ ok: true, cuisines: db.cuisines });
});

app.put("/api/admin/gallery", authRequired, csrfRequired, async (req, res) => {
  const items = Array.isArray(req.body?.items) ? req.body.items : null;
  if (!items) return res.status(400).json({ error: "Invalid payload." });

  const db = await readDb();
  db.gallery = items.map((item, index) => ({
    id: normalizeId("gallery", item.id),
    title: String(item.title || "").trim(),
    category: String(item.category || "").trim(),
    image: String(item.image || "").trim(),
    order: Math.max(1, toNumber(item.order, index + 1)),
  }));
  await writeDb(db);
  return res.json({ ok: true, gallery: db.gallery });
});

app.put("/api/admin/content", authRequired, csrfRequired, adminOnly, async (req, res) => {
  const content = req.body?.content;
  if (!content) return res.status(400).json({ error: "Invalid payload." });

  const db = await readDb();
  db.content = {
    homeHeadline: String(content.homeHeadline || "").trim(),
    aboutHeadline: String(content.aboutHeadline || "").trim(),
    aboutBodyOne: String(content.aboutBodyOne || "").trim(),
    aboutBodyTwo: String(content.aboutBodyTwo || "").trim(),
    contactEmail: String(content.contactEmail || "").trim(),
  };
  await writeDb(db);
  return res.json({ ok: true, content: db.content });
});

app.get("/api/admin/sales/summary", authRequired, adminOnly, async (_req, res) => {
  const db = await readDb();
  const reservations = db.reservations || [];
  const totalReservations = reservations.length;
  const avgTicket = (db.menu || []).reduce((sum, item) => sum + effectivePrice(item), 0) / Math.max(1, (db.menu || []).length);

  const totalGuests = reservations.reduce((sum, item) => sum + Math.max(0, Number.parseInt(item.guests || "0", 10) || 0), 0);
  const estimatedRevenue = totalGuests * avgTicket;
  const discountedItems = (db.menu || []).filter((item) => item.discountType && item.discountType !== "none").length;

  return res.json({
    totalReservations,
    totalGuests,
    estimatedRevenue,
    discountedItems,
  });
});

app.put("/api/admin/reservations", authRequired, csrfRequired, async (req, res) => {
  const items = Array.isArray(req.body?.items) ? req.body.items : null;
  if (!items) return res.status(400).json({ error: "Invalid payload." });

  const db = await readDb();
  db.reservations = items;
  await writeDb(db);
  return res.json({ ok: true, reservations: db.reservations });
});

app.use((err, _req, res, _next) => {
  console.error(err);
  res.status(500).json({ error: "Internal server error" });
});

app.listen(PORT, () => {
  console.log(`Secure admin API running on http://localhost:${PORT}`);
});
