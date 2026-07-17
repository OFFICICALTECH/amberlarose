import { createFileRoute, Link } from "@tanstack/react-router";
import { motion } from "motion/react";
import {
  Search,
  ShoppingBag,
  ArrowRight,
  LayoutDashboard,
  UserPlus,
  Instagram,
  Sparkles,
  Heart,
  Quote,
} from "lucide-react";
import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useCart } from "@/hooks/useCart";
import CartDrawer from "@/components/CartDrawer";
import logo from "@/assets/images/amber-la-rose-logo.jpg";
import aboutDuo from "@/assets/images/amber_la_rose_duo_1784124696450.jpg";
import crimsonDuo from "@/assets/images/amber_la_rose_crimson_duo_1784124980499.jpg";
import heroParfum from "@/assets/images/amber_la_rose_hero_parfum_1784122557745.jpg";
import cylindrical from "@/assets/images/amber_la_rose_cylindrical_1784116549181.jpg";
import transparentBottle from "@/assets/images/amber_la_rose_transparent_bottle_1784117478608.jpg";
import blackCap from "@/assets/images/amber_la_rose_black_cap_1784116799637.jpg";

export const Route = createFileRoute("/story")({
  component: Story,
  head: () => ({
    meta: [
      { title: "Our Story — Amber La Rose" },
      {
        name: "description",
        content:
          "Born from a feeling, Amber La Rose is a luxury fragrance house crafted with patience, purpose, and quiet confidence.",
      },
    ],
  }),
});

function Story() {
  const [hasSession, setHasSession] = useState(false);
  const [mounted, setMounted] = useState(false);
  const { cartItems, setIsOpen } = useCart();
  const itemCount = cartItems?.reduce((sum, item) => sum + item.quantity, 0) || 0;

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session) {
        setHasSession(true);
      } else {
        const demoUser = localStorage.getItem("amber_demo_user");
        if (demoUser) {
          setHasSession(true);
        }
      }
    });
  }, []);

  // Scroll to top on route change
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, []);

  return (
    <div className="min-h-screen bg-background text-foreground overflow-x-hidden selection:bg-burgundy/10 selection:text-burgundy">
      {/* Navigation */}
      <header className="sticky top-0 z-40 border-b border-burgundy/10 bg-background/85 backdrop-blur-md">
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
          <nav className="hidden items-center gap-8 md:flex">
            <Link
              to="/"
              className="text-sm tracking-wide transition-colors text-burgundy/80 hover:text-gold"
            >
              Home
            </Link>
            <Link
              to="/"
              hash="olfactory-suite"
              className="text-sm tracking-wide transition-colors text-burgundy/80 hover:text-gold"
            >
              Collection
            </Link>
            <Link
              to="/story"
              className="text-sm tracking-wide transition-colors text-gold hover:text-gold font-medium"
            >
              Our Story
            </Link>
            <a
              href="#footer"
              className="text-sm tracking-wide transition-colors text-burgundy/80 hover:text-gold"
            >
              Contact
            </a>
          </nav>
          <div className="flex items-center gap-4 text-burgundy">
            <button
              aria-label="Search"
              className="flex items-center gap-1.5 text-sm transition-colors hover:text-gold"
            >
              <Search size={16} strokeWidth={1.5} />
              <span className="hidden sm:inline">Search</span>
            </button>
            {hasSession ? (
              <Link
                to="/dashboard"
                className="inline-flex items-center gap-1.5 rounded-full bg-burgundy px-3 py-2 text-sm font-medium text-cream transition-colors hover:bg-burgundy-deep sm:px-4"
                aria-label="My Dashboard"
              >
                <LayoutDashboard size={16} strokeWidth={1.5} />
                <span className="hidden sm:inline">My Suite</span>
              </Link>
            ) : (
              <>
                <Link
                  to="/login"
                  className="text-sm font-medium text-burgundy/80 hover:text-gold transition-colors px-1"
                >
                  Log In
                </Link>
                <Link
                  to="/signup"
                  className="inline-flex items-center gap-1.5 rounded-full bg-burgundy px-3 py-2 text-sm font-medium text-cream transition-colors hover:bg-burgundy-deep sm:px-4"
                  aria-label="Sign Up"
                >
                  <UserPlus size={16} strokeWidth={1.5} />
                  <span className="hidden sm:inline">Sign Up</span>
                </Link>
              </>
            )}
            <button
              onClick={() => setIsOpen(true)}
              aria-label="Cart"
              className="relative rounded-full border border-burgundy/20 p-2 transition-colors hover:border-gold hover:text-gold"
            >
              <ShoppingBag size={16} strokeWidth={1.5} />
              <span className="absolute -right-1 -top-1 flex h-4 w-4 items-center justify-center rounded-full bg-gold text-[10px] font-medium text-burgundy">
                {mounted ? itemCount : 0}
              </span>
            </button>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative h-[80vh] flex items-center justify-center overflow-hidden">
        {/* Background Image */}
        <div className="absolute inset-0">
          <img
            src={heroParfum}
            alt="Amber La Rose bottle on velvet silk"
            className="w-full h-full object-cover brightness-[0.35] scale-105"
          />
        </div>

        {/* Decorative Wave lines */}
        <svg
          aria-hidden
          className="pointer-events-none absolute left-0 right-0 top-0 bottom-0 h-full w-full text-gold/10"
          viewBox="0 0 1440 800"
          fill="none"
        >
          <path d="M-100 200 C 300 400, 500 100, 1540 600" stroke="currentColor" strokeWidth="1" />
          <path d="M-100 300 C 400 500, 600 200, 1540 700" stroke="currentColor" strokeWidth="1" />
        </svg>

        <div className="relative mx-auto max-w-5xl px-6 text-center z-10">
          <motion.span
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="mb-4 inline-flex items-center gap-2 text-xs uppercase tracking-[0.3em] text-gold"
          >
            <span className="h-px w-6 bg-gold" /> The Essence of Presence
          </motion.span>
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="font-display text-5xl italic leading-[1.1] text-cream md:text-7xl lg:text-[5.5rem]"
          >
            Our Story
          </motion.h1>
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 1, delay: 0.4 }}
            className="mt-6 font-sans text-lg md:text-xl text-cream/80 max-w-xl mx-auto font-light tracking-wide"
          >
            Born from a feeling, bottled with intention.
          </motion.p>
        </div>

        <div className="absolute bottom-10 left-1/2 -translate-x-1/2 z-10 animate-bounce">
          <span className="text-xs tracking-[0.2em] text-cream/40 uppercase">Scroll Down</span>
        </div>
      </section>

      {/* Intro section: Born from a feeling */}
      <section className="py-24 bg-background relative">
        <div className="mx-auto max-w-7xl px-6 lg:px-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            {/* Left Narrative Text */}
            <motion.div
              initial={{ opacity: 0, x: -30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, margin: "-100px" }}
              transition={{ duration: 0.8 }}
              className="lg:col-span-7 space-y-8"
            >
              <h2 className="font-display text-3xl md:text-4xl lg:text-5xl italic text-burgundy tracking-tight">
                Amber La Rose wasn’t born from a business idea... <br />
                <span className="text-gold font-sans not-italic text-2xl md:text-3xl font-light block mt-2">
                  It was born from a feeling.
                </span>
              </h2>

              <p className="text-base text-burgundy/80 leading-relaxed font-light">
                A quiet desire to create something that people wouldn’t just wear… but something
                they would remember.
              </p>

              <div className="border-l-2 border-gold/40 pl-6 my-8">
                <Quote className="text-gold/30 mb-2" size={28} />
                <p className="font-display text-xl md:text-2xl italic text-burgundy/90 leading-relaxed font-light">
                  “I’ve always believed fragrance is more than a pleasant smell. It’s the invisible
                  part of you that enters a room before you do… and stays behind after you’ve gone.”
                </p>
              </div>
            </motion.div>

            {/* Right Side Visual */}
            <motion.div
              initial={{ opacity: 0, x: 30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, margin: "-100px" }}
              transition={{ duration: 0.8, delay: 0.1 }}
              className="lg:col-span-5 flex justify-center"
            >
              <div className="relative p-4 w-full max-w-sm">
                <div className="absolute inset-0 bg-gold/5 rounded-3xl -rotate-3" />
                <div className="absolute inset-0 border border-burgundy/10 rounded-3xl rotate-3" />
                <img
                  src={cylindrical}
                  alt="Amber La Rose minimalist cylindrical parfum"
                  className="rounded-2xl shadow-xl w-full object-cover aspect-[4/5] relative z-10 hover:scale-102 transition-transform duration-500"
                />
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* The Core Question parallax overlay */}
      <section className="relative py-32 bg-burgundy-deep overflow-hidden">
        {/* Decorative background image blur */}
        <div className="absolute inset-0 opacity-20">
          <img
            src={blackCap}
            alt="Amber La Rose exquisite bottle cap close-up"
            className="w-full h-full object-cover scale-110 filter blur-sm"
          />
        </div>
        <div className="relative mx-auto max-w-4xl px-6 text-center z-10 space-y-8">
          <Sparkles className="text-gold mx-auto h-8 w-8 opacity-75" />
          <motion.h3
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
            className="font-display text-2xl md:text-4xl lg:text-5xl italic text-cream leading-snug tracking-wide"
          >
            “Why should perfume only smell beautiful, when it can tell your story without saying a
            single word?”
          </motion.h3>
          <motion.div
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 1, delay: 0.3 }}
            className="h-px w-24 bg-gold/50 mx-auto"
          />
          <motion.p
            initial={{ opacity: 0, y: 15 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8, delay: 0.4 }}
            className="text-base md:text-lg text-cream/75 max-w-xl mx-auto font-light leading-relaxed"
          >
            That question became Amber La Rose. Not just a fragrance brand… but a collection of
            emotions bottled with intention.
          </motion.p>
        </div>
      </section>

      {/* The Duality of Name: Amber & La Rose */}
      <section className="py-24 bg-background-light relative">
        <div className="mx-auto max-w-7xl px-6 lg:px-10">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <span className="text-xs uppercase tracking-[0.3em] text-gold block mb-2">
              The Duality
            </span>
            <h2 className="font-display text-3xl md:text-4xl lg:text-5xl italic text-burgundy">
              The name itself reflects everything we stand for.
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-10 lg:gap-16 items-stretch">
            {/* Amber card */}
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
              className="bg-cream/30 border border-gold/10 p-10 rounded-2xl flex flex-col justify-between space-y-6 shadow-sm hover:shadow-md transition-shadow"
            >
              <div>
                <span className="font-display text-4xl italic text-gold block mb-4">Amber</span>
                <p className="text-base text-burgundy/80 font-light leading-relaxed">
                  Amber represents warmth, confidence, depth, and quiet strength. A scent that
                  embraces you and leaves a lasting impression.
                </p>
              </div>
              <div className="h-1.5 w-12 bg-gold/40 rounded-full" />
            </motion.div>

            {/* La Rose card */}
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: 0.15 }}
              className="bg-cream/30 border border-gold/10 p-10 rounded-2xl flex flex-col justify-between space-y-6 shadow-sm hover:shadow-md transition-shadow"
            >
              <div>
                <span className="font-display text-4xl italic text-burgundy block mb-4">
                  La Rose
                </span>
                <p className="text-base text-burgundy/80 font-light leading-relaxed">
                  La Rose brings softness, elegance, grace, and timeless beauty. Gentle, yet
                  unforgettable.
                </p>
              </div>
              <div className="h-1.5 w-12 bg-burgundy/40 rounded-full" />
            </motion.div>
          </div>

          {/* Duality conclusion */}
          <motion.div
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
            className="mt-16 text-center max-w-2xl mx-auto"
          >
            <p className="font-display text-2xl md:text-3xl italic text-burgundy leading-relaxed font-light px-4">
              “Together, they create the perfect balance… <br />
              bold without shouting, soft without disappearing, <br />
              luxurious without trying too hard.”
            </p>
          </motion.div>
        </div>
      </section>

      {/* Image Showcase: Dual bottle design */}
      <section className="py-12 bg-background">
        <div className="mx-auto max-w-5xl px-6">
          <motion.div
            initial={{ opacity: 0, scale: 0.98 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
            className="overflow-hidden rounded-3xl shadow-xl aspect-[16/9] relative"
          >
            <img
              src={crimsonDuo}
              alt="Amber La Rose crimson bottle fragrance duo"
              className="w-full h-full object-cover scale-102 hover:scale-100 transition-transform duration-700"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-burgundy-deep/40 to-transparent" />
          </motion.div>
        </div>
      </section>

      {/* Section: The Art of Memory */}
      <section className="py-24 bg-background relative">
        <div className="mx-auto max-w-7xl px-6 lg:px-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            {/* Visual Column */}
            <motion.div
              initial={{ opacity: 0, x: -30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8 }}
              className="lg:col-span-5 order-2 lg:order-1 flex justify-center"
            >
              <div className="relative p-4 w-full max-w-sm">
                <div className="absolute inset-0 bg-burgundy/5 rounded-3xl rotate-2" />
                <div className="absolute inset-0 border border-gold/15 rounded-3xl -rotate-2" />
                <img
                  src={transparentBottle}
                  alt="Amber La Rose glass bottle"
                  className="rounded-2xl shadow-xl w-full object-cover aspect-[4/5] relative z-10"
                />
              </div>
            </motion.div>

            {/* Text Column */}
            <motion.div
              initial={{ opacity: 0, x: 30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8, delay: 0.1 }}
              className="lg:col-span-7 order-1 lg:order-2 space-y-8"
            >
              <span className="text-xs uppercase tracking-[0.3em] text-gold">
                The Art of Memory
              </span>
              <h2 className="font-display text-3xl md:text-4xl lg:text-5xl italic text-burgundy tracking-tight">
                Blended with patience, care, and purpose.
              </h2>
              <p className="text-base text-burgundy/80 font-light leading-relaxed">
                Not simply to smell good… <br />
                But to become part of your memories.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 pt-4">
                <div className="space-y-2 border-t border-gold/10 pt-4">
                  <div className="flex items-center gap-1.5 text-gold text-xs uppercase tracking-wider">
                    <Heart size={14} /> The Hug
                  </div>
                  <p className="text-sm text-burgundy/70 font-light">
                    The scent someone remembers after a warm embrace.
                  </p>
                </div>

                <div className="space-y-2 border-t border-gold/10 pt-4">
                  <div className="flex items-center gap-1.5 text-gold text-xs uppercase tracking-wider">
                    <Sparkles size={14} /> The Presence
                  </div>
                  <p className="text-sm text-burgundy/70 font-light">
                    The fragrance that turns heads and commands attention as you walk by.
                  </p>
                </div>

                <div className="space-y-2 border-t border-gold/10 pt-4">
                  <div className="flex items-center gap-1.5 text-gold text-xs uppercase tracking-wider">
                    <Quote size={14} /> The Curiosity
                  </div>
                  <p className="text-sm text-burgundy/70 font-light">
                    The perfume that makes someone stop and ask, “Who is that? What are you
                    wearing?”
                  </p>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Section: Beyond Gender & Pure Presence */}
      <section className="relative py-28 bg-burgundy text-cream overflow-hidden">
        {/* Background wave lines */}
        <svg
          aria-hidden
          className="pointer-events-none absolute left-0 bottom-0 h-[60%] w-[500px] text-gold/5"
          viewBox="0 0 500 500"
          fill="none"
        >
          <path d="M0 100 C 150 300, -20 400, 500 500" stroke="currentColor" strokeWidth="1" />
        </svg>

        <div className="relative mx-auto max-w-4xl px-6 text-center z-10 space-y-8">
          <motion.span
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            className="text-xs uppercase tracking-[0.3em] text-gold"
          >
            Universal Presence
          </motion.span>
          <motion.h3
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
            className="font-display text-2xl md:text-4xl italic text-cream leading-relaxed max-w-3xl mx-auto font-light"
          >
            “Amber La Rose was never created for men alone. Or women alone. It was created for
            people who understand that confidence isn’t about being the loudest person in the room.”
          </motion.h3>
          <motion.p
            initial={{ opacity: 0, y: 15 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="text-gold font-sans text-xl font-light tracking-wide uppercase"
          >
            Sometimes, the strongest presence is the one that says nothing at all.
          </motion.p>
        </div>
      </section>

      {/* Image Showcase: Duo Bottles in Soft Focus */}
      <section className="py-16 bg-background">
        <div className="mx-auto max-w-4xl px-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8 }}
            >
              <img
                src={aboutDuo}
                alt="Amber La Rose duo of exquisite luxury bottles"
                className="rounded-3xl shadow-lg w-full aspect-[4/5] object-cover hover:scale-102 transition-transform duration-500"
              />
            </motion.div>
            <div className="space-y-6 px-4">
              <span className="text-xs uppercase tracking-[0.3em] text-gold">The Promise</span>
              <p className="font-display text-2xl md:text-3xl italic text-burgundy leading-relaxed">
                When you wear Amber La Rose, you don’t just wear perfume.
              </p>
              <ul className="space-y-4 font-sans text-base text-burgundy/80 font-light pl-2 border-l border-gold/30">
                <li className="flex items-center gap-2">
                  <span className="h-1 w-1 bg-gold rounded-full" /> You wear confidence.
                </li>
                <li className="flex items-center gap-2">
                  <span className="h-1 w-1 bg-gold rounded-full" /> You wear elegance.
                </li>
                <li className="flex items-center gap-2">
                  <span className="h-1 w-1 bg-gold rounded-full" /> You wear a feeling.
                </li>
                <li className="flex items-center gap-2">
                  <span className="h-1 w-1 bg-gold rounded-full" /> You wear a memory waiting to be
                  made.
                </li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Majestic Closing Section */}
      <section className="py-24 bg-cream/10 border-t border-burgundy/5 text-center relative overflow-hidden">
        <div className="mx-auto max-w-3xl px-6 relative z-10 space-y-8">
          <motion.div
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            className="text-gold/50 text-5xl font-display italic font-light"
          >
            Amber La Rose
          </motion.div>

          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
            className="font-display text-3xl md:text-5xl italic text-burgundy leading-snug tracking-wide"
          >
            “Because long after your words are forgotten… <br />
            people will remember how your presence made them feel.”
          </motion.h2>

          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 1, delay: 0.4 }}
            className="pt-6"
          >
            <div className="font-sans text-xs uppercase tracking-[0.4em] text-gold">
              Amber La Rose
            </div>
            <div className="font-display text-2xl italic text-burgundy mt-2">
              A Drop Of Confidence
            </div>
          </motion.div>

          <div className="pt-8">
            <Link to="/" hash="olfactory-suite">
              <motion.button
                whileHover={{ y: -2, scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
                className="inline-flex items-center gap-2 rounded-full bg-burgundy px-8 py-3.5 text-sm font-medium text-cream transition-colors hover:bg-burgundy-deep"
              >
                Explore The Collection <ArrowRight size={16} />
              </motion.button>
            </Link>
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer id="footer" className="bg-burgundy-deep text-cream/80">
        <div className="mx-auto grid max-w-7xl grid-cols-1 gap-10 px-6 py-16 md:grid-cols-4 lg:px-10">
          <div className="md:col-span-2">
            <div className="flex items-center gap-2">
              <img
                src={logo}
                alt="Amber La Rose logo"
                width={36}
                height={36}
                className="h-9 w-9 rounded-full object-cover"
              />
              <span className="font-display text-xl leading-none tracking-tight text-gold">
                Amber La Rose
              </span>
            </div>
            <p className="mt-4 max-w-xs text-sm text-cream/60">
              Handcrafted in small batches. A drop of confidence in every bottle.
            </p>
            <p className="mt-2 max-w-xs text-xs text-cream/50">
              For more information contact customer care:{" "}
              <a href="tel:08164879361" className="text-gold hover:underline">
                08164879361
              </a>
            </p>
            <div className="mt-6 flex gap-3">
              <a
                href="https://www.instagram.com/_amberlarose?utm_source=ig_web_button_share_sheet&igsh=ZDNlZDc0MzIxNw=="
                target="_blank"
                rel="noreferrer"
                className="rounded-full border border-cream/20 p-2 transition-colors hover:border-gold hover:text-gold"
                aria-label="Instagram"
              >
                <Instagram size={16} />
              </a>
              <a
                href="https://www.tiktok.com/@_amberlarose?_r=1&_t=ZS-983Bih3thmn"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="TikTok"
                className="rounded-full border border-cream/20 p-2 transition-colors hover:border-gold hover:text-gold"
              >
                <svg
                  viewBox="0 0 24 24"
                  width="16"
                  height="16"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  fill="none"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M9 12a4 4 0 1 0 4 4V4a5 5 0 0 0 5 5" />
                </svg>
              </a>
              <a
                href="https://wa.me/2347055618615"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="WhatsApp"
                className="rounded-full border border-cream/20 p-2 transition-colors hover:border-gold hover:text-gold"
              >
                <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor">
                  <path d="M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946C.06 5.348 5.397.01 12.008.01c3.202.001 6.212 1.246 8.477 3.514 2.266 2.268 3.507 5.28 3.505 8.484-.004 6.657-5.34 11.997-11.953 11.997-2.005-.001-3.973-.502-5.724-1.457L0 24zm6.59-4.846c1.62.962 3.21 1.454 4.844 1.455 5.4 0 9.792-4.39 9.795-9.794.002-2.618-1.01-5.08-2.85-6.924C16.596 2.046 14.132 1.025 11.517 1.025 6.12 1.025 1.73 5.414 1.728 10.812c-.001 1.737.457 3.432 1.327 4.933l-.434 1.583 1.646-.432-.619-.344zm11.066-6.316c-.302-.15-.178-.088-1.347-.674-.242-.12-.418-.18-.596.088-.178.27-.69.882-.843 1.058-.154.177-.307.2-.61.05-.3-.15-1.272-.469-2.422-1.496-.895-.798-1.5-1.784-1.675-2.086-.176-.302-.018-.465.132-.614.135-.134.3-.35.45-.525.152-.175.203-.3.305-.5.101-.2.05-.375-.025-.525-.075-.15-.596-1.442-.817-1.97-.215-.518-.432-.447-.596-.456-.153-.008-.33-.01-.508-.01s-.467.067-.71.33c-.244.263-.93.91-.93 2.22s.953 2.57 1.085 2.75c.133.18 1.877 2.864 4.547 4.014.635.273 1.13.437 1.517.56.638.203 1.22.175 1.678.107.512-.077 1.573-.642 1.795-1.263.22-.622.22-1.157.155-1.262-.064-.105-.24-.15-.542-.3z" />
                </svg>
              </a>
            </div>
          </div>
          <div>
            <div className="mb-4 text-xs uppercase tracking-wider text-gold">House</div>
            <ul className="space-y-2 text-sm">
              <li>
                <Link to="/story" className="hover:text-gold">
                  Our Story
                </Link>
              </li>
              <li>
                <a href="#" className="hover:text-gold">
                  Journal
                </a>
              </li>
              <li>
                <a href="#footer" className="hover:text-gold">
                  Contact
                </a>
              </li>
            </ul>
          </div>
          <div>
            <div className="mb-4 text-xs uppercase tracking-wider text-gold">Legal</div>
            <ul className="space-y-2 text-sm">
              <li>
                <a href="#" className="hover:text-gold">
                  Privacy Policy
                </a>
              </li>
              <li>
                <a href="#" className="hover:text-gold">
                  Terms of Service
                </a>
              </li>
              <li>
                <a href="#" className="hover:text-gold">
                  Refund Policy
                </a>
              </li>
            </ul>
          </div>
        </div>
        <div className="mx-auto max-w-7xl border-t border-cream/10 px-6 py-6 text-center text-xs text-cream/40 lg:px-10">
          &copy; {new Date().getFullYear()} Amber La Rose. All rights reserved.
        </div>
      </footer>

      {/* Cart Drawer and Sidebar if needed */}
      <CartDrawer />
    </div>
  );
}
