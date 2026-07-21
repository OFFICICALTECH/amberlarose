import { createFileRoute, Link } from "@tanstack/react-router";
import { Search, ShoppingBag, ArrowRight, ArrowUpRight, Star, Leaf, Sparkles, Award, Instagram, UserPlus, X } from "lucide-react";
import { useState } from "react";
import { useScrollAnimation } from "@/hooks/useScrollAnimation";
import { fallbackAssetUrl } from "@/lib/asset";
import logo from "@/assets/Amber-la-rose- logo.jpg";
import heroBottle from "@/assets/hero-bottle.png";
import aboutHand from "@/assets/about-hand.jpg";
import bloomImg from "@/assets/bloom.jpg";
import darkAuraImg from "@/assets/dark-aura.jpg";
import sweetObsessionImg from "@/assets/sweet-obsession.jpg";
import alphaEliteImg from "@/assets/Alpha Elite.jpg";
import silverMountainImg from "@/assets/silver-mountain.jpg";
import yslLibreImg from "@/assets/YSL-libre.jpg";
import azzaroWantedImg from "@/assets/azzaro-wanted.jpg";
import purityImg from "@/assets/purity.jpg";

export const Route = createFileRoute("/")({
  component: Index,
});

const navLinks = ["Home", "Collection", "Story", "Journal", "Contact"];

const timelessCollection = [
  { name: "Bloom", tag: "Floral · Radiant", img: bloomImg },
  { name: "Sweet Obsession", tag: "Sweet · Feminine", img: sweetObsessionImg },
  { name: "Alpha Elite", tag: "Woody · Powerful", img: alphaEliteImg },
  { name: "Dark Aura", tag: "Smoky · Bold", img: darkAuraImg },
];

const timelessSizes = [
  { size: "10ml", price: "₦4,500" },
  { size: "30ml", price: "₦9,500" },
  { size: "50ml", price: "₦14,000" },
];

const designerCollection = [
  { name: "Silver Mountain", tag: "Fresh · Crisp", price: "$195", img: silverMountainImg },
  { name: "YSL Libre", tag: "Floral · Vanilla", price: "$205", img: yslLibreImg },
  { name: "Azzaro Wanted", tag: "Spicy · Warm", price: "$215", img: azzaroWantedImg },
];

const designerSizes = [
  { size: "30ml", price: "₦11,000" },
  { size: "50ml", price: "₦16,000" },
];

const stats = [
  { n: "24+", l: "Signature Blends" },
  { n: "12k+", l: "Bottles Poured" },
  { n: "9", l: "Countries Shipped" },
  { n: "100%", l: "Cruelty-Free" },
];

const reasons = [
  { i: Sparkles, n: "01", t: "Artisan Blending", d: "Hand-blended in micro batches so every drop keeps its character." },
  { i: Leaf, n: "02", t: "Ethically Sourced", d: "Rare botanicals gathered from partner farms we can name." },
  { i: Award, n: "03", t: "Quiet Longevity", d: "Formulated to bloom slowly and linger through the day." },
  { i: Star, n: "04", t: "Limited Editions", d: "Small seasonal releases that never repeat the same way twice." },
];

function Index() {
  const [openScent, setOpenScent] = useState<string | null>(null);
  const activeScent = timelessCollection.find((s) => s.name === openScent) || designerCollection.find((s) => s.name === openScent) || null;
  const isDesignerScent = activeScent && !timelessCollection.find((s) => s.name === activeScent.name);
  
  // Initialize scroll animations
  useScrollAnimation();
  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Nav */}
      <header className="sticky top-0 z-40 border-b border-burgundy/10 bg-background/85 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4 lg:px-10">
          <a href="#" className="flex items-center gap-2">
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
          </a>
          <nav className="hidden items-center gap-8 md:flex">
            {navLinks.map((l, i) => (
              <a
                key={l}
                href="#"
                className={`text-sm tracking-wide transition-colors hover:text-gold ${
                  i === 0 ? "text-gold" : "text-burgundy/80"
                }`}
              >
                {l}
              </a>
            ))}
          </nav>
          <div className="flex items-center gap-4 text-burgundy">
            <button aria-label="Search" className="flex items-center gap-1.5 text-sm transition-colors hover:text-gold">
              <Search size={16} strokeWidth={1.5} />
              <span className="hidden sm:inline">Search</span>
            </button>
            <Link
              to="/signup"
              className="inline-flex items-center gap-1.5 rounded-full bg-burgundy px-3 py-2 text-sm font-medium text-cream transition-colors hover:bg-burgundy-deep sm:px-4"
              aria-label="Sign Up"
            >
              <UserPlus size={16} strokeWidth={1.5} />
              <span className="hidden sm:inline">Sign Up</span>
            </Link>
            <button aria-label="Cart" className="relative rounded-full border border-burgundy/20 p-2 transition-colors hover:border-gold hover:text-gold">
              <ShoppingBag size={16} strokeWidth={1.5} />
              <span className="absolute -right-1 -top-1 flex h-4 w-4 items-center justify-center rounded-full bg-gold text-[10px] font-medium text-burgundy">
                0
              </span>
            </button>
          </div>
        </div>
      </header>

      <main>
        {/* HERO */}
        <section className="relative overflow-hidden">
          {/* decorative wave */}
          <svg
            aria-hidden
            className="pointer-events-none absolute -left-20 top-10 h-[80%] w-[400px] text-gold/20"
            viewBox="0 0 400 600"
            fill="none"
          >
            <path d="M20 0 C 120 200, -40 380, 80 600" stroke="currentColor" strokeWidth="1" />
            <path d="M60 0 C 160 200, 0 380, 120 600" stroke="currentColor" strokeWidth="1" />
            <path d="M100 0 C 200 200, 40 380, 160 600" stroke="currentColor" strokeWidth="1" />
          </svg>

          <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-10 px-6 py-16 lg:grid-cols-12 lg:gap-6 lg:px-10 lg:py-24">
            <div className="lg:col-span-6">
              <span className="mb-6 inline-flex items-center gap-2 text-xs uppercase tracking-[0.3em] text-gold">
                <span className="h-px w-8 bg-gold" /> New Season 2026
              </span>
              <h1 className="font-display text-6xl italic leading-[0.95] text-burgundy md:text-7xl lg:text-[5.5rem]">
                A Drop <br />
                <span className="text-gold">of</span> confidence...
              </h1>
              <p className="mt-8 max-w-md text-base leading-relaxed text-burgundy/75">
                Indulge in a fragrance crafted to transcend time — a drop of elegance,
                mystery and allure, designed for those who wear confidence as a signature.
              </p>

              <div className="mt-10 flex flex-wrap items-center gap-4">
                <button className="group inline-flex items-center gap-2 rounded-full bg-gold px-7 py-3.5 text-sm font-medium text-burgundy transition-all hover:bg-burgundy hover:text-cream">
                  Shop Now
                  <ArrowRight size={16} className="transition-transform group-hover:translate-x-1" />
                </button>
                <button className="inline-flex items-center gap-2 rounded-full bg-burgundy px-7 py-3.5 text-sm font-medium text-cream transition-all hover:bg-burgundy-deep">
                  View Details
                </button>
              </div>

              <div className="mt-12 max-w-xs border-l border-gold/40 pl-5">
                <p className="font-display text-lg text-burgundy">Our Craft</p>
                <p className="mt-1 text-sm text-burgundy/70">
                  Harnessing the power of natural ingredients to reveal the shape of your personality.
                </p>
                <a href="#" className="mt-3 inline-flex items-center gap-1 text-xs font-medium uppercase tracking-wider text-gold hover:underline">
                  Explore More <ArrowUpRight size={14} />
                </a>
              </div>
            </div>

            {/* Hero image */}
            <div className="relative lg:col-span-6">
              <div className="relative mx-auto aspect-[3/4] w-full max-w-lg">
                <div className="absolute inset-8 rounded-full bg-gradient-to-br from-gold-soft/40 via-cream to-transparent blur-2xl" />
                <img
                  src={heroBottle}
                  alt="Amber La Rose signature perfume bottle"
                  width={1200}
                  height={1600}
                  className="relative z-10 h-full w-full object-contain drop-shadow-[0_25px_40px_rgba(97,12,29,0.25)]"
                />
                {/* discount badge */}
                <div className="absolute right-4 top-1/3 z-20 flex h-24 w-24 rotate-6 items-center justify-center rounded-full bg-burgundy text-center text-cream shadow-lg">
                  <div>
                    <div className="font-display text-2xl italic leading-none">30%</div>
                    <div className="mt-1 text-[10px] uppercase tracking-widest">Off</div>
                  </div>
                </div>
                {/* dotted trail */}
                <svg aria-hidden className="absolute -right-6 bottom-24 z-10 h-24 w-24 text-gold" viewBox="0 0 100 100" fill="none">
                  <path d="M5 90 C 30 70, 60 60, 95 5" stroke="currentColor" strokeWidth="1" strokeDasharray="1 5" strokeLinecap="round" />
                </svg>
              </div>
            </div>
          </div>

          {/* Stats bar */}
          <div className="border-y border-burgundy/10 bg-cream">
            <div className="mx-auto grid max-w-7xl grid-cols-2 gap-4 px-6 py-8 sm:grid-cols-4 lg:px-10">
              {stats.map((s) => (
                <div key={s.l} className="text-center">
                  <div className="font-display text-3xl italic text-burgundy md:text-4xl">{s.n}</div>
                  <div className="mt-1 text-xs uppercase tracking-wider text-burgundy/60">{s.l}</div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ABOUT */}
        <section className="mx-auto max-w-7xl px-6 py-24 lg:px-10">
          <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-2">
            <div className="relative">
              <img
                src={aboutHand}
                alt="Artisan holding an Amber La Rose bottle"
                width={1200}
                height={1000}
                loading="lazy"
                className="w-full rounded-md object-cover shadow-[0_20px_50px_-20px_rgba(97,12,29,0.3)]"
              />
              <svg aria-hidden className="absolute -right-4 top-1/3 h-16 w-16 text-gold/60" viewBox="0 0 60 60" fill="none">
                <path d="M5 55 C 20 30, 40 45, 55 5" stroke="currentColor" strokeWidth="1" strokeDasharray="1 4" />
              </svg>
            </div>

            <div>
              <span className="text-xs uppercase tracking-[0.3em] text-gold">About Us</span>
              <h2 className="mt-4 font-display text-5xl italic leading-tight text-burgundy">
                Our Legacy of Luxury
              </h2>
              <p className="mt-6 max-w-md text-burgundy/75 leading-relaxed">
                At Amber La Rose, we blend artisanal craftsmanship with the finest botanical
                ingredients. Every scent is a journey — a sensory memory that embodies grace,
                intention and the quiet confidence of knowing exactly who you are.
              </p>
              <p className="mt-4 max-w-md text-burgundy/60 italic">
                “A drop of confidence, worn wherever the day takes you.”
              </p>
              <button className="mt-8 inline-flex items-center gap-2 rounded-full bg-burgundy px-7 py-3.5 text-sm font-medium text-cream transition-colors hover:bg-burgundy-deep">
                Learn More <ArrowRight size={16} />
              </button>
            </div>
          </div>
        </section>

        {/* FEATURED COLLECTION */}
        <section className="bg-cream/60 py-24">
          <div className="mx-auto max-w-7xl px-6 lg:px-10">
            <div className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-end">
            <div>
              <span className="text-xs uppercase tracking-[0.3em] text-gold">Featured Collection</span>
            </div>
              <a href="#" className="inline-flex items-center gap-2 border-b border-gold pb-1 text-sm font-medium uppercase tracking-wider text-burgundy hover:text-gold">
                View all <ArrowRight size={14} />
              </a>
            </div>

            {/* Timeless Collection */}
            <div className="mt-14">
              <h3 className="mb-8 font-display text-2xl italic text-burgundy">Timeless Collection</h3>
              <div className="animate-stagger grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {timelessCollection.map((p) => (
                  <article key={p.name} className="group flex flex-col overflow-hidden rounded-md border border-burgundy/10 bg-background transition-all hover:border-gold hover:shadow-xl">
                    <button
                      type="button"
                      onClick={() => setOpenScent(p.name)}
                      className="aspect-[4/5] overflow-hidden bg-cream text-left"
                      aria-label={`View sizes for ${p.name}`}
                    >
                      <img
                        src={p.img}
                        alt={p.name}
                        width={800}
                        height={900}
                        loading="lazy"
                        className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                        onError={(e) => {
                          (e.currentTarget as HTMLImageElement).src = fallbackAssetUrl;
                        }}
                      />
                    </button>
                    <div className="flex flex-1 flex-col p-6">
                      <button
                        type="button"
                        onClick={() => setOpenScent(p.name)}
                        className="text-left font-display text-2xl italic text-burgundy hover:text-gold"
                      >
                        {p.name}
                      </button>
                      <p className="mt-1 text-xs uppercase tracking-wider text-burgundy/50">{p.tag}</p>
                      <div className="mt-6 flex items-center">
                        <button
                          type="button"
                          onClick={() => setOpenScent(p.name)}
                          className="rounded-full bg-burgundy px-5 py-2 text-xs font-medium uppercase tracking-wider text-cream transition-colors hover:bg-gold hover:text-burgundy"
                        >
                          View Sizes
                        </button>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            </div>

            {activeScent && (
              <div
                className="fixed inset-0 z-50 flex items-center justify-center bg-burgundy/60 px-4 backdrop-blur-sm"
                onClick={() => setOpenScent(null)}
                role="dialog"
                aria-modal="true"
              >
                <div
                  className="relative w-full max-w-md rounded-lg bg-background p-8 shadow-2xl"
                  onClick={(e) => e.stopPropagation()}
                >
                  <button
                    type="button"
                    onClick={() => setOpenScent(null)}
                    aria-label="Close"
                    className="absolute right-4 top-4 rounded-full p-1.5 text-burgundy/60 hover:bg-cream hover:text-burgundy"
                  >
                    <X size={18} />
                  </button>
                  <div className="flex items-center gap-4">
                    <img
                      src={activeScent.img}
                      alt={activeScent.name}
                      className="h-20 w-20 rounded-md object-cover"
                      onError={(e) => {
                        (e.currentTarget as HTMLImageElement).src = fallbackAssetUrl;
                      }}
                    />
                    <div>
                      <h4 className="font-display text-2xl italic text-burgundy">{activeScent.name}</h4>
                      <p className="text-xs uppercase tracking-wider text-burgundy/50">{activeScent.tag}</p>
                    </div>
                  </div>
                  <p className="mt-6 text-xs uppercase tracking-[0.3em] text-gold">Select size</p>
                  <div className="mt-4 space-y-3">
                    {(isDesignerScent ? designerSizes : timelessSizes).map((s) => (
                      <div
                        key={s.size}
                        className="flex items-center justify-between rounded-md border border-burgundy/15 bg-cream/40 px-5 py-4 transition-colors hover:border-gold"
                      >
                        <div>
                          <p className="font-display text-lg text-burgundy">{s.size}</p>
                          <p className="text-xs uppercase tracking-wider text-burgundy/60">Eau de Parfum</p>
                        </div>
                        <div className="flex items-center gap-4">
                          <span className="font-display text-lg text-burgundy">{s.price}</span>
                          <Link
                            to="/signup"
                            className="rounded-full bg-burgundy px-4 py-2 text-xs font-medium uppercase tracking-wider text-cream hover:bg-gold hover:text-burgundy"
                          >
                            Order
                          </Link>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* Designer Collection */}
            <div className="mt-20">
              <h3 className="mb-8 font-display text-2xl italic text-burgundy">Designer Collection</h3>
              <div className="animate-stagger grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {designerCollection.map((p) => (
                  <article key={p.name} className="group flex flex-col overflow-hidden rounded-md border border-burgundy/10 bg-background transition-all hover:border-gold hover:shadow-xl">
                    <button
                      type="button"
                      onClick={() => setOpenScent(p.name)}
                      className="aspect-[4/5] overflow-hidden bg-cream text-left"
                      aria-label={`View sizes for ${p.name}`}
                    >
                      <img
                        src={p.img}
                        alt={p.name}
                        width={800}
                        height={900}
                        loading="lazy"
                        className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                        onError={(e) => {
                          (e.currentTarget as HTMLImageElement).src = fallbackAssetUrl;
                        }}
                      />
                    </button>
                    <div className="flex flex-1 flex-col p-6">
                      <button
                        type="button"
                        onClick={() => setOpenScent(p.name)}
                        className="text-left font-display text-2xl italic text-burgundy hover:text-gold"
                      >
                        {p.name}
                      </button>
                      <p className="mt-1 text-xs uppercase tracking-wider text-burgundy/50">{p.tag}</p>
                      <div className="mt-6 flex items-center">
                        <button
                          type="button"
                          onClick={() => setOpenScent(p.name)}
                          className="rounded-full bg-burgundy px-5 py-2 text-xs font-medium uppercase tracking-wider text-cream transition-colors hover:bg-gold hover:text-burgundy"
                        >
                          View Sizes
                        </button>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* WHY CHOOSE US */}
        <section className="mx-auto max-w-7xl px-6 py-24 lg:px-10">
          <div className="grid grid-cols-1 gap-14 lg:grid-cols-12">
            <div className="lg:col-span-4">
              <span className="text-xs uppercase tracking-[0.3em] text-gold">Why Choose Us</span>
              <h2 className="mt-3 font-display text-4xl italic leading-tight text-burgundy md:text-5xl">
                Luxury, redefined for the exceptional.
              </h2>
              <p className="mt-6 max-w-sm text-burgundy/70">
                Four commitments we make with every bottle we pour — from source to spray.
              </p>
            </div>
            <div className="animate-stagger grid grid-cols-1 gap-8 sm:grid-cols-2 lg:col-span-8">
              {reasons.map(({ i: Icon, n, t, d }) => (
                <div key={t} className="group rounded-md border border-burgundy/10 bg-cream/50 p-6 transition-all hover:border-gold hover:bg-cream">
                  <div className="flex items-start justify-between">
                    <div className="rounded-full bg-burgundy p-3 text-gold">
                      <Icon size={20} strokeWidth={1.5} />
                    </div>
                    <span className="font-display text-3xl italic text-gold/70">{n}</span>
                  </div>
                  <h3 className="mt-6 font-display text-2xl italic text-burgundy">{t}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-burgundy/70">{d}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* TESTIMONIAL */}
        <section className="bg-cream py-24">
          <div className="mx-auto max-w-3xl px-6 text-center lg:px-10">
            <blockquote className="font-display text-3xl italic leading-snug text-burgundy md:text-4xl">
              “Sweet Obsession is absolutely captivating — the sweet, irresistible blend perfect for date nights.”
            </blockquote>
            <div className="mt-10 flex items-center justify-center gap-4">
              <div className="flex h-14 w-14 items-center justify-center rounded-full bg-burgundy font-display text-lg text-cream">
                SL
              </div>
              <div className="text-left">
                <p className="font-display text-lg text-burgundy">Sophia L.</p>
                <p className="text-sm text-burgundy/60">Founder, Argile & Co.</p>
              </div>
            </div>
            <div className="mt-10 flex justify-center gap-2">
              <span className="h-2 w-2 rounded-full bg-burgundy" />
              <span className="h-2 w-2 rounded-full bg-burgundy/30" />
              <span className="h-2 w-2 rounded-full bg-burgundy/30" />
            </div>
          </div>
        </section>

        {/* COMMITMENT */}
        <section className="mx-auto max-w-7xl px-6 py-24 lg:px-10">
          <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-2">
            <div className="order-2 lg:order-1">
              <span className="text-xs uppercase tracking-[0.3em] text-gold">Our Promise</span>
              <h2 className="mt-3 font-display text-4xl italic leading-tight text-burgundy md:text-5xl">
                A Commitment to Purity
              </h2>
              <p className="mt-6 max-w-md text-burgundy/75 leading-relaxed">
                We believe in sustainable luxury. Every bottle of Amber La Rose is crafted with
                responsibly sourced ingredients, ensuring a lasting impact on you — not on the
                environment.
              </p>
              <button className="mt-8 inline-flex items-center gap-2 rounded-full bg-burgundy px-7 py-3.5 text-sm font-medium text-cream transition-colors hover:bg-burgundy-deep">
                Read Our Ethos <ArrowRight size={16} />
              </button>
            </div>
            <div className="order-1 lg:order-2">
              <img
                src={purityImg}
                alt="Bottle with rose petals on velvet"
                width={1000}
                height={900}
                loading="lazy"
                className="w-full rounded-md object-cover shadow-[0_20px_50px_-20px_rgba(97,12,29,0.4)]"
              />
            </div>
          </div>
        </section>

        {/* NEWSLETTER */}
        <section className="mx-auto max-w-6xl px-6 pb-24 lg:px-10">
          <div className="rounded-2xl bg-gradient-to-br from-cream via-gold-soft/40 to-cream p-10 md:p-16">
            <div className="grid grid-cols-1 items-center gap-8 md:grid-cols-2">
              <div>
                <h3 className="font-display text-3xl italic text-burgundy md:text-4xl">
                  Stay Connected with <span className="text-gold">Amber La Rose</span>
                </h3>
                <p className="mt-3 text-sm text-burgundy/70">
                  Receive private access to new releases, seasonal fragrance essays,
                  and invitations to intimate events.
                </p>
              </div>
              <form
                onSubmit={(e) => e.preventDefault()}
                className="flex items-center gap-2 rounded-full border border-burgundy/15 bg-background p-1.5 pl-5 shadow-sm"
              >
                <input
                  type="email"
                  required
                  placeholder="Enter your email"
                  className="flex-1 bg-transparent text-sm text-burgundy placeholder:text-burgundy/40 focus:outline-none"
                />
                <button
                  type="submit"
                  className="rounded-full bg-gold px-5 py-2.5 text-xs font-medium uppercase tracking-wider text-burgundy transition-colors hover:bg-burgundy hover:text-cream"
                >
                  Subscribe
                </button>
              </form>
            </div>
          </div>
        </section>
      </main>

      {/* FOOTER */}
      <footer className="bg-burgundy-deep text-cream/80">
        <div className="mx-auto grid max-w-7xl grid-cols-1 gap-10 px-6 py-16 md:grid-cols-4 lg:px-10">
          <div className="md:col-span-2">
            <div className="flex items-center gap-2">
              <img
                src={logo}
                alt="Amber La Rose"
                width={40}
                height={40}
                className="h-10 w-10 rounded-full object-cover"
                onError={(e) => {
                  (e.currentTarget as HTMLImageElement).src = fallbackAssetUrl;
                }}
              />
              <span className="font-display text-xl italic text-cream">Amber La Rose</span>
            </div>
            <p className="mt-4 max-w-xs text-sm text-cream/60">
              Handcrafted in small batches. A drop of confidence in every bottle.
            </p>
            <div className="mt-6 flex gap-3">
              <a href="#" aria-label="Instagram" className="rounded-full border border-cream/20 p-2 transition-colors hover:border-gold hover:text-gold">
                <Instagram size={16} strokeWidth={1.5} />
              </a>
            </div>
          </div>
          <div>
            <div className="mb-4 text-xs uppercase tracking-wider text-gold">Shop</div>
            <ul className="space-y-2 text-sm">
              <li><a href="#" className="hover:text-gold">All Fragrances</a></li>
              <li><a href="#" className="hover:text-gold">Discovery Set</a></li>
              <li><a href="#" className="hover:text-gold">Gift Cards</a></li>
            </ul>
          </div>
          <div>
            <div className="mb-4 text-xs uppercase tracking-wider text-gold">House</div>
            <ul className="space-y-2 text-sm">
              <li><a href="#" className="hover:text-gold">Our Story</a></li>
              <li><a href="#" className="hover:text-gold">Journal</a></li>
              <li><a href="#" className="hover:text-gold">Contact</a></li>
            </ul>
          </div>
        </div>
        <div className="border-t border-cream/10">
          <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-3 px-6 py-6 text-xs text-cream/50 sm:flex-row lg:px-10">
            <p>© {new Date().getFullYear()} Amber La Rose. All rights reserved.</p>
            <div className="flex gap-6">
              <a href="#" className="hover:text-gold">Privacy</a>
              <a href="#" className="hover:text-gold">Terms</a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
