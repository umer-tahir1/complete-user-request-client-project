import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "motion/react";

export function AdminAccess() {
  const [open, setOpen] = useState(false);
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.ctrlKey && event.shiftKey && event.code === "KeyA") {
        event.preventDefault();
        setOpen(true);
        setError("");
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setLoading(true);
    setError("");

    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ password }),
      });

      const data = await response.json();
      if (!response.ok) {
        setError(data?.error || "Access denied.");
        return;
      }

      setOpen(false);
      setPassword("");
      window.location.href = "/admin";
    } catch {
      setError("Unable to verify password.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-[120] flex items-center justify-center px-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={() => setOpen(false)}
        >
          <div className="absolute inset-0 bg-background/95 backdrop-blur-sm" />
          <motion.form
            onSubmit={submit}
            className="relative z-10 w-full max-w-md border border-primary/20 bg-card/95 p-6"
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 20, opacity: 0 }}
            onClick={(event) => event.stopPropagation()}
          >
            <p className="text-[11px] uppercase tracking-[0.3em] text-primary/80 mb-2">Secure Access</p>
            <h3 className="text-xl font-[family-name:var(--font-playfair)] mb-5">Admin Authorization</h3>
            <input
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder="Enter password"
              className="w-full px-4 py-3 bg-input-background border border-border focus:border-primary focus:outline-none"
              autoFocus
              required
            />
            {error && <p className="text-rose-500 text-xs mt-3">{error}</p>}
            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="px-4 py-2 text-xs tracking-[0.18em] uppercase border border-border hover:border-primary/40"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={loading}
                className="px-4 py-2 text-xs tracking-[0.18em] uppercase border border-primary/40 bg-primary/10 hover:bg-primary/20"
              >
                {loading ? "Checking" : "Enter"}
              </button>
            </div>
          </motion.form>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
