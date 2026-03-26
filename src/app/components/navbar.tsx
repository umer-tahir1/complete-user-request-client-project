"use client";

import { useState, useEffect } from "react";
import { X, Moon, Sun } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

interface NavbarProps {
  darkMode: boolean;
  toggleDarkMode: () => void;
}

const NAV_ITEMS = [
  { num: "01", name: "Home", href: "#home" },
  { num: "02", name: "About", href: "#about" },
  { num: "03", name: "Menu", href: "#menu" },
  { num: "04", name: "Gallery", href: "#gallery" },
  { num: "05", name: "Testimonials", href: "#testimonials" },
  { num: "06", name: "Contact", href: "#contact" },
];

export function Navbar({ darkMode, toggleDarkMode }: NavbarProps) {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const [activeSection, setActiveSection] = useState("home");

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 60);
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Lock scroll when mobile menu open
  useEffect(() => {
    document.body.style.overflow = isMobileOpen ? "hidden" : "";
    return () => { document.body.style.overflow = ""; };
  }, [isMobileOpen]);

  // Track active section
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) setActiveSection(entry.target.id);
        });
      },
      { threshold: 0.4 }
    );
    NAV_ITEMS.forEach(({ href }) => {
      const el = document.querySelector(href);
      if (el) observer.observe(el);
    });
    return () => observer.disconnect();
  }, []);

  const scrollToSection = (href: string) => {
    document.querySelector(href)?.scrollIntoView({ behavior: "smooth" });
    setIsMobileOpen(false);
  };

  return (
    <>
      {/* ── Main Navbar ── */}
      <motion.header
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${
          isScrolled
            ? "bg-background/95 backdrop-blur-xl border-b border-primary/10 shadow-lg shadow-black/10"
            : "bg-transparent"
        }`}
        initial={{ y: -80 }}
        animate={{ y: 0 }}
        transition={{ duration: 0.6, ease: [0.76, 0, 0.24, 1] }}
      >
        {/* Scroll progress line */}
        <motion.div
          className="absolute bottom-0 left-0 h-px bg-gradient-to-r from-transparent via-primary to-transparent"
          animate={{ opacity: isScrolled ? 1 : 0 }}
          transition={{ duration: 0.3 }}
          style={{ width: "100%" }}
        />

        <nav className="container mx-auto px-5 sm:px-8 lg:px-12">
          <div className="flex items-center justify-between h-18 md:h-20" style={{ height: "4.5rem" }}>

            {/* Logo */}
            <motion.a
              href="#home"
              onClick={(e) => { e.preventDefault(); scrollToSection("#home"); }}
              className="flex-shrink-0 group"
              whileHover={{ scale: 1.03 }}
              transition={{ type: "spring", stiffness: 400 }}
            >
              <span
                className="bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent font-[family-name:var(--font-playfair)]"
                style={{ fontSize: "clamp(1.5rem, 3vw, 1.9rem)", fontWeight: 600 }}
              >
                Élégance
              </span>
            </motion.a>

            {/* Desktop nav links */}
            <div className="hidden lg:flex items-center gap-8">
              {NAV_ITEMS.map((item) => (
                <a
                  key={item.name}
                  href={item.href}
                  onClick={(e) => { e.preventDefault(); scrollToSection(item.href); }}
                  className="relative group text-sm tracking-wide transition-colors duration-200"
                  style={{
                    color: activeSection === item.href.slice(1)
                      ? "var(--color-primary)"
                      : "var(--color-foreground)",
                    opacity: 0.85,
                  }}
                >
                  {item.name}
                  <span
                    className="absolute -bottom-0.5 left-0 h-px bg-primary transition-all duration-300 group-hover:w-full"
                    style={{
                      width: activeSection === item.href.slice(1) ? "100%" : "0%",
                    }}
                  />
                </a>
              ))}
            </div>

            {/* Right actions */}
            <div className="hidden lg:flex items-center gap-3">
              {/* Dark mode toggle */}
              <button
                onClick={toggleDarkMode}
                className="w-9 h-9 rounded-full flex items-center justify-center border border-primary/20 hover:border-primary/60 hover:bg-primary/8 transition-all duration-300"
                aria-label="Toggle theme"
              >
                <AnimatePresence mode="wait">
                  {darkMode ? (
                    <motion.div key="sun"
                      initial={{ rotate: -90, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }}
                      exit={{ rotate: 90, opacity: 0 }} transition={{ duration: 0.2 }}
                    >
                      <Sun className="w-4 h-4 text-primary" />
                    </motion.div>
                  ) : (
                    <motion.div key="moon"
                      initial={{ rotate: 90, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }}
                      exit={{ rotate: -90, opacity: 0 }} transition={{ duration: 0.2 }}
                    >
                      <Moon className="w-4 h-4 text-primary" />
                    </motion.div>
                  )}
                </AnimatePresence>
              </button>

              {/* Reserve CTA */}
              <button
                onClick={() => scrollToSection("#reservation")}
                className="group relative overflow-hidden px-6 py-2.5 bg-primary text-primary-foreground text-xs tracking-[0.2em] uppercase hover:shadow-lg hover:shadow-primary/20 transition-shadow duration-300"
              >
                <span className="relative z-10">Reserve Table</span>
                <motion.div
                  className="absolute inset-0 bg-accent"
                  initial={{ x: "-101%" }}
                  whileHover={{ x: "0%" }}
                  transition={{ duration: 0.4, ease: [0.76, 0, 0.24, 1] }}
                />
              </button>
            </div>

            {/* Mobile: theme + hamburger */}
            <div className="lg:hidden flex items-center gap-2">
              <button
                onClick={toggleDarkMode}
                className="w-9 h-9 flex items-center justify-center rounded-full border border-primary/20"
                aria-label="Toggle theme"
              >
                {darkMode ? <Sun className="w-4 h-4 text-primary" /> : <Moon className="w-4 h-4 text-primary" />}
              </button>
              <button
                onClick={() => setIsMobileOpen(true)}
                className="w-9 h-9 flex items-center justify-center rounded-full border border-primary/20 hover:border-primary/50 transition-colors"
                aria-label="Open menu"
              >
                <div className="flex flex-col gap-1">
                  <span className="block w-5 h-px bg-foreground/80" />
                  <span className="block w-3.5 h-px bg-foreground/80 ml-auto" />
                </div>
              </button>
            </div>
          </div>
        </nav>
      </motion.header>

      {/* ── Full-Screen Mobile Overlay ── */}
      <AnimatePresence>
        {isMobileOpen && (
          <motion.div
            className="fixed inset-0 z-[100] flex overflow-hidden"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
          >
            {/* Background panel slides from right */}
            <motion.div
              className="absolute inset-0"
              style={{ background: "#050505" }}
              initial={{ x: "100%" }}
              animate={{ x: "0%" }}
              exit={{ x: "100%" }}
              transition={{ duration: 0.6, ease: [0.76, 0, 0.24, 1] }}
            />

            {/* Decorative left gold strip */}
            <motion.div
              className="absolute left-0 top-0 bottom-0 w-px"
              style={{ background: "linear-gradient(to bottom, transparent, rgba(212,175,55,0.5), transparent)" }}
              initial={{ scaleY: 0 }}
              animate={{ scaleY: 1 }}
              transition={{ duration: 0.8, delay: 0.3 }}
            />

            {/* Large watermark "É" */}
            <div
              className="absolute right-0 bottom-0 pointer-events-none select-none overflow-hidden"
              style={{
                fontFamily: "'Playfair Display', serif",
                fontSize: "clamp(16rem, 40vw, 32rem)",
                color: "rgba(212,175,55,0.04)",
                lineHeight: 1,
                fontWeight: 700,
              }}
            >
              É
            </div>

            {/* Close button */}
            <motion.button
              onClick={() => setIsMobileOpen(false)}
              className="absolute top-6 right-6 w-11 h-11 flex items-center justify-center border border-primary/30 rounded-full hover:border-primary transition-colors z-10"
              initial={{ opacity: 0, rotate: -45 }}
              animate={{ opacity: 1, rotate: 0 }}
              transition={{ delay: 0.35 }}
              aria-label="Close menu"
            >
              <X className="w-5 h-5 text-primary" />
            </motion.button>

            {/* Logo */}
            <motion.div
              className="absolute top-6 left-8"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.3 }}
            >
              <span
                className="bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent font-[family-name:var(--font-playfair)]"
                style={{ fontSize: "1.8rem", fontWeight: 600 }}
              >
                Élégance
              </span>
            </motion.div>

            {/* Nav items */}
            <div className="relative z-10 flex flex-col justify-center px-8 sm:px-14 w-full mt-16">
              {NAV_ITEMS.map((item, i) => (
                <motion.div
                  key={item.name}
                  className="group border-b border-white/5 overflow-hidden"
                  initial={{ x: 60, opacity: 0 }}
                  animate={{ x: 0, opacity: 1 }}
                  transition={{ duration: 0.55, delay: 0.25 + i * 0.07, ease: [0.76, 0, 0.24, 1] }}
                >
                  <button
                    onClick={() => scrollToSection(item.href)}
                    className="w-full flex items-center justify-between py-5 text-left group"
                  >
                    <div className="flex items-baseline gap-4">
                      <span
                        style={{
                          fontFamily: "'Inter', sans-serif",
                          fontSize: "0.65rem",
                          letterSpacing: "0.15em",
                          color: "rgba(212,175,55,0.5)",
                        }}
                      >
                        {item.num}
                      </span>
                      <span
                        className="text-white/85 group-hover:text-[#d4af37] transition-colors duration-300 font-[family-name:var(--font-playfair)]"
                        style={{ fontSize: "clamp(1.8rem, 6vw, 2.8rem)", fontWeight: 500, lineHeight: 1 }}
                      >
                        {item.name}
                      </span>
                    </div>
                    <motion.div
                      className="w-6 h-px bg-primary/40 group-hover:w-10 group-hover:bg-primary transition-all duration-300"
                    />
                  </button>
                </motion.div>
              ))}

              {/* Reserve CTA */}
              <motion.div
                className="mt-8"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.8 }}
              >
                <button
                  onClick={() => scrollToSection("#reservation")}
                  className="w-full py-4 bg-primary text-primary-foreground text-xs tracking-[0.3em] uppercase hover:bg-accent transition-colors duration-300"
                >
                  Reserve Your Table
                </button>
              </motion.div>
            </div>

            {/* Bottom info */}
            <motion.div
              className="absolute bottom-8 left-8 right-8 flex justify-between items-end"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.9 }}
            >
              <p style={{ fontSize: "0.65rem", letterSpacing: "0.15em", color: "rgba(255,255,255,0.2)", textTransform: "uppercase" }}>
                123 Culinary Avenue, New York
              </p>
              <p style={{ fontSize: "0.65rem", letterSpacing: "0.15em", color: "rgba(212,175,55,0.4)", textTransform: "uppercase" }}>
                Est. 2004
              </p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
