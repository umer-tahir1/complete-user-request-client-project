export type ReservationStatus = "pending" | "approved" | "rejected";

export interface ReservationRecord {
  id: string;
  name: string;
  email: string;
  phone: string;
  date: string;
  time: string;
  guests: string;
  specialRequest: string;
  status: ReservationStatus;
  createdAt: string;
}

export interface MenuRecord {
  id: string;
  name: string;
  description: string;
  detail: string;
  price: string;
  categoryId: string;
  cuisineId: string;
  image: string;
  badges: string[];
  discountType?: "none" | "percentage" | "fixed";
  discountValue?: number;
  specialOffer?: string;
}

export interface CategoryRecord {
  id: string;
  name: string;
}

export interface CuisineRecord {
  id: string;
  name: string;
}

export interface GalleryRecord {
  id: string;
  title: string;
  category: string;
  image: string;
  order: number;
}

export interface ContentRecord {
  homeHeadline: string;
  aboutHeadline: string;
  aboutBodyOne: string;
  aboutBodyTwo: string;
  contactEmail: string;
}

interface SiteDataPayload {
  menu: Array<{
    id: string;
    name: string;
    description: string;
    detail: string;
    price: number;
    categoryId: string;
    cuisineId: string;
    image: string;
    badges: string[];
    discountType?: "none" | "percentage" | "fixed";
    discountValue?: number;
    specialOffer?: string;
    priceDisplay?: string;
  }>;
  categories: CategoryRecord[];
  cuisines: CuisineRecord[];
  gallery: GalleryRecord[];
  content: ContentRecord;
}

const STORAGE_KEYS = {
  reservations: "elegance.admin.reservations",
  menu: "elegance.admin.menu",
  categories: "elegance.admin.categories",
  cuisines: "elegance.admin.cuisines",
  gallery: "elegance.admin.gallery",
  content: "elegance.admin.content",
};

const CMS_EVENT = "elegance-cms-updated";

const fallbackContent: ContentRecord = {
  homeHeadline: "Where Culinary|Art Becomes|Legend",
  aboutHeadline: "A Legacy of Excellence",
  aboutBodyOne:
    "At Elegance, we believe dining transcends the act of eating - it's the art of creating moments that linger in memory long after the last bite.",
  aboutBodyTwo: "Every ingredient is sourced with intention. Every dish is a composition.",
  contactEmail: "reservations@elegance.com",
};

function hasBrowserStorage() {
  return typeof window !== "undefined" && typeof window.localStorage !== "undefined";
}

function readJson<T>(key: string, fallback: T): T {
  if (!hasBrowserStorage()) return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeJson<T>(key: string, value: T) {
  if (!hasBrowserStorage()) return;
  window.localStorage.setItem(key, JSON.stringify(value));
  window.dispatchEvent(new CustomEvent(CMS_EVENT, { detail: { key } }));
}

function mapMenuFromServer(items: SiteDataPayload["menu"]): MenuRecord[] {
  return items.map((item) => ({
    id: item.id,
    name: item.name,
    description: item.description,
    detail: item.detail,
    price: item.priceDisplay || `$${item.price}`,
    categoryId: item.categoryId,
    cuisineId: item.cuisineId,
    image: item.image,
    badges: item.badges || [],
    discountType: item.discountType || "none",
    discountValue: item.discountValue || 0,
    specialOffer: item.specialOffer || "",
  }));
}

function getCookieValue(name: string) {
  if (typeof document === "undefined") return "";
  const raw = document.cookie
    .split("; ")
    .find((item) => item.startsWith(`${name}=`));
  if (!raw) return "";
  return decodeURIComponent(raw.split("=").slice(1).join("="));
}

function adminWriteHeaders() {
  return {
    "Content-Type": "application/json",
    "x-csrf-token": getCookieValue("admin_csrf"),
  };
}

function parsePrice(price: string): number {
  const numberOnly = String(price || "").replace(/[^0-9.]/g, "");
  const parsed = Number(numberOnly);
  return Number.isFinite(parsed) ? parsed : 0;
}

export async function hydrateCmsFromServer() {
  try {
    const response = await fetch("/api/public/site-data", { credentials: "include" });
    if (!response.ok) return;

    const data = (await response.json()) as SiteDataPayload;
    writeJson(STORAGE_KEYS.menu, mapMenuFromServer(data.menu || []));
    writeJson(STORAGE_KEYS.categories, data.categories || []);
    writeJson(STORAGE_KEYS.cuisines, data.cuisines || []);
    writeJson(STORAGE_KEYS.gallery, data.gallery || []);
    writeJson(STORAGE_KEYS.content, data.content || fallbackContent);
  } catch {
    // Keep local cache when offline.
  }
}

export function subscribeToCmsUpdates(onUpdate: () => void) {
  if (typeof window === "undefined") return () => undefined;
  const handler = () => onUpdate();
  window.addEventListener(CMS_EVENT, handler as EventListener);
  return () => window.removeEventListener(CMS_EVENT, handler as EventListener);
}

export function listReservations() {
  return readJson<ReservationRecord[]>(STORAGE_KEYS.reservations, []);
}

export async function saveReservations(items: ReservationRecord[]) {
  const response = await fetch("/api/admin/reservations", {
    method: "PUT",
    credentials: "include",
    headers: adminWriteHeaders(),
    body: JSON.stringify({ items }),
  });

  if (!response.ok) throw new Error("Failed to save reservations.");
  writeJson(STORAGE_KEYS.reservations, items);
}

export async function createReservation(input: Omit<ReservationRecord, "id" | "status" | "createdAt">) {
  const response = await fetch("/api/public/reservations", {
    method: "POST",
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
  });

  if (!response.ok) {
    throw new Error("Reservation failed");
  }
}

export function listMenuItems() {
  return readJson<MenuRecord[]>(STORAGE_KEYS.menu, []);
}

export async function saveMenuItems(items: MenuRecord[]) {
  const payloadItems = items.map((item) => ({
    ...item,
    price: parsePrice(item.price),
    discountType: ["none", "percentage", "fixed"].includes(String(item.discountType))
      ? item.discountType
      : "none",
    discountValue: Number(item.discountValue || 0),
  }));

  const response = await fetch("/api/admin/menu", {
    method: "PUT",
    credentials: "include",
    headers: adminWriteHeaders(),
    body: JSON.stringify({ items: payloadItems }),
  });

  if (!response.ok) throw new Error("Failed to save menu.");
  writeJson(STORAGE_KEYS.menu, items);
}

export function listCategories() {
  return readJson<CategoryRecord[]>(STORAGE_KEYS.categories, []);
}

export async function saveCategories(items: CategoryRecord[]) {
  const response = await fetch("/api/admin/categories", {
    method: "PUT",
    credentials: "include",
    headers: adminWriteHeaders(),
    body: JSON.stringify({ items }),
  });

  if (!response.ok) throw new Error("Failed to save categories.");
  writeJson(STORAGE_KEYS.categories, items);
}

export function listCuisines() {
  return readJson<CuisineRecord[]>(STORAGE_KEYS.cuisines, []);
}

export async function saveCuisines(items: CuisineRecord[]) {
  const response = await fetch("/api/admin/cuisines", {
    method: "PUT",
    credentials: "include",
    headers: adminWriteHeaders(),
    body: JSON.stringify({ items }),
  });

  if (!response.ok) throw new Error("Failed to save cuisines.");
  writeJson(STORAGE_KEYS.cuisines, items);
}

export function listGalleryItems() {
  return readJson<GalleryRecord[]>(STORAGE_KEYS.gallery, []).sort((a, b) => a.order - b.order);
}

export async function saveGalleryItems(items: GalleryRecord[]) {
  const response = await fetch("/api/admin/gallery", {
    method: "PUT",
    credentials: "include",
    headers: adminWriteHeaders(),
    body: JSON.stringify({ items }),
  });

  if (!response.ok) throw new Error("Failed to save gallery.");
  writeJson(STORAGE_KEYS.gallery, items);
}

export function getContent() {
  return readJson<ContentRecord>(STORAGE_KEYS.content, fallbackContent);
}

export async function saveContent(content: ContentRecord) {
  const response = await fetch("/api/admin/content", {
    method: "PUT",
    credentials: "include",
    headers: adminWriteHeaders(),
    body: JSON.stringify({ content }),
  });

  if (!response.ok) throw new Error("Failed to save content.");
  writeJson(STORAGE_KEYS.content, content);
}
