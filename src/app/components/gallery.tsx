"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { useInView } from "./use-in-view";
import { X, ChevronLeft, ChevronRight, ZoomIn } from "lucide-react";
import Masonry, { ResponsiveMasonry } from "react-responsive-masonry";
import { listGalleryItems, subscribeToCmsUpdates } from "../../shared/cms";

const GALLERY_IMAGES = [
  {
    id: 1,
    url: "https://images.unsplash.com/photo-1769773297747-bd00e31b33aa?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxsdXh1cnklMjBmaW5lJTIwZGluaW5nJTIwcmVzdGF1cmFudCUyMGludGVyaW9yfGVufDF8fHx8MTc3NDQ2NDk2NHww&ixlib=rb-4.1.0&q=80&w=1080",
    title: "Elegant Interior",
    category: "Ambiance",
    aspect: "tall",
  },
  {
    id: 2,
    url: "https://images.unsplash.com/photo-1750943024048-a4c9912b1425?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxnb3VybWV0JTIwZm9vZCUyMHBsYXRpbmclMjBlbGVnYW50fGVufDF8fHx8MTc3NDMzOTQyOHww&ixlib=rb-4.1.0&q=80&w=1080",
    title: "Gourmet Plating",
    category: "Cuisine",
    aspect: "wide",
  },
  {
    id: 3,
    url: "https://images.unsplash.com/photo-1659367736714-e3f0344a6266?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxnb3VybWV0JTIwZm9vZCUyMHBsYXRpbmclMjBhcnRpc3RpYyUyMG92ZXJoZWFkJTIwZGFyayUyMGJhY2tncm91bmR8ZW58MXx8fHwxNzc0NDY5NTczfDA&ixlib=rb-4.1.0&q=80&w=1080",
    title: "Artistic Overhead",
    category: "Cuisine",
    aspect: "square",
  },
  {
    id: 4,
    url: "https://images.unsplash.com/photo-1774308395862-1415761d311e?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxsdXh1cnklMjByZXN0YXVyYW50JTIwdGFibGUlMjBzZXR0aW5nfGVufDF8fHx8MTc3NDQ1MzM3NHww&ixlib=rb-4.1.0&q=80&w=1080",
    title: "Table Setting",
    category: "Details",
    aspect: "tall",
  },
  {
    id: 5,
    url: "https://images.unsplash.com/photo-1769521838105-5d68119e88be?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHx3aW5lJTIwY2VsbGFyJTIwYm90dGxlcyUyMGx1eHVyeSUyMHNvbW1lbGllcnxlbnwxfHx8fDE3NzQ0Njk1Nzd8MA&ixlib=rb-4.1.0&q=80&w=1080",
    title: "Wine Cellar",
    category: "Details",
    aspect: "wide",
  },
  {
    id: 6,
    url: "https://images.unsplash.com/photo-1737700088850-d0b53f9d39ec?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxmaW5lJTIwZGluaW5nJTIwZGVzc2VydCUyMGNob2NvbGF0ZXxlbnwxfHx8fDE3NzQ0Njg2Mzh8MA&ixlib=rb-4.1.0&q=80&w=1080",
    title: "Chocolate Dessert",
    category: "Cuisine",
    aspect: "square",
  },
  {
    id: 7,
    url: "https://images.unsplash.com/photo-1609582848349-215e8bf397d3?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxlbGVnYW50JTIwcGFzdGElMjBkaXNoJTIwcmVzdGF1cmFudHxlbnwxfHx8fDE3NzQ0Njg2Mzl8MA&ixlib=rb-4.1.0&q=80&w=1080",
    title: "Pasta Perfection",
    category: "Cuisine",
    aspect: "tall",
  },
  {
    id: 8,
    url: "https://images.unsplash.com/photo-1758810743394-61938624798b?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxmaW5lJTIwZGluaW5nJTIwdGFibGUlMjBhcnJhbmdlbWVudCUyMGZsb3dlcnMlMjB3aGl0ZSUyMGxpbmVufGVufDF8fHx8MTc3NDQ2OTU3N3ww&ixlib=rb-4.1.0&q=80&w=1080",
    title: "Floral Table",
    category: "Ambiance",
    aspect: "wide",
  },
  {
    id: 9,
    url: "https://images.unsplash.com/photo-1682159173065-2b49ffd61adb?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxwcmVtaXVtJTIwc3RlYWslMjBkaW5uZXIlMjBzb3BoaXN0aWNhdGVkfGVufDF8fHx8MTc3NDQ2ODYzOHww&ixlib=rb-4.1.0&q=80&w=1080",
    title: "Premium Steak",
    category: "Cuisine",
    aspect: "square",
  },
];

export function Gallery() {
  const { ref, isInView } = useInView({ threshold: 0.1 });
  const [activeFilter, setActiveFilter] = useState("All");
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [galleryItems, setGalleryItems] = useState(listGalleryItems());

  useEffect(() => {
    const refresh = () => setGalleryItems(listGalleryItems());
    refresh();
    return subscribeToCmsUpdates(refresh);
  }, []);

  const aspectPreset = ["tall", "wide", "square"] as const;
  const hydratedImages = galleryItems.map((item, index) => ({
    id: index + 1,
    url: item.image,
    title: item.title,
    category: item.category,
    aspect: aspectPreset[index % aspectPreset.length],
  }));
  const filters = ["All", ...Array.from(new Set(hydratedImages.map((item) => item.category)))];

  const filtered = activeFilter === "All"
    ? hydratedImages
    : hydratedImages.filter((img) => img.category === activeFilter);

  const openLightbox = (index: number) => setLightboxIndex(index);
  const closeLightbox = () => setLightboxIndex(null);
  const prevImage = () =>
    setLightboxIndex((prev) => (prev !== null ? (prev - 1 + filtered.length) % filtered.length : null));
  const nextImage = () =>
    setLightboxIndex((prev) => (prev !== null ? (prev + 1) % filtered.length : null));

  const getImageHeight = (aspect: string) => {
    if (aspect === "tall") return "h-80 md:h-96";
    if (aspect === "wide") return "h-56 md:h-64";
    return "h-64 md:h-72";
  };

  useEffect(() => {
    if (lightboxIndex === null) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") closeLightbox();
      if (event.key === "ArrowLeft") prevImage();
      if (event.key === "ArrowRight") nextImage();
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [lightboxIndex]);

  return (
    <section id="gallery" className="py-24 md:py-40 relative overflow-hidden">
      <div className="absolute inset-0 bg-secondary/15 pointer-events-none" />

      <div className="container mx-auto px-5 sm:px-8 lg:px-12 relative z-10">

        {/* ── Header ── */}
        <motion.div ref={ref} className="mb-16">
          <motion.div
            className="flex items-center gap-4 mb-5"
            initial={{ opacity: 0, x: -30 }}
            animate={isInView ? { opacity: 1, x: 0 } : {}}
            transition={{ duration: 0.7 }}
          >
            <div className="w-8 h-px bg-primary" />
            <span className="text-primary text-xs tracking-[0.4em] uppercase">Gallery</span>
          </motion.div>

          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <motion.h2
              className="font-[family-name:var(--font-playfair)]"
              style={{ fontSize: "clamp(2rem, 4.5vw, 3.5rem)", lineHeight: 1.1 }}
              initial={{ opacity: 0, y: 20 }}
              animate={isInView ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.7, delay: 0.15 }}
            >
              A Visual{" "}
              <span className="italic text-primary">Journey</span>
            </motion.h2>

            {/* Filters */}
            <motion.div
              className="flex flex-wrap gap-2"
              initial={{ opacity: 0, y: 10 }}
              animate={isInView ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.6, delay: 0.3 }}
            >
              {filters.map((filter) => (
                <button
                  key={filter}
                  type="button"
                  onClick={() => setActiveFilter(filter)}
                  className={`px-5 py-2 text-xs tracking-[0.2em] uppercase border transition-all duration-300 ${
                    activeFilter === filter
                      ? "bg-primary text-primary-foreground border-primary"
                      : "border-primary/25 text-muted-foreground hover:border-primary/60 hover:text-foreground"
                  }`}
                >
                  {filter}
                </button>
              ))}
            </motion.div>
          </div>

          <motion.div
            className="w-16 h-px bg-gradient-to-r from-primary to-transparent mt-5"
            initial={{ width: 0 }}
            animate={isInView ? { width: 64 } : {}}
            transition={{ duration: 0.6, delay: 0.4 }}
          />
        </motion.div>

        {/* ── Masonry Grid ── */}
        <AnimatePresence mode="wait">
          <motion.div
            key={activeFilter}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -16 }}
            transition={{ duration: 0.4 }}
          >
            <ResponsiveMasonry columnsCountBreakPoints={{ 350: 1, 640: 2, 1024: 3 }}>
              <Masonry gutter="16px">
                {filtered.map((image, index) => (
                  <motion.div
                    key={`${activeFilter}-${image.id}`}
                    className="group relative overflow-hidden cursor-pointer"
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.5, delay: index * 0.06 }}
                    onClick={() => openLightbox(index)}
                    onKeyDown={(event) => {
                      if (event.key === "Enter" || event.key === " ") {
                        event.preventDefault();
                        openLightbox(index);
                      }
                    }}
                    role="button"
                    tabIndex={0}
                    aria-label={`Open ${image.title}`}
                    whileHover={{ y: -4 }}
                  >
                    <div className={`relative overflow-hidden ${getImageHeight(image.aspect)}`}>
                      <img
                        src={image.url}
                        alt={image.title}
                        className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-700"
                        loading="lazy"
                        decoding="async"
                      />
                      {/* Hover overlay */}
                      <div className="absolute inset-0 bg-gradient-to-t from-background/90 via-background/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-400" />

                      {/* Hover info */}
                      <div className="absolute inset-0 flex flex-col justify-end p-5 translate-y-4 group-hover:translate-y-0 opacity-0 group-hover:opacity-100 transition-all duration-400">
                        <p className="text-primary text-xs tracking-[0.25em] uppercase mb-1">{image.category}</p>
                        <h3 className="text-white font-[family-name:var(--font-playfair)] text-lg">{image.title}</h3>
                      </div>

                      {/* Zoom icon */}
                      <div className="absolute top-4 right-4 w-9 h-9 bg-background/70 backdrop-blur-sm border border-primary/20 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-300 scale-75 group-hover:scale-100">
                        <ZoomIn className="w-4 h-4 text-primary" />
                      </div>

                      {/* Border on hover */}
                      <div className="absolute inset-0 border border-transparent group-hover:border-primary/30 transition-colors duration-400 pointer-events-none" />
                    </div>
                  </motion.div>
                ))}
              </Masonry>
            </ResponsiveMasonry>
          </motion.div>
        </AnimatePresence>
      </div>

      {/* ── Lightbox ── */}
      <AnimatePresence>
        {lightboxIndex !== null && (
          <motion.div
            className="fixed inset-0 z-[90] flex items-center justify-center"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
            onClick={closeLightbox}
          >
            {/* Backdrop */}
            <div className="absolute inset-0 bg-background/97 backdrop-blur-xl" />

            {/* Close */}
            <button
              type="button"
              className="absolute top-6 right-6 z-10 w-11 h-11 flex items-center justify-center border border-primary/25 hover:border-primary text-muted-foreground hover:text-primary transition-colors"
              onClick={closeLightbox}
              aria-label="Close"
            >
              <X className="w-5 h-5" />
            </button>

            {/* Counter */}
            <div className="absolute top-6 left-6 z-10 text-muted-foreground/50 text-xs tracking-widest uppercase">
              {lightboxIndex + 1} / {filtered.length}
            </div>

            {/* Prev */}
            <button
              type="button"
              className="absolute left-4 md:left-8 z-10 w-11 h-11 flex items-center justify-center border border-primary/25 hover:border-primary text-muted-foreground hover:text-primary transition-colors"
              onClick={(e) => { e.stopPropagation(); prevImage(); }}
              aria-label="Previous"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>

            {/* Next */}
            <button
              type="button"
              className="absolute right-4 md:right-8 z-10 w-11 h-11 flex items-center justify-center border border-primary/25 hover:border-primary text-muted-foreground hover:text-primary transition-colors"
              onClick={(e) => { e.stopPropagation(); nextImage(); }}
              aria-label="Next"
            >
              <ChevronRight className="w-5 h-5" />
            </button>

            {/* Image */}
            <motion.div
              key={lightboxIndex}
              className="relative max-w-4xl w-full mx-16 md:mx-24"
              initial={{ scale: 0.88, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.88, opacity: 0 }}
              transition={{ type: "spring", damping: 22, stiffness: 200 }}
              onClick={(e) => e.stopPropagation()}
            >
              <img
                src={filtered[lightboxIndex]?.url}
                alt={filtered[lightboxIndex]?.title}
                className="w-full h-auto max-h-[80vh] object-contain shadow-2xl"
                loading="eager"
                decoding="async"
              />
              <div className="mt-5 flex items-center gap-4">
                <div className="w-6 h-px bg-primary/50" />
                <p className="text-primary text-xs tracking-[0.3em] uppercase">{filtered[lightboxIndex]?.category}</p>
                <span className="text-muted-foreground/30">·</span>
                <h3 className="text-foreground font-[family-name:var(--font-playfair)]">{filtered[lightboxIndex]?.title}</h3>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
