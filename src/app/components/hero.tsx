"use client";

import { useEffect, useRef, useState } from "react";
import { motion, useScroll, useTransform } from "motion/react";
import { ArrowRight } from "lucide-react";
import { ImageWithFallback } from "./figma/ImageWithFallback";
import { getContent, subscribeToCmsUpdates } from "../../shared/cms";

const HEADLINE_FALLBACK = ["Where Culinary", "Art Becomes", "Legend"];

const BOTTOM_STATS = [
  { value: "3", label: "Michelin Stars" },
  { value: "25+", label: "Awards" },
  { value: "20", label: "Years" },
  { value: "50K+", label: "Guests" },
];

const PARTICLES = Array.from({ length: 18 }, (_, i) => ({
  id: i,
  left: `${8 + ((i * 11) % 84)}%`,
  top: `${15 + ((i * 7) % 65)}%`,
  size: i % 3 === 0 ? 2 : 1,
  delay: i * 0.22,
  duration: 3.5 + (i % 4) * 0.8,
}));

export function Hero() {
    const [headlineLines, setHeadlineLines] = useState<string[]>(HEADLINE_FALLBACK);

    useEffect(() => {
      const refresh = () => {
        const raw = getContent().homeHeadline;
        const parts = raw
          .split("|")
          .map((item) => item.trim())
          .filter(Boolean);
        setHeadlineLines(parts.length > 0 ? parts.slice(0, 3) : HEADLINE_FALLBACK);
      };

      refresh();
      return subscribeToCmsUpdates(refresh);
    }, []);

  const containerRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end start"],
  });

  const bgY = useTransform(scrollYProgress, [0, 1], ["0%", "28%"]);
  const contentY = useTransform(scrollYProgress, [0, 1], ["0%", "45%"]);
  const contentOpacity = useTransform(scrollYProgress, [0, 0.75], [1, 0]);

  const scrollToSection = (href: string) => {
    document.querySelector(href)?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <section
      id="home"
      ref={containerRef}
      className="relative h-screen min-h-[680px] flex items-center justify-center overflow-hidden"
    >
      {/* ── Parallax Background ── */}
      <motion.div
        className="absolute inset-0 z-0 scale-[1.12]"
        style={{ y: bgY }}
      >
        <ImageWithFallback
          src="https://images.unsplash.com/photo-1764358868789-400fb3d39fb7?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxsdXh1cnklMjBmaW5lJTIwZGluaW5nJTIwcmVzdGF1cmFudCUyMGRhcmslMjBtb29keSUyMGludGVyaW9yfGVufDF8fHx8MTc3NDQ2OTU3MHww&ixlib=rb-4.1.0&q=80&w=1080"
          alt="Luxury restaurant interior"
          className="w-full h-full object-cover object-center"
          loading="eager"
          fetchPriority="high"
        />
        {/* Layered overlays */}
        <div className="absolute inset-0 bg-gradient-to-b from-background/75 via-background/45 to-background" />
        <div className="absolute inset-0 bg-gradient-to-r from-background/60 via-transparent to-background/40" />
        <div className="absolute inset-0 dark:bg-black/20 bg-white/10" />
      </motion.div>

      {/* ── Floating Particles ── */}
      {PARTICLES.map((p) => (
        <motion.div
          key={p.id}
          className="absolute rounded-full bg-primary pointer-events-none"
          style={{ left: p.left, top: p.top, width: p.size, height: p.size }}
          animate={{ y: [0, -18, 0], opacity: [0.15, 0.7, 0.15] }}
          transition={{ duration: p.duration, repeat: Infinity, delay: p.delay, ease: "easeInOut" }}
        />
      ))}

      {/* ── Decorative Frame ── */}
      <motion.div
        className="absolute inset-6 md:inset-10 border border-primary/10 pointer-events-none"
        initial={{ opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 1.8, delay: 0.6 }}
      />
      {/* Corner diamonds */}
      {[
        "top-6 left-6 md:top-10 md:left-10",
        "top-6 right-6 md:top-10 md:right-10",
        "bottom-16 left-6 md:bottom-20 md:left-10",
        "bottom-16 right-6 md:bottom-20 md:right-10",
      ].map((cls, i) => (
        <motion.div
          key={i}
          className={`absolute ${cls} w-2 h-2 rotate-45 border border-primary/30 pointer-events-none`}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 1, delay: 1.2 + i * 0.1 }}
        />
      ))}

      {/* ── Main Content ── */}
      <motion.div
        className="relative z-10 text-center px-4 sm:px-6 max-w-5xl mx-auto w-full"
        style={{ y: contentY, opacity: contentOpacity }}
      >
        {/* Label with lines */}
        <motion.div
          className="flex items-center justify-center gap-4 mb-10"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 1, delay: 0.5 }}
        >
          <motion.div
            className="h-px bg-primary/50"
            initial={{ width: 0 }}
            animate={{ width: 48 }}
            transition={{ duration: 0.8, delay: 0.7 }}
          />
          <span className="text-primary text-[10px] md:text-xs tracking-[0.45em] uppercase">
            Fine Dining · New York
          </span>
          <motion.div
            className="h-px bg-primary/50"
            initial={{ width: 0 }}
            animate={{ width: 48 }}
            transition={{ duration: 0.8, delay: 0.7 }}
          />
        </motion.div>

        {/* Headline — line by line reveal */}
        <h1 className="mb-8 font-[family-name:var(--font-playfair)] overflow-hidden">
          {headlineLines.map((line, li) => (
            <div key={li} className="overflow-hidden">
              <motion.span
                className="block"
                style={{
                  fontSize: "clamp(2.6rem, 7vw, 7rem)",
                  lineHeight: 1.08,
                  letterSpacing: "-0.01em",
                }}
                initial={{ y: 110, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{
                  duration: 0.85,
                  delay: 0.55 + li * 0.15,
                  ease: [0.76, 0, 0.24, 1],
                }}
              >
                {li === 2 ? (
                  <span className="italic text-transparent bg-clip-text bg-gradient-to-r from-primary via-accent to-primary">
                    {line}
                  </span>
                ) : (
                  line
                )}
              </motion.span>
            </div>
          ))}
        </h1>

        {/* Ornamental divider */}
        <motion.div
          className="flex items-center justify-center gap-3 mb-8"
          initial={{ opacity: 0, scaleX: 0 }}
          animate={{ opacity: 1, scaleX: 1 }}
          transition={{ duration: 0.9, delay: 1.2 }}
        >
          <div className="h-px w-14 bg-gradient-to-r from-transparent to-primary/50" />
          <div className="w-1.5 h-1.5 rotate-45 border border-primary/60" />
          <div className="h-px w-14 bg-gradient-to-l from-transparent to-primary/50" />
        </motion.div>

        {/* Description */}
        <motion.p
          className="text-muted-foreground text-base md:text-lg max-w-xl mx-auto mb-12 leading-relaxed"
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 1.35 }}
        >
          An extraordinary journey through taste, texture, and tradition —
          where each plate tells a story of passion and precision.
        </motion.p>

        {/* CTAs */}
        <motion.div
          className="flex flex-col sm:flex-row items-center justify-center gap-5"
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 1.55 }}
        >
          {/* Primary CTA */}
          <button
            onClick={() => scrollToSection("#reservation")}
            className="group relative overflow-hidden px-10 py-4 bg-primary text-primary-foreground hover:shadow-2xl hover:shadow-primary/25 transition-shadow duration-500 min-w-[220px]"
            style={{ clipPath: "none" }}
          >
            <span className="relative z-10 flex items-center justify-center gap-3 text-xs tracking-[0.22em] uppercase">
              Reserve Your Table
              <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1.5 transition-transform duration-300" />
            </span>
            <motion.div
              className="absolute inset-0 bg-accent"
              initial={{ x: "-101%" }}
              whileHover={{ x: "0%" }}
              transition={{ duration: 0.45, ease: [0.76, 0, 0.24, 1] }}
            />
          </button>

          {/* Secondary CTA */}
          <button
            onClick={() => scrollToSection("#menu")}
            className="group relative overflow-hidden px-10 py-4 border border-primary/40 hover:border-primary transition-colors duration-400 min-w-[220px]"
          >
            <span className="relative z-10 text-foreground flex items-center justify-center text-xs tracking-[0.22em] uppercase">
              Explore Menu
            </span>
            <motion.div
              className="absolute inset-0 bg-primary/8"
              initial={{ scaleX: 0, originX: 0 }}
              whileHover={{ scaleX: 1 }}
              transition={{ duration: 0.4 }}
            />
          </button>
        </motion.div>
      </motion.div>

      {/* ── Scroll indicator (right side) ── */}
      <motion.div
        className="absolute right-6 md:right-10 top-1/2 -translate-y-1/2 z-10 flex flex-col items-center gap-3 pointer-events-none"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 2.2, duration: 0.7 }}
      >
        <span
          className="text-muted-foreground/60 uppercase"
          style={{
            fontSize: "9px",
            letterSpacing: "0.3em",
            writingMode: "vertical-rl",
            transform: "rotate(180deg)",
          }}
        >
          Scroll
        </span>
        <motion.div
          className="w-px bg-gradient-to-b from-primary/80 to-transparent"
          animate={{ height: [40, 16, 40] }}
          transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
          style={{ height: 40 }}
        />
      </motion.div>

      {/* ── Stats Bar ── */}
      <motion.div
        className="absolute bottom-0 left-0 right-0 z-10 border-t border-primary/10 backdrop-blur-sm bg-background/30"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, delay: 1.9 }}
      >
        <div className="flex divide-x divide-primary/10">
          {BOTTOM_STATS.map((stat) => (
            <div key={stat.label} className="flex-1 py-4 text-center">
              <div
                className="text-primary font-[family-name:var(--font-playfair)]"
                style={{ fontSize: "clamp(1rem, 2.5vw, 1.4rem)" }}
              >
                {stat.value}
              </div>
              <div
                className="text-muted-foreground uppercase mt-0.5 hidden sm:block"
                style={{ fontSize: "9px", letterSpacing: "0.2em" }}
              >
                {stat.label}
              </div>
            </div>
          ))}
        </div>
      </motion.div>
    </section>
  );
}
