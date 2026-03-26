"use client";

import { motion, useScroll, useSpring } from "motion/react";

export function ScrollProgress() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 120,
    damping: 30,
    restDelta: 0.001,
  });

  return (
    <>
      {/* Main progress line */}
      <motion.div
        className="fixed top-0 left-0 right-0 z-[60] origin-left"
        style={{
          scaleX,
          height: 2,
          background: "linear-gradient(to right, var(--color-primary), var(--color-accent), var(--color-primary))",
        }}
      />
      {/* Glow effect behind the line */}
      <motion.div
        className="fixed top-0 left-0 right-0 z-[59] origin-left blur-[6px]"
        style={{
          scaleX,
          height: 4,
          background: "linear-gradient(to right, var(--color-primary), var(--color-accent), var(--color-primary))",
          opacity: 0.5,
        }}
      />
    </>
  );
}
