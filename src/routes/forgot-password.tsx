import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { Mail, Send } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { fallbackAssetUrl } from "@/lib/asset";
import logo from "@/assets/Amber-la-rose- logo.jpg";

export const Route = createFileRoute("/forgot-password")({
  component: ForgotPassword,
  head: () => ({
    meta: [
      { title: "Forgot Password — Amber La Rose" },
      { name: "description", content: "Reset your Amber La Rose account password." },
    ],
  }),
});

function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  const handleReset = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setMessage(null);

    const { error: resetError } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/reset-password`,
    });

    setLoading(false);

    if (resetError) {
      setError(resetError.message);
      return;
    }

    setMessage("Check your email for a link to reset your password.");
  };

  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="sticky top-0 z-40 border-b border-burgundy/10 bg-background/85 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4 lg:px-10">
          <Link to="/" className="flex items-center gap-2">
            <img
              src={logo}
              alt="Amber La Rose"
              width={36}
              height={36}
              className="h-9 w-9 rounded-full object-cover"
              onError={(e) => {
                (e.currentTarget as HTMLImageElement).src = fallbackAssetUrl;
              }}
            />
            <span className="font-display text-xl leading-none tracking-tight text-burgundy">
              Amber La Rose
            </span>
          </Link>
        </div>
      </header>

      <main className="mx-auto flex max-w-md flex-col justify-center px-6 py-16">
        <div className="text-center">
          <h1 className="font-display text-4xl italic text-burgundy">Forgot Password</h1>
          <p className="mt-3 text-burgundy/70">
            Enter your email and we'll send you a link to reset your password.
          </p>
        </div>

        <form onSubmit={handleReset} className="mt-10 space-y-5">
          <div>
            <label htmlFor="email" className="mb-1.5 block text-xs uppercase tracking-wider text-burgundy/70">
              Email
            </label>
            <div className="relative">
              <Mail size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-burgundy/40" />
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

          {error && <p className="text-center text-sm text-red-600">{error}</p>}
          {message && <p className="text-center text-sm text-green-700">{message}</p>}

          <button
            type="submit"
            disabled={loading}
            className="group flex w-full items-center justify-center gap-2 rounded-full bg-burgundy px-7 py-3.5 text-sm font-medium text-cream transition-colors hover:bg-burgundy-deep disabled:opacity-60"
          >
            <Send size={16} />
            {loading ? "Sending..." : "Send Reset Link"}
          </button>
        </form>

        <p className="mt-8 text-center text-sm text-burgundy/60">
          Remembered it?{" "}
          <Link to="/signup" className="font-medium text-gold hover:underline">
            Back to sign up
          </Link>
        </p>
      </main>
    </div>
  );
}