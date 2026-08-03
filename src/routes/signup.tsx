import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import {
  Mail,
  Lock,
  UserPlus,
  Eye,
  EyeOff,
  User,
  Phone,
  MessageSquare,
  MapPin,
  CheckCircle2,
  RefreshCw,
  ArrowLeft,
  ArrowRight,
} from "lucide-react";
import { motion } from "motion/react";
import { supabase } from "@/integrations/supabase/client";
import { GoogleAuthButton } from "@/components/GoogleAuthButton";
import { toast } from "sonner";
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
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [phone, setPhone] = useState("");
  const [whatsappNumber, setWhatsappNumber] = useState("");
  const [deliveryAddress, setDeliveryAddress] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isRegistered, setIsRegistered] = useState(false);
  const [registeredEmail, setRegisteredEmail] = useState("");

  const handleEmailSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const { data, error: signUpError } = await supabase.auth.signUp({
      email,
      password,
      options: {
        emailRedirectTo: `${window.location.origin}/login?verified=true`,
        data: {
          full_name: fullName,
          phone,
          whatsapp_number: whatsappNumber || phone,
          delivery_address: deliveryAddress,
        },
      },
    });

    setLoading(false);

    if (signUpError) {
      setError(signUpError.message);
      toast.error("Registration failed", { description: signUpError.message });
      return;
    }

    // Update profile table as well
    if (data?.user) {
      await supabase.from("profiles").upsert({
        id: data.user.id,
        full_name: fullName,
        email: email,
        phone: phone,
        whatsapp_number: whatsappNumber || phone,
        delivery_address: deliveryAddress,
        role: "customer",
      });
    }

    setRegisteredEmail(email);
    setIsRegistered(true);
    toast.success("Account created successfully!", {
      description: `Verification link sent to ${email}`,
    });
  };

  const handleResendConfirmation = async () => {
    const targetEmail = registeredEmail || email;
    if (!targetEmail) return;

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
        description: `We sent a new confirmation link to ${targetEmail}.`,
      });
    }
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
            to="/login"
            className="text-xs uppercase tracking-wider font-semibold text-burgundy/70 hover:text-gold flex items-center gap-1.5 transition-colors"
          >
            Log In <ArrowRight size={14} />
          </Link>
        </div>
      </header>

      {/* MAIN CONTAINER */}
      <main className="mx-auto flex w-full max-w-lg flex-col justify-center px-4 py-8 sm:px-6 md:py-12 my-auto">
        {isRegistered ? (
          <motion.div
            initial={{ scale: 0.95, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="bg-cream/40 border border-gold/30 p-6 sm:p-8 md:p-10 rounded-3xl text-center space-y-5 shadow-sm text-burgundy"
          >
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-gold/15 text-gold border border-gold/40">
              <Mail size={32} />
            </div>

            <div>
              <span className="text-[10px] uppercase tracking-[0.3em] text-gold font-bold">
                Account Created Successfully!
              </span>
              <h2 className="font-display text-3xl sm:text-4xl italic text-burgundy mt-1 font-medium">Check Your Email</h2>
              <p className="mt-3 text-xs sm:text-sm text-burgundy/80 max-w-sm mx-auto leading-relaxed">
                We sent a confirmation link to{" "}
                <strong className="text-burgundy font-semibold">{registeredEmail}</strong>. Click the link to verify your account before continuing.
              </p>
            </div>

            <div className="pt-4 space-y-3">
              <button
                type="button"
                onClick={handleResendConfirmation}
                disabled={resending}
                className="flex w-full items-center justify-center gap-2 rounded-full border border-gold/30 bg-burgundy hover:bg-burgundy-deep text-cream py-3.5 px-6 text-sm font-medium transition-all shadow-lg disabled:opacity-60"
              >
                <RefreshCw size={16} className={resending ? "animate-spin text-gold" : "text-gold"} />
                {resending ? "Resending Link..." : "Resend Confirmation Email"}
              </button>

              <Link
                to="/login"
                className="flex w-full items-center justify-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-burgundy/70 hover:text-gold transition-colors py-2"
              >
                <ArrowLeft size={14} /> Back to Login
              </Link>
            </div>
          </motion.div>
        ) : (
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
                Client Suite Registration
              </span>
              <h1 className="mt-1 font-display text-3xl sm:text-4xl italic text-burgundy font-medium">
                Create your Amber La Rose account
              </h1>
              <p className="mt-2 text-burgundy/70 text-xs sm:text-sm max-w-xs mx-auto leading-relaxed">
                Sign up to order artisan luxury fragrances and track your decanted flacons.
              </p>
            </div>

            {/* Google Auth Button at top of signup */}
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

            {/* Form */}
            <form onSubmit={handleEmailSignUp} className="space-y-3.5">
              <div>
                <label
                  htmlFor="fullName"
                  className="mb-1 block text-xs uppercase tracking-wider text-burgundy/70 font-medium"
                >
                  Full Name *
                </label>
                <div className="relative">
                  <User
                    size={16}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-burgundy/40"
                  />
                  <input
                    id="fullName"
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="e.g. Amber Rose"
                    className="w-full rounded-full border border-burgundy/20 bg-background py-2.5 pl-11 pr-4 text-sm text-burgundy placeholder:text-burgundy/40 focus:border-gold focus:ring-2 focus:ring-gold/30 focus:outline-none transition-all shadow-xs"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="email"
                  className="mb-1 block text-xs uppercase tracking-wider text-burgundy/70 font-medium"
                >
                  Email Address *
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

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label
                    htmlFor="phone"
                    className="mb-1 block text-xs uppercase tracking-wider text-burgundy/70 font-medium"
                  >
                    Phone Number *
                  </label>
                  <div className="relative">
                    <Phone
                      size={16}
                      className="absolute left-4 top-1/2 -translate-y-1/2 text-burgundy/40"
                    />
                    <input
                      id="phone"
                      type="tel"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+234 801 234 5678"
                      className="w-full rounded-full border border-burgundy/20 bg-background py-2.5 pl-11 pr-4 text-sm text-burgundy placeholder:text-burgundy/40 focus:border-gold focus:ring-2 focus:ring-gold/30 focus:outline-none transition-all shadow-xs"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="whatsappNumber"
                    className="mb-1 block text-xs uppercase tracking-wider text-burgundy/70 font-medium"
                  >
                    WhatsApp Number *
                  </label>
                  <div className="relative">
                    <MessageSquare
                      size={16}
                      className="absolute left-4 top-1/2 -translate-y-1/2 text-burgundy/40"
                    />
                    <input
                      id="whatsappNumber"
                      type="tel"
                      required
                      value={whatsappNumber}
                      onChange={(e) => setWhatsappNumber(e.target.value)}
                      placeholder="+234 801 234 5678"
                      className="w-full rounded-full border border-burgundy/20 bg-background py-2.5 pl-11 pr-4 text-sm text-burgundy placeholder:text-burgundy/40 focus:border-gold focus:ring-2 focus:ring-gold/30 focus:outline-none transition-all shadow-xs"
                    />
                  </div>
                </div>
              </div>

              <div>
                <label
                  htmlFor="deliveryAddress"
                  className="mb-1 block text-xs uppercase tracking-wider text-burgundy/70 font-medium"
                >
                  Delivery Address *
                </label>
                <div className="relative">
                  <MapPin size={16} className="absolute left-4 top-3 text-burgundy/40" />
                  <textarea
                    id="deliveryAddress"
                    required
                    rows={2}
                    value={deliveryAddress}
                    onChange={(e) => setDeliveryAddress(e.target.value)}
                    placeholder="Full delivery address, suite/apartment, city, state"
                    className="w-full rounded-2xl border border-burgundy/20 bg-background py-2.5 pl-11 pr-4 text-sm text-burgundy placeholder:text-burgundy/40 focus:border-gold focus:ring-2 focus:ring-gold/30 focus:outline-none resize-none transition-all shadow-xs"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="password"
                  className="mb-1 block text-xs uppercase tracking-wider text-burgundy/70 font-medium"
                >
                  Password *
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

              {error && (
                <p className="text-center text-xs text-red-600 font-medium bg-red-50/80 py-2 px-3 rounded-full border border-red-200">
                  {error}
                </p>
              )}

              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                type="submit"
                disabled={loading}
                className="group flex w-full items-center justify-center gap-2 rounded-full bg-burgundy hover:bg-burgundy-deep text-cream py-3.5 px-6 text-sm font-medium border border-gold/30 shadow-lg transition-all disabled:opacity-60 mt-3"
              >
                <UserPlus size={16} className="text-gold" />
                {loading ? "Creating account..." : "Create Account"}
              </motion.button>
            </form>

            {/* Route Switcher Link */}
            <div className="mt-6 pt-4 border-t border-burgundy/10 text-center">
              <p className="text-xs text-burgundy/70">
                Already registered?{" "}
                <Link to="/login" className="font-semibold text-gold hover:underline">
                  Sign In to your account <ArrowRight size={12} className="inline ml-0.5" />
                </Link>
              </p>
            </div>
          </motion.div>
        )}
      </main>

      {/* FOOTER */}
      <footer className="border-t border-burgundy/5 py-4 text-center text-xs text-burgundy/40 bg-cream/10">
        <p>© {new Date().getFullYear()} Amber La Rose. All rights reserved.</p>
      </footer>
    </div>
  );
}
