"use client";

import { motion } from "motion/react";
import { useEffect, useState } from "react";
import { useInView } from "./use-in-view";
import { Award, Users, Clock, Star, ChefHat, Leaf } from "lucide-react";
import { ImageWithFallback } from "./figma/ImageWithFallback";
import { getContent, subscribeToCmsUpdates } from "../../shared/cms";

const STATS = [
  { icon: Award, value: "25+", label: "Awards Won" },
  { icon: Users, value: "50K+", label: "Happy Guests" },
  { icon: Clock, value: "20", label: "Years of Excellence" },
  { icon: Star, value: "3", label: "Michelin Stars" },
];

const PRESS_LOGOS = [
  "The New Yorker",
  "Bon Appétit",
  "Vogue",
  "Forbes",
  "Wine Spectator",
];

export function About() {
  const { ref, isInView } = useInView({ threshold: 0.12 });
  const { ref: statsRef, isInView: statsInView } = useInView({ threshold: 0.2 });
  const [content, setContent] = useState(getContent());

  useEffect(() => {
    const refresh = () => setContent(getContent());
    refresh();
    return subscribeToCmsUpdates(refresh);
  }, []);

  return (
    <section id="about" className="py-24 md:py-40 relative overflow-hidden">
      {/* Subtle background texture */}
      <div className="absolute inset-0 bg-secondary/20 pointer-events-none" />
      <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-primary/4 rounded-full blur-[100px] pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-[400px] h-[400px] bg-accent/4 rounded-full blur-[100px] pointer-events-none" />

      <div className="container mx-auto px-5 sm:px-8 lg:px-12 relative z-10">

        {/* ── Section label ── */}
        <motion.div
          ref={ref}
          className="flex items-center gap-4 mb-6"
          initial={{ opacity: 0, x: -30 }}
          animate={isInView ? { opacity: 1, x: 0 } : {}}
          transition={{ duration: 0.7 }}
        >
          <div className="w-8 h-px bg-primary" />
          <span className="text-primary text-xs tracking-[0.4em] uppercase">Our Story</span>
        </motion.div>

        {/* ── Main layout: asymmetric ── */}
        <div className="grid lg:grid-cols-2 gap-0 items-stretch mb-24">

          {/* Left — images stacked / overlapping */}
          <motion.div
            className="relative mb-12 lg:mb-0 lg:pr-10"
            initial={{ opacity: 0, x: -50 }}
            animate={isInView ? { opacity: 1, x: 0 } : {}}
            transition={{ duration: 0.9, delay: 0.2 }}
          >
            {/* Big background number */}
            <div
              className="absolute -top-8 -left-4 select-none pointer-events-none font-[family-name:var(--font-playfair)] text-primary/5"
              style={{ fontSize: "clamp(8rem, 20vw, 16rem)", fontWeight: 700, lineHeight: 1 }}
            >
              20
            </div>

            {/* Primary image */}
            <div className="relative rounded-none overflow-hidden shadow-2xl shadow-black/30">
              <ImageWithFallback
                src="https://images.unsplash.com/photo-1744776411225-67c91241f637?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxsdXh1cnklMjByZXN0YXVyYW50JTIwcHJpdmF0ZSUyMGRpbmluZyUyMGNhbmRsZWxpZ2h0JTIwZWxlZ2FudHxlbnwxfHx8fDE3NzQ0Njk1NzR8MA&ixlib=rb-4.1.0&q=80&w=1080"
                alt="Elegant private dining"
                className="w-full h-[460px] object-cover object-center"
                loading="lazy"
                decoding="async"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-background/60 to-transparent" />
            </div>

            {/* Floating secondary image */}
            <motion.div
              className="absolute -bottom-10 -right-0 lg:-right-8 w-48 md:w-64 shadow-2xl shadow-black/40 border-4 border-background overflow-hidden"
              initial={{ opacity: 0, scale: 0.85 }}
              animate={isInView ? { opacity: 1, scale: 1 } : {}}
              transition={{ duration: 0.8, delay: 0.6 }}
            >
              <ImageWithFallback
                src="https://images.unsplash.com/photo-1761095596618-081ea3f043a5?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxtaWNoZWxpbiUyMHN0YXIlMjBjaGVmJTIwY29va2luZyUyMGtpdGNoZW4lMjBwcm9mZXNzaW9uYWx8ZW58MXx8fHwxNzc0NDY5NTcwfDA&ixlib=rb-4.1.0&q=80&w=1080"
                alt="Our chef in action"
                className="w-full h-36 md:h-44 object-cover object-center"
                loading="lazy"
                decoding="async"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-background/50 to-transparent" />
              <div className="absolute bottom-2 left-3">
                <p className="text-white text-xs tracking-wider uppercase" style={{ fontSize: "9px" }}>Executive Chef</p>
                <p className="text-primary font-[family-name:var(--font-playfair)] text-sm">Jean-Pierre Moreau</p>
              </div>
            </motion.div>

            {/* Award badge */}
            <motion.div
              className="absolute top-6 -right-0 lg:-right-6 w-20 h-20 bg-primary flex flex-col items-center justify-center text-primary-foreground shadow-xl"
              initial={{ opacity: 0, rotate: -5 }}
              animate={isInView ? { opacity: 1, rotate: 0 } : {}}
              transition={{ duration: 0.6, delay: 0.8 }}
            >
              <Star className="w-5 h-5 mb-0.5" />
              <span className="text-[9px] tracking-wider uppercase leading-none text-center px-1">Michelin</span>
              <span className="text-[9px] tracking-wider uppercase leading-none">★★★</span>
            </motion.div>
          </motion.div>

          {/* Right — text content */}
          <motion.div
            className="flex flex-col justify-center lg:pl-8 mt-8 lg:mt-0"
            initial={{ opacity: 0, x: 50 }}
            animate={isInView ? { opacity: 1, x: 0 } : {}}
            transition={{ duration: 0.9, delay: 0.35 }}
          >
            <h2
              className="font-[family-name:var(--font-playfair)] mb-6"
              style={{ fontSize: "clamp(2rem, 4vw, 3.2rem)", lineHeight: 1.15 }}
            >
              {content.aboutHeadline.split(" ").slice(0, -1).join(" ") || content.aboutHeadline}{" "}
              <span className="italic text-primary">{content.aboutHeadline.split(" ").slice(-1).join(" ")}</span>
            </h2>

            <motion.div
              className="w-12 h-px bg-primary mb-8"
              initial={{ width: 0 }}
              animate={isInView ? { width: 48 } : {}}
              transition={{ duration: 0.7, delay: 0.6 }}
            />

            <p className="text-muted-foreground leading-relaxed mb-6 text-base md:text-lg">
              {content.aboutBodyOne}
            </p>
            <p className="text-muted-foreground leading-relaxed mb-8 text-base md:text-lg">
              {content.aboutBodyTwo}
            </p>

            {/* Feature list */}
            <div className="space-y-4 mb-8">
              {[
                { icon: Star, title: "Three Michelin Stars", desc: "Recognised for transcendent culinary mastery" },
                { icon: ChefHat, title: "World-Class Culinary Team", desc: "Trained in the finest kitchens across three continents" },
                { icon: Leaf, title: "Farm-to-Table Philosophy", desc: "Seasonal, sustainable ingredients at the heart of every dish" },
              ].map((feat, i) => (
                <motion.div
                  key={feat.title}
                  className="flex items-start gap-4"
                  initial={{ opacity: 0, x: 20 }}
                  animate={isInView ? { opacity: 1, x: 0 } : {}}
                  transition={{ duration: 0.5, delay: 0.7 + i * 0.1 }}
                >
                  <div className="w-10 h-10 rounded-sm bg-primary/10 flex items-center justify-center flex-shrink-0 border border-primary/20">
                    <feat.icon className="w-5 h-5 text-primary" />
                  </div>
                  <div>
                    <h4 className="text-sm tracking-wide mb-0.5">{feat.title}</h4>
                    <p className="text-muted-foreground text-sm leading-relaxed">{feat.desc}</p>
                  </div>
                </motion.div>
              ))}
            </div>

            {/* CTA */}
            <motion.button
              onClick={() => document.querySelector("#reservation")?.scrollIntoView({ behavior: "smooth" })}
              className="self-start group relative overflow-hidden px-8 py-3.5 border border-primary/40 hover:border-primary text-sm tracking-[0.18em] uppercase transition-colors duration-300"
              initial={{ opacity: 0 }}
              animate={isInView ? { opacity: 1 } : {}}
              transition={{ delay: 1 }}
            >
              <span className="relative z-10">Experience Our Story</span>
              <motion.div
                className="absolute inset-0 bg-primary/8"
                initial={{ scaleX: 0, originX: 0 }}
                whileHover={{ scaleX: 1 }}
                transition={{ duration: 0.4 }}
              />
            </motion.button>
          </motion.div>
        </div>

        {/* ── Stats Grid ── */}
        <div ref={statsRef} className="grid grid-cols-2 md:grid-cols-4 gap-px bg-primary/10 border border-primary/10 mb-20">
          {STATS.map((stat, i) => (
            <motion.div
              key={stat.label}
              className="bg-background/90 py-10 px-6 text-center group hover:bg-primary/5 transition-colors duration-300"
              initial={{ opacity: 0, y: 30 }}
              animate={statsInView ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.6, delay: i * 0.1 }}
            >
              <stat.icon className="w-6 h-6 text-primary/60 mx-auto mb-4 group-hover:text-primary transition-colors" />
              <div
                className="text-primary font-[family-name:var(--font-playfair)] mb-2"
                style={{ fontSize: "clamp(1.8rem, 4vw, 2.5rem)" }}
              >
                {stat.value}
              </div>
              <div className="text-muted-foreground uppercase" style={{ fontSize: "9px", letterSpacing: "0.2em" }}>
                {stat.label}
              </div>
            </motion.div>
          ))}
        </div>

        {/* ── Press logos ── */}
        <motion.div
          className="text-center"
          initial={{ opacity: 0, y: 20 }}
          animate={statsInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.7, delay: 0.5 }}
        >
          <p className="text-muted-foreground/50 text-xs tracking-[0.35em] uppercase mb-8">
            As featured in
          </p>
          <div className="flex flex-wrap items-center justify-center gap-8 md:gap-14">
            {PRESS_LOGOS.map((logo, i) => (
              <motion.span
                key={logo}
                className="text-muted-foreground/40 hover:text-primary/70 transition-colors duration-300 font-[family-name:var(--font-playfair)] italic"
                style={{ fontSize: "clamp(0.85rem, 1.5vw, 1.1rem)" }}
                initial={{ opacity: 0 }}
                animate={statsInView ? { opacity: 1 } : {}}
                transition={{ delay: 0.6 + i * 0.08 }}
              >
                {logo}
              </motion.span>
            ))}
          </div>
        </motion.div>
      </div>
    </section>
  );
}
