import { ComponentType, useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  Clock3,
  ImagePlus,
  LayoutDashboard,
  MenuSquare,
  Plus,
  Save,
  Shapes,
  Soup,
  Trash2,
  Users,
} from "lucide-react";
import {
  CategoryRecord,
  ContentRecord,
  CuisineRecord,
  GalleryRecord,
  hydrateCmsFromServer,
  MenuRecord,
  ReservationRecord,
  getContent,
  listCategories,
  listCuisines,
  listGalleryItems,
  listMenuItems,
  listReservations,
  saveCategories,
  saveContent,
  saveCuisines,
  saveGalleryItems,
  saveMenuItems,
  saveReservations,
  subscribeToCmsUpdates,
} from "../shared/cms";

type AdminView =
  | "dashboard"
  | "reservations"
  | "menu"
  | "categories"
  | "cuisines"
  | "gallery"
  | "content";

const VIEWS: Array<{ key: AdminView; label: string; icon: ComponentType<{ className?: string }> }> = [
  { key: "dashboard", label: "Dashboard", icon: LayoutDashboard },
  { key: "reservations", label: "Reservations", icon: Users },
  { key: "menu", label: "Menu Items", icon: MenuSquare },
  { key: "categories", label: "Categories", icon: Shapes },
  { key: "cuisines", label: "Cuisines", icon: Soup },
  { key: "gallery", label: "Gallery", icon: ImagePlus },
  { key: "content", label: "Content", icon: Save },
];

const panelClass = "border border-primary/12 bg-card/90 backdrop-blur-sm shadow-[0_12px_28px_rgba(0,0,0,0.22)]";
const inputClass =
  "w-full px-3 py-2 bg-input-background border border-border focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary/20 text-sm transition-colors";
const subtleButtonClass =
  "px-3 py-2 text-xs tracking-[0.14em] uppercase border border-primary/30 hover:border-primary hover:bg-primary/8 transition-colors inline-flex items-center gap-1.5";
const ghostButtonClass =
  "px-3 py-2 text-xs tracking-[0.14em] uppercase border border-border hover:border-primary/45 hover:bg-primary/6 transition-colors";

export default function AdminApp() {
  const [view, setView] = useState<AdminView>("dashboard");
  const [role, setRole] = useState<"admin" | "manager">("manager");
  const [reservations, setReservations] = useState<ReservationRecord[]>([]);
  const [menuItems, setMenuItems] = useState<MenuRecord[]>([]);
  const [categories, setCategories] = useState<CategoryRecord[]>([]);
  const [cuisines, setCuisines] = useState<CuisineRecord[]>([]);
  const [galleryItems, setGalleryItems] = useState<GalleryRecord[]>([]);
  const [content, setContent] = useState<ContentRecord>(getContent());
  const [salesSummary, setSalesSummary] = useState({
    totalReservations: 0,
    totalGuests: 0,
    estimatedRevenue: 0,
    discountedItems: 0,
  });

  useEffect(() => {
    document.documentElement.classList.add("dark");
    return () => document.documentElement.classList.remove("dark");
  }, []);

  useEffect(() => {
    const loadRole = async () => {
      try {
        const response = await fetch("/api/auth/session", { credentials: "include" });
        const data = await response.json();
        if (data?.role === "admin") setRole("admin");
        else setRole("manager");
      } catch {
        setRole("manager");
      }
    };

    void loadRole();
  }, []);

  const viewsForRole = role === "admin"
    ? VIEWS
    : VIEWS.filter((item) => !["categories", "cuisines", "content"].includes(item.key));

  useEffect(() => {
    const refresh = () => {
      setReservations(listReservations());
      setMenuItems(listMenuItems());
      setCategories(listCategories());
      setCuisines(listCuisines());
      setGalleryItems(listGalleryItems());
      setContent(getContent());
    };

    refresh();
    return subscribeToCmsUpdates(refresh);
  }, []);

  useEffect(() => {
    void hydrateCmsFromServer();
  }, []);

  useEffect(() => {
    const loadSummary = async () => {
      try {
        const response = await fetch("/api/admin/sales/summary", { credentials: "include" });
        if (!response.ok) return;
        const data = await response.json();
        setSalesSummary(data);
      } catch {
        // Keep prior metrics if API is temporarily unavailable.
      }
    };

    void loadSummary();
  }, [menuItems, reservations]);

  const logout = async () => {
    await fetch("/api/auth/logout", { method: "POST", credentials: "include" });
    window.location.href = "/";
  };

  const stats = useMemo(
    () => ({
      reservations: reservations.length,
      menuItems: menuItems.length,
      categories: categories.length,
      cuisines: cuisines.length,
      galleryItems: galleryItems.length,
    }),
    [reservations.length, menuItems.length, categories.length, cuisines.length, galleryItems.length]
  );

  const categoryMap = useMemo(() => new Map(categories.map((c) => [c.id, c.name])), [categories]);
  const cuisineMap = useMemo(() => new Map(cuisines.map((c) => [c.id, c.name])), [cuisines]);

  const deleteReservation = (id: string) => {
    const next = reservations.filter((r) => r.id !== id);
    setReservations(next);
    saveReservations(next);
  };

  const addMenuItem = () => {
    const categoryId = categories[0]?.id || "";
    const cuisineId = cuisines[0]?.id || "";
    const next: MenuRecord[] = [
      {
        id: `menu-${Date.now()}`,
        name: "New Dish",
        description: "Short description",
        detail: "Detailed description",
        price: "$0",
        categoryId,
        cuisineId,
        image: "https://images.unsplash.com/photo-1498579809087-ef1e558fd1da?auto=format&fit=max&w=1080&q=80",
        badges: ["New"],
      },
      ...menuItems,
    ];
    setMenuItems(next);
    saveMenuItems(next);
  };

  const updateMenuItem = (id: string, key: keyof MenuRecord, value: string | string[]) => {
    const next = menuItems.map((item) => (item.id === id ? { ...item, [key]: value } : item));
    setMenuItems(next);
    saveMenuItems(next);
  };

  const deleteMenuItem = (id: string) => {
    const next = menuItems.filter((item) => item.id !== id);
    setMenuItems(next);
    saveMenuItems(next);
  };

  const addCategory = () => {
    const next = [...categories, { id: `cat-${Date.now()}`, name: "New Category" }];
    setCategories(next);
    saveCategories(next);
  };

  const updateCategory = (id: string, name: string) => {
    const next = categories.map((item) => (item.id === id ? { ...item, name } : item));
    setCategories(next);
    saveCategories(next);
  };

  const deleteCategory = (id: string) => {
    const nextCategories = categories.filter((item) => item.id !== id);
    const fallbackId = nextCategories[0]?.id || "";
    const nextMenu = menuItems.map((item) => (item.categoryId === id ? { ...item, categoryId: fallbackId } : item));
    setCategories(nextCategories);
    saveCategories(nextCategories);
    setMenuItems(nextMenu);
    saveMenuItems(nextMenu);
  };

  const addCuisine = () => {
    const next = [...cuisines, { id: `cui-${Date.now()}`, name: "New Cuisine" }];
    setCuisines(next);
    saveCuisines(next);
  };

  const updateCuisine = (id: string, name: string) => {
    const next = cuisines.map((item) => (item.id === id ? { ...item, name } : item));
    setCuisines(next);
    saveCuisines(next);
  };

  const deleteCuisine = (id: string) => {
    const nextCuisines = cuisines.filter((item) => item.id !== id);
    const fallbackId = nextCuisines[0]?.id || "";
    const nextMenu = menuItems.map((item) => (item.cuisineId === id ? { ...item, cuisineId: fallbackId } : item));
    setCuisines(nextCuisines);
    saveCuisines(nextCuisines);
    setMenuItems(nextMenu);
    saveMenuItems(nextMenu);
  };

  const addGalleryItem = () => {
    const next = [
      ...galleryItems,
      {
        id: `gallery-${Date.now()}`,
        title: "New Gallery Image",
        category: "Ambiance",
        image: "https://images.unsplash.com/photo-1414235077428-338989a2e8c0?auto=format&fit=max&w=1080&q=80",
        order: galleryItems.length + 1,
      },
    ];
    setGalleryItems(next);
    saveGalleryItems(next);
  };

  const updateGalleryItem = (id: string, key: keyof GalleryRecord, value: string | number) => {
    const next = galleryItems.map((item) => (item.id === id ? { ...item, [key]: value } : item));
    setGalleryItems(next);
    saveGalleryItems(next);
  };

  const deleteGalleryItem = (id: string) => {
    const next = galleryItems
      .filter((item) => item.id !== id)
      .map((item, index) => ({ ...item, order: index + 1 }));
    setGalleryItems(next);
    saveGalleryItems(next);
  };

  const moveGalleryItem = (id: string, direction: -1 | 1) => {
    const sorted = [...galleryItems].sort((a, b) => a.order - b.order);
    const index = sorted.findIndex((item) => item.id === id);
    const target = index + direction;
    if (index < 0 || target < 0 || target >= sorted.length) return;

    const current = sorted[index];
    sorted[index] = sorted[target];
    sorted[target] = current;

    const reordered = sorted.map((item, idx) => ({ ...item, order: idx + 1 }));
    setGalleryItems(reordered);
    saveGalleryItems(reordered);
  };

  const persistContent = (next: ContentRecord) => {
    setContent(next);
    saveContent(next);
  };

  const sortedGalleryItems = [...galleryItems].sort((a, b) => a.order - b.order);

  return (
    <div className="min-h-screen bg-background text-foreground relative overflow-x-hidden">
      <div className="absolute inset-0 pointer-events-none">
        <motion.div className="absolute top-0 left-0 w-[540px] h-[540px] bg-primary/6 rounded-full blur-[140px]" animate={{ opacity: [0.5, 0.85, 0.5] }} transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }} />
        <motion.div className="absolute bottom-0 right-0 w-[480px] h-[480px] bg-accent/6 rounded-full blur-[130px]" animate={{ opacity: [0.35, 0.65, 0.35] }} transition={{ duration: 10, repeat: Infinity, ease: "easeInOut" }} />
      </div>

      <motion.header className="sticky top-0 z-20 border-b border-primary/12 bg-background/90 backdrop-blur-xl px-6 py-4" initial={{ y: -28, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ duration: 0.55, ease: [0.76, 0, 0.24, 1] }}>
        <div className="mx-auto max-w-7xl flex items-center justify-between gap-4 relative z-10">
          <div>
            <div className="flex items-center gap-3 mb-1.5">
              <span className="w-8 h-px bg-primary/60" />
              <p className="text-[11px] uppercase tracking-[0.34em] text-primary/85">Admin Portal</p>
            </div>
            <h1 className="text-2xl md:text-3xl font-[family-name:var(--font-playfair)] leading-tight">Restaurant Operations</h1>
          </div>
          <a href="/" className="group relative overflow-hidden px-5 py-2.5 border border-primary/35 text-xs tracking-[0.2em] uppercase hover:border-primary transition-colors">
            <span className="relative z-10">Open Website</span>
            <span className="absolute inset-0 bg-primary/10 translate-y-full group-hover:translate-y-0 transition-transform duration-300" />
          </a>
          <button type="button" onClick={logout} className="group relative overflow-hidden px-5 py-2.5 border border-primary/35 text-xs tracking-[0.2em] uppercase hover:border-primary transition-colors">
            <span className="relative z-10">Logout</span>
            <span className="absolute inset-0 bg-primary/10 translate-y-full group-hover:translate-y-0 transition-transform duration-300" />
          </button>
        </div>
      </motion.header>

      <div className="mx-auto max-w-7xl px-6 py-8 grid lg:grid-cols-[260px,1fr] gap-6 relative z-10">
        <motion.aside className={`${panelClass} p-3 h-fit lg:sticky lg:top-24`} initial={{ x: -18, opacity: 0 }} animate={{ x: 0, opacity: 1 }} transition={{ duration: 0.45, delay: 0.08 }}>
          <p className="text-[10px] uppercase tracking-[0.3em] text-primary/75 px-3 pt-2 pb-3">Navigation</p>
          <nav className="space-y-1">
            {viewsForRole.map((item) => (
              <motion.button key={item.key} type="button" onClick={() => setView(item.key)} className={`w-full flex items-center gap-2.5 px-3 py-2.5 text-left text-sm border transition-colors ${view === item.key ? "border-primary/45 bg-primary/12 text-foreground" : "border-transparent hover:border-primary/20 hover:bg-primary/5"}`} whileHover={{ x: 3 }} transition={{ duration: 0.2 }}>
                <item.icon className="w-4 h-4" />
                {item.label}
              </motion.button>
            ))}
          </nav>
        </motion.aside>

        <main className="space-y-6">
          <AnimatePresence mode="wait">
            {view === "dashboard" && (
              <motion.section key="dashboard" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -12 }} transition={{ duration: 0.35 }}>
                <div className="grid sm:grid-cols-2 xl:grid-cols-5 gap-4">
                  <StatCard label="Reservations" value={String(stats.reservations)} icon={Clock3} />
                  <StatCard label="Menu" value={String(stats.menuItems)} icon={MenuSquare} />
                  <StatCard label="Categories" value={String(stats.categories)} icon={Shapes} />
                  <StatCard label="Cuisines" value={String(stats.cuisines)} icon={Soup} />
                  <StatCard label="Gallery" value={String(stats.galleryItems)} icon={ImagePlus} />
                </div>
                {role === "admin" && (
                <div className={`${panelClass} p-4 mt-4 grid sm:grid-cols-2 xl:grid-cols-4 gap-4`}>
                  <div>
                    <p className="text-[10px] uppercase tracking-[0.2em] text-muted-foreground/70">Reservations</p>
                    <p className="text-2xl font-[family-name:var(--font-playfair)]">{salesSummary.totalReservations}</p>
                  </div>
                  <div>
                    <p className="text-[10px] uppercase tracking-[0.2em] text-muted-foreground/70">Guests</p>
                    <p className="text-2xl font-[family-name:var(--font-playfair)]">{salesSummary.totalGuests}</p>
                  </div>
                  <div>
                    <p className="text-[10px] uppercase tracking-[0.2em] text-muted-foreground/70">Estimated Revenue</p>
                    <p className="text-2xl font-[family-name:var(--font-playfair)]">${salesSummary.estimatedRevenue.toFixed(2)}</p>
                  </div>
                  <div>
                    <p className="text-[10px] uppercase tracking-[0.2em] text-muted-foreground/70">Discounted Items</p>
                    <p className="text-2xl font-[family-name:var(--font-playfair)]">{salesSummary.discountedItems}</p>
                  </div>
                </div>
                )}
              </motion.section>
            )}

            {view === "reservations" && (
              <motion.section key="reservations" className={`${panelClass} p-4 md:p-6`} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -12 }} transition={{ duration: 0.35 }}>
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-xl font-[family-name:var(--font-playfair)]">Reservations</h2>
                  <span className="text-[11px] uppercase tracking-[0.2em] text-muted-foreground/70">{reservations.length}</span>
                </div>
                <div className="space-y-3">
                  {reservations.length === 0 && <p className="text-sm text-muted-foreground">No reservations yet.</p>}
                  {reservations.map((res) => (
                    <motion.article key={res.id} className="border border-primary/15 bg-background/60 p-4" whileHover={{ y: -2 }} transition={{ duration: 0.2 }}>
                      <div className="grid sm:grid-cols-3 gap-2 mb-3">
                        <div className="text-sm tracking-[0.06em]">{res.date}</div>
                        <div className="text-sm tracking-[0.06em]">{res.time}</div>
                        <div className="text-sm tracking-[0.06em]">{res.guests}</div>
                      </div>
                      <button type="button" onClick={() => deleteReservation(res.id)} className="px-3 py-2 text-xs tracking-[0.14em] uppercase border border-rose-600/40 text-rose-500 inline-flex items-center gap-1.5 hover:bg-rose-600/10 transition-colors">
                        <Trash2 className="w-3.5 h-3.5" />
                        Delete
                      </button>
                    </motion.article>
                  ))}
                </div>
              </motion.section>
            )}

            {view === "menu" && (
              <motion.section key="menu" className={`${panelClass} p-4 md:p-6`} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -12 }} transition={{ duration: 0.35 }}>
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-xl font-[family-name:var(--font-playfair)]">Menu Management</h2>
                  <button type="button" onClick={addMenuItem} className={subtleButtonClass}><Plus className="w-3.5 h-3.5" />Add</button>
                </div>
                <div className="space-y-3">
                  {menuItems.map((item) => (
                    <motion.article key={item.id} className="border border-primary/15 bg-background/60 p-4" whileHover={{ y: -2 }} transition={{ duration: 0.2 }}>
                      <div className="grid md:grid-cols-[120px,1fr] gap-4">
                        <img src={item.image} alt={item.name} className="w-full h-24 object-cover border border-primary/20" loading="lazy" decoding="async" />
                        <div className="grid lg:grid-cols-2 gap-3">
                          <input value={item.name} onChange={(e) => updateMenuItem(item.id, "name", e.target.value)} className={inputClass} />
                          <input value={item.price} onChange={(e) => updateMenuItem(item.id, "price", e.target.value)} className={inputClass} />
                          <select value={item.categoryId} onChange={(e) => updateMenuItem(item.id, "categoryId", e.target.value)} className={inputClass}>
                            {categories.map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}
                          </select>
                          <select value={item.cuisineId} onChange={(e) => updateMenuItem(item.id, "cuisineId", e.target.value)} className={inputClass}>
                            {cuisines.map((cuisine) => <option key={cuisine.id} value={cuisine.id}>{cuisine.name}</option>)}
                          </select>
                          <input value={item.image} onChange={(e) => updateMenuItem(item.id, "image", e.target.value)} className={`lg:col-span-2 ${inputClass}`} />
                          <select
                            value={item.discountType || "none"}
                            onChange={(e) => updateMenuItem(item.id, "discountType", e.target.value)}
                            className={inputClass}
                          >
                            <option value="none">No Discount</option>
                            <option value="percentage">Percentage</option>
                            <option value="fixed">Fixed</option>
                          </select>
                          <input
                            value={String(item.discountValue || 0)}
                            onChange={(e) => updateMenuItem(item.id, "discountValue", e.target.value)}
                            className={inputClass}
                            placeholder="Discount value"
                          />
                          <input
                            value={item.specialOffer || ""}
                            onChange={(e) => updateMenuItem(item.id, "specialOffer", e.target.value)}
                            className={`lg:col-span-2 ${inputClass}`}
                            placeholder="Special offer"
                          />
                        </div>
                      </div>
                      <textarea value={item.description} onChange={(e) => updateMenuItem(item.id, "description", e.target.value)} className={`${inputClass} mt-3`} />
                      <textarea value={item.detail} onChange={(e) => updateMenuItem(item.id, "detail", e.target.value)} className={`${inputClass} mt-3`} />
                      <input value={item.badges.join(", ")} onChange={(e) => updateMenuItem(item.id, "badges", e.target.value.split(",").map((v) => v.trim()).filter(Boolean))} className={`${inputClass} mt-3`} />
                      <div className="mt-3 flex items-center justify-between">
                        <div className="text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
                          {categoryMap.get(item.categoryId) || ""} · {cuisineMap.get(item.cuisineId) || ""}
                        </div>
                        <button type="button" onClick={() => deleteMenuItem(item.id)} className="px-3 py-2 text-xs tracking-[0.14em] uppercase border border-rose-600/40 text-rose-500 inline-flex items-center gap-1.5 hover:bg-rose-600/10 transition-colors">
                          <Trash2 className="w-3.5 h-3.5" />
                          Delete
                        </button>
                      </div>
                    </motion.article>
                  ))}
                </div>
              </motion.section>
            )}

            {view === "categories" && role === "admin" && (
              <motion.section key="categories" className={`${panelClass} p-4 md:p-6`} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -12 }} transition={{ duration: 0.35 }}>
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-xl font-[family-name:var(--font-playfair)]">Categories</h2>
                  <button type="button" onClick={addCategory} className={subtleButtonClass}><Plus className="w-3.5 h-3.5" />Add</button>
                </div>
                <div className="space-y-2">
                  {categories.map((item) => (
                    <div key={item.id} className="border border-primary/15 bg-background/60 p-3 flex items-center gap-3">
                      <input value={item.name} onChange={(e) => updateCategory(item.id, e.target.value)} className={inputClass} />
                      <button type="button" onClick={() => deleteCategory(item.id)} className="px-3 py-2 text-xs tracking-[0.14em] uppercase border border-rose-600/40 text-rose-500 hover:bg-rose-600/10 transition-colors">Delete</button>
                    </div>
                  ))}
                </div>
              </motion.section>
            )}

            {view === "cuisines" && role === "admin" && (
              <motion.section key="cuisines" className={`${panelClass} p-4 md:p-6`} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -12 }} transition={{ duration: 0.35 }}>
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-xl font-[family-name:var(--font-playfair)]">Cuisines</h2>
                  <button type="button" onClick={addCuisine} className={subtleButtonClass}><Plus className="w-3.5 h-3.5" />Add</button>
                </div>
                <div className="space-y-2">
                  {cuisines.map((item) => (
                    <div key={item.id} className="border border-primary/15 bg-background/60 p-3 flex items-center gap-3">
                      <input value={item.name} onChange={(e) => updateCuisine(item.id, e.target.value)} className={inputClass} />
                      <button type="button" onClick={() => deleteCuisine(item.id)} className="px-3 py-2 text-xs tracking-[0.14em] uppercase border border-rose-600/40 text-rose-500 hover:bg-rose-600/10 transition-colors">Delete</button>
                    </div>
                  ))}
                </div>
              </motion.section>
            )}

            {view === "gallery" && (
              <motion.section key="gallery" className={`${panelClass} p-4 md:p-6`} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -12 }} transition={{ duration: 0.35 }}>
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-xl font-[family-name:var(--font-playfair)]">Gallery Management</h2>
                  <button type="button" onClick={addGalleryItem} className={subtleButtonClass}><Plus className="w-3.5 h-3.5" />Add</button>
                </div>
                <div className="space-y-3">
                  {sortedGalleryItems.map((item) => (
                    <motion.article key={item.id} className="border border-primary/15 bg-background/60 p-4" whileHover={{ y: -2 }} transition={{ duration: 0.2 }}>
                      <div className="grid md:grid-cols-[120px,1fr] gap-4">
                        <img src={item.image} alt={item.title} className="w-full h-24 object-cover border border-primary/20" loading="lazy" decoding="async" />
                        <div className="grid lg:grid-cols-2 gap-3">
                          <input value={item.title} onChange={(e) => updateGalleryItem(item.id, "title", e.target.value)} className={inputClass} />
                          <input value={item.category} onChange={(e) => updateGalleryItem(item.id, "category", e.target.value)} className={inputClass} />
                          <input value={item.image} onChange={(e) => updateGalleryItem(item.id, "image", e.target.value)} className={`lg:col-span-2 ${inputClass}`} />
                        </div>
                      </div>
                      <div className="mt-3 flex flex-wrap gap-2 justify-end">
                        <button type="button" onClick={() => moveGalleryItem(item.id, -1)} className={ghostButtonClass}>Up</button>
                        <button type="button" onClick={() => moveGalleryItem(item.id, 1)} className={ghostButtonClass}>Down</button>
                        <button type="button" onClick={() => deleteGalleryItem(item.id)} className="px-3 py-2 text-xs tracking-[0.14em] uppercase border border-rose-600/40 text-rose-500 inline-flex items-center gap-1.5 hover:bg-rose-600/10 transition-colors">
                          <Trash2 className="w-3.5 h-3.5" />
                          Delete
                        </button>
                      </div>
                    </motion.article>
                  ))}
                </div>
              </motion.section>
            )}

            {view === "content" && role === "admin" && (
              <motion.section key="content" className={`${panelClass} p-4 md:p-6 space-y-4`} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -12 }} transition={{ duration: 0.35 }}>
                <div className="flex items-center justify-between">
                  <h2 className="text-xl font-[family-name:var(--font-playfair)]">Content Management</h2>
                  <button type="button" onClick={() => persistContent(content)} className={subtleButtonClass}><Save className="w-3.5 h-3.5" />Save</button>
                </div>
                <div className="space-y-3">
                  <label className="text-[11px] uppercase tracking-[0.2em] text-muted-foreground">Homepage Headline (line1|line2|line3)</label>
                  <input value={content.homeHeadline} onChange={(e) => persistContent({ ...content, homeHeadline: e.target.value })} className={inputClass} />
                </div>
                <div className="space-y-3">
                  <label className="text-[11px] uppercase tracking-[0.2em] text-muted-foreground">About Headline</label>
                  <input value={content.aboutHeadline} onChange={(e) => persistContent({ ...content, aboutHeadline: e.target.value })} className={inputClass} />
                </div>
                <div className="space-y-3">
                  <label className="text-[11px] uppercase tracking-[0.2em] text-muted-foreground">About Paragraph 1</label>
                  <textarea value={content.aboutBodyOne} onChange={(e) => persistContent({ ...content, aboutBodyOne: e.target.value })} className={inputClass} />
                </div>
                <div className="space-y-3">
                  <label className="text-[11px] uppercase tracking-[0.2em] text-muted-foreground">About Paragraph 2</label>
                  <textarea value={content.aboutBodyTwo} onChange={(e) => persistContent({ ...content, aboutBodyTwo: e.target.value })} className={inputClass} />
                </div>
                <div className="space-y-3">
                  <label className="text-[11px] uppercase tracking-[0.2em] text-muted-foreground">Contact Email</label>
                  <input value={content.contactEmail} onChange={(e) => persistContent({ ...content, contactEmail: e.target.value })} className={inputClass} />
                </div>
              </motion.section>
            )}
          </AnimatePresence>
        </main>
      </div>
    </div>
  );
}

function StatCard({ label, value, icon: Icon }: { label: string; value: string; icon: ComponentType<{ className?: string }> }) {
  return (
    <motion.article className="border border-primary/14 bg-card/95 p-4 shadow-[0_8px_24px_rgba(0,0,0,0.18)]" whileHover={{ y: -3, boxShadow: "0 16px 34px rgba(0,0,0,0.26)" }} transition={{ duration: 0.2 }}>
      <div className="flex items-center justify-between mb-3">
        <p className="text-[10px] uppercase tracking-[0.22em] text-muted-foreground/80">{label}</p>
        <Icon className="w-4 h-4 text-primary/80" />
      </div>
      <p className="text-3xl font-[family-name:var(--font-playfair)] leading-none">{value}</p>
      <div className="mt-3 w-10 h-px bg-gradient-to-r from-primary/70 to-transparent" />
    </motion.article>
  );
}
