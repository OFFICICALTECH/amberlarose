import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState, useEffect } from "react";
import {
  LogOut,
  Sliders,
  Gift,
  ShoppingBag,
  Clock,
  Sparkles,
  Heart,
  Compass,
  ArrowLeft,
  CheckCircle2,
  Calendar,
  Award,
  ChevronRight,
  Shield,
  HelpCircle,
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import logo from "@/assets/images/amber-la-rose-logo.jpg";
import bloomImg from "@/assets/images/bloom.jpg";
import darkAuraImg from "@/assets/images/dark-aura.jpg";
import sweetObsessionImg from "@/assets/images/sweet-obsession.jpg";
import alphaEliteImg from "@/assets/images/alpha-elite.jpg";

export const Route = createFileRoute("/dashboard")({
  component: CustomerDashboard,
  head: () => ({
    meta: [
      { title: "My Collection Dashboard — Amber La Rose" },
      {
        name: "description",
        content:
          "Your personalized Amber La Rose fragrance collection, order tracker, and custom scent profile.",
      },
    ],
  }),
});

interface ScentProfile {
  floral: number;
  woody: number;
  spicy: number;
  fresh: number;
}

interface Order {
  id: string;
  date: string;
  items: string;
  total: string;
  status: "Poured" | "Aged" | "Sealed" | "Shipped" | "Delivered";
  progress: number; // 1 to 5
}

function CustomerDashboard() {
  const navigate = useNavigate();
  const [user, setUser] = useState<{ email: string; name?: string; tier?: string } | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<"orders" | "profile" | "rewards" | "wishlist">(
    "orders",
  );

  // Scent profile interactive state
  const [scentProfile, setScentProfile] = useState<ScentProfile>({
    floral: 30,
    woody: 50,
    spicy: 20,
    fresh: 40,
  });

  // Sample order tracking
  const [orders, setOrders] = useState<Order[]>(() => {
    const defaultOrders: Order[] = [
      {
        id: "ALR-8839",
        date: "July 10, 2026",
        items: "Alpha Elite (50ml)",
        total: "₦14,000",
        status: "Aged",
        progress: 2,
      },
      {
        id: "ALR-8412",
        date: "June 14, 2026",
        items: "Sweet Obsession (30ml), Bloom (10ml)",
        total: "₦14,000",
        status: "Delivered",
        progress: 5,
      },
    ];
    if (typeof window !== "undefined") {
      try {
        const stored = localStorage.getItem("amber_larose_orders");
        if (stored) {
          return JSON.parse(stored);
        } else {
          localStorage.setItem("amber_larose_orders", JSON.stringify(defaultOrders));
        }
      } catch (e) {
        console.error("Error parsing orders from localStorage", e);
      }
    }
    return defaultOrders;
  });

  // Scent Recommendations based on sliders
  const getRecommendation = () => {
    const { floral, woody, spicy, fresh } = scentProfile;
    const maxVal = Math.max(floral, woody, spicy, fresh);
    if (maxVal === woody) {
      return {
        name: "Alpha Elite",
        desc: "Alpha Elite is not just a fragrance it's a statement of power and refinement. Crafted for those who lead.",
        notes: "Bergamot, Black Pepper, Pineapple, Lavender, Geranium, Sage, Amber, Musk, Woody Notes",
        img: alphaEliteImg,
      };
    } else if (maxVal === spicy) {
      return {
        name: "Dark Aura",
        desc: "A rich, mysterious, and smoky scent combining patchouli, cardamon, and roasted coffee beans.",
        notes: "Spiced Vetiver, Cardamom, Black Coffee, Tobacco",
        img: darkAuraImg,
      };
    } else if (maxVal === floral) {
      return {
        name: "Bloom",
        desc: "Bloom is a fragrance that celebrates the beauty of becoming. Graceful yet captivating, it leaves a trail that speaks of elegance, confidence, and unforgettable charm.",
        notes: "Bergamot, Mandarin, Neroli, Jasmine, Rose, Ylang-Ylang, Tuberose, Vanilla, Musk, Sandalwood, Patchouli",
        img: bloomImg,
      };
    } else {
      return {
        name: "Sweet Obsession",
        desc: "Sweet Obsession is the fragrance that lingers on your skin and in their thoughts. A delicious blend of romance and allure—soft, feminine, and impossible to forget.",
        notes: "Black Currant, Mandarin, Water Lotus, Peony, Jasmine, Rose Petals, Vanilla, Musk, Warm Woods",
        img: sweetObsessionImg,
      };
    }
  };

  const recommendedScent = getRecommendation();

  // Load session
  useEffect(() => {
    const checkSession = async () => {
      try {
        const {
          data: { session },
        } = await supabase.auth.getSession();

        if (session) {
          setUser({
            email: session.user.email || "",
            name:
              session.user.user_metadata?.full_name ||
              session.user.email?.split("@")[0] ||
              "Valued Client",
            tier: "Rose Collector Member",
          });
        } else {
          // Check for demo session
          const demoData = localStorage.getItem("amber_demo_user");
          if (demoData) {
            const parsed = JSON.parse(demoData);
            setUser({
              email: parsed.email,
              name: parsed.name,
              tier: parsed.tier,
            });
            setScentProfile(parsed.scentProfile);
          } else {
            // Not logged in
            toast.info("Please sign in first");
            navigate({ to: "/login" });
          }
        }
      } catch (err) {
        console.error("Session check error:", err);
      } finally {
        setLoading(false);
      }
    };

    checkSession();
  }, [navigate]);

  const handleLogout = async () => {
    try {
      await supabase.auth.signOut();
      localStorage.removeItem("amber_demo_user");
      toast.success("Signed out successfully", { description: "We hope to see you soon." });
      navigate({ to: "/" });
    } catch (err) {
      console.error(err);
      navigate({ to: "/" });
    }
  };

  const handleSliderChange = (key: keyof ScentProfile, value: number) => {
    setScentProfile((prev) => ({
      ...prev,
      [key]: value,
    }));
  };

  const saveScentProfile = () => {
    toast.success("Scent Profile Updated", {
      description: `Your custom ratios (Woody: ${scentProfile.woody}%, Floral: ${scentProfile.floral}%) are saved.`,
    });
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex flex-col items-center justify-center">
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ repeat: Infinity, duration: 1.5, ease: "linear" }}
          className="h-10 w-10 border-2 border-burgundy border-t-transparent rounded-full"
        />
        <p className="mt-4 font-display text-lg italic text-burgundy animate-pulse">
          Opening Your Fragrance Suite...
        </p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#FBF9F6] text-foreground flex flex-col">
      {/* HEADER */}
      <header className="sticky top-0 z-40 border-b border-burgundy/10 bg-background/80 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4 lg:px-10">
          <Link to="/" className="flex items-center gap-2 group">
            <img
              src={logo}
              alt="Amber La Rose Logo"
              className="h-8 w-8 rounded-full object-cover"
            />
            <span className="font-display text-lg tracking-tight text-burgundy group-hover:text-gold transition-colors">
              Amber La Rose
            </span>
          </Link>

          <div className="flex items-center gap-4">
            <Link
              to="/"
              className="text-xs uppercase tracking-wider font-semibold text-burgundy/70 hover:text-gold transition-colors flex items-center gap-1.5"
            >
              <ArrowLeft size={14} /> Back to Boutique
            </Link>
            <button
              onClick={handleLogout}
              className="rounded-full border border-burgundy/15 hover:border-red-200 p-2 text-burgundy/70 hover:text-red-500 hover:bg-red-50 transition-all flex items-center gap-1.5"
              title="Sign Out"
            >
              <LogOut size={15} />
              <span className="hidden sm:inline text-xs font-semibold uppercase tracking-wider">
                Log Out
              </span>
            </button>
          </div>
        </div>
      </header>

      {/* DASHBOARD COVER */}
      <div className="bg-gradient-to-r from-burgundy via-burgundy-deep to-[#2c000c] text-cream py-12 px-6">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <div className="flex items-center gap-2">
              <span className="text-[10px] uppercase tracking-[0.3em] text-gold font-bold px-2.5 py-0.5 rounded-full bg-cream/10 border border-gold/30">
                {user?.tier || "Prestige Client"}
              </span>
              <span className="text-[10px] uppercase tracking-[0.2em] text-cream/70">
                ID: #{Math.floor(100000 + Math.random() * 900000)}
              </span>
            </div>
            <h1 className="mt-2 font-display text-4xl md:text-5xl italic font-light tracking-tight">
              Bonjour, {user?.name || "Connoisseur"}
            </h1>
            <p className="mt-1 text-cream/60 text-sm max-w-lg italic font-light">
              “Scent is the most intense form of memory.” Thank you for allowing us to shape yours.
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.7, delay: 0.1 }}
            className="flex items-center gap-6 bg-cream/10 border border-cream/10 p-5 rounded-xl backdrop-blur-sm self-stretch md:self-auto"
          >
            <div className="flex items-center justify-center h-12 w-12 rounded-full bg-gold/20 border border-gold/40 text-gold">
              <Award size={24} />
            </div>
            <div>
              <p className="text-[10px] uppercase tracking-widest text-gold font-semibold">
                Your Loyalty Balance
              </p>
              <h2 className="text-2xl font-display font-medium text-cream mt-0.5">
                1,250{" "}
                <span className="text-xs text-gold font-sans uppercase tracking-wider font-light">
                  Scent Points
                </span>
              </h2>
              <div className="w-40 bg-cream/20 h-1.5 rounded-full mt-2 overflow-hidden">
                <div className="bg-gold h-full rounded-full" style={{ width: "75%" }} />
              </div>
              <p className="text-[9px] text-cream/50 mt-1">
                250 points to your next complimentary sample
              </p>
            </div>
          </motion.div>
        </div>
      </div>

      {/* DASHBOARD NAV & CONTENT */}
      <div className="flex-1 max-w-7xl w-full mx-auto px-6 py-10 lg:px-10 grid grid-cols-1 lg:grid-cols-4 gap-8">
        {/* SIDEBAR TABS */}
        <aside className="lg:col-span-1 flex flex-col gap-2">
          {[
            { id: "orders", label: "My Orders & Aging", icon: Clock },
            { id: "profile", label: "Scent Profile Designer", icon: Sliders },
            { id: "rewards", label: "Client Privileges", icon: Gift },
            { id: "wishlist", label: "Bespoke Request", icon: Compass },
          ].map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() =>
                  setActiveTab(tab.id as "orders" | "profile" | "rewards" | "wishlist")
                }
                className={`flex items-center gap-3 w-full px-5 py-3.5 rounded-xl text-sm font-medium transition-all text-left ${
                  isActive
                    ? "bg-burgundy text-cream shadow-md scale-[1.02] border-l-4 border-gold"
                    : "bg-cream/40 border border-burgundy/5 text-burgundy/80 hover:bg-cream hover:text-burgundy hover:scale-[1.01]"
                }`}
              >
                <Icon size={16} className={isActive ? "text-gold" : "text-burgundy/60"} />
                {tab.label}
              </button>
            );
          })}

          <div className="mt-8 rounded-xl bg-gradient-to-br from-[#1c0108] to-[#3a0b18] text-cream p-5 border border-burgundy/10 relative overflow-hidden">
            <div className="absolute right-0 bottom-0 opacity-10 translate-x-4 translate-y-4">
              <Shield size={120} />
            </div>
            <span className="text-[10px] uppercase tracking-widest text-gold font-bold">
              Exclusive Access
            </span>
            <h4 className="font-display italic text-lg text-cream mt-1.5 leading-tight">
              Private Reserve Room
            </h4>
            <p className="text-xs text-cream/60 mt-1 font-light leading-relaxed">
              We have set aside two private reserves curated for you. Ready to explore?
            </p>
            <button
              onClick={() => setActiveTab("wishlist")}
              className="mt-4 text-xs font-semibold text-gold hover:text-cream transition-colors flex items-center gap-1 group"
            >
              Enter Vault{" "}
              <ChevronRight
                size={14}
                className="group-hover:translate-x-0.5 transition-transform"
              />
            </button>
          </div>
        </aside>

        {/* TAB PANELS */}
        <main className="lg:col-span-3">
          <AnimatePresence mode="wait">
            {/* ORDERS TAB */}
            {activeTab === "orders" && (
              <motion.div
                key="orders"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                transition={{ duration: 0.4 }}
                className="space-y-6"
              >
                <div className="flex items-center justify-between border-b border-burgundy/10 pb-4">
                  <div>
                    <h2 className="font-display text-2xl italic text-burgundy">
                      Your Fragrances in maturation
                    </h2>
                    <p className="text-xs text-burgundy/60 mt-1">
                      Track the maturation, bottling, and shipment details of your custom orders.
                    </p>
                  </div>
                  <ShoppingBag className="text-burgundy/40" size={24} />
                </div>

                {orders.map((order) => (
                  <div
                    key={order.id}
                    className="bg-background border border-burgundy/10 rounded-2xl p-6 shadow-sm hover:shadow-md transition-all relative overflow-hidden"
                  >
                    {order.status === "Aged" && (
                      <div className="absolute right-0 top-0 bg-gold/15 text-burgundy font-semibold text-[10px] uppercase tracking-wider px-3.5 py-1 rounded-bl-xl border-l border-b border-burgundy/5 flex items-center gap-1.5">
                        <span className="h-1.5 w-1.5 bg-gold rounded-full animate-ping" />
                        Aging in oak wood casks
                      </div>
                    )}
                    {order.status === "Delivered" && (
                      <div className="absolute right-0 top-0 bg-green-50 text-green-700 font-semibold text-[10px] uppercase tracking-wider px-3.5 py-1 rounded-bl-xl border-l border-b border-burgundy/5 flex items-center gap-1">
                        <CheckCircle2 size={12} />
                        Completed & Delivered
                      </div>
                    )}

                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-burgundy/5 pb-5">
                      <div>
                        <p className="text-[10px] uppercase tracking-wider text-burgundy/40">
                          Order Number
                        </p>
                        <h4 className="font-display text-xl text-burgundy font-medium mt-0.5">
                          {order.id}
                        </h4>
                        <p className="text-xs text-burgundy/60 mt-1">
                          {order.date} • Total:{" "}
                          <span className="font-semibold text-burgundy">{order.total}</span>
                        </p>
                      </div>
                      <div className="text-left md:text-right">
                        <p className="text-[10px] uppercase tracking-wider text-burgundy/40">
                          Scent Selections
                        </p>
                        <h5 className="font-sans text-sm font-semibold text-burgundy mt-0.5 italic">
                          {order.items}
                        </h5>
                      </div>
                    </div>

                    {/* PROGRESS TRACKER */}
                    <div className="mt-6">
                      <p className="text-xs font-semibold uppercase tracking-wider text-burgundy/50 mb-3 flex items-center gap-1">
                        <Clock size={12} /> Process Flow Status
                      </p>

                      <div className="grid grid-cols-5 gap-1 text-center relative mt-4">
                        {/* Connecting Line */}
                        <div className="absolute top-[14px] left-[10%] right-[10%] h-[2px] bg-burgundy/10 z-0" />
                        <div
                          className="absolute top-[14px] left-[10%] h-[2px] bg-gold z-0 transition-all duration-1000"
                          style={{ width: `${(Math.min(order.progress, 4) - 1) * 26.6}%` }}
                        />

                        {[
                          { step: 1, label: "Poured", desc: "Pure oil master batch blended" },
                          { step: 2, label: "Aged", desc: "Matured 14 days in glass/oak" },
                          { step: 3, label: "Sealed", desc: "Decanted into premium flacon" },
                          { step: 4, label: "Shipped", desc: "Dispatched with luxury courier" },
                          { step: 5, label: "Delivered", desc: "Arrived at your dressing suite" },
                        ].map((s) => {
                          const isDone = order.progress >= s.step;
                          const isCurrent = order.progress === s.step;
                          return (
                            <div key={s.step} className="flex flex-col items-center z-10">
                              <div
                                className={`h-8 w-8 rounded-full flex items-center justify-center text-xs font-bold border transition-all ${
                                  isDone
                                    ? "bg-gold border-gold text-burgundy shadow-sm"
                                    : "bg-background border-burgundy/15 text-burgundy/40"
                                } ${isCurrent ? "ring-4 ring-gold-soft/40 scale-110 animate-pulse" : ""}`}
                              >
                                {isDone && s.step < order.progress ? "✓" : s.step}
                              </div>
                              <span
                                className={`text-[11px] font-semibold mt-2 ${isDone ? "text-burgundy" : "text-burgundy/40"}`}
                              >
                                {s.label}
                              </span>
                              <span className="hidden md:block text-[9px] text-burgundy/40 mt-1 px-1 line-clamp-2">
                                {s.desc}
                              </span>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                ))}

                {/* VIP INVITATION BAR */}
                <div className="bg-cream border border-gold/40 rounded-2xl p-6 flex flex-col md:flex-row items-center justify-between gap-4 mt-6">
                  <div className="flex items-center gap-4">
                    <div className="h-12 w-12 rounded-full bg-gold/10 flex items-center justify-center text-gold border border-gold/20">
                      <Calendar size={22} strokeWidth={1.5} />
                    </div>
                    <div>
                      <h4 className="font-display italic text-lg text-burgundy">
                        Maturation Suite Visit
                      </h4>
                      <p className="text-xs text-burgundy/70 mt-0.5">
                        Complimentary physical session at our boutique blending lab in Lagos.
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={() =>
                      toast.success("Request submitted", {
                        description: "Our concierge will contact you shortly.",
                      })
                    }
                    className="rounded-full bg-burgundy hover:bg-burgundy-deep text-cream text-xs font-semibold uppercase tracking-wider px-6 py-3 transition-colors shadow"
                  >
                    Schedule Tasting
                  </button>
                </div>
              </motion.div>
            )}

            {/* SCENT PROFILE TAB */}
            {activeTab === "profile" && (
              <motion.div
                key="profile"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                transition={{ duration: 0.4 }}
                className="space-y-6"
              >
                <div className="flex items-center justify-between border-b border-burgundy/10 pb-4">
                  <div>
                    <h2 className="font-display text-2xl italic text-burgundy">
                      Your Scent Profile Designer
                    </h2>
                    <p className="text-xs text-burgundy/60 mt-1">
                      Adjust your scent preferences in real-time. Our system will dynamically
                      suggest the best pairings.
                    </p>
                  </div>
                  <Sliders className="text-burgundy/40" size={24} />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
                  {/* SLIDERS COLUMN */}
                  <div className="md:col-span-7 bg-background border border-burgundy/10 p-6 rounded-2xl shadow-sm space-y-6">
                    <h3 className="font-display italic text-xl text-burgundy border-b border-burgundy/5 pb-2">
                      Fragrance Accord Ratios
                    </h3>

                    {[
                      {
                        key: "floral" as const,
                        label: "Floral & Radiant",
                        desc: "Jasmine, Tuberose, Damask Rose notes",
                        color: "from-pink-400 to-rose-300",
                      },
                      {
                        key: "woody" as const,
                        label: "Woody & Majestic",
                        desc: "Virginia Cedar, Sandalwood, Agarwood notes",
                        color: "from-amber-700 to-amber-600",
                      },
                      {
                        key: "spicy" as const,
                        label: "Spicy & Mysterious",
                        desc: "Tobacco, Cardamom, Black Coffee accents",
                        color: "from-amber-900 to-burgundy-deep",
                      },
                      {
                        key: "fresh" as const,
                        label: "Fresh & Crisp",
                        desc: "Grapefruit, Bergamot, Sea Breeze notes",
                        color: "from-teal-400 to-blue-300",
                      },
                    ].map((accord) => (
                      <div key={accord.key} className="space-y-2">
                        <div className="flex justify-between items-center">
                          <div>
                            <span className="text-sm font-semibold text-burgundy">
                              {accord.label}
                            </span>
                            <span className="block text-[10px] text-burgundy/50">
                              {accord.desc}
                            </span>
                          </div>
                          <span className="font-mono text-xs font-semibold text-gold bg-gold/10 px-2 py-0.5 rounded">
                            {scentProfile[accord.key]}%
                          </span>
                        </div>
                        <div className="flex items-center gap-4">
                          <input
                            type="range"
                            min="0"
                            max="100"
                            value={scentProfile[accord.key]}
                            onChange={(e) =>
                              handleSliderChange(accord.key, parseInt(e.target.value))
                            }
                            className="flex-1 accent-burgundy cursor-pointer h-2 bg-cream rounded-full appearance-none outline-none"
                          />
                        </div>
                      </div>
                    ))}

                    <button
                      onClick={saveScentProfile}
                      className="w-full mt-6 rounded-full bg-burgundy hover:bg-burgundy-deep text-cream text-xs font-semibold uppercase tracking-wider py-3.5 transition-all shadow-md flex items-center justify-center gap-1.5"
                    >
                      Save Private Accord Profile
                    </button>
                  </div>

                  {/* RECOMMENDATION PANEL */}
                  <div className="md:col-span-5 flex flex-col justify-between bg-gradient-to-br from-cream to-gold-soft/30 border border-gold/30 p-6 rounded-2xl shadow-sm relative overflow-hidden">
                    <div className="absolute right-2 top-2 opacity-5">
                      <Sparkles size={100} />
                    </div>

                    <div className="space-y-4">
                      <span className="text-[10px] uppercase tracking-[0.25em] text-gold font-bold flex items-center gap-1">
                        <Sparkles size={12} /> Bespoke Recommendation
                      </span>

                      <div className="aspect-[4/5] rounded-xl overflow-hidden shadow border border-burgundy/5 bg-background max-h-56">
                        <img
                          src={recommendedScent.img}
                          alt={recommendedScent.name}
                          className="h-full w-full object-cover transition-transform duration-700 hover:scale-105"
                        />
                      </div>

                      <h4 className="font-display text-2xl italic text-burgundy mt-2">
                        {recommendedScent.name}
                      </h4>
                      <p className="text-xs text-burgundy/50 font-semibold uppercase tracking-wider">
                        Notes: {recommendedScent.notes}
                      </p>
                      <p className="text-xs text-burgundy/70 leading-relaxed mt-1">
                        {recommendedScent.desc}
                      </p>
                    </div>

                    <div className="mt-6 pt-4 border-t border-burgundy/10 flex items-center justify-between gap-4">
                      <button
                        onClick={() =>
                          toast.success("Sample requested!", {
                            description: `A 3ml vial of ${recommendedScent.name} will be added to your next order.`,
                          })
                        }
                        className="flex-1 rounded-full border border-burgundy/20 hover:border-burgundy text-burgundy bg-background hover:bg-cream text-[11px] font-semibold uppercase tracking-wider py-2.5 transition-colors text-center"
                      >
                        Request sample (3ml)
                      </button>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}

            {/* PRIVILEGES TAB */}
            {activeTab === "rewards" && (
              <motion.div
                key="rewards"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                transition={{ duration: 0.4 }}
                className="space-y-6"
              >
                <div className="flex items-center justify-between border-b border-burgundy/10 pb-4">
                  <div>
                    <h2 className="font-display text-2xl italic text-burgundy">
                      Client Privileges Suite
                    </h2>
                    <p className="text-xs text-burgundy/60 mt-1">
                      Unlock discount keys, premium cap engravings, and first access coupons.
                    </p>
                  </div>
                  <Gift className="text-burgundy/40" size={24} />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* COUPON 1 */}
                  <div className="bg-background border border-gold/40 rounded-2xl p-6 shadow-sm relative overflow-hidden flex flex-col justify-between">
                    <div className="absolute right-0 top-0 bg-gold text-burgundy text-[9px] uppercase tracking-wider font-bold px-3 py-1 rounded-bl-lg">
                      Active
                    </div>
                    <div>
                      <span className="text-[10px] uppercase tracking-wider text-gold font-bold">
                        Privilege Level Tier reward
                      </span>
                      <h3 className="font-display text-2xl italic text-burgundy mt-1">
                        Free Gold Bottle Engraving
                      </h3>
                      <p className="text-xs text-burgundy/70 mt-2 leading-relaxed">
                        Personalize any 50ml flacon with a bespoke, gold-embossed monogram or
                        calligraphy phrase of up to 12 characters.
                      </p>
                    </div>
                    <div className="mt-6 pt-4 border-t border-burgundy/5 flex items-center justify-between">
                      <div className="font-mono bg-cream text-burgundy text-xs font-semibold px-3 py-1.5 rounded border border-burgundy/10">
                        GOLDENENGRAVE
                      </div>
                      <button
                        onClick={() => {
                          navigator.clipboard.writeText("GOLDENENGRAVE");
                          toast.success("Code Copied", {
                            description: "Apply GOLDENENGRAVE at checkout.",
                          });
                        }}
                        className="text-xs font-bold text-gold hover:text-burgundy transition-colors"
                      >
                        Copy Code
                      </button>
                    </div>
                  </div>

                  {/* COUPON 2 */}
                  <div className="bg-background border border-burgundy/10 rounded-2xl p-6 shadow-sm relative overflow-hidden flex flex-col justify-between">
                    <div className="absolute right-0 top-0 bg-burgundy text-cream text-[9px] uppercase tracking-wider font-bold px-3 py-1 rounded-bl-lg">
                      Exclusive 20%
                    </div>
                    <div>
                      <span className="text-[10px] uppercase tracking-wider text-burgundy/40 font-bold">
                        Maturation loyalty coupon
                      </span>
                      <h3 className="font-display text-2xl italic text-burgundy mt-1">
                        20% Off Next Blend
                      </h3>
                      <p className="text-xs text-burgundy/70 mt-2 leading-relaxed">
                        Enjoy 20% discount on any signature blend perfume from our Timeless or
                        Designer luxury collections.
                      </p>
                    </div>
                    <div className="mt-6 pt-4 border-t border-burgundy/5 flex items-center justify-between">
                      <div className="font-mono bg-cream text-burgundy text-xs font-semibold px-3 py-1.5 rounded border border-burgundy/10">
                        AMBERCONNOISSEUR20
                      </div>
                      <button
                        onClick={() => {
                          navigator.clipboard.writeText("AMBERCONNOISSEUR20");
                          toast.success("Code Copied", {
                            description: "Apply AMBERCONNOISSEUR20 at checkout.",
                          });
                        }}
                        className="text-xs font-bold text-gold hover:text-burgundy transition-colors"
                      >
                        Copy Code
                      </button>
                    </div>
                  </div>
                </div>

                {/* FAQ ACCORD */}
                <div className="bg-cream/40 border border-burgundy/5 rounded-2xl p-6 mt-8">
                  <h4 className="font-display italic text-lg text-burgundy mb-3 flex items-center gap-1.5">
                    <HelpCircle size={16} className="text-burgundy/60" /> Scent Points & Tier Rules
                  </h4>
                  <ul className="space-y-2.5 text-xs text-burgundy/80 font-light">
                    <li>
                      • Earn <strong>10 Scent Points</strong> for every ₦1,000 spent on any perfume
                      flacon.
                    </li>
                    <li>
                      • At <strong>1,500 points</strong>, your tier automatically promotes to{" "}
                      <em>Amber Elite Sovereign</em> unlocking private masterclasses.
                    </li>
                    <li>
                      • Privileges are tied to your client suite ID and cannot be transferred. For
                      concierge queries, email{" "}
                      <span className="underline">concierge@amberlarose.com</span>
                    </li>
                  </ul>
                </div>
              </motion.div>
            )}

            {/* WISHLIST / BESPOKE TAB */}
            {activeTab === "wishlist" && (
              <motion.div
                key="wishlist"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                transition={{ duration: 0.4 }}
                className="space-y-6"
              >
                <div className="flex items-center justify-between border-b border-burgundy/10 pb-4">
                  <div>
                    <h2 className="font-display text-2xl italic text-burgundy">
                      Bespoke Fragrance Request
                    </h2>
                    <p className="text-xs text-burgundy/60 mt-1">
                      Submit formulas or request private reserves that are aged under specific
                      atmospheric vaults.
                    </p>
                  </div>
                  <Compass className="text-burgundy/40" size={24} />
                </div>

                <div className="bg-background border border-burgundy/10 rounded-2xl p-8 shadow-sm">
                  <h3 className="font-display italic text-2xl text-burgundy text-center">
                    Maturation Chamber Order
                  </h3>
                  <p className="text-xs text-burgundy/60 text-center max-w-md mx-auto mt-2">
                    Our master perfumer matures custom oils inside sealed French oakwood barrels.
                    Let us craft a completely unique signature blend just for you.
                  </p>

                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      toast.success("Bespoke Request Saved", {
                        description:
                          "A curation executive will send physical sample strips to your address.",
                      });
                    }}
                    className="mt-8 space-y-5 max-w-xl mx-auto"
                  >
                    <div>
                      <label className="mb-1.5 block text-xs uppercase tracking-wider text-burgundy/70 font-medium">
                        Desired Base Accord Tone
                      </label>
                      <select className="w-full rounded-full border border-burgundy/15 bg-cream/30 py-3 px-5 text-sm text-burgundy focus:border-gold focus:outline-none">
                        <option>Woody Leather & Rich Vanilla</option>
                        <option>White Musk & Saffron Infusion</option>
                        <option>Crisp Sea Salt & Vetiver Citrus</option>
                        <option>Roasted Coffee & Dark Cocoa</option>
                      </select>
                    </div>

                    <div>
                      <label className="mb-1.5 block text-xs uppercase tracking-wider text-burgundy/70 font-medium">
                        Personalization Engraving Text (Free Reward Included)
                      </label>
                      <input
                        type="text"
                        maxLength={12}
                        placeholder="e.g. A.P. 2026"
                        className="w-full rounded-full border border-burgundy/15 bg-cream/30 py-3 px-5 text-sm text-burgundy focus:border-gold focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="mb-1.5 block text-xs uppercase tracking-wider text-burgundy/70 font-medium">
                        Delivery Suite Address
                      </label>
                      <textarea
                        rows={3}
                        placeholder="Suite details, complex name, city"
                        className="w-full rounded-2xl border border-burgundy/15 bg-cream/30 py-3 px-5 text-sm text-burgundy focus:border-gold focus:outline-none resize-none"
                      />
                    </div>

                    <motion.button
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      type="submit"
                      className="w-full rounded-full bg-burgundy hover:bg-burgundy-deep text-cream text-xs font-semibold uppercase tracking-wider py-4 transition-all shadow-md flex items-center justify-center gap-2"
                    >
                      <Sparkles size={14} className="text-gold" />
                      Submit Curation Specification
                    </motion.button>
                  </form>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </main>
      </div>

      <footer className="border-t border-burgundy/5 py-8 text-center text-xs text-burgundy/40 bg-cream/20 mt-auto">
        <p>
          © {new Date().getFullYear()} Amber La Rose. All rights reserved. Managed under Client
          Suite Authentication.
        </p>
      </footer>
    </div>
  );
}
