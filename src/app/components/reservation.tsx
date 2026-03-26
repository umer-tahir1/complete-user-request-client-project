"use client";

import { useState } from "react";
import { motion } from "motion/react";
import { useInView } from "./use-in-view";
import {
  Calendar,
  Clock,
  Users,
  Mail,
  Phone,
  User,
  Check,
  MapPin,
} from "lucide-react";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "./ui/select";
import { toast } from "sonner";
import { createReservation } from "../../shared/cms";

const TIME_SLOTS = [
  "12:00 PM", "12:30 PM", "1:00 PM", "1:30 PM", "2:00 PM",
  "6:00 PM", "6:30 PM", "7:00 PM", "7:30 PM", "8:00 PM",
  "8:30 PM", "9:00 PM", "9:30 PM", "10:00 PM",
];

const GUEST_OPTIONS = ["1", "2", "3", "4", "5", "6", "7", "8+"];

const INFO_ITEMS = [
  {
    icon: Clock,
    label: "Opening Hours",
    lines: ["Mon – Fri: 12 PM – 11 PM", "Sat – Sun: 11 AM – 12 AM"],
  },
  {
    icon: MapPin,
    label: "Location",
    lines: ["123 Culinary Avenue", "Downtown, New York NY 10001"],
  },
  {
    icon: Phone,
    label: "Reservations",
    lines: ["+1 (555) 123-4567"],
  },
];

export function Reservation() {
  const { ref, isInView } = useInView({ threshold: 0.12 });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [formData, setFormData] = useState({
    name: "", email: "", phone: "",
    date: "", time: "", guests: "", specialRequest: "",
  });
  const [errors, setErrors] = useState<Record<string, string>>({});

  const validate = () => {
    const e: Record<string, string> = {};
    if (!formData.name.trim()) e.name = "Name is required";
    if (!formData.email.trim()) e.email = "Email is required";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) e.email = "Invalid email";
    if (!formData.phone.trim()) e.phone = "Phone is required";
    if (!formData.date) e.date = "Date is required";
    if (!formData.time) e.time = "Time is required";
    if (!formData.guests) e.guests = "Guests required";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) { toast.error("Please fill in all required fields"); return; }
    setIsSubmitting(true);
    await new Promise((r) => setTimeout(r, 600));
    try {
      await createReservation({
        name: formData.name,
        email: formData.email,
        phone: formData.phone,
        date: formData.date,
        time: formData.time,
        guests: formData.guests,
        specialRequest: formData.specialRequest,
      });
      setIsSubmitting(false);
      setIsSuccess(true);
      toast.success("Reservation received! We will confirm shortly.");
    } catch {
      setIsSubmitting(false);
      toast.error("Unable to submit reservation right now.");
      return;
    }
    setTimeout(() => {
      setIsSuccess(false);
      setFormData({ name: "", email: "", phone: "", date: "", time: "", guests: "", specialRequest: "" });
    }, 4000);
  };

  const set = (field: string, value: string) => {
    setFormData((p) => ({ ...p, [field]: value }));
    if (errors[field]) setErrors((p) => ({ ...p, [field]: "" }));
  };

  const inputCls = (field: string) =>
    `pl-11 bg-input-background border-border focus:border-primary transition-colors ${errors[field] ? "border-destructive" : ""}`;

  return (
    <section id="reservation" className="py-24 md:py-40 relative overflow-hidden">
      <div className="absolute top-0 left-0 w-[500px] h-[500px] bg-primary/4 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-0 right-0 w-[400px] h-[400px] bg-accent/4 rounded-full blur-[100px] pointer-events-none" />

      <div className="container mx-auto px-5 sm:px-8 lg:px-12 relative z-10">

        {/* ── Header ── */}
        <motion.div
          ref={ref}
          className="mb-14"
          initial={{ opacity: 0 }}
          animate={isInView ? { opacity: 1 } : {}}
          transition={{ duration: 0.7 }}
        >
          <motion.div
            className="flex items-center gap-4 mb-5"
            initial={{ opacity: 0, x: -30 }}
            animate={isInView ? { opacity: 1, x: 0 } : {}}
            transition={{ duration: 0.7 }}
          >
            <div className="w-8 h-px bg-primary" />
            <span className="text-primary text-xs tracking-[0.4em] uppercase">Reservations</span>
          </motion.div>
          <motion.h2
            className="font-[family-name:var(--font-playfair)]"
            style={{ fontSize: "clamp(2rem, 4.5vw, 3.5rem)", lineHeight: 1.1 }}
            initial={{ opacity: 0, y: 20 }}
            animate={isInView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.7, delay: 0.15 }}
          >
            Reserve Your{" "}
            <span className="italic text-primary">Table</span>
          </motion.h2>
        </motion.div>

        {/* ── Two-column layout ── */}
        <div className="grid lg:grid-cols-[1fr,1.6fr] gap-10 lg:gap-14 items-start">

          {/* ── Left: ambient info panel ── */}
          <motion.div
            className="relative hidden lg:block"
            initial={{ opacity: 0, x: -30 }}
            animate={isInView ? { opacity: 1, x: 0 } : {}}
            transition={{ duration: 0.9, delay: 0.2 }}
          >
            <div className="relative overflow-hidden" style={{ height: 560 }}>
              <img
                src="https://images.unsplash.com/photo-1769521838105-5d68119e88be?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHx3aW5lJTIwY2VsbGFyJTIwYm90dGxlcyUyMGx1eHVyeSUyMHNvbW1lbGllcnxlbnwxfHx8fDE3NzQ0Njk1Nzd8MA&ixlib=rb-4.1.0&q=80&w=1080"
                alt="Our wine cellar"
                className="w-full h-full object-cover object-center"
                loading="lazy"
                decoding="async"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-background via-background/60 to-background/20" />
              <div className="absolute inset-0 border border-primary/10" />
            </div>

            {/* Info overlay */}
            <div className="absolute bottom-0 left-0 right-0 p-8">
              <div className="space-y-5">
                {INFO_ITEMS.map((item, i) => (
                  <motion.div
                    key={item.label}
                    className="flex items-start gap-4"
                    initial={{ opacity: 0, y: 12 }}
                    animate={isInView ? { opacity: 1, y: 0 } : {}}
                    transition={{ delay: 0.6 + i * 0.1 }}
                  >
                    <div className="w-8 h-8 bg-primary/15 border border-primary/25 flex items-center justify-center flex-shrink-0">
                      <item.icon className="w-3.5 h-3.5 text-primary" />
                    </div>
                    <div>
                      <p className="text-primary/70 text-xs tracking-[0.2em] uppercase mb-1">{item.label}</p>
                      {item.lines.map((line) => (
                        <p key={line} className="text-white/80 text-sm">{line}</p>
                      ))}
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>

            {/* Decorative left line */}
            <div className="absolute -left-4 top-12 bottom-12 w-px bg-gradient-to-b from-transparent via-primary/30 to-transparent" />
          </motion.div>

          {/* ── Right: form ── */}
          <motion.div
            initial={{ opacity: 0, x: 30 }}
            animate={isInView ? { opacity: 1, x: 0 } : {}}
            transition={{ duration: 0.9, delay: 0.3 }}
          >
            <div className="bg-card border border-primary/12 p-8 md:p-10">
              {isSuccess ? (
                <motion.div
                  initial={{ scale: 0.85, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  className="text-center py-14"
                >
                  <motion.div
                    className="w-16 h-16 bg-primary flex items-center justify-center mx-auto mb-6"
                    animate={{ scale: [1, 1.1, 1] }}
                    transition={{ duration: 0.5, delay: 0.2 }}
                  >
                    <Check className="w-8 h-8 text-primary-foreground" />
                  </motion.div>
                  <h3 className="font-[family-name:var(--font-playfair)] text-2xl mb-3">
                    Reservation Confirmed
                  </h3>
                  <p className="text-muted-foreground text-sm max-w-xs mx-auto">
                    Your table is being arranged. Our team will contact you shortly to confirm all details.
                  </p>
                </motion.div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-5">
                  {/* Name + Email */}
                  <div className="grid md:grid-cols-2 gap-5">
                    <div className="space-y-1.5">
                      <Label htmlFor="name" className="text-xs tracking-[0.15em] uppercase text-muted-foreground">Full Name *</Label>
                      <div className="relative">
                        <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground/50" />
                        <Input id="name" value={formData.name} onChange={(e) => set("name", e.target.value)} placeholder="John Doe" className={inputCls("name")} aria-invalid={Boolean(errors.name)} aria-describedby={errors.name ? "name-error" : undefined} />
                      </div>
                      {errors.name && <p id="name-error" className="text-destructive text-xs">{errors.name}</p>}
                    </div>
                    <div className="space-y-1.5">
                      <Label htmlFor="email" className="text-xs tracking-[0.15em] uppercase text-muted-foreground">Email *</Label>
                      <div className="relative">
                        <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground/50" />
                        <Input id="email" type="email" value={formData.email} onChange={(e) => set("email", e.target.value)} placeholder="john@example.com" className={inputCls("email")} aria-invalid={Boolean(errors.email)} aria-describedby={errors.email ? "email-error" : undefined} />
                      </div>
                      {errors.email && <p id="email-error" className="text-destructive text-xs">{errors.email}</p>}
                    </div>
                  </div>

                  {/* Phone */}
                  <div className="space-y-1.5">
                    <Label htmlFor="phone" className="text-xs tracking-[0.15em] uppercase text-muted-foreground">Phone *</Label>
                    <div className="relative">
                      <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground/50" />
                      <Input id="phone" type="tel" value={formData.phone} onChange={(e) => set("phone", e.target.value)} placeholder="+1 (555) 123-4567" className={inputCls("phone")} aria-invalid={Boolean(errors.phone)} aria-describedby={errors.phone ? "phone-error" : undefined} />
                    </div>
                    {errors.phone && <p id="phone-error" className="text-destructive text-xs">{errors.phone}</p>}
                  </div>

                  {/* Date / Time / Guests */}
                  <div className="grid grid-cols-3 gap-4">
                    <div className="space-y-1.5">
                      <Label htmlFor="date" className="text-xs tracking-[0.15em] uppercase text-muted-foreground">Date *</Label>
                      <div className="relative">
                        <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground/50 pointer-events-none z-10" />
                        <Input id="date" type="date" value={formData.date} onChange={(e) => set("date", e.target.value)} min={new Date().toISOString().split("T")[0]} className={inputCls("date")} />
                      </div>
                      {errors.date && <p className="text-destructive text-xs">{errors.date}</p>}
                    </div>

                    <div className="space-y-1.5">
                      <Label htmlFor="time" className="text-xs tracking-[0.15em] uppercase text-muted-foreground">Time *</Label>
                      <div className="relative">
                        <Clock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground/50 pointer-events-none z-10" />
                        <Select value={formData.time} onValueChange={(v) => set("time", v)}>
                          <SelectTrigger className={`pl-11 bg-input-background border-border ${errors.time ? "border-destructive" : ""}`}>
                            <SelectValue placeholder="Time" />
                          </SelectTrigger>
                          <SelectContent>
                            {TIME_SLOTS.map((slot) => <SelectItem key={slot} value={slot}>{slot}</SelectItem>)}
                          </SelectContent>
                        </Select>
                      </div>
                      {errors.time && <p className="text-destructive text-xs">{errors.time}</p>}
                    </div>

                    <div className="space-y-1.5">
                      <Label htmlFor="guests" className="text-xs tracking-[0.15em] uppercase text-muted-foreground">Guests *</Label>
                      <div className="relative">
                        <Users className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground/50 pointer-events-none z-10" />
                        <Select value={formData.guests} onValueChange={(v) => set("guests", v)}>
                          <SelectTrigger className={`pl-11 bg-input-background border-border ${errors.guests ? "border-destructive" : ""}`}>
                            <SelectValue placeholder="#" />
                          </SelectTrigger>
                          <SelectContent>
                            {GUEST_OPTIONS.map((o) => <SelectItem key={o} value={o}>{o} {o === "1" ? "Guest" : "Guests"}</SelectItem>)}
                          </SelectContent>
                        </Select>
                      </div>
                      {errors.guests && <p className="text-destructive text-xs">{errors.guests}</p>}
                    </div>
                  </div>

                  {/* Special requests */}
                  <div className="space-y-1.5">
                    <Label htmlFor="special" className="text-xs tracking-[0.15em] uppercase text-muted-foreground">Special Requests (Optional)</Label>
                    <textarea
                      id="special"
                      value={formData.specialRequest}
                      onChange={(e) => set("specialRequest", e.target.value)}
                      placeholder="Dietary restrictions, special occasions, seating preferences…"
                      rows={3}
                      className="w-full px-4 py-3 bg-input-background border border-border rounded-none focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary/20 transition-colors resize-none text-foreground text-sm"
                    />
                  </div>

                  {/* Submit */}
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="group relative w-full overflow-hidden py-4 bg-primary text-primary-foreground hover:shadow-xl hover:shadow-primary/20 transition-shadow duration-300 disabled:opacity-70"
                  >
                    <span className="relative z-10 flex items-center justify-center gap-3 text-xs tracking-[0.25em] uppercase">
                      {isSubmitting ? (
                        <>
                          <span className="w-4 h-4 border-2 border-primary-foreground/30 border-t-primary-foreground rounded-full animate-spin" />
                          Confirming…
                        </>
                      ) : (
                        "Confirm Reservation"
                      )}
                    </span>
                    <motion.div
                      className="absolute inset-0 bg-accent"
                      initial={{ x: "-101%" }}
                      whileHover={{ x: "0%" }}
                      transition={{ duration: 0.45, ease: [0.76, 0, 0.24, 1] }}
                    />
                  </button>

                  <p className="text-xs text-muted-foreground/50 text-center">
                    By submitting, you agree to our terms. We'll confirm your booking within 2 hours.
                  </p>
                </form>
              )}
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
