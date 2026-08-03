import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState, useEffect } from "react";
import { Mail, Lock, LogIn, Eye, EyeOff, Sparkles, ArrowRight, ArrowLeft, RefreshCw, AlertCircle } from "lucide-react";
import { motion } from "motion/react";
import { supabase } from "@/integrations/supabase/client";
import { GoogleAuthButton } from "@/components/GoogleAuthButton";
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
  const [resending, setResending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isUnverified, setIsUnverified] = useState(false);
  const [unverifiedEmail, setUnverifiedEmail] = useState("");

  // Check URL query parameters and existing session
  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    if (urlParams.get("verified") === "true") {
      toast.success("Your email has been successfully verified!", {
        description: "You may now log in to your Amber La Rose account.",
      });
    }

    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session && session.user) {
        const isEmailConfirmed = !!session.user.email_confirmed_at;
        const isGoogleProvider = session.user.app_metadata?.provider === "google";

        if (isEmailConfirmed || isGoogleProvider) {
          navigate({ to: "/dashboard" });
        } else {
          setIsUnverified(true);
          setUnverifiedEmail(session.user.email || "");
        }
      }
    });
  }, [navigate]);

  const handleEmailSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setIsUnverified(false);

    try {
      const { data, error: signInError } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (signInError) {
        const errMsg = signInError.message;
        setError(errMsg);

        if (errMsg.toLowerCase().includes("email not confirmed")) {
          setIsUnverified(true);
          setUnverifiedEmail(email);
          toast.error("Email Unverified", {
            description: "Please verify your email address before continuing.",
          });
        } else {
          toast.error("Sign-in failed", { description: errMsg });
        }
        return;
      }

      if (data?.session) {
        const isEmailConfirmed = !!data.user.email_confirmed_at;
        const isGoogleProvider = data.user.app_metadata?.provider === "google";

        if (!isEmailConfirmed && !isGoogleProvider) {
          setIsUnverified(true);
          setUnverifiedEmail(email);
          toast.error("Email Unverified", {
            description: "Please check your inbox and verify your email address.",
          });
          return;
        }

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

  const handleResendConfirmation = async () => {
    const targetEmail = unverifiedEmail || email;
    if (!targetEmail) {
      toast.error("Please enter your email address.");
      return;
    }

    setResending(true);
    const { error: resendError } = await supabase.auth.resend({
      type: "signup",
      email: targetEmail,
      options: {
        emailRedirectTo: `${window.location.origin}/login?verified=true`,
      },
    });

    setResending(false);

    if (resendError) {
      toast.error("Resend failed", { description: resendError.message });
    } else {
      toast.success("Confirmation Email Sent!", {
        description: `We sent a new confirmation link to ${targetEmail}. Please check your inbox.`,
      });
    }
  };

  const handleDemoSignIn = async () => {
    setLoading(true);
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
    <div className="min-h-screen bg-background text-foreground flex flex-col justify-between selection:bg-gold selection:text-burgundy">
      {/* HEADER */}
      <header className="sticky top-0 z-40 border-b border-burgundy/10 bg-background/85 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4 lg:px-10">
          <Link to="/" className="flex items-center gap-2 group">
            <motion.div
              whileHover={{ scale: 1.05 }}
              className="relative h-9 w-9 overflow-hidden rounded-full border border-burgundy/15"
            >
              <img src={logo} alt="Amber La Rose" className="h-full w-full object-cover" />
            </motion.div>
            <span className="font-display text-xl leading-none tracking-tight text-burgundy group-hover:text-gold transition-colors">
              Amber La Rose
            </span>
          </Link>
          <Link
            to="/"
            className="text-xs uppercase tracking-wider font-semibold text-burgundy/70 hover:text-gold flex items-center gap-1.5 transition-colors"
          >
            <ArrowLeft size={14} /> Back to Boutique
          </Link>
        </div>
      </header>

      {/* MAIN CONTAINER */}
      <main className="mx-auto flex w-full max-w-md flex-col justify-center px-4 py-8 sm:px-6 md:py-12 my-auto">
        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
          className="bg-cream/40 border border-burgundy/10 p-6 sm:p-8 md:p-9 rounded-3xl shadow-sm backdrop-blur-sm text-burgundy"
        >
          {/* Logo & Header */}
          <div className="text-center mb-6">
            <motion.div
              whileHover={{ scale: 1.05 }}
              className="inline-block relative h-14 w-14 overflow-hidden rounded-full border-2 border-gold/50 shadow-md mb-3"
            >
              <img src={logo} alt="Amber La Rose" className="h-full w-full object-cover" />
            </motion.div>
            <span className="block text-[10px] uppercase tracking-[0.3em] text-gold font-bold">
              The Perfumed Gate
            </span>
            <h1 className="mt-1 font-display text-3xl sm:text-4xl italic text-burgundy font-medium">
              Welcome back to Amber La Rose
            </h1>
            <p className="mt-2 text-burgundy/70 text-xs sm:text-sm max-w-xs mx-auto leading-relaxed">
              Sign in to access your bespoke collections, scent profile, and exclusive private reserve releases.
            </p>
          </div>

          {/* Google Auth Button */}
          <div className="mb-5">
            <GoogleAuthButton label="Continue with Google" />
          </div>

          {/* OR Divider */}
          <div className="relative my-5">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-burgundy/15" />
            </div>
            <div className="relative flex justify-center text-[11px] uppercase tracking-widest">
              <span className="bg-background px-3.5 py-0.5 text-burgundy/60 font-semibold rounded-full border border-burgundy/10">
                OR
              </span>
            </div>
          </div>

          {/* Email / Password Form */}
          <form onSubmit={handleEmailSignIn} className="space-y-4">
            <div>
              <label
                htmlFor="email"
                className="mb-1 block text-xs uppercase tracking-wider text-burgundy/70 font-medium"
              >
                Email Address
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
                  className="w-full rounded-full border border-burgundy/20 bg-background py-2.5 pl-11 pr-4 text-sm text-burgundy placeholder:text-burgundy/40 focus:border-gold focus:ring-2 focus:ring-gold/30 focus:outline-none transition-all shadow-xs"
                />
              </div>
            </div>

            <div>
              <div className="flex justify-between items-center mb-1">
                <label
                  htmlFor="password"
                  className="block text-xs uppercase tracking-wider text-burgundy/70 font-medium"
                >
                  Password
                </label>
                <Link
                  to="/forgot-password"
                  className="text-xs font-semibold text-gold hover:underline transition-colors"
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
                  className="w-full rounded-full border border-burgundy/20 bg-background py-2.5 pl-11 pr-12 text-sm text-burgundy placeholder:text-burgundy/40 focus:border-gold focus:ring-2 focus:ring-gold/30 focus:outline-none transition-all shadow-xs"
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

            {isUnverified && (
              <motion.div
                initial={{ opacity: 0, y: -5 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-amber-50 border border-amber-200 p-3.5 rounded-2xl text-burgundy text-xs space-y-2"
              >
                <div className="flex items-start gap-2">
                  <AlertCircle size={16} className="text-amber-600 shrink-0 mt-0.5" />
                  <div>
                    <p className="font-semibold text-burgundy">Email Verification Required</p>
                    <p className="mt-0.5 text-burgundy/80 text-[11px] leading-relaxed">
                      Please verify your email address before continuing. We sent a link to{" "}
                      <strong>{unverifiedEmail || email || "your registered email"}</strong>.
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handleResendConfirmation}
                  disabled={resending}
                  className="flex items-center justify-center gap-1.5 w-full bg-burgundy hover:bg-burgundy-deep text-cream py-2 px-3 rounded-full text-xs font-medium transition-colors disabled:opacity-60 shadow-xs border border-gold/30"
                >
                  <RefreshCw size={13} className={resending ? "animate-spin text-gold" : "text-gold"} />
                  {resending ? "Sending..." : "Resend Confirmation Email"}
                </button>
              </motion.div>
            )}

            {error && !isUnverified && (
              <motion.p
                initial={{ opacity: 0, y: -5 }}
                animate={{ opacity: 1, y: 0 }}
                className="text-center text-xs text-red-600 font-medium bg-red-50/80 py-2 px-3 rounded-full border border-red-200"
              >
                {error}
              </motion.p>
            )}

            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              type="submit"
              disabled={loading}
              className="group flex w-full items-center justify-center gap-2 rounded-full bg-burgundy hover:bg-burgundy-deep text-cream py-3.5 px-6 text-sm font-medium border border-gold/30 shadow-lg transition-all disabled:opacity-60 mt-2"
            >
              <LogIn size={16} className="text-gold" />
              {loading ? "Signing in..." : "Sign In"}
            </motion.button>
          </form>

          {/* Guest Demo Login option */}
          <div className="relative my-5">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-burgundy/10" />
            </div>
            <div className="relative flex justify-center text-[10px] uppercase tracking-widest">
              <span className="bg-background px-3 py-0.5 text-burgundy/50 font-semibold rounded-full border border-burgundy/5">
                Preview as guest
              </span>
            </div>
          </div>

          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={handleDemoSignIn}
            disabled={loading}
            className="flex w-full items-center justify-center gap-2 rounded-full border border-gold/40 bg-cream py-2.5 px-6 text-xs font-semibold text-burgundy hover:bg-gold/10 transition-all shadow-xs font-display italic"
          >
            <Sparkles size={15} className="text-gold" />
            Instant Demo Sign-in
          </motion.button>

          {/* Route Switcher Link */}
          <div className="mt-6 pt-4 border-t border-burgundy/10 text-center">
            <p className="text-xs text-burgundy/70">
              New to Amber La Rose?{" "}
              <Link to="/signup" className="font-semibold text-gold hover:underline">
                Create an Account <ArrowRight size={12} className="inline ml-0.5" />
              </Link>
            </p>
          </div>
        </motion.div>
      </main>

      {/* FOOTER */}
      <footer className="border-t border-burgundy/5 py-4 text-center text-xs text-burgundy/40 bg-cream/10">
        <p>© {new Date().getFullYear()} Amber La Rose. All rights reserved.</p>
      </footer>
    </div>
  );
}
