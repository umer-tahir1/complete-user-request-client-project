"use client";

import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import { useInView } from "./use-in-view";
import { ChevronLeft, ChevronRight, Star } from "lucide-react";

const TESTIMONIALS = [
  {
    id: 1,
    name: "Sarah Mitchell",
    role: "Food Critic · The New Yorker",
    image: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxwcm9mZXNzaW9uYWwlMjB3b21hbiUyMHBvcnRyYWl0fGVufDB8fHx8MTczMDAwMDAwMHww&ixlib=rb-4.1.0&q=80&w=400",
    rating: 5,
    short: "A transcendent dining experience",
    text: "An absolutely extraordinary dining experience. The attention to detail in every dish is remarkable, and the ambiance creates the perfect setting for a memorable evening. Élégance has set a new standard for fine dining that I have not seen matched anywhere in the world.",
  },
  {
    id: 2,
    name: "James Anderson",
    role: "Executive Chef · Le Bernardin",
    image: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxwcm9mZXNzaW9uYWwlMjBtYW4lMjBwb3J0cmFpdHxlbnwwfHx8fDE3MzAwMDAwMDB8MA&ixlib=rb-4.1.0&q=80&w=400",
    rating: 5,
    short: "Culinary mastery at its finest",
    text: "As a chef myself, I'm incredibly impressed by the innovative techniques and flavour combinations. The culinary team at Élégance demonstrates masterful execution in every course — a true inspiration to the profession and to all who love great food.",
  },
  {
    id: 3,
    name: "Emily Chen",
    role: "Master Sommelier · James Beard Award",
    image: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHx3b21hbiUyMHByb2Zlc3Npb25hbCUyMHBvcnRyYWl0fGVufDB8fHx8MTczMDAwMDAwMHww&ixlib=rb-4.1.0&q=80&w=400",
    rating: 5,
    short: "An exceptional wine journey",
    text: "The wine selection is exceptional — perfectly curated to complement each dish. The sommelier's recommendations elevated every course, and the pairings showed a depth of knowledge that few restaurants can match. Dining here is a complete sensory education.",
  },
  {
    id: 4,
    name: "Marcus Thompson",
    role: "CEO · Thompson Hospitality Group",
    image: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxidXNpbmVzcyUyMG1hbiUyMHBvcnRyYWl0fGVufDB8fHx8MTczMDAwMDAwMHww&ixlib=rb-4.1.0&q=80&w=400",
    rating: 5,
    short: "The gold standard for client dining",
    text: "I've hosted several important business dinners at Élégance and it never disappoints. The sophisticated atmosphere and world-class cuisine make it the perfect venue for impressing clients. It's the only restaurant in the city I trust for truly important evenings.",
  },
];

export function Testimonials() {
  const { ref, isInView } = useInView({ threshold: 0.15 });
  const [current, setCurrent] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const next = () => setCurrent((p) => (p + 1) % TESTIMONIALS.length);
  const prev = () => setCurrent((p) => (p - 1 + TESTIMONIALS.length) % TESTIMONIALS.length);

  useEffect(() => {
    if (!isPaused) {
      timerRef.current = setInterval(next, 5500);
    }
    return () => { if (timerRef.current) clearInterval(timerRef.current); };
  }, [isPaused, current]);

  return (
    <section
      id="testimonials"
      className="py-24 md:py-40 relative overflow-hidden"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
    >
      {/* Background glow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[700px] bg-primary/4 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute inset-0 bg-secondary/25 pointer-events-none" />

      <div className="container mx-auto px-5 sm:px-8 lg:px-12 relative z-10">

        {/* ── Header ── */}
        <motion.div ref={ref} className="mb-16 md:mb-20">
          <motion.div
            className="flex items-center gap-4 mb-5"
            initial={{ opacity: 0, x: -30 }}
            animate={isInView ? { opacity: 1, x: 0 } : {}}
            transition={{ duration: 0.7 }}
          >
            <div className="w-8 h-px bg-primary" />
            <span className="text-primary text-xs tracking-[0.4em] uppercase">Testimonials</span>
          </motion.div>
          <motion.h2
            className="font-[family-name:var(--font-playfair)]"
            style={{ fontSize: "clamp(2rem, 4.5vw, 3.5rem)", lineHeight: 1.1 }}
            initial={{ opacity: 0, y: 20 }}
            animate={isInView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.7, delay: 0.15 }}
          >
            Voices of Our{" "}
            <span className="italic text-primary">Guests</span>
          </motion.h2>
        </motion.div>

        {/* ── Main testimonial display ── */}
        <div className="grid lg:grid-cols-[1fr,2fr] gap-10 lg:gap-16 items-center">

          {/* Left: portrait & mini-list */}
          <motion.div
            className="relative hidden lg:block"
            initial={{ opacity: 0, x: -30 }}
            animate={isInView ? { opacity: 1, x: 0 } : {}}
            transition={{ duration: 0.8, delay: 0.2 }}
          >
            {/* Active portrait */}
            <AnimatePresence mode="wait">
              <motion.div
                key={current}
                className="relative"
                initial={{ opacity: 0, scale: 0.92 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.92 }}
                transition={{ duration: 0.5 }}
              >
                <div className="relative overflow-hidden" style={{ height: 380 }}>
                  <img
                    src={TESTIMONIALS[current].image}
                    alt={TESTIMONIALS[current].name}
                    className="w-full h-full object-cover object-top"
                    loading="lazy"
                    decoding="async"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-background via-transparent to-transparent" />
                  <div className="absolute inset-0 border border-primary/15" />
                </div>

                <div className="absolute bottom-0 left-0 right-0 p-5">
                  <h4 className="font-[family-name:var(--font-playfair)] text-lg text-white">{TESTIMONIALS[current].name}</h4>
                  <p className="text-primary/70 text-xs tracking-wide mt-0.5">{TESTIMONIALS[current].role}</p>
                </div>
              </motion.div>
            </AnimatePresence>

            {/* Gold decorative side line */}
            <div className="absolute -left-4 top-8 bottom-8 w-px bg-gradient-to-b from-transparent via-primary/40 to-transparent" />
          </motion.div>

          {/* Right: testimonial text */}
          <motion.div
            initial={{ opacity: 0, x: 30 }}
            animate={isInView ? { opacity: 1, x: 0 } : {}}
            transition={{ duration: 0.8, delay: 0.3 }}
          >
            {/* Stars */}
            <div className="flex gap-1 mb-6">
              {Array.from({ length: 5 }).map((_, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, scale: 0 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 0.5 + i * 0.07 }}
                >
                  <Star className="w-4 h-4 fill-primary text-primary" />
                </motion.div>
              ))}
            </div>

            {/* Quote */}
            <AnimatePresence mode="wait">
              <motion.div
                key={current}
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.55, ease: [0.76, 0, 0.24, 1] }}
              >
                {/* Big decorative quote mark */}
                <div
                  className="text-primary/15 select-none font-[family-name:var(--font-cormorant)] leading-none mb-2"
                  style={{ fontSize: "8rem", lineHeight: 0.7 }}
                >
                  "
                </div>

                <p
                  className="text-foreground/90 leading-relaxed mb-6 font-[family-name:var(--font-cormorant)] italic"
                  style={{ fontSize: "clamp(1.1rem, 2vw, 1.5rem)", lineHeight: 1.6 }}
                >
                  {TESTIMONIALS[current].text}
                </p>

                {/* Author - mobile visible */}
                <div className="flex items-center gap-4 lg:hidden">
                  <img
                    src={TESTIMONIALS[current].image}
                    alt={TESTIMONIALS[current].name}
                    className="w-14 h-14 object-cover object-top border border-primary/20"
                    loading="lazy"
                    decoding="async"
                  />
                  <div>
                    <h4 className="font-[family-name:var(--font-playfair)]">{TESTIMONIALS[current].name}</h4>
                    <p className="text-muted-foreground text-xs tracking-wide mt-0.5">{TESTIMONIALS[current].role}</p>
                  </div>
                </div>
              </motion.div>
            </AnimatePresence>

            {/* Navigation */}
            <div className="flex items-center gap-6 mt-8">
              <button
                onClick={prev}
                className="w-10 h-10 flex items-center justify-center border border-primary/25 hover:border-primary hover:bg-primary/8 transition-all duration-300"
                aria-label="Previous"
              >
                <ChevronLeft className="w-4 h-4 text-primary" />
              </button>

              <button
                onClick={next}
                className="w-10 h-10 flex items-center justify-center border border-primary/25 hover:border-primary hover:bg-primary/8 transition-all duration-300"
                aria-label="Next"
              >
                <ChevronRight className="w-4 h-4 text-primary" />
              </button>

              {/* Progress dots */}
              <div className="flex items-center gap-2 ml-2">
                {TESTIMONIALS.map((_, i) => (
                  <button
                    key={i}
                    onClick={() => setCurrent(i)}
                    aria-label={`Go to testimonial ${i + 1}`}
                    className="transition-all duration-400"
                    style={{
                      width: i === current ? 32 : 6,
                      height: 2,
                      background: i === current ? "var(--color-primary)" : "var(--color-muted)",
                    }}
                  />
                ))}
              </div>

              {/* Counter */}
              <span className="text-muted-foreground/40 text-xs tracking-widest ml-auto">
                {String(current + 1).padStart(2, "0")} / {String(TESTIMONIALS.length).padStart(2, "0")}
              </span>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
