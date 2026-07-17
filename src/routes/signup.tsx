import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { Mail, Lock, UserPlus, Chrome, Eye, EyeOff } from "lucide-react";
import { motion } from "motion/react";
import { supabase } from "@/integrations/supabase/client";
import { lovable } from "@/integrations/lovable";
import logo from "@/assets/images/amber-la-rose-logo.jpg";

export const Route = createFileRoute("/signup")({
  component: SignUp,
  head: () => ({
    meta: [
      { title: "Sign Up — Amber La Rose" },
      {
        name: "description",
        content: "Create an Amber La Rose account to order our artisan luxury fragrances.",
      },
    ],
  }),
});

function SignUp() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  const handleEmailSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setMessage(null);

    const { error: signUpError } = await supabase.auth.signUp({
      email,
      password,
      options: {
        emailRedirectTo: `${window.location.origin}/`,
      },
    });

    setLoading(false);

    if (signUpError) {
      setError(signUpError.message);
      return;
    }

    setMessage("Account created! Welcome to Amber La Rose.");
    setTimeout(() => navigate({ to: "/" }), 1500);
  };

  const handleGoogleSignUp = async () => {
    setLoading(true);
    setError(null);

    const result = await lovable.auth.signInWithOAuth("google", {
      redirect_uri: window.location.origin,
    });

    setLoading(false);

    if (result.error) {
      setError(result.error instanceof Error ? result.error.message : String(result.error));
    }
    // If redirected, the browser is already heading to Google.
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
          <h1 className="font-display text-4xl italic text-burgundy">Create Account</h1>
          <p className="mt-3 text-burgundy/70">
            Sign up to order your signature fragrance from Amber La Rose.
          </p>
        </motion.div>

        <motion.form
          initial={{ y: 25, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.8, delay: 0.18, ease: [0.16, 1, 0.3, 1] }}
          onSubmit={handleEmailSignUp}
          className="mt-10 space-y-5"
        >
          <div>
            <label
              htmlFor="email"
              className="mb-1.5 block text-xs uppercase tracking-wider text-burgundy/70"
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
                className="w-full rounded-full border border-burgundy/15 bg-cream/50 py-3 pl-11 pr-4 text-sm text-burgundy placeholder:text-burgundy/40 focus:border-gold focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="password"
              className="mb-1.5 block text-xs uppercase tracking-wider text-burgundy/70"
            >
              Password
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
            <div className="mt-2 text-right">
              <Link to="/forgot-password" className="text-xs font-medium text-gold hover:underline">
                Forgot password?
              </Link>
            </div>
          </div>

          {error && <p className="text-center text-sm text-red-600">{error}</p>}
          {message && <p className="text-center text-sm text-green-700">{message}</p>}

          <button
            type="submit"
            disabled={loading}
            className="group flex w-full items-center justify-center gap-2 rounded-full bg-burgundy px-7 py-3.5 text-sm font-medium text-cream transition-colors hover:bg-burgundy-deep disabled:opacity-60"
          >
            <UserPlus size={16} />
            {loading ? "Creating account..." : "Sign Up with Email"}
          </button>
        </motion.form>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.6, delay: 0.26 }}
          className="relative my-8"
        >
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-burgundy/10" />
          </div>
          <div className="relative flex justify-center text-xs uppercase tracking-wider">
            <span className="bg-background px-3 text-burgundy/50">Or</span>
          </div>
        </motion.div>

        <motion.button
          initial={{ y: 15, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.7, delay: 0.32, ease: [0.16, 1, 0.3, 1] }}
          onClick={handleGoogleSignUp}
          disabled={loading}
          className="flex w-full items-center justify-center gap-2 rounded-full border border-burgundy/15 bg-background px-7 py-3.5 text-sm font-medium text-burgundy transition-colors hover:border-gold hover:text-gold disabled:opacity-60"
        >
          <Chrome size={16} />
          Continue with Google
        </motion.button>

        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.6, delay: 0.4 }}
          className="mt-8 text-center text-sm text-burgundy/60"
        >
          Already have an account?{" "}
          <Link to="/" className="font-medium text-gold hover:underline">
            Back to home
          </Link>
        </motion.p>
      </main>
    </motion.div>
  );
}
