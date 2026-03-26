"use client";

import { useEffect, useMemo, useState } from "react";
import { motion } from "motion/react";
import { useInView } from "./use-in-view";
import { MapPin, Phone, Mail, Clock, Instagram, Facebook, Twitter, Youtube } from "lucide-react";
import { toast } from "sonner";
import { getContent, subscribeToCmsUpdates } from "../../shared/cms";

const SOCIAL_LINKS = [
  { icon: Instagram, href: "#", label: "Instagram" },
  { icon: Facebook, href: "#", label: "Facebook" },
  { icon: Twitter, href: "#", label: "Twitter" },
  { icon: Youtube, href: "#", label: "YouTube" },
];

const FOOTER_LINKS = [
  ["Home", "#home"],
  ["About", "#about"],
  ["Menu", "#menu"],
  ["Gallery", "#gallery"],
  ["Reservations", "#reservation"],
];

export function Contact() {
  const { ref, isInView } = useInView({ threshold: 0.1 });
  const [email, setEmail] = useState("");
  const [content, setContent] = useState(getContent());

  useEffect(() => {
    const refresh = () => setContent(getContent());
    refresh();
    return subscribeToCmsUpdates(refresh);
  }, []);

  const contactItems = useMemo(
    () => [
      {
        icon: MapPin,
        label: "Location",
        lines: ["123 Culinary Avenue", "Downtown District", "New York, NY 10001"],
      },
      {
        icon: Phone,
        label: "Phone",
        lines: ["+1 (555) 123-4567", "+1 (555) 987-6543"],
      },
      {
        icon: Mail,
        label: "Email",
        lines: [content.contactEmail, "info@elegance.com"],
      },
      {
        icon: Clock,
        label: "Hours",
        lines: ["Mon – Fri: 12 PM – 11 PM", "Sat – Sun: 11 AM – 12 AM"],
      },
    ],
    [content.contactEmail]
  );

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;
    toast.success("Welcome to the Élégance inner circle.");
    setEmail("");
  };

  const scrollToSection = (href: string) => {
    document.querySelector(href)?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <footer id="contact" className="relative overflow-hidden border-t border-primary/10">
      {/* Top section */}
      <div className="bg-secondary/20 py-24 md:py-32 relative">
        <div className="absolute top-0 right-1/4 w-[400px] h-[400px] bg-primary/4 rounded-full blur-[100px] pointer-events-none" />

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
              <span className="text-primary text-xs tracking-[0.4em] uppercase">Get in Touch</span>
            </motion.div>
            <motion.h2
              className="font-[family-name:var(--font-playfair)]"
              style={{ fontSize: "clamp(2rem, 4.5vw, 3.5rem)", lineHeight: 1.1 }}
              initial={{ opacity: 0, y: 20 }}
              animate={isInView ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.7, delay: 0.15 }}
            >
              Connect With{" "}
              <span className="italic text-primary">Élégance</span>
            </motion.h2>
          </motion.div>

          {/* ── Contact grid ── */}
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-px bg-primary/8 border border-primary/8 mb-16">
            {contactItems.map((item, i) => (
              <motion.div
                key={item.label}
                className="bg-background/90 p-8 group hover:bg-primary/4 transition-colors duration-400"
                initial={{ opacity: 0, y: 20 }}
                animate={isInView ? { opacity: 1, y: 0 } : {}}
                transition={{ duration: 0.6, delay: 0.3 + i * 0.08 }}
              >
                <div className="w-10 h-10 bg-primary/10 border border-primary/20 flex items-center justify-center mb-5 group-hover:bg-primary group-hover:border-primary transition-all duration-300">
                  <item.icon className="w-4 h-4 text-primary group-hover:text-primary-foreground transition-colors" />
                </div>
                <p className="text-primary/70 text-xs tracking-[0.25em] uppercase mb-3">{item.label}</p>
                {item.lines.map((line) => (
                  <p key={line} className="text-foreground/75 text-sm leading-relaxed">{line}</p>
                ))}
              </motion.div>
            ))}
          </div>

          {/* ── Map ── */}
          <motion.div
            className="relative overflow-hidden mb-16"
            style={{ height: 340 }}
            initial={{ opacity: 0, y: 20 }}
            animate={isInView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.8, delay: 0.7 }}
          >
            <div className="absolute inset-0 border border-primary/12 z-10 pointer-events-none" />
            <div className="absolute inset-0 bg-gradient-to-t from-background/50 to-transparent z-10 pointer-events-none" />
            <iframe
              src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d193595.15830869428!2d-74.119763973046!3d40.69766374874431!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x89c24fa5d33f083b%3A0xc80b8f06e177fe62!2sNew%20York%2C%20NY!5e0!3m2!1sen!2sus!4v1234567890123!5m2!1sen!2sus"
              width="100%"
              height="100%"
              style={{ border: 0, filter: "grayscale(0.8) contrast(1.1)" }}
              allowFullScreen
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              title="Restaurant Location"
            />
          </motion.div>

          {/* ── Newsletter + Social ── */}
          <motion.div
            className="grid md:grid-cols-2 gap-12 items-center"
            initial={{ opacity: 0, y: 20 }}
            animate={isInView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.7, delay: 0.9 }}
          >
            {/* Newsletter */}
            <div>
              <h3 className="font-[family-name:var(--font-playfair)] text-xl mb-2">Join Our Inner Circle</h3>
              <p className="text-muted-foreground text-sm mb-5 leading-relaxed">
                Receive exclusive invitations, seasonal menus, and culinary events before anyone else.
              </p>
              <form onSubmit={handleSubscribe} className="flex">
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Your email address"
                  className="flex-1 px-4 py-3 bg-input-background border border-border border-r-0 focus:border-primary focus:outline-none focus:ring-0 transition-colors text-foreground text-sm placeholder:text-muted-foreground/40"
                />
                <button
                  type="submit"
                  className="group relative overflow-hidden px-6 py-3 bg-primary text-primary-foreground text-xs tracking-[0.2em] uppercase hover:bg-accent transition-colors duration-300 whitespace-nowrap"
                >
                  Subscribe
                </button>
              </form>
            </div>

            {/* Social */}
            <div className="md:text-right">
              <p className="text-muted-foreground/50 text-xs tracking-[0.3em] uppercase mb-5">Follow Our Journey</p>
              <div className="flex gap-3 md:justify-end">
                {SOCIAL_LINKS.map((social, i) => (
                  <motion.a
                    key={social.label}
                    href={social.href}
                    aria-label={social.label}
                    className="w-10 h-10 flex items-center justify-center border border-primary/20 hover:border-primary hover:bg-primary group transition-all duration-300"
                    whileHover={{ y: -3 }}
                    initial={{ opacity: 0, scale: 0 }}
                    animate={isInView ? { opacity: 1, scale: 1 } : {}}
                    transition={{ delay: 1 + i * 0.07 }}
                  >
                    <social.icon className="w-4 h-4 text-primary/70 group-hover:text-primary-foreground transition-colors" />
                  </motion.a>
                ))}
              </div>
            </div>
          </motion.div>
        </div>
      </div>

      {/* ── Bottom footer bar ── */}
      <div className="border-t border-primary/8 py-8 bg-background">
        <div className="container mx-auto px-5 sm:px-8 lg:px-12">
          <div className="flex flex-col lg:flex-row justify-between items-center gap-6">

            {/* Logo */}
            <a
              href="#home"
              onClick={(e) => { e.preventDefault(); scrollToSection("#home"); }}
              className="font-[family-name:var(--font-playfair)] bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent"
              style={{ fontSize: "1.5rem", fontWeight: 600 }}
            >
              Élégance
            </a>

            {/* Nav links */}
            <div className="flex flex-wrap justify-center gap-6">
              {FOOTER_LINKS.map(([name, href]) => (
                <a
                  key={name}
                  href={href}
                  onClick={(e) => { e.preventDefault(); scrollToSection(href); }}
                  className="text-muted-foreground/50 hover:text-primary text-xs tracking-[0.15em] uppercase transition-colors duration-200"
                >
                  {name}
                </a>
              ))}
            </div>

            {/* Legal */}
            <div className="flex items-center gap-6 text-muted-foreground/35 text-xs">
              <a href="#" className="hover:text-primary/70 transition-colors">Privacy</a>
              <a href="#" className="hover:text-primary/70 transition-colors">Terms</a>
              <span>© {new Date().getFullYear()} Élégance</span>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
