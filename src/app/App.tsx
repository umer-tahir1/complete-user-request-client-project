"use client";

import { useState, useEffect, lazy, Suspense } from "react";
import { Toaster } from "./components/ui/sonner";
import { Preloader } from "./components/preloader";
import { CustomCursor } from "./components/custom-cursor";
import { Navbar } from "./components/navbar";
import { ScrollProgress } from "./components/scroll-progress";
import { BackToTop } from "./components/back-to-top";
import { AdminAccess } from "./components/admin-access";
import { hydrateCmsFromServer } from "../shared/cms";

const Hero = lazy(() => import("./components/hero").then((m) => ({ default: m.Hero })));
const About = lazy(() => import("./components/about").then((m) => ({ default: m.About })));
const Menu = lazy(() => import("./components/menu").then((m) => ({ default: m.Menu })));
const Gallery = lazy(() => import("./components/gallery").then((m) => ({ default: m.Gallery })));
const Testimonials = lazy(() => import("./components/testimonials").then((m) => ({ default: m.Testimonials })));
const Reservation = lazy(() => import("./components/reservation").then((m) => ({ default: m.Reservation })));
const Contact = lazy(() => import("./components/contact").then((m) => ({ default: m.Contact })));

export default function App() {
  const [darkMode, setDarkMode] = useState(true);
  const [isLoading, setIsLoading] = useState(true);

  // Apply dark/light mode class
  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
  }, [darkMode]);

  // Smooth scroll
  useEffect(() => {
    document.documentElement.style.scrollBehavior = "smooth";
    return () => { document.documentElement.style.scrollBehavior = "auto"; };
  }, []);

  useEffect(() => {
    void hydrateCmsFromServer();
  }, []);

  const handlePreloaderComplete = () => {
    setIsLoading(false);
  };

  return (
    <>
      {/* Preloader — renders on top while loading */}
      {isLoading && <Preloader onComplete={handlePreloaderComplete} />}

      {/* Custom cursor — desktop only */}
      <CustomCursor />

      {/* Main site */}
      <div
        className="min-h-screen bg-background text-foreground"
        style={{
          // Subtle grain texture via repeated noise
          backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.75' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='0.03'/%3E%3C/svg%3E")`,
        }}
      >
        <ScrollProgress />
        <Navbar darkMode={darkMode} toggleDarkMode={() => setDarkMode(!darkMode)} />
        <main>
          <Suspense fallback={null}>
            <Hero />
            <About />
            <Menu />
            <Gallery />
            <Testimonials />
            <Reservation />
            <Contact />
          </Suspense>
        </main>
        <BackToTop />
        <AdminAccess />
        <Toaster position="top-right" richColors />
      </div>
    </>
  );
}
