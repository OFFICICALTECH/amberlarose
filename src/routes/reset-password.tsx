import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Lock, Eye, EyeOff, Save } from "lucide-react";
import { motion } from "motion/react";
import { supabase } from "@/integrations/supabase/client";
import logo from "@/assets/images/amber-la-rose-logo.jpg";

export const Route = createFileRoute("/reset-password")({
  component: ResetPassword,
  head: () => ({
    meta: [
      { title: "Reset Password — Amber La Rose" },
      { name: "description", content: "Set a new password for your Amber La Rose account." },
    ],
  }),
});

function ResetPassword() {
  const navigate = useNavigate();
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [ready, setReady] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  useEffect(() => {
    // Supabase handles the recovery link automatically and emits a
    // PASSWORD_RECOVERY event once the session is established.
    const { data } = supabase.auth.onAuthStateChange((event) => {
      if (event === "PASSWORD_RECOVERY" || event === "SIGNED_IN") setReady(true);
    });
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session) setReady(true);
    });
    return () => data.subscription.unsubscribe();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setMessage(null);
    if (password !== confirm) {
      setError("Passwords do not match.");
      return;
    }
    setLoading(true);
    const { error: updateError } = await supabase.auth.updateUser({ password });
    setLoading(false);
    if (updateError) {
      setError(updateError.message);
      return;
    }
    setMessage("Password updated. Redirecting...");
    setTimeout(() => navigate({ to: "/" }), 1500);
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
      className="min-h-screen bg-background text-foreground"
    >
      <motion.header
        initial={{ y: -10, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.5, delay: 0.05, ease: "easeOut" }}
        className="sticky top-0 z-40 border-b border-burgundy/10 bg-background/85 backdrop-blur-md"
      >
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4 lg:px-10">
          <Link to="/" className="flex items-center gap-2">
            <img
              src={logo}
              alt="Amber La Rose"
              width={36}
              height={36}
              className="h-9 w-9 rounded-full object-cover"
            />
            <span className="font-display text-xl leading-none tracking-tight text-burgundy">
              Amber La Rose
            </span>
          </Link>
        </div>
      </motion.header>

      <main className="mx-auto flex max-w-md flex-col justify-center px-6 py-16">
        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.7, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
          className="text-center"
        >
          <h1 className="font-display text-4xl italic text-burgundy">Reset Password</h1>
          <p className="mt-3 text-burgundy/70">
            {ready ? "Choose a new password for your account." : "Verifying your reset link..."}
          </p>
        </motion.div>

        <motion.form
          initial={{ y: 25, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.8, delay: 0.18, ease: [0.16, 1, 0.3, 1] }}
          onSubmit={handleSubmit}
          className="mt-10 space-y-5"
        >
          <div>
            <label
              htmlFor="password"
              className="mb-1.5 block text-xs uppercase tracking-wider text-burgundy/70"
            >
              New Password
            </label>
            <div className="relative">
              <Lock
                size={16}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-burgundy/40"
              />
              <input
                id="password"
                type={showPassword ? "text" : "password"}
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full rounded-full border border-burgundy/15 bg-cream/50 py-3 pl-11 pr-12 text-sm text-burgundy placeholder:text-burgundy/40 focus:border-gold focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                aria-label={showPassword ? "Hide password" : "Show password"}
                className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full p-1.5 text-burgundy/60 hover:text-gold"
              >
                {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </div>

          <div>
            <label
              htmlFor="confirm"
              className="mb-1.5 block text-xs uppercase tracking-wider text-burgundy/70"
            >
              Confirm Password
            </label>
            <div className="relative">
              <Lock
                size={16}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-burgundy/40"
              />
              <input
                id="confirm"
                type={showPassword ? "text" : "password"}
                required
                minLength={6}
                value={confirm}
                onChange={(e) => setConfirm(e.target.value)}
                placeholder="••••••••"
                className="w-full rounded-full border border-burgundy/15 bg-cream/50 py-3 pl-11 pr-4 text-sm text-burgundy placeholder:text-burgundy/40 focus:border-gold focus:outline-none"
              />
            </div>
          </div>

          {error && <p className="text-center text-sm text-red-600">{error}</p>}
          {message && <p className="text-center text-sm text-green-700">{message}</p>}

          <button
            type="submit"
            disabled={loading || !ready}
            className="group flex w-full items-center justify-center gap-2 rounded-full bg-burgundy px-7 py-3.5 text-sm font-medium text-cream transition-colors hover:bg-burgundy-deep disabled:opacity-60"
          >
            <Save size={16} />
            {loading ? "Updating..." : "Update Password"}
          </button>
        </motion.form>
      </main>
    </motion.div>
  );
}
