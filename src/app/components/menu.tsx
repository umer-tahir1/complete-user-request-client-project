"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { useInView } from "./use-in-view";
import { Utensils, Leaf, Flame, Sparkles, ChevronDown, ChevronUp } from "lucide-react";
import { listCategories, listCuisines, listMenuItems, subscribeToCmsUpdates } from "../../shared/cms";

const CATEGORIES = ["All", "Starters", "Main Course", "Desserts", "Beverages"];

const MENU_ITEMS = [
  {
    id: 1,
    name: "Pan-Seared Scallops",
    description: "With cauliflower purée, crispy pancetta, and black truffle oil",
    price: "$32",
    category: "Starters",
    image: "https://images.unsplash.com/photo-1750943024048-a4c9912b1425?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxnb3VybWV0JTIwZm9vZCUyMHBsYXRpbmclMjBlbGVnYW50fGVufDF8fHx8MTc3NDMzOTQyOHww&ixlib=rb-4.1.0&q=80&w=1080",
    badges: ["Chef's Special", "Gluten-Free"],
    detail: "Sustainably harvested diver scallops from Maine, seared to golden perfection and paired with our signature cauliflower-Gruyère purée.",
  },
  {
    id: 2,
    name: "Wagyu Beef Tenderloin",
    description: "With roasted heritage vegetables, red wine reduction, and herb butter",
    price: "$85",
    category: "Main Course",
    image: "https://images.unsplash.com/photo-1682159173065-2b49ffd61adb?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxwcmVtaXVtJTIwc3RlYWslMjBkaW5uZXIlMjBzb3BoaXN0aWNhdGVkfGVufDF8fHx8MTc3NDQ2ODYzOHww&ixlib=rb-4.1.0&q=80&w=1080",
    badges: ["Premium", "Signature"],
    detail: "A5 Japanese Wagyu, 21-day dry-aged in our private cellar, served with a 2018 Bordeaux reduction.",
  },
  {
    id: 3,
    name: "Lobster Thermidor",
    description: "Classic French preparation with cognac cream and Gruyère gratin",
    price: "$68",
    category: "Main Course",
    image: "https://images.unsplash.com/photo-1609582848349-215e8bf397d3?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxlbGVnYW50JTIwcGFzdGElMjBkaXNoJTIwcmVzdGF1cmFudHxlbnwxfHx8fDE3NzQ0Njg2Mzl8MA&ixlib=rb-4.1.0&q=80&w=1080",
    badges: ["Signature Dish"],
    detail: "Atlantic lobster flambed tableside with aged Armagnac, finished with a classic Mornay sauce and golden gratin.",
  },
  {
    id: 4,
    name: "Chocolate Soufflé",
    description: "Valrhona dark chocolate with vanilla bean ice cream and caramel dust",
    price: "$18",
    category: "Desserts",
    image: "https://images.unsplash.com/photo-1737700088850-d0b53f9d39ec?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxmaW5lJTIwZGluaW5nJTIwZGVzc2VydCUyMGNob2NvbGF0ZXxlbnwxfHx8fDE3NzQ0Njg2Mzh8MA&ixlib=rb-4.1.0&q=80&w=1080",
    badges: ["Popular"],
    detail: "Requires 20-minute preparation. Made with 72% Valrhona Guanaja chocolate, served warm with housemade Tahitian vanilla ice cream.",
  },
  {
    id: 5,
    name: "Burrata & Heirloom Tomatoes",
    description: "With basil oil, aged 25-year balsamic, and wild microgreens",
    price: "$24",
    category: "Starters",
    image: "https://images.unsplash.com/photo-1659367736714-e3f0344a6266?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxnb3VybWV0JTIwZm9vZCUyMHBsYXRpbmclMjBhcnRpc3RpYyUyMG92ZXJoZWFkJTIwZGFyayUyMGJhY2tncm91bmR8ZW58MXx8fHwxNzc0NDY5NTczfDA&ixlib=rb-4.1.0&q=80&w=1080",
    badges: ["Vegetarian", "Seasonal"],
    detail: "Hand-pulled burrata flown in daily from Puglia, paired with heirloom tomatoes grown at our partner farm in the Hudson Valley.",
  },
  {
    id: 6,
    name: "Truffle Risotto",
    description: "Carnaroli rice, Périgord black truffle, aged Parmesan, and Champagne",
    price: "$42",
    category: "Main Course",
    image: "https://images.unsplash.com/photo-1774308395862-1415761d311e?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxsdXh1cnklMjByZXN0YXVyYW50JTIwdGFibGUlMjBzZXR0aW5nfGVufDF8fHx8MTc3NDQ1MzM3NHww&ixlib=rb-4.1.0&q=80&w=1080",
    badges: ["Vegetarian", "Truffle Season"],
    detail: "Traditional Italian mantecatura technique, finished with a generous shaving of freshly harvested Périgord truffle and 36-month Parmigiano Reggiano.",
  },
  {
    id: 7,
    name: "Crème Brûlée Royale",
    description: "Classic Bourbon vanilla custard with a caramelized amber crust",
    price: "$16",
    category: "Desserts",
    image: "https://images.unsplash.com/photo-1737700088850-d0b53f9d39ec?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxmaW5lJTIwZGluaW5nJTIwZGVzc2VydCUyMGNob2NvbGF0ZXxlbnwxfHx8fDE3NzQ0Njg2Mzh8MA&ixlib=rb-4.1.0&q=80&w=1080",
    badges: ["Classic"],
    detail: "Chilled Madagascar bourbon vanilla custard, caramelized tableside. Our most celebrated dessert since 2004.",
  },
  {
    id: 8,
    name: "Grand Cru Wine Selection",
    description: "Sommelier-curated pairings from our 2,000-bottle cellar",
    price: "$35–$150",
    category: "Beverages",
    image: "https://images.unsplash.com/photo-1769521838105-5d68119e88be?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHx3aW5lJTIwY2VsbGFyJTIwYm90dGxlcyUyMGx1eHVyeSUyMHNvbW1lbGllcnxlbnwxfHx8fDE3NzQ0Njk1Nzd8MA&ixlib=rb-4.1.0&q=80&w=1080",
    badges: ["Sommelier's Choice"],
    detail: "From Burgundy First Growths to rare Napa Cabernets — our sommelier will guide you to the perfect pairing for your evening.",
  },
];

const getCategoryIcon = (cat: string) => {
  switch (cat) {
    case "Starters": return <Utensils className="w-3.5 h-3.5" />;
    case "Main Course": return <Flame className="w-3.5 h-3.5" />;
    case "Desserts": return <Sparkles className="w-3.5 h-3.5" />;
    case "Beverages": return <Leaf className="w-3.5 h-3.5" />;
    default: return null;
  }
};

const BADGE_COLORS: Record<string, string> = {
  "Chef's Special": "bg-primary/90 text-primary-foreground",
  "Premium": "bg-amber-600/90 text-white",
  "Signature": "bg-primary/70 text-primary-foreground",
  "Signature Dish": "bg-primary/80 text-primary-foreground",
  "Popular": "bg-rose-700/80 text-white",
  "Vegetarian": "bg-emerald-700/80 text-white",
  "Seasonal": "bg-teal-700/80 text-white",
  "Truffle Season": "bg-stone-600/80 text-white",
  "Classic": "bg-foreground/20 text-foreground",
  "Gluten-Free": "bg-blue-700/80 text-white",
  "Fresh": "bg-green-700/80 text-white",
  "Sommelier's Choice": "bg-primary/80 text-primary-foreground",
};

export function Menu() {
  const { ref, isInView } = useInView({ threshold: 0.08 });
  const [activeCategory, setActiveCategory] = useState("all");
  const [expandedItem, setExpandedItem] = useState<string | null>(null);
  const [menuItems, setMenuItems] = useState(listMenuItems());
  const [categories, setCategories] = useState(listCategories());
  const [cuisines, setCuisines] = useState(listCuisines());

  useEffect(() => {
    const refresh = () => {
      setMenuItems(listMenuItems());
      setCategories(listCategories());
      setCuisines(listCuisines());
    };

    refresh();
    return subscribeToCmsUpdates(refresh);
  }, []);

  const categoryFilters = [{ id: "all", name: "All" }, ...categories];
  const categoryMap = new Map(categories.map((c) => [c.id, c.name]));
  const cuisineMap = new Map(cuisines.map((c) => [c.id, c.name]));

  const filtered = activeCategory === "all"
    ? menuItems
    : menuItems.filter((item) => item.categoryId === activeCategory);

  return (
    <section id="menu" className="py-24 md:py-40 relative overflow-hidden">
      <div className="absolute inset-0 bg-secondary/15 pointer-events-none" />
      <div className="absolute top-1/3 left-0 w-[500px] h-[500px] bg-primary/3 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-0 right-0 w-[400px] h-[400px] bg-accent/3 rounded-full blur-[100px] pointer-events-none" />

      <div className="container mx-auto px-5 sm:px-8 lg:px-12 relative z-10">

        {/* ── Header ── */}
        <motion.div ref={ref} className="mb-14">
          <motion.div
            className="flex items-center gap-4 mb-5"
            initial={{ opacity: 0, x: -30 }}
            animate={isInView ? { opacity: 1, x: 0 } : {}}
            transition={{ duration: 0.7 }}
          >
            <div className="w-8 h-px bg-primary" />
            <span className="text-primary text-xs tracking-[0.4em] uppercase">Our Menu</span>
          </motion.div>

          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <motion.h2
              className="font-[family-name:var(--font-playfair)]"
              style={{ fontSize: "clamp(2rem, 4.5vw, 3.5rem)", lineHeight: 1.1 }}
              initial={{ opacity: 0, y: 20 }}
              animate={isInView ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.7, delay: 0.15 }}
            >
              Culinary{" "}
              <span className="italic text-primary">Masterpieces</span>
            </motion.h2>

            {/* Category filters */}
            <motion.div
              className="flex flex-wrap gap-2"
              initial={{ opacity: 0, y: 10 }}
              animate={isInView ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.6, delay: 0.35 }}
            >
              {categoryFilters.map((cat) => (
                <button
                  key={cat.id}
                  onClick={() => { setActiveCategory(cat.id); setExpandedItem(null); }}
                  className={`flex items-center gap-1.5 px-4 py-2 text-xs tracking-[0.18em] uppercase border transition-all duration-300 ${
                    activeCategory === cat.id
                      ? "bg-primary text-primary-foreground border-primary"
                      : "border-primary/20 text-muted-foreground hover:border-primary/50 hover:text-foreground"
                  }`}
                >
                  {getCategoryIcon(cat.name)}
                  {cat.name}
                </button>
              ))}
            </motion.div>
          </div>
        </motion.div>

        {/* ── Grid ── */}
        <AnimatePresence mode="wait">
          <motion.div
            key={activeCategory}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            transition={{ duration: 0.45 }}
            className="grid md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5"
          >
            {filtered.map((item, index) => (
              <motion.article
                key={Number(item.id.replace(/\D+/g, "")) || index + 1}
                initial={{ opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.4, delay: index * 0.06 }}
                className="group cursor-pointer bg-card border border-border hover:border-primary/40 transition-all duration-400 overflow-hidden flex flex-col"
                style={{
                  boxShadow: "0 4px 24px rgba(0,0,0,0.12)",
                }}
                whileHover={{ y: -4, boxShadow: "0 16px 40px rgba(0,0,0,0.22)" }}
                onClick={() => setExpandedItem(expandedItem === item.id ? null : item.id)}
              >
                {/* Image */}
                <div className="relative h-52 overflow-hidden">
                  <img
                    src={item.image}
                    alt={item.name}
                    className="w-full h-full object-cover object-center group-hover:scale-110 transition-transform duration-700"
                    style={{
                      transitionTimingFunction: "cubic-bezier(0.76, 0, 0.24, 1)",
                    }}
                    loading="lazy"
                    decoding="async"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-card/95 via-card/20 to-transparent" />

                  {/* Badges */}
                  <div className="absolute top-3 left-3 flex flex-wrap gap-1">
                    {item.badges.map((badge) => (
                      <span
                        key={badge}
                        className={`text-[9px] px-2 py-0.5 tracking-[0.12em] uppercase backdrop-blur-sm ${BADGE_COLORS[badge] || "bg-primary/80 text-primary-foreground"}`}
                      >
                        {badge}
                      </span>
                    ))}
                  </div>

                  {/* Category tag */}
                  <div className="absolute bottom-3 right-3 flex items-center gap-1.5 bg-background/70 backdrop-blur-sm px-2.5 py-1 border border-primary/20">
                    <span className="text-primary">{getCategoryIcon(categoryMap.get(item.categoryId) || "")}</span>
                    <span className="text-[9px] text-muted-foreground tracking-[0.1em] uppercase">{categoryMap.get(item.categoryId) || "Uncategorized"}</span>
                  </div>
                </div>

                {/* Content */}
                <div className="p-5 flex flex-col flex-1">
                  <div className="flex justify-between items-start mb-2 gap-2">
                    <h3
                      className="text-foreground group-hover:text-primary transition-colors duration-200 font-[family-name:var(--font-playfair)] leading-tight"
                      style={{ fontSize: "1.05rem" }}
                    >
                      {item.name}
                    </h3>
                    <span className="text-primary font-[family-name:var(--font-playfair)] whitespace-nowrap ml-2 flex-shrink-0">
                      {item.price}
                    </span>
                  </div>

                  <p className="text-muted-foreground text-sm leading-relaxed mb-3 flex-1">
                    {item.description}
                  </p>

                  {/* Expandable detail */}
                  <AnimatePresence>
                    {expandedItem === item.id && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.3 }}
                        className="overflow-hidden"
                      >
                        <div className="pt-3 mb-3 border-t border-primary/10">
                          <p className="text-sm text-muted-foreground/80 italic leading-relaxed font-[family-name:var(--font-cormorant)]" style={{ fontSize: "0.95rem" }}>
                            "{item.detail}"
                          </p>
                          <p className="text-[10px] tracking-[0.16em] uppercase text-primary/60 mt-2">
                            {cuisineMap.get(item.cuisineId) || "Cuisine"}
                          </p>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>

                  {/* Expand toggle */}
                  <button className="flex items-center gap-1.5 text-primary/60 hover:text-primary text-xs tracking-[0.15em] uppercase transition-colors duration-200 mt-auto self-end">
                    {expandedItem === item.id ? (
                      <>Less <ChevronUp className="w-3 h-3" /></>
                    ) : (
                      <>Details <ChevronDown className="w-3 h-3" /></>
                    )}
                  </button>
                </div>
              </motion.article>
            ))}
          </motion.div>
        </AnimatePresence>

        {/* ── CTA ── */}
        <motion.div
          className="text-center mt-14"
          initial={{ opacity: 0, y: 16 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6, delay: 0.9 }}
        >
          <button
            onClick={() => document.querySelector("#reservation")?.scrollIntoView({ behavior: "smooth" })}
            className="group relative overflow-hidden px-10 py-4 border border-primary/35 hover:border-primary text-sm tracking-[0.2em] uppercase transition-colors duration-300"
          >
            <span className="relative z-10">Reserve & Experience the Full Menu</span>
            <motion.div
              className="absolute inset-0 bg-primary/8"
              initial={{ scaleX: 0, originX: 0 }}
              whileHover={{ scaleX: 1 }}
              transition={{ duration: 0.4 }}
            />
          </button>
        </motion.div>
      </div>
    </section>
  );
}