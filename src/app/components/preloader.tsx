"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";

const RESTAURANT_NAME = ["É", "L", "É", "G", "A", "N", "C", "E"];

interface PreloaderProps {
  onComplete: () => void;
}

export function Preloader({ onComplete }: PreloaderProps) {
  const [isExiting, setIsExiting] = useState(false);

  useEffect(() => {
    const exitTimer = setTimeout(() => {
      setIsExiting(true);
      setTimeout(onComplete, 900);
    }, 2800);
    return () => clearTimeout(exitTimer);
  }, [onComplete]);

  return (
    <AnimatePresence>
      {!isExiting && (
        <motion.div
          key="preloader"
          className="fixed inset-0 z-[200] flex flex-col items-center justify-center overflow-hidden"
          style={{ background: "#050505" }}
          exit={{
            clipPath: "inset(0 0 100% 0)",
            transition: { duration: 0.9, ease: [0.76, 0, 0.24, 1] },
          }}
        >
          {/* Top vertical gold line */}
          <motion.div
            className="absolute top-0 left-1/2 -translate-x-1/2 w-px"
            style={{ background: "linear-gradient(to bottom, transparent, #d4af37, transparent)" }}
            initial={{ height: 0 }}
            animate={{ height: "28vh" }}
            transition={{ duration: 1.2, ease: "easeOut" }}
          />

          {/* Corner ornaments */}
          {[
            "top-8 left-8",
            "top-8 right-8",
            "bottom-8 left-8",
            "bottom-8 right-8",
          ].map((pos, i) => (
            <motion.div
              key={pos}
              className={`absolute ${pos} w-8 h-8`}
              initial={{ opacity: 0, scale: 0.5 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.5, delay: 0.3 + i * 0.08 }}
            >
              <svg viewBox="0 0 32 32" fill="none">
                <path
                  d={
                    i === 0
                      ? "M1 16 L1 1 L16 1"
                      : i === 1
                      ? "M31 16 L31 1 L16 1"
                      : i === 2
                      ? "M1 16 L1 31 L16 31"
                      : "M31 16 L31 31 L16 31"
                  }
                  stroke="#d4af37"
                  strokeWidth="1"
                  opacity="0.5"
                />
              </svg>
            </motion.div>
          ))}

          {/* Main branding block */}
          <div className="text-center select-none">
            {/* Letters row */}
            <div className="flex items-end justify-center gap-1 md:gap-2 overflow-hidden">
              {RESTAURANT_NAME.map((letter, i) => (
                <motion.span
                  key={i}
                  className="inline-block"
                  style={{
                    fontFamily: "'Playfair Display', serif",
                    fontSize: "clamp(3rem, 10vw, 7rem)",
                    color: "#d4af37",
                    lineHeight: 1,
                    fontWeight: 500,
                  }}
                  initial={{ y: 100, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{
                    duration: 0.65,
                    delay: 0.15 + i * 0.06,
                    ease: [0.76, 0, 0.24, 1],
                  }}
                >
                  {letter}
                </motion.span>
              ))}
            </div>

            {/* Horizontal rule */}
            <motion.div
              className="mx-auto my-4"
              style={{ background: "linear-gradient(to right, transparent, #d4af37, transparent)", height: 1 }}
              initial={{ width: 0 }}
              animate={{ width: "100%" }}
              transition={{ duration: 0.9, delay: 0.85, ease: "easeOut" }}
            />

            {/* Sub-tagline */}
            <motion.p
              style={{
                fontFamily: "'Inter', sans-serif",
                fontSize: "0.65rem",
                letterSpacing: "0.45em",
                color: "rgba(212, 175, 55, 0.55)",
                textTransform: "uppercase",
              }}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 1.1 }}
            >
              Fine Dining · Est. 2004 · New York
            </motion.p>
          </div>

          {/* Progress bar */}
          <motion.div
            className="absolute bottom-14 left-1/2 -translate-x-1/2 overflow-hidden"
            style={{ width: 160, height: 1, background: "rgba(255,255,255,0.06)" }}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.4 }}
          >
            <motion.div
              style={{ height: "100%", background: "linear-gradient(to right, rgba(212,175,55,0.4), #d4af37, rgba(212,175,55,0.4))" }}
              initial={{ x: "-100%" }}
              animate={{ x: "0%" }}
              transition={{ duration: 2.2, delay: 0.5, ease: "easeInOut" }}
            />
          </motion.div>

          {/* Bottom vertical gold line */}
          <motion.div
            className="absolute bottom-0 left-1/2 -translate-x-1/2 w-px"
            style={{ background: "linear-gradient(to top, transparent, #d4af37, transparent)" }}
            initial={{ height: 0 }}
            animate={{ height: "28vh" }}
            transition={{ duration: 1.2, ease: "easeOut" }}
          />
        </motion.div>
      )}
    </AnimatePresence>
  );
}
