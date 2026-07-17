import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState, useEffect } from "react";
import { Mail, Lock, LogIn, Eye, EyeOff, Sparkles, ArrowRight, ArrowLeft } from "lucide-react";
import { motion } from "motion/react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import logo from "@/assets/images/amber-la-rose-logo.jpg";

export const Route = createFileRoute("/login")({
  component: Login,
  head: () => ({
    meta: [
      { title: "Sign In — Amber La Rose" },
      {
        name: "description",
        content: "Sign in to your Amber La Rose account to access your customer dashboard.",
      },
    ],
  }),
});

function Login() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Check if already logged in
  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session) {
        navigate({ to: "/dashboard" });
      }
    });
  }, [navigate]);

  const handleEmailSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const { data, error: signInError } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (signInError) {
        setError(signInError.message);
        toast.error("Sign-in failed", { description: signInError.message });
        return;
      }

      if (data?.session) {
        toast.success("Welcome back!", { description: "Successfully signed in." });
        navigate({ to: "/dashboard" });
      }
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : "An unexpected error occurred";
      setError(errorMsg);
    } finally {
      setLoading(false);
    }
  };

  const handleDemoSignIn = async () => {
    setLoading(true);
    // Write demo user info in localStorage for testing if supabase backend isn't set up
    localStorage.setItem(
      "amber_demo_user",
      JSON.stringify({
        email: "connoisseur@amberlarose.com",
        name: "Arthur Pendelton",
        tier: "Amber Elite member",
        points: 1250,
        scentProfile: { floral: 20, woody: 60, spicy: 50, fresh: 30 },
      }),
    );

    toast.success("Demo Mode", { description: "Logging in as Arthur Pendelton" });

    setTimeout(() => {
      setLoading(false);
      navigate({ to: "/dashboard" });
    }, 1000);
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
      className="min-h-screen bg-background text-foreground flex flex-col justify-between"
    >
      <header className="sticky top-0 z-40 border-b border-burgundy/10 bg-background/85 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4 lg:px-10">
          <Link to="/" className="flex items-center gap-2 group">
            <motion.div
              whileHover={{ scale: 1.05 }}
              className="relative h-9 w-9 overflow-hidden rounded-full"
            >
              <img src={logo} alt="Amber La Rose" className="h-full w-full object-cover" />
            </motion.div>
            <span className="font-display text-xl leading-none tracking-tight text-burgundy group-hover:text-gold transition-colors">
              Amber La Rose
            </span>
          </Link>
          <Link
            to="/"
            className="text-sm font-medium text-burgundy/70 hover:text-gold flex items-center gap-1"
          >
            <ArrowLeft size={14} /> Back to Boutique
          </Link>
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-md flex-col justify-center px-6 py-12 md:py-20">
        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.7, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
          className="text-center"
        >
          <span className="text-xs uppercase tracking-[0.3em] text-gold">The Perfumed Gate</span>
          <h1 className="mt-2 font-display text-4xl italic text-burgundy">Welcome Back</h1>
          <p className="mt-3 text-burgundy/70 max-w-sm mx-auto text-sm">
            Sign in to access your bespoke collections, scent profile, and exclusive private reserve
            releases.
          </p>
        </motion.div>

        <motion.div
          initial={{ y: 25, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.8, delay: 0.18, ease: [0.16, 1, 0.3, 1] }}
          className="mt-10 bg-cream/30 border border-burgundy/10 p-8 rounded-2xl backdrop-blur-sm"
        >
          <form onSubmit={handleEmailSignIn} className="space-y-5">
            <div>
              <label
                htmlFor="email"
                className="mb-1.5 block text-xs uppercase tracking-wider text-burgundy/70 font-medium"
              >
                Email
              </label>
              <div className="relative">
                <Mail
                  size={16}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-burgundy/40"
                />
                <input
                  id="email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full rounded-full border border-burgundy/15 bg-background py-3 pl-11 pr-4 text-sm text-burgundy placeholder:text-burgundy/40 focus:border-gold focus:ring-1 focus:ring-gold focus:outline-none transition-all"
                />
              </div>
            </div>

            <div>
              <div className="flex justify-between items-center mb-1.5">
                <label
                  htmlFor="password"
                  className="block text-xs uppercase tracking-wider text-burgundy/70 font-medium"
                >
                  Password
                </label>
                <Link
                  to="/forgot-password"
                  className="text-xs font-medium text-gold hover:underline"
                >
                  Forgot?
                </Link>
              </div>
              <div className="relative">
                <Lock
                  size={16}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-burgundy/40"
                />
                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full rounded-full border border-burgundy/15 bg-background py-3 pl-11 pr-12 text-sm text-burgundy placeholder:text-burgundy/40 focus:border-gold focus:ring-1 focus:ring-gold focus:outline-none transition-all"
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

            {error && (
              <motion.p
                initial={{ opacity: 0, y: -5 }}
                animate={{ opacity: 1, y: 0 }}
                className="text-center text-xs text-red-600 font-medium bg-red-50 py-2 px-3 rounded-full border border-red-100"
              >
                {error}
              </motion.p>
            )}

            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              type="submit"
              disabled={loading}
              className="group flex w-full items-center justify-center gap-2 rounded-full bg-burgundy px-7 py-3.5 text-sm font-medium text-cream transition-colors hover:bg-burgundy-deep disabled:opacity-60 shadow-md"
            >
              <LogIn size={16} />
              {loading ? "Signing in..." : "Sign In"}
            </motion.button>
          </form>

          <div className="relative my-6">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-burgundy/10" />
            </div>
            <div className="relative flex justify-center text-[10px] uppercase tracking-widest">
              <span className="bg-cream/0 px-3 text-burgundy/40 font-semibold bg-[#FBF9F6]">
                Or preview as guest
              </span>
            </div>
          </div>

          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={handleDemoSignIn}
            disabled={loading}
            className="flex w-full items-center justify-center gap-2 rounded-full border border-gold bg-cream py-3 px-7 text-sm font-medium text-burgundy hover:bg-gold-soft/20 transition-all shadow-sm font-display italic"
          >
            <Sparkles size={16} className="text-gold" />
            Instant Demo Sign-in
          </motion.button>
        </motion.div>

        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.6, delay: 0.4 }}
          className="mt-8 text-center text-sm text-burgundy/60"
        >
          New to Amber La Rose?{" "}
          <Link to="/signup" className="font-semibold text-gold hover:underline">
            Create an Account <ArrowRight size={12} className="inline ml-0.5" />
          </Link>
        </motion.p>
      </main>

      <footer className="border-t border-burgundy/5 py-6 text-center text-xs text-burgundy/40 bg-cream/10">
        <p>© {new Date().getFullYear()} Amber La Rose. All rights reserved.</p>
      </footer>
    </motion.div>
  );
}
