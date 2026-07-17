
import { createFileRoute, Link } from "@tanstack/react-router";
import { motion, AnimatePresence } from "motion/react";
import {
  Search,
  ShoppingBag,
  ArrowRight,
  ArrowUpRight,
  ArrowUp,
  Star,
  Sparkles,
  Award,
  Instagram,
  UserPlus,
  X,
  LogIn,
  LayoutDashboard,
  ChevronLeft,
  ChevronRight,
  Quote,
  Plus,
  Minus,
} from "lucide-react";
import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useCart } from "@/hooks/useCart";
import CartDrawer from "@/components/CartDrawer";
import FragranceNotesGrid from "@/components/FragranceNotesGrid";
import { toast } from "sonner";
import logo from "@/assets/images/amber-la-rose-logo.jpg";
import heroBackground from "@/assets/images/hero-background.jpg";
import aboutDuo from "@/assets/images/amber_la_rose_duo_1784124696450.jpg";
import bloomImg from "@/assets/images/bloom.jpg";
import darkAuraImg from "@/assets/images/dark-aura.jpg";
import sweetObsessionImg from "@/assets/images/sweet-obsession.jpg";
import alphaEliteImg from "@/assets/images/alpha-elite.jpg";
import silverMountainImg from "@/assets/images/silver-mountain.jpg";
import yslLibreImg from "@/assets/images/ysl-libre.jpg";
import azzaroWantedImg from "@/assets/images/azzaro-wanted.jpg";
import purityImg from "@/assets/images/purity_amber_la_rose_1784241070259.jpg";
import oudMaracujaImg from "@/assets/images/oud-maracuja.jpg";
import midnightImg from "@/assets/images/midnight.jpg";

export const Route = createFileRoute("/")({
  component: Index,
});

const navLinks = ["Home", "Collection", "Story", "Journal", "Contact"];

const timelessCollection = [
  { name: "Bloom", tag: "Floral · Radiant", img: bloomImg },
  { name: "Sweet Obsession", tag: "Sweet · Feminine", img: sweetObsessionImg },
  { name: "Alpha Elite", tag: "Woody · Powerful", img: alphaEliteImg },
  { name: "Dark Aura", tag: "Smoky · Bold", img: darkAuraImg },
  {
    name: "Midnight",
    tag: "Mysterious · Magnetic",
    img: midnightImg,
    sizes: [
      { size: "6ml (Oil)", price: "₦3,500" },
      { size: "30ml", price: "₦9,500" },
      { size: "50ml", price: "₦14,000" },
    ],
  },
];

const timelessSizes = [
  { size: "10ml", price: "₦4,500" },
  { size: "30ml", price: "₦9,500" },
  { size: "50ml", price: "₦14,000" },
];

const designerSizes = [
  { size: "30ml", price: "₦11,000" },
  { size: "50ml", price: "₦16,000" },
];

const designerCollection = [
  {
    name: "Silver Mountain",
    tag: "Fresh · Crisp",
    price: "₦11,000 - ₦16,000",
    img: silverMountainImg,
  },
  {
    name: "YSL Libre",
    tag: "Floral · Vanilla",
    price: "₦11,000 - ₦16,000",
    img: yslLibreImg,
  },
  {
    name: "Azzaro Wanted",
    tag: "Spicy · Warm",
    price: "₦11,000 - ₦16,000",
    img: azzaroWantedImg,
  },
  {
    name: "Oud Maracuja",
    tag: "Exotic · Woody",
    price: "₦11,000 - ₦16,000",
    img: oudMaracujaImg,
  },
];

const reasons = [
  {
    i: Sparkles,
    n: "01",
    t: "Artisan Blending",
    d: "Hand-blended in micro batches so every drop keeps its character.",
  },
  {
    i: Award,
    n: "02",
    t: "Quiet Longevity",
    d: "Formulated to bloom slowly and linger through the day.",
  },
  {
    i: Star,
    n: "03",
    t: "Limited Editions",
    d: "Small seasonal releases that never repeat the same way twice.",
  },
];

const testimonials = [
  {
    quote:
      "“Sweet Obsession is absolutely captivating — the sweet, irresistible blend perfect for date nights.”",
    name: "Sophia L.",
    role: "Founder, Argile & Co.",
    initials: "SL",
    scent: "Sweet Obsession",
  },
  {
    quote:
      "“Alpha Elite commands respect. The woodsy, powerful oud and saffron notes build an unshakeable confidence that lasts the entire day.”",
    name: "Marcus K.",
    role: "Creative Director, Vélour Studio",
    initials: "MK",
    scent: "Alpha Elite",
  },
  {
    quote:
      "“There's an enchanting, smoky depth to Dark Aura. It's mysterious, bold, and leaves an unforgettable, elegant trail wherever I go.”",
    name: "Elena R.",
    role: "Editor-in-Chief, Sillage Mag",
    initials: "ER",
    scent: "Dark Aura",
  },
  {
    quote:
      "“Silver Mountain is pure alpine freshness. The crisp metallic edge paired with green tea notes makes me feel incredibly refreshed and focused.”",
    name: "Damilola A.",
    role: "Architect",
    initials: "DA",
    scent: "Silver Mountain",
  },
  {
    quote:
      "“This interpretation of YSL Libre is flawless. The lavender and orange blossom notes are balanced beautifully with a lingering warm vanilla base.”",
    name: "Zainab O.",
    role: "Visual Artist",
    initials: "ZO",
    scent: "YSL Libre",
  },
  {
    quote:
      "“Azzaro Wanted is spicy, woody, and wonderfully rebellious. It's my absolute go-to for evening events where I want to make a lasting impression.”",
    name: "Chinedu U.",
    role: "Tech Consultant",
    initials: "CU",
    scent: "Azzaro Wanted",
  },
];

const faqItems = [
  {
    category: "Shipping & Delivery",
    questions: [
      {
        q: "When will my order ship and how long does delivery take?",
        a: "Orders are handcrafted in small batches and processed within 1-3 business days. Domestic shipping within Nigeria typically takes 3-5 business days, while international deliveries to selected countries range between 7-14 business days depending on customs clearance.",
      },
      {
        q: "Do you ship worldwide?",
        a: "Yes, Amber La Rose ships internationally. Shipping costs, courier options (such as DHL), and exact delivery timelines are automatically calculated at checkout based on your destination address.",
      },
      {
        q: "How can I track my shipment?",
        a: "Once your handcrafted bottle is dispatched, you will receive an automated confirmation email and SMS containing a tracking link so you can monitor your order's journey in real time.",
      },
    ],
  },
  {
    category: "Fragrance & Longevity",
    questions: [
      {
        q: "How long do Amber La Rose fragrances last on the skin?",
        a: "Our fragrances are formulated with premium fragrance oils at high concentrations (Extrait de Parfum and Eau de Parfum), offering exceptional performance. On average, you can expect 8 to 12+ hours of scent longevity. Deeper, richer ambers and woods like 'Dark Aura' or 'Alpha Elite' may linger even longer.",
      },
      {
        q: "How can I maximize the longevity of my perfume?",
        a: "Apply your fragrance directly to clean, well-moisturized skin on pulse points—such as your wrists, behind the ears, and inner elbows. Avoid rubbing your wrists together after spraying, as this can break down the delicate top-note molecules prematurely.",
      },
      {
        q: "Are your fragrance oils safe for sensitive skin?",
        a: "Yes, our blends are dermatologically conscious and made from clean, cruelty-free, and skin-friendly premium aroma compounds and natural oils. However, we always recommend performing a 24-hour patch test on a small area of your inner arm if you have specific allergies.",
      },
    ],
  },
];

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.12,
      delayChildren: 0.05,
    },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 30 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      type: "spring",
      stiffness: 70,
      damping: 15,
    },
  },
};

const leftSlideVariants = {
  hidden: { opacity: 0, x: -50 },
  visible: {
    opacity: 1,
    x: 0,
    transition: {
      type: "spring",
      stiffness: 60,
      damping: 14,
    },
  },
};

const rightSlideVariants = {
  hidden: { opacity: 0, x: 50 },
  visible: {
    opacity: 1,
    x: 0,
    transition: {
      type: "spring",
      stiffness: 60,
      damping: 14,
    },
  },
};

function Index() {
  const { itemCount, setIsOpen, addItem } = useCart();
  const [mounted, setMounted] = useState(false);
  const [openScent, setOpenScent] = useState<string | null>(null);

  useEffect(() => {
    setMounted(true);
  }, []);
  const [hasSession, setHasSession] = useState(false);
  const [showBackToTop, setShowBackToTop] = useState(false);
  const [activeTestimonial, setActiveTestimonial] = useState(0);
  const [isTestimonialHovered, setIsTestimonialHovered] = useState(false);
  const [activeFaqTab, setActiveFaqTab] = useState(0);
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);

  useEffect(() => {
    if (isTestimonialHovered) return;
    const timer = setInterval(() => {
      setActiveTestimonial((prev) => (prev + 1) % testimonials.length);
    }, 6000);
    return () => clearInterval(timer);
  }, [isTestimonialHovered]);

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

  useEffect(() => {
    const handleScroll = () => {
      // Show when user has scrolled past the hero section (approx 600px)
      if (window.scrollY > 600) {
        setShowBackToTop(true);
      } else {
        setShowBackToTop(false);
      }
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const scrollToTop = () => {
    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  const activeScent =
    timelessCollection.find((s) => s.name === openScent) ??
    designerCollection.find((s) => s.name === openScent) ??
    null;

  const isDesigner = designerCollection.some((s) => s.name === openScent);
  const activeSizes =
    activeScent && "sizes" in activeScent
      ? (activeScent as { sizes: { size: string; price: string }[] }).sizes
      : isDesigner
        ? designerSizes
        : timelessSizes;
  return (
    <div className="min-h-screen bg-background text-foreground relative">
      {/* Hero background image spanning from top to bottom of hero section */}
      <div className="absolute top-0 left-0 right-0 h-[850px] lg:h-[920px] z-0 overflow-hidden">
        <img
          src={heroBackground}
          alt=""
          className="h-full w-full object-cover object-right lg:object-center opacity-85"
        />
        {/* Soft overlay gradient to blend with background cream */}
        <div className="absolute inset-0 bg-gradient-to-b from-white/20 via-transparent to-background" />
      </div>

      {/* Nav */}
      <header className="sticky top-0 z-40 border-b border-burgundy/10 bg-background/45 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4 lg:px-10">
          <Link to="/" className="flex items-center gap-2">
            <img
              src={logo}
              alt="Amber La Rose logo"
              width={36}
              height={36}
              className="h-9 w-9 rounded-full object-cover"
            />
            <span className="font-display text-xl font-bold leading-none tracking-tight text-burgundy drop-shadow-[0_1px_1px_rgba(255,255,255,0.5)]">
              Amber La Rose
            </span>
          </Link>
          <nav className="hidden items-center gap-8 md:flex">
            <Link
              to="/"
              className="text-sm font-bold tracking-wide transition-colors text-gold hover:text-gold"
            >
              Home
            </Link>
            <a
              href="#olfactory-suite"
              className="text-sm font-bold tracking-wide transition-colors text-burgundy hover:text-gold"
            >
              Collection
            </a>
            <Link
              to="/story"
              className="text-sm font-bold tracking-wide transition-colors text-burgundy hover:text-gold"
            >
              Our Story
            </Link>
            <a
              href="#"
              className="text-sm font-bold tracking-wide transition-colors text-burgundy hover:text-gold"
            >
              Journal
            </a>
            <a
              href="#footer"
              className="text-sm font-bold tracking-wide transition-colors text-burgundy hover:text-gold"
            >
              Contact
            </a>
          </nav>
          <div className="flex items-center gap-4 text-burgundy">
            <button
              aria-label="Search"
              className="flex items-center gap-1.5 text-sm font-bold transition-colors hover:text-gold"
            >
              <Search size={16} strokeWidth={1.5} />
              <span className="hidden sm:inline">Search</span>
            </button>
            {hasSession ? (
              <Link
                to="/dashboard"
                className="inline-flex items-center gap-1.5 rounded-full bg-burgundy px-3 py-2 text-sm font-bold text-cream transition-colors hover:bg-burgundy-deep sm:px-4"
                aria-label="My Dashboard"
              >
                <LayoutDashboard size={16} strokeWidth={1.5} />
                <span className="hidden sm:inline">My Suite</span>
              </Link>
            ) : (
              <>
                <Link
                  to="/login"
                  className="text-sm font-bold text-burgundy hover:text-gold transition-colors px-1"
                >
                  Log In
                </Link>
                <Link
                  to="/signup"
                  className="inline-flex items-center gap-1.5 rounded-full bg-burgundy px-3 py-2 text-sm font-bold text-cream transition-colors hover:bg-burgundy-deep sm:px-4"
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

      <main>
        {/* HERO */}
        <section className="relative z-10 overflow-hidden">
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
            <motion.div
              initial={{ opacity: 0, x: -30 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
              className="lg:col-span-6"
            >
              <span className="mb-6 inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.3em] text-gold drop-shadow-[0_1px_2px_rgba(0,0,0,0.15)]">
                <span className="h-px w-8 bg-gold" /> New Season 2026
              </span>
              <h1 className="font-display text-6xl font-bold italic leading-[0.95] text-burgundy md:text-7xl lg:text-[5.5rem] drop-shadow-[0_2px_4px_rgba(255,255,255,0.7)]">
                A Drop <br />
                <span className="text-gold font-bold">of</span> confidence...
              </h1>
              <p className="mt-8 max-w-md text-base font-semibold leading-relaxed text-burgundy drop-shadow-[0_1px_3px_rgba(255,255,255,0.9)]">
                Indulge in a fragrance crafted to transcend time — a drop of elegance, mystery and
                allure, designed for those who wear confidence as a signature.
              </p>

              <div className="mt-10 flex flex-wrap items-center gap-4">
                <motion.a
                  href="#olfactory-suite"
                  whileHover={{ y: -2, scale: 1.03 }}
                  whileTap={{ scale: 0.97 }}
                  className="group inline-flex items-center gap-2 rounded-full bg-gold px-7 py-3.5 text-sm font-medium text-burgundy transition-all hover:bg-burgundy hover:text-cream"
                >
                  Shop Now
                  <ArrowRight
                    size={16}
                    className="transition-transform group-hover:translate-x-1"
                  />
                </motion.a>
                <Link to="/story">
                  <motion.button
                    whileHover={{ y: -2, scale: 1.03 }}
                    whileTap={{ scale: 0.97 }}
                    className="inline-flex items-center gap-2 rounded-full bg-burgundy px-7 py-3.5 text-sm font-medium text-cream transition-all hover:bg-burgundy-deep"
                  >
                    View Details
                  </motion.button>
                </Link>
              </div>

              <div className="mt-12 max-w-xs border-l border-gold/40 pl-5">
                <p className="font-display text-lg font-bold text-burgundy drop-shadow-[0_1px_2px_rgba(255,255,255,0.8)]">Our Craft</p>
                <p className="mt-1 text-sm font-semibold text-burgundy drop-shadow-[0_1px_2px_rgba(255,255,255,0.8)]">
                  Harnessing the power of natural ingredients to reveal the shape of your
                  personality.
                </p>
                <a
                  href="#"
                  className="mt-3 inline-flex items-center gap-1 text-xs font-semibold uppercase tracking-wider text-gold hover:underline drop-shadow-[0_1px_2px_rgba(255,255,255,0.5)]"
                >
                  Explore More <ArrowUpRight size={14} />
                </a>
              </div>
            </motion.div>

            {/* Hero image space (empty to let background show through) */}
            <div className="hidden lg:block lg:col-span-6 h-[400px] lg:h-[500px]" />
          </div>
        </section>

        {/* ABOUT */}
        <section className="mx-auto max-w-7xl px-6 py-24 lg:px-10 overflow-hidden">
          <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-2">
            <motion.div
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, margin: "-100px" }}
              variants={leftSlideVariants}
              className="relative"
            >
              <motion.img
                animate={{ y: [0, -8, 0] }}
                transition={{ repeat: Infinity, duration: 6, ease: "easeInOut" }}
                src={aboutDuo}
                alt="Amber La Rose Midnight and Sweet Obsession bottle duo on silk"
                width={1200}
                height={1000}
                loading="lazy"
                referrerPolicy="no-referrer"
                className="w-full rounded-md object-cover shadow-[0_20px_50px_-20px_rgba(97,12,29,0.3)]"
              />
              <svg
                aria-hidden
                className="absolute -right-4 top-1/3 h-16 w-16 text-gold/60"
                viewBox="0 0 60 60"
                fill="none"
              >
                <path
                  d="M5 55 C 20 30, 40 45, 55 5"
                  stroke="currentColor"
                  strokeWidth="1"
                  strokeDasharray="1 4"
                />
              </svg>
            </motion.div>

            <motion.div
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, margin: "-100px" }}
              variants={rightSlideVariants}
            >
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
              <Link to="/story">
                <motion.button
                  whileHover={{ y: -2, scale: 1.03 }}
                  whileTap={{ scale: 0.97 }}
                  className="mt-8 inline-flex items-center gap-2 rounded-full bg-burgundy px-7 py-3.5 text-sm font-medium text-cream transition-colors hover:bg-burgundy-deep"
                >
                  Learn More <ArrowRight size={16} />
                </motion.button>
              </Link>
            </motion.div>
          </div>
        </section>

        {/* FEATURED COLLECTION */}
        <section id="olfactory-suite" className="bg-cream/60 py-24 overflow-hidden">
          <div className="mx-auto max-w-7xl px-6 lg:px-10">
            <div className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-end">
              <motion.div
                initial={{ opacity: 0, x: -30 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
              >
                <span className="text-xs uppercase tracking-[0.3em] text-gold">
                  Featured Collection
                </span>
              </motion.div>
              <motion.a
                initial={{ opacity: 0, x: 30 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
                href="#"
                className="inline-flex items-center gap-2 border-b border-gold pb-1 text-sm font-medium uppercase tracking-wider text-burgundy hover:text-gold"
              >
                View all <ArrowRight size={14} />
              </motion.a>
            </div>

            {/* Timeless Collection */}
            <div className="mt-14">
              <motion.h3
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
                className="mb-8 font-display text-2xl italic text-burgundy"
              >
                Timeless Collection
              </motion.h3>
              <motion.div
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true, margin: "-100px" }}
                variants={containerVariants}
                className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
              >
                {timelessCollection.map((p) => (
                  <motion.article
                    key={p.name}
                    variants={itemVariants}
                    whileHover={{ y: -8, scale: 1.01 }}
                    className="group flex flex-col overflow-hidden rounded-md border border-burgundy/10 bg-background transition-all hover:border-gold hover:shadow-xl"
                  >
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
                      <p className="mt-1 text-xs uppercase tracking-wider text-burgundy/50">
                        {p.tag}
                      </p>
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
                  </motion.article>
                ))}
              </motion.div>
            </div>

            <AnimatePresence>
              {activeScent && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.4, ease: "easeInOut" }}
                  className="fixed inset-0 z-50 flex items-center justify-center bg-burgundy/60 px-4 backdrop-blur-sm"
                  onClick={() => setOpenScent(null)}
                  role="dialog"
                  aria-modal="true"
                >
                  <motion.div
                    initial={{ scale: 0.95, y: 15, opacity: 0 }}
                    animate={{ scale: 1, y: 0, opacity: 1 }}
                    exit={{ scale: 0.95, y: 15, opacity: 0 }}
                    transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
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
                      <motion.img
                        initial={{ scale: 0.9, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        transition={{ delay: 0.1, duration: 0.4 }}
                        src={activeScent.img}
                        alt={activeScent.name}
                        className="h-20 w-20 rounded-md object-cover"
                      />
                      <div>
                        <motion.h4
                          initial={{ x: -10, opacity: 0 }}
                          animate={{ x: 0, opacity: 1 }}
                          transition={{ delay: 0.12, duration: 0.4 }}
                          className="font-display text-2xl italic text-burgundy"
                        >
                          {activeScent.name}
                        </motion.h4>
                        <motion.p
                          initial={{ x: -10, opacity: 0 }}
                          animate={{ x: 0, opacity: 1 }}
                          transition={{ delay: 0.15, duration: 0.4 }}
                          className="text-xs uppercase tracking-wider text-burgundy/50"
                        >
                          {activeScent.tag}
                        </motion.p>
                      </div>
                    </div>
                    <motion.p
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ delay: 0.2, duration: 0.3 }}
                      className="mt-6 text-xs uppercase tracking-[0.3em] text-gold"
                    >
                      Select size
                    </motion.p>
                    <div className="mt-4 space-y-3">
                      {activeSizes.map((s, index) => (
                        <motion.div
                          key={s.size}
                          initial={{ y: 10, opacity: 0 }}
                          animate={{ y: 0, opacity: 1 }}
                          transition={{
                            delay: 0.25 + index * 0.08,
                            duration: 0.4,
                            ease: "easeOut",
                          }}
                          className="flex items-center justify-between rounded-md border border-burgundy/15 bg-cream/40 px-5 py-4 transition-colors hover:border-gold"
                        >
                          <div>
                            <p className="font-display text-lg text-burgundy">{s.size}</p>
                            <p className="text-xs uppercase tracking-wider text-burgundy/60">
                              Eau de Parfum
                            </p>
                          </div>
                          <div className="flex items-center gap-4">
                            <span className="font-display text-lg text-burgundy">{s.price}</span>
                            <button
                              type="button"
                              onClick={() => {
                                if (activeScent) {
                                  addItem(activeScent.name, s.size, s.price, activeScent.img);
                                  setOpenScent(null);
                                  toast.success("Added to Cart Selection", {
                                    description: `${activeScent.name} (${s.size}) has been loaded into your Selection Suite.`,
                                  });
                                }
                              }}
                              className="rounded-full bg-burgundy px-4 py-2 text-xs font-medium uppercase tracking-wider text-cream hover:bg-gold hover:text-burgundy"
                            >
                              Add to Cart
                            </button>
                          </div>
                        </motion.div>
                      ))}
                    </div>
                  </motion.div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Designer Collection */}
            <div className="mt-20">
              <motion.h3
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
                className="mb-8 font-display text-2xl italic text-burgundy"
              >
                Designer Collection
              </motion.h3>
              <motion.div
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true, margin: "-100px" }}
                variants={containerVariants}
                className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
              >
                {designerCollection.map((p) => (
                  <motion.article
                    key={p.name}
                    variants={itemVariants}
                    whileHover={{ y: -8, scale: 1.01 }}
                    className="group flex flex-col overflow-hidden rounded-md border border-burgundy/10 bg-background transition-all hover:border-gold hover:shadow-xl"
                  >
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
                      <p className="mt-1 text-xs uppercase tracking-wider text-burgundy/50">
                        {p.tag}
                      </p>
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
                  </motion.article>
                ))}
              </motion.div>
            </div>
          </div>
        </section>

        {/* OLFACTORY SUITE SCENT NOTES GRID */}
        <FragranceNotesGrid />

        {/* WHY CHOOSE US */}
        <section className="mx-auto max-w-7xl px-6 py-24 lg:px-10 overflow-hidden">
          <div className="grid grid-cols-1 gap-14 lg:grid-cols-12">
            <motion.div
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, margin: "-100px" }}
              variants={leftSlideVariants}
              className="lg:col-span-4"
            >
              <span className="text-xs uppercase tracking-[0.3em] text-gold">Why Choose Us</span>
              <h2 className="mt-3 font-display text-4xl italic leading-tight text-burgundy md:text-5xl">
                Luxury, redefined for the exceptional.
              </h2>
              <p className="mt-6 max-w-sm text-burgundy/70">
                Four commitments we make with every bottle we pour — from source to spray.
              </p>
            </motion.div>
            <motion.div
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, margin: "-100px" }}
              variants={containerVariants}
              className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:col-span-8"
            >
              {reasons.map(({ i: Icon, n, t, d }) => (
                <motion.div
                  key={t}
                  variants={itemVariants}
                  whileHover={{ y: -6, scale: 1.02 }}
                  className="group rounded-md border border-burgundy/10 bg-cream/50 p-6 transition-all hover:border-gold hover:bg-cream"
                >
                  <div className="flex items-start justify-between">
                    <div className="rounded-full bg-burgundy p-3 text-gold">
                      <Icon size={20} strokeWidth={1.5} />
                    </div>
                    <span className="font-display text-3xl italic text-gold/70">{n}</span>
                  </div>
                  <h3 className="mt-6 font-display text-2xl italic text-burgundy">{t}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-burgundy/70">{d}</p>
                </motion.div>
              ))}
            </motion.div>
          </div>
        </section>

        {/* TESTIMONIAL */}
        <section
          className="bg-cream py-24 overflow-hidden"
          onMouseEnter={() => setIsTestimonialHovered(true)}
          onMouseLeave={() => setIsTestimonialHovered(false)}
        >
          <div className="mx-auto max-w-4xl px-6 lg:px-10 relative">
            <div className="flex flex-col items-center text-center">
              {/* Header/Quote Icon */}
              <div className="mb-6 rounded-full bg-burgundy/5 p-4 text-burgundy/40">
                <Quote size={32} strokeWidth={1} className="transform -scale-x-100" />
              </div>

              {/* Slider Content Wrapper */}
              <div className="min-h-[260px] sm:min-h-[220px] md:min-h-[180px] w-full flex flex-col items-center justify-center relative">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={activeTestimonial}
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    transition={{ duration: 0.4, ease: "easeInOut" }}
                    className="w-full flex flex-col items-center"
                  >
                    {/* Fragrance Reviewed Badge */}
                    <span className="inline-block rounded-full bg-burgundy/10 px-3.5 py-1 text-xs font-semibold uppercase tracking-widest text-burgundy mb-6">
                      Review: {testimonials[activeTestimonial].scent}
                    </span>

                    <blockquote className="font-display text-2xl md:text-3xl italic leading-relaxed text-burgundy max-w-3xl">
                      {testimonials[activeTestimonial].quote}
                    </blockquote>

                    <div className="mt-8 flex items-center justify-center gap-4">
                      <div className="flex h-14 w-14 items-center justify-center rounded-full bg-burgundy font-display text-lg font-medium text-cream shadow-md">
                        {testimonials[activeTestimonial].initials}
                      </div>
                      <div className="text-left">
                        <p className="font-display text-lg font-medium text-burgundy">
                          {testimonials[activeTestimonial].name}
                        </p>
                        <p className="text-sm text-burgundy/60">
                          {testimonials[activeTestimonial].role}
                        </p>
                      </div>
                    </div>
                  </motion.div>
                </AnimatePresence>
              </div>

              {/* Slider Controls */}
              <div className="mt-10 flex items-center justify-center gap-6">
                {/* Left Arrow */}
                <button
                  type="button"
                  onClick={() => {
                    setActiveTestimonial(
                      (prev) => (prev - 1 + testimonials.length) % testimonials.length,
                    );
                  }}
                  aria-label="Previous Review"
                  className="rounded-full border border-burgundy/20 p-2 text-burgundy hover:bg-burgundy hover:text-cream transition-all duration-300 hover:scale-110 active:scale-95"
                >
                  <ChevronLeft size={20} />
                </button>

                {/* Pagination Dots */}
                <div className="flex gap-2">
                  {testimonials.map((_, index) => (
                    <button
                      key={index}
                      type="button"
                      onClick={() => setActiveTestimonial(index)}
                      aria-label={`Go to slide ${index + 1}`}
                      className={`h-2 rounded-full transition-all duration-500 ${activeTestimonial === index ? "w-6 bg-burgundy" : "w-2 bg-burgundy/20"
                        }`}
                    />
                  ))}
                </div>

                {/* Right Arrow */}
                <button
                  type="button"
                  onClick={() => {
                    setActiveTestimonial((prev) => (prev + 1) % testimonials.length);
                  }}
                  aria-label="Next Review"
                  className="rounded-full border border-burgundy/20 p-2 text-burgundy hover:bg-burgundy hover:text-cream transition-all duration-300 hover:scale-110 active:scale-95"
                >
                  <ChevronRight size={20} />
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* COMMITMENT */}
        <section className="mx-auto max-w-7xl px-6 py-24 lg:px-10 overflow-hidden">
          <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-2">
            <motion.div
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, margin: "-100px" }}
              variants={leftSlideVariants}
              className="order-2 lg:order-1"
            >
              <span className="text-xs uppercase tracking-[0.3em] text-gold">Our Promise</span>
              <h2 className="mt-3 font-display text-4xl italic leading-tight text-burgundy md:text-5xl">
                A Commitment to Purity
              </h2>
              <p className="mt-6 max-w-md text-burgundy/75 leading-relaxed">
                We believe in sustainable luxury. Every bottle of Amber La Rose is crafted with
                responsibly sourced oil, ensuring a lasting impact on you — not on the environment.
              </p>
            </motion.div>
            <motion.div
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, margin: "-100px" }}
              variants={rightSlideVariants}
              className="order-1 lg:order-2"
            >
              <img
                src={purityImg}
                alt="Bottle with rose petals on velvet"
                width={1000}
                height={900}
                loading="lazy"
                className="w-full rounded-md object-cover shadow-[0_20px_50px_-20px_rgba(97,12,29,0.4)]"
              />
            </motion.div>
          </div>
        </section>

        {/* FAQ SECTION */}
        <section className="bg-cream/40 py-24 border-y border-burgundy/5">
          <div className="mx-auto max-w-7xl px-6 lg:px-10">
            <div className="text-center lg:text-left mb-16">
              <span className="text-xs uppercase tracking-[0.3em] text-gold font-semibold">
                Concierge
              </span>
              <h2 className="mt-3 font-display text-4xl italic leading-tight text-burgundy md:text-5xl">
                FAQ
              </h2>
              <p className="mt-4 text-burgundy/70 max-w-xl">
                Discover everything you need to know about our handcrafted fragrances and courier
                services.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
              {/* Category selector column */}
              <div className="lg:col-span-4">
                <div className="sticky top-28 space-y-3">
                  <div className="hidden lg:block text-xs uppercase tracking-wider text-burgundy/40 mb-4 font-semibold">
                    Categories
                  </div>
                  <div className="flex flex-wrap lg:flex-col gap-2.5">
                    {faqItems.map((item, idx) => (
                      <button
                        key={item.category}
                        type="button"
                        onClick={() => {
                          setActiveFaqTab(idx);
                          setOpenFaqIndex(0); // auto-open first item on category change
                        }}
                        className={`w-full text-left rounded-lg px-5 py-4 text-sm font-medium transition-all duration-300 border ${activeFaqTab === idx
                            ? "bg-burgundy text-cream border-burgundy shadow-md scale-[1.02]"
                            : "bg-white/80 hover:bg-white text-burgundy/80 hover:text-burgundy border-burgundy/10 hover:border-burgundy/25"
                          }`}
                      >
                        <div className="flex items-center justify-between">
                          <span>{item.category}</span>
                          <ChevronRight
                            size={16}
                            className={`transform transition-transform duration-300 ${activeFaqTab === idx ? "translate-x-1 text-gold" : "text-burgundy/40"
                              } hidden sm:block`}
                          />
                        </div>
                      </button>
                    ))}
                  </div>

                  <div className="rounded-xl border border-gold/20 bg-gold-soft/10 p-6 mt-8 hidden lg:block">
                    <h4 className="font-display text-lg text-burgundy">Need further assistance?</h4>
                    <p className="mt-2 text-xs text-burgundy/70 leading-relaxed">
                      Our customer concierge team is always here to help you select your signature
                      scent or assist with tracking.
                    </p>
                    <a
                      href="mailto:support@amberlarose.com"
                      className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-burgundy hover:text-gold transition-colors"
                    >
                      Contact Concierge <ArrowUpRight size={14} />
                    </a>
                  </div>
                </div>
              </div>

              {/* Accordion List Column */}
              <div className="lg:col-span-8 space-y-4">
                <div className="lg:hidden text-xs uppercase tracking-wider text-burgundy/40 mb-2 font-semibold">
                  {faqItems[activeFaqTab].category}
                </div>
                <div className="rounded-2xl border border-burgundy/10 bg-white p-6 md:p-8 shadow-sm">
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={activeFaqTab}
                      initial={{ opacity: 0, y: 15 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -15 }}
                      transition={{ duration: 0.3 }}
                      className="space-y-6 divide-y divide-burgundy/10"
                    >
                      {faqItems[activeFaqTab].questions.map((faq, index) => {
                        const isOpen = openFaqIndex === index;
                        return (
                          <div key={index} className={`pt-5 first:pt-0 group transition-colors`}>
                            <button
                              type="button"
                              onClick={() => setOpenFaqIndex(isOpen ? null : index)}
                              className="flex w-full items-center justify-between gap-4 text-left font-display text-lg text-burgundy hover:text-gold transition-colors py-2 focus:outline-none"
                            >
                              <span className="font-medium pr-2 text-base md:text-lg leading-snug">
                                {faq.q}
                              </span>
                              <div
                                className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full border transition-all duration-300 ${isOpen
                                    ? "border-gold bg-gold/10 text-gold"
                                    : "border-burgundy/20 text-burgundy/60 group-hover:border-burgundy/40"
                                  }`}
                              >
                                {isOpen ? (
                                  <Minus size={14} strokeWidth={2.5} />
                                ) : (
                                  <Plus size={14} strokeWidth={2.5} />
                                )}
                              </div>
                            </button>

                            <AnimatePresence initial={false}>
                              {isOpen && (
                                <motion.div
                                  initial={{ height: 0, opacity: 0 }}
                                  animate={{ height: "auto", opacity: 1 }}
                                  exit={{ height: 0, opacity: 0 }}
                                  transition={{ duration: 0.3, ease: "easeInOut" }}
                                  className="overflow-hidden"
                                >
                                  <p className="pb-4 pt-3 text-sm text-burgundy/75 leading-relaxed pl-1 max-w-3xl">
                                    {faq.a}
                                  </p>
                                </motion.div>
                              )}
                            </AnimatePresence>
                          </div>
                        );
                      })}
                    </motion.div>
                  </AnimatePresence>
                </div>

                {/* Mobile Concierge Help Card */}
                <div className="rounded-xl border border-gold/20 bg-gold-soft/10 p-5 lg:hidden text-center">
                  <h4 className="font-display text-base text-burgundy">Still have questions?</h4>
                  <p className="mt-1.5 text-xs text-burgundy/70 max-w-md mx-auto">
                    Contact our customer support team for personal scent consulting and other
                    shipping inquiries.
                  </p>
                  <a
                    href="mailto:support@amberlarose.com"
                    className="mt-3.5 inline-flex items-center gap-1.5 text-xs font-semibold text-cream bg-burgundy rounded-full px-5 py-2.5 hover:bg-burgundy-deep transition-colors"
                  >
                    Contact Concierge <ArrowUpRight size={14} />
                  </a>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* NEWSLETTER */}
        <section className="mx-auto max-w-6xl px-6 pb-24 lg:px-10 overflow-hidden">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-100px" }}
            variants={containerVariants}
            className="rounded-2xl bg-gradient-to-br from-cream via-gold-soft/40 to-cream p-10 md:p-16"
          >
            <div className="grid grid-cols-1 items-center gap-8 md:grid-cols-2">
              <motion.div variants={itemVariants}>
                <h3 className="font-display text-3xl italic text-burgundy md:text-4xl">
                  Stay Connected with <span className="text-gold">Amber La Rose</span>
                </h3>
                <p className="mt-3 text-sm text-burgundy/70">
                  Receive private access to new releases, seasonal fragrance essays, and invitations
                  to intimate events.
                </p>
              </motion.div>
              <motion.form
                variants={itemVariants}
                onSubmit={(e) => e.preventDefault()}
                className="flex items-center gap-2 rounded-full border border-burgundy/15 bg-background p-1.5 pl-5 shadow-sm"
              >
                <input
                  type="email"
                  required
                  placeholder="Enter your email"
                  className="flex-1 bg-transparent text-sm text-burgundy placeholder:text-burgundy/40 focus:outline-none"
                />
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  type="submit"
                  className="rounded-full bg-gold px-5 py-2.5 text-xs font-medium uppercase tracking-wider text-burgundy transition-colors hover:bg-burgundy hover:text-cream"
                >
                  Subscribe
                </motion.button>
              </motion.form>
            </div>
          </motion.div>
        </section>
      </main>

      {/* FOOTER */}
      <footer id="footer" className="bg-burgundy-deep text-cream/80">
        <div className="mx-auto grid max-w-7xl grid-cols-1 gap-10 px-6 py-16 md:grid-cols-4 lg:px-10">
          <div className="md:col-span-2">
            <div className="flex items-center gap-2">
              <img
                src={logo}
                alt="Amber La Rose"
                width={40}
                height={40}
                className="h-10 w-10 rounded-full object-cover"
              />
              <span className="font-display text-xl italic text-cream">Amber La Rose</span>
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
                rel="noopener noreferrer"
                aria-label="Instagram"
                className="rounded-full border border-cream/20 p-2 transition-colors hover:border-gold hover:text-gold"
              >
                <Instagram size={16} strokeWidth={1.5} />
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
            <div className="mb-4 text-xs uppercase tracking-wider text-gold">Shop</div>
            <ul className="space-y-2 text-sm">
              <li>
                <a href="#" className="hover:text-gold">
                  All Fragrances
                </a>
              </li>
              <li>
                <a href="#" className="hover:text-gold">
                  Discovery Set
                </a>
              </li>
              <li>
                <a href="#" className="hover:text-gold">
                  Gift Cards
                </a>
              </li>
            </ul>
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
        </div>
        <div className="border-t border-cream/10">
          <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-3 px-6 py-6 text-xs text-cream/50 sm:flex-row lg:px-10">
            <p>© {new Date().getFullYear()} Amber La Rose. All rights reserved.</p>
            <div className="flex gap-6">
              <a href="#" className="hover:text-gold">
                Privacy
              </a>
              <a href="#" className="hover:text-gold">
                Terms
              </a>
            </div>
          </div>
        </div>
      </footer>
      <CartDrawer />

      <AnimatePresence>
        {showBackToTop && (
          <motion.button
            initial={{ opacity: 0, scale: 0.8, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.8, y: 20 }}
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            onClick={scrollToTop}
            aria-label="Back to top"
            className="fixed bottom-6 right-6 z-40 rounded-full bg-gold p-3.5 text-burgundy shadow-lg transition-all hover:bg-gold/90 hover:shadow-gold/20 focus:outline-none focus:ring-2 focus:ring-gold"
          >
            <ArrowUp size={20} strokeWidth={2.5} />
          </motion.button>
        )}
      </AnimatePresence>
    </div>
  );
}
