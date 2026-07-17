import { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  Sparkles,
  Heart,
  Trees,
  Flower,
  Wind,
  Flame,
  ShoppingBag,
  Compass,
  X,
  Info,
  Check,
  ChevronRight,
  ArrowRight,
  Sparkle,
} from "lucide-react";
import { useCart } from "@/hooks/useCart";
import { toast } from "sonner";

// Import real assets
import bloomImg from "@/assets/images/bloom.jpg";
import darkAuraImg from "@/assets/images/dark-aura.jpg";
import sweetObsessionImg from "@/assets/images/sweet-obsession.jpg";
import alphaEliteImg from "@/assets/images/alpha-elite.jpg";
import silverMountainImg from "@/assets/images/silver-mountain.jpg";
import yslLibreImg from "@/assets/images/ysl-libre.jpg";
import azzaroWantedImg from "@/assets/images/azzaro-wanted.jpg";
import oudMaracujaImg from "@/assets/images/oud-maracuja.jpg";
import midnightImg from "@/assets/images/midnight.jpg";

interface ScentNote {
  top: string[];
  heart: string[];
  base: string[];
}

interface ScentProfile {
  floral: number;
  woody: number;
  fresh: number;
  sweet: number;
  spicy: number;
}

interface Scent {
  id: string;
  name: string;
  tag: string;
  family: string;
  description: string;
  img: string;
  notes: ScentNote;
  profile: ScentProfile;
  sizes: { size: string; price: string }[];
  isDesigner?: boolean;
}

const scentsData: Scent[] = [
  {
    id: "bloom",
    name: "Bloom",
    tag: "Floral · Radiant",
    family: "Floral",
    description:
      "Bloom is a fragrance that celebrates the beauty of becoming. Graceful yet captivating, it leaves a trail that speaks of elegance, confidence, and unforgettable charm.",
    img: bloomImg,
    notes: {
      top: ["Bergamot", "Mandarin", "Neroli"],
      heart: ["Jasmine", "Rose", "Ylang-Ylang", "Tuberose"],
      base: ["Vanilla", "Musk", "Sandalwood", "Patchouli"],
    },
    profile: { floral: 95, woody: 10, fresh: 75, sweet: 20, spicy: 5 },
    sizes: [
      { size: "10ml", price: "₦4,500" },
      { size: "30ml", price: "₦9,500" },
      { size: "50ml", price: "₦14,000" },
    ],
  },
  {
    id: "sweet-obsession",
    name: "Sweet Obsession",
    tag: "Sweet · Feminine",
    family: "Sweet/Amber",
    description:
      "Sweet Obsession is the fragrance that lingers on your skin and in their thoughts. A delicious blend of romance and allure—soft, feminine, and impossible to forget.",
    img: sweetObsessionImg,
    notes: {
      top: ["Black Currant", "Mandarin", "Water Lotus"],
      heart: ["Peony", "Jasmine", "Rose Petals"],
      base: ["Vanilla", "Musk", "Warm Woods"],
    },
    profile: { floral: 40, woody: 20, fresh: 35, sweet: 95, spicy: 5 },
    sizes: [
      { size: "10ml", price: "₦4,500" },
      { size: "30ml", price: "₦9,500" },
      { size: "50ml", price: "₦14,000" },
    ],
  },
  {
    id: "alpha-elite",
    name: "Alpha Elite",
    tag: "Woody · Powerful",
    family: "Woody",
    description:
      "Alpha Elite is not just a fragrance it's a statement of power and refinement. Crafted for those who lead.",
    img: alphaEliteImg,
    notes: {
      top: ["Bergamot", "Black Pepper", "Pineapple"],
      heart: ["Lavender", "Geranium", "Sage"],
      base: ["Amber", "Musk", "Woody Notes"],
    },
    profile: { floral: 5, woody: 85, fresh: 70, sweet: 20, spicy: 30 },
    sizes: [
      { size: "10ml", price: "₦4,500" },
      { size: "30ml", price: "₦9,500" },
      { size: "50ml", price: "₦14,000" },
    ],
  },
  {
    id: "dark-aura",
    name: "Dark Aura",
    tag: "Smoky · Bold",
    family: "Spicy/Woody",
    description:
      "Dark Aura is deep, bold, and unforgettable. Made for who carry confidence effortlessly and enjoy leaving a powerful impression",
    img: darkAuraImg,
    notes: {
      top: ["Black Pepper", "Pineapple", "Tobacco"],
      heart: ["Coffee", "Patchouli", "Iris"],
      base: ["Amber", "Vanilla", "Benzoin", "Labdanum"],
    },
    profile: { floral: 5, woody: 90, fresh: 15, sweet: 20, spicy: 85 },
    sizes: [
      { size: "10ml", price: "₦4,500" },
      { size: "30ml", price: "₦9,500" },
      { size: "50ml", price: "₦14,000" },
    ],
  },
  {
    id: "silver-mountain",
    name: "Silver Mountain",
    tag: "Fresh · Crisp",
    family: "Fresh",
    description:
      "A crisp and uplifting fragrance that captures the purity of snow-capped mountains and refreshing alpine air. Clean, modern, and effortlessly sophisticated.",
    img: silverMountainImg,
    notes: {
      top: ["Bergamot", "Mandarin", "Blackcurrant", "Green Tea"],
      heart: ["Blackcurrant", "Petitgrain", "Galbanum", "Jasmine"],
      base: ["Musk", "Sandalwood", "Ambergris"],
    },
    profile: { floral: 10, woody: 30, fresh: 98, sweet: 5, spicy: 2 },
    sizes: [
      { size: "30ml", price: "₦11,000" },
      { size: "50ml", price: "₦16,000" },
    ],
    isDesigner: true,
  },
  {
    id: "ysl-libre",
    name: "YSL Libre",
    tag: "Floral · Vanilla",
    family: "Floral",
    description:
      "A bold and feminine fragrance that blends fresh florals with warm vanilla and musk. Confident, elegant, and unapologetically you.",
    img: yslLibreImg,
    notes: {
      top: ["Lavender", "Mandarin", "Blackcurrant", "Petitgrain"],
      heart: ["Orange Blossom", "Jasmine", "Lavender"],
      base: ["Vanilla", "Cedarwood", "Ambergris", "Musk"],
    },
    profile: { floral: 75, woody: 25, fresh: 40, sweet: 45, spicy: 40 },
    sizes: [
      { size: "30ml", price: "₦11,000" },
      { size: "50ml", price: "₦16,000" },
    ],
    isDesigner: true,
  },
  {
    id: "azzaro-wanted",
    name: "Azzaro Wanted",
    tag: "Spicy · Warm",
    family: "Spicy/Woody",
    description:
      "A bold and captivating fragrance that blends spicy freshness with warm woods. Confident, adventurous, and irresistibly magnetic.",
    img: azzaroWantedImg,
    notes: {
      top: ["Lemon", "Ginger", "Cardamom"],
      heart: ["Juniper", "Geranium", "Sage"],
      base: ["Tonka Bean", "Vetiver", "Amberwood"],
    },
    profile: { floral: 10, woody: 65, fresh: 45, sweet: 40, spicy: 80 },
    sizes: [
      { size: "30ml", price: "₦11,000" },
      { size: "50ml", price: "₦16,000" },
    ],
    isDesigner: true,
  },
  {
    id: "oud-maracuja",
    name: "Oud Maracuja",
    tag: "Exotic · Woody",
    family: "Spicy/Woody",
    description:
      "A bold and exotic fragrance that blends juicy passionfruit with rich oud and warm woods. Mysterious, vibrant, and unforgettable.",
    img: oudMaracujaImg,
    notes: {
      top: ["Passionfruit", "Bergamot", "Turkish Rose"],
      heart: ["Oud", "Patchouli", "Incense", "Labdanum"],
      base: ["Sandalwood", "Leather", "Vanilla", "Musk", "Ambergris"],
    },
    profile: { floral: 10, woody: 95, fresh: 25, sweet: 35, spicy: 55 },
    sizes: [
      { size: "30ml", price: "₦11,000" },
      { size: "50ml", price: "₦16,000" },
    ],
    isDesigner: true,
  },
  {
    id: "midnight",
    name: "Midnight",
    tag: "Mysterious · Magnetic",
    family: "Spicy/Woody",
    description:
      "Midnight is a fragrance that exudes strength, sophistication, and mystery. Crafted for those who command attention through presence, not noise.",
    img: midnightImg,
    notes: {
      top: ["Grapefruit", "Coriander", "Bergamot"],
      heart: ["Cedarwood", "Patchouli", "Geranium"],
      base: ["Amber", "Vanilla", "Musk", "Tonka Bean"],
    },
    profile: { floral: 30, woody: 15, fresh: 80, sweet: 90, spicy: 5 },
    sizes: [
      { size: "6ml (Oil)", price: "₦3,500" },
      { size: "30ml", price: "₦9,500" },
      { size: "50ml", price: "₦14,000" },
    ],
  },
];

const families = ["All", "Floral", "Woody", "Fresh", "Spicy/Woody", "Sweet/Amber"];

export default function FragranceNotesGrid() {
  const [selectedFamily, setSelectedFamily] = useState("All");
  const [hoveredScent, setHoveredScent] = useState<string | null>(null);
  const [activeMobileScent, setActiveMobileScent] = useState<string | null>(null);
  const [compareList, setCompareList] = useState<Scent[]>([]);
  const [isComparing, setIsComparing] = useState(false);
  const { addItem } = useCart();
  const [selectedSizes, setSelectedSizes] = useState<Record<string, string>>({});

  const filteredScents =
    selectedFamily === "All" ? scentsData : scentsData.filter((s) => s.family === selectedFamily);

  const handleAddToCart = (scent: Scent) => {
    const defaultSize = scent.sizes[scent.sizes.length - 1]; // default to 50ml or largest
    const sizeToBuy = selectedSizes[scent.id] || defaultSize.size;
    const priceToBuy = scent.sizes.find((s) => s.size === sizeToBuy)?.price || defaultSize.price;

    addItem(scent.name, sizeToBuy, priceToBuy, scent.img);
    toast.success("Added to Selection Suite", {
      description: `${scent.name} (${sizeToBuy}) has been loaded successfully.`,
    });
  };

  const toggleCompare = (scent: Scent) => {
    if (compareList.find((s) => s.id === scent.id)) {
      setCompareList(compareList.filter((s) => s.id !== scent.id));
      toast.info("Removed from Compare List");
    } else {
      if (compareList.length >= 2) {
        toast.warning("You can compare up to 2 scents side-by-side.");
        return;
      }
      setCompareList([...compareList, scent]);
      toast.success(`Added ${scent.name} to Compare List`);
    }
  };

  const getFamilyIcon = (family: string) => {
    switch (family) {
      case "Floral":
        return <Flower className="h-4 w-4" />;
      case "Woody":
        return <Trees className="h-4 w-4" />;
      case "Fresh":
        return <Wind className="h-4 w-4" />;
      case "Spicy/Woody":
        return <Flame className="h-4 w-4" />;
      case "Sweet/Amber":
        return <Sparkle className="h-4 w-4 text-amber-500" />;
      default:
        return <Compass className="h-4 w-4" />;
    }
  };

  return (
    <section className="bg-cream/40 py-24 px-6 lg:px-10" id="olfactory-suite">
      <div className="mx-auto max-w-7xl">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row items-start md:items-end justify-between gap-6 mb-12">
          <div className="max-w-xl">
            <span className="text-xs uppercase tracking-[0.3em] text-gold font-medium block mb-2">
              The Olfactory Suite
            </span>
            <h2 className="font-display text-4xl sm:text-5xl italic text-burgundy tracking-tight leading-tight">
              Scent Symphony Grid
            </h2>
            <p className="mt-4 text-sm text-burgundy/75 leading-relaxed">
              Hover on any flacon to uncover its olfactory architecture. Each layer blooms at a
              different tempo, telling a distinct sensory story.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => {
                if (compareList.length === 0) {
                  toast.error("Please add at least one scent to compare.");
                  return;
                }
                setIsComparing(true);
              }}
              className="relative inline-flex items-center gap-2 rounded-full border border-gold/40 px-5 py-2.5 text-xs font-semibold uppercase tracking-wider text-burgundy hover:bg-burgundy hover:text-cream transition-all duration-300"
            >
              <Compass className="h-3.5 w-3.5 animate-spin-slow" />
              Compare Scents
              {compareList.length > 0 && (
                <span className="absolute -top-1.5 -right-1.5 h-5 w-5 bg-burgundy text-cream text-[10px] font-bold rounded-full flex items-center justify-center border border-cream">
                  {compareList.length}
                </span>
              )}
            </button>
          </div>
        </div>

        {/* Filters */}
        <div className="flex flex-wrap items-center gap-2 mb-12 border-b border-burgundy/10 pb-6 overflow-x-auto no-scrollbar">
          {families.map((family) => (
            <button
              key={family}
              onClick={() => setSelectedFamily(family)}
              className={`px-4 py-2 text-xs font-medium uppercase tracking-wider rounded-full transition-all duration-300 flex items-center gap-2 border ${
                selectedFamily === family
                  ? "bg-burgundy text-cream border-burgundy shadow-sm"
                  : "bg-background text-burgundy/70 border-burgundy/15 hover:border-gold hover:text-burgundy"
              }`}
            >
              {family !== "All" && getFamilyIcon(family)}
              {family}
            </button>
          ))}
        </div>

        {/* Grid */}
        <motion.div
          layout
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8"
        >
          <AnimatePresence mode="popLayout">
            {filteredScents.map((scent) => {
              const isHovered = hoveredScent === scent.id;
              const isMobileActive = activeMobileScent === scent.id;
              const showOverlay = isHovered || isMobileActive;
              const currentSelectedSize =
                selectedSizes[scent.id] || scent.sizes[scent.sizes.length - 1].size;
              const currentPrice = scent.sizes.find((s) => s.size === currentSelectedSize)?.price;

              return (
                <motion.article
                  key={scent.id}
                  layout
                  initial={{ opacity: 0, y: 30 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
                  onMouseEnter={() => setHoveredScent(scent.id)}
                  onMouseLeave={() => setHoveredScent(null)}
                  className="group relative flex flex-col h-[520px] rounded-lg overflow-hidden border border-burgundy/10 bg-background hover:shadow-2xl hover:border-gold/40 transition-all duration-500"
                >
                  {/* Scent Family/Badge */}
                  <div className="absolute top-4 left-4 z-10 flex flex-col gap-2">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-cream/90 backdrop-blur-sm border border-gold/30 px-3 py-1 text-[10px] font-semibold uppercase tracking-widest text-burgundy shadow-sm">
                      {getFamilyIcon(scent.family)}
                      {scent.family}
                    </span>
                    {scent.isDesigner && (
                      <span className="inline-flex items-center rounded-full bg-burgundy/90 backdrop-blur-sm px-2.5 py-1 text-[9px] font-bold uppercase tracking-widest text-cream shadow-sm w-fit">
                        Designer Inspired
                      </span>
                    )}
                  </div>

                  {/* Scent Compare Check */}
                  <button
                    onClick={() => toggleCompare(scent)}
                    className={`absolute top-4 right-4 z-10 p-2 rounded-full backdrop-blur-sm border transition-all duration-300 ${
                      compareList.some((s) => s.id === scent.id)
                        ? "bg-gold text-burgundy border-gold shadow-md"
                        : "bg-cream/90 text-burgundy/60 border-burgundy/10 hover:text-gold hover:border-gold"
                    }`}
                    title="Add to comparative view"
                  >
                    <Compass className="h-4 w-4" />
                  </button>

                  {/* Main Image Container */}
                  <div className="relative flex-1 bg-cream/35 overflow-hidden">
                    <img
                      src={scent.img}
                      alt={scent.name}
                      className="h-full w-full object-cover transition-transform duration-[1.2s] ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-110"
                    />

                    {/* Quick Specs Drawer (Always visible on bottom part of image before hover) */}
                    <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent p-6 pt-16 text-white transition-opacity duration-300 group-hover:opacity-0">
                      <h3 className="font-display text-2xl italic tracking-tight">{scent.name}</h3>
                      <p className="text-xs text-white/80 uppercase tracking-widest mt-1">
                        {scent.tag}
                      </p>
                    </div>
                  </div>

                  {/* Desktop / Mobile Details Reveal Overlay */}
                  <AnimatePresence>
                    {showOverlay && (
                      <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.3 }}
                        className="absolute inset-0 bg-burgundy/95 text-cream p-6 flex flex-col justify-between z-20 overflow-y-auto no-scrollbar"
                      >
                        <div>
                          {/* Header inside details */}
                          <div className="flex justify-between items-start border-b border-cream/15 pb-4 mb-4">
                            <div>
                              <h3 className="font-display text-3xl italic text-gold leading-none">
                                {scent.name}
                              </h3>
                              <p className="text-xs text-cream/70 uppercase tracking-widest mt-1">
                                {scent.tag}
                              </p>
                            </div>
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                setActiveMobileScent(null);
                              }}
                              className="md:hidden p-1 bg-cream/10 rounded-full hover:bg-cream/20"
                            >
                              <X className="h-4 w-4" />
                            </button>
                          </div>

                          {/* Olfactory Pyramid */}
                          <div className="space-y-3.5 mb-5">
                            <span className="text-[10px] uppercase tracking-[0.2em] text-gold font-bold block">
                              Olfactory Architecture
                            </span>

                            {/* Top Notes */}
                            <div className="flex gap-3 items-start">
                              <div className="mt-1 flex-shrink-0 bg-gold/15 p-1 rounded border border-gold/20">
                                <Sparkles className="h-3 w-3 text-gold" />
                              </div>
                              <div>
                                <span className="text-[10px] uppercase tracking-wider text-cream/60 font-semibold block leading-none">
                                  Top (First Impression)
                                </span>
                                <p className="text-xs text-cream mt-0.5 leading-relaxed font-medium">
                                  {scent.notes.top.join(", ")}
                                </p>
                              </div>
                            </div>

                            {/* Heart Notes */}
                            <div className="flex gap-3 items-start">
                              <div className="mt-1 flex-shrink-0 bg-gold/15 p-1 rounded border border-gold/20">
                                <Heart className="h-3 w-3 text-gold" />
                              </div>
                              <div>
                                <span className="text-[10px] uppercase tracking-wider text-cream/60 font-semibold block leading-none">
                                  Heart (Core Signature)
                                </span>
                                <p className="text-xs text-cream mt-0.5 leading-relaxed font-medium">
                                  {scent.notes.heart.join(", ")}
                                </p>
                              </div>
                            </div>

                            {/* Base Notes */}
                            <div className="flex gap-3 items-start">
                              <div className="mt-1 flex-shrink-0 bg-gold/15 p-1 rounded border border-gold/20">
                                <Trees className="h-3 w-3 text-gold" />
                              </div>
                              <div>
                                <span className="text-[10px] uppercase tracking-wider text-cream/60 font-semibold block leading-none">
                                  Base (Sillage & Longevity)
                                </span>
                                <p className="text-xs text-cream mt-0.5 leading-relaxed font-medium">
                                  {scent.notes.base.join(", ")}
                                </p>
                              </div>
                            </div>
                          </div>

                          {/* Scent Accord Sliders */}
                          <div className="space-y-2 mb-4">
                            <span className="text-[10px] uppercase tracking-[0.2em] text-gold font-bold block">
                              Accord Intensity
                            </span>
                            <div className="grid grid-cols-2 gap-x-4 gap-y-1.5">
                              {Object.entries(scent.profile).map(([key, val]) => (
                                <div key={key} className="flex flex-col">
                                  <div className="flex justify-between text-[10px] uppercase tracking-wider text-cream/70">
                                    <span>{key}</span>
                                    <span>{val}%</span>
                                  </div>
                                  <div className="h-1 bg-cream/15 rounded-full mt-1 overflow-hidden">
                                    <motion.div
                                      initial={{ width: 0 }}
                                      animate={{ width: `${val}%` }}
                                      transition={{ duration: 0.6, delay: 0.1 }}
                                      className="h-full bg-gold rounded-full"
                                    />
                                  </div>
                                </div>
                              ))}
                            </div>
                          </div>

                          {/* Scent narrative */}
                          <div className="bg-cream/5 border border-cream/10 p-3 rounded text-[11px] leading-relaxed text-cream/90 italic mb-4">
                            &ldquo;{scent.description}&rdquo;
                          </div>
                        </div>

                        {/* Interactive Sizes & Checkout Area */}
                        <div>
                          {/* Size Selectors */}
                          <div className="flex gap-2 mb-3">
                            {scent.sizes.map((s) => (
                              <button
                                key={s.size}
                                onClick={() =>
                                  setSelectedSizes({ ...selectedSizes, [scent.id]: s.size })
                                }
                                className={`px-2.5 py-1 text-[10px] font-semibold tracking-wider uppercase rounded border transition-all duration-200 ${
                                  currentSelectedSize === s.size
                                    ? "bg-gold text-burgundy border-gold"
                                    : "bg-transparent text-cream border-cream/25 hover:border-gold hover:text-gold"
                                }`}
                              >
                                {s.size}
                              </button>
                            ))}
                          </div>

                          {/* Purchase Actions */}
                          <div className="flex items-center justify-between gap-4 border-t border-cream/10 pt-3">
                            <div className="flex flex-col">
                              <span className="text-[9px] uppercase tracking-widest text-cream/50 leading-none">
                                Price
                              </span>
                              <span className="font-display text-xl text-gold mt-1 leading-none">
                                {currentPrice}
                              </span>
                            </div>

                            <button
                              onClick={() => handleAddToCart(scent)}
                              className="flex-1 inline-flex items-center justify-center gap-2 rounded-full bg-gold hover:bg-cream text-burgundy text-xs font-bold uppercase tracking-wider py-2.5 px-4 transition-all duration-300"
                            >
                              <ShoppingBag className="h-3.5 w-3.5" />
                              Add to Suit
                            </button>
                          </div>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>

                  {/* Card Bottom Panel (Fallback info / click indicator) */}
                  <div className="p-5 border-t border-burgundy/10 bg-background flex items-center justify-between z-10 mt-auto">
                    <div>
                      <h3 className="font-display text-xl italic text-burgundy group-hover:text-gold transition-colors duration-300">
                        {scent.name}
                      </h3>
                      <p className="text-[10px] uppercase tracking-widest text-burgundy/50 mt-0.5">
                        {scent.family}
                      </p>
                    </div>
                    <button
                      onClick={() => setActiveMobileScent(scent.id)}
                      className="md:hidden inline-flex items-center gap-1 text-[10px] font-semibold text-gold uppercase tracking-wider"
                    >
                      View Notes <ChevronRight className="h-3 w-3" />
                    </button>
                    <span className="hidden md:inline-flex items-center gap-1 text-[10px] font-semibold text-gold uppercase tracking-wider opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                      Hover to Smell <ChevronRight className="h-3 w-3 animate-pulse" />
                    </span>
                  </div>
                </motion.article>
              );
            })}
          </AnimatePresence>
        </motion.div>
      </div>

      {/* Side-by-Side Scent Comparison Dialog/Modal */}
      <AnimatePresence>
        {isComparing && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-burgundy/60 backdrop-blur-md flex items-center justify-center p-4 sm:p-6 md:p-10"
            role="dialog"
            aria-modal="true"
          >
            <motion.div
              initial={{ scale: 0.95, y: 20, opacity: 0 }}
              animate={{ scale: 1, y: 0, opacity: 1 }}
              exit={{ scale: 0.95, y: 20, opacity: 0 }}
              transition={{ type: "spring", stiffness: 300, damping: 25 }}
              className="bg-background rounded-lg max-w-4xl w-full h-[90vh] sm:h-auto overflow-hidden shadow-2xl flex flex-col"
            >
              {/* Compare Modal Header */}
              <div className="bg-burgundy text-cream p-6 flex justify-between items-center border-b border-gold/20">
                <div>
                  <h3 className="font-display text-3xl italic text-gold leading-tight">
                    Scent comparative Analysis
                  </h3>
                  <p className="text-xs text-cream/70 uppercase tracking-widest mt-1">
                    Juxtaposing olfactory structures for the ultimate discernment
                  </p>
                </div>
                <button
                  onClick={() => setIsComparing(false)}
                  className="p-2 bg-cream/10 hover:bg-cream/20 text-cream rounded-full transition-colors"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              {/* Compare Modal Body */}
              <div className="flex-1 overflow-y-auto p-6 sm:p-8 bg-cream/25">
                {compareList.length === 0 ? (
                  <div className="text-center py-16">
                    <Compass className="h-12 w-12 text-burgundy/30 mx-auto mb-4 animate-pulse" />
                    <p className="text-burgundy/60 italic font-display text-lg">
                      No fragrances chosen for comparison.
                    </p>
                    <p className="text-xs text-burgundy/40 mt-1 uppercase tracking-wider">
                      Close this dialog and click the compass icon on card margins.
                    </p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8 divide-y md:divide-y-0 md:divide-x divide-burgundy/10">
                    {compareList.map((scent, idx) => (
                      <div
                        key={scent.id}
                        className={`${idx === 1 ? "md:pl-8 pt-6 md:pt-0" : "pb-6 md:pb-0"}`}
                      >
                        <div className="flex gap-4 items-center mb-6">
                          <img
                            src={scent.img}
                            alt={scent.name}
                            className="h-20 w-20 object-cover rounded-md border border-burgundy/10 shadow-sm bg-cream"
                          />
                          <div>
                            <span className="text-[10px] uppercase tracking-widest text-gold font-bold block">
                              {scent.family}
                            </span>
                            <h4 className="font-display text-3xl italic text-burgundy">
                              {scent.name}
                            </h4>
                            <p className="text-xs text-burgundy/60 font-medium">{scent.tag}</p>
                          </div>
                        </div>

                        {/* Scent Description */}
                        <div className="text-xs text-burgundy/85 leading-relaxed bg-background/50 border border-burgundy/5 p-4 rounded mb-6">
                          {scent.description}
                        </div>

                        {/* Pyramid */}
                        <div className="space-y-4 mb-6">
                          <h5 className="text-[10px] uppercase tracking-[0.2em] text-burgundy/50 font-bold border-b border-burgundy/10 pb-1.5">
                            Olfactory Hierarchy
                          </h5>

                          {/* Top */}
                          <div>
                            <span className="text-[9px] uppercase tracking-wider text-gold font-bold flex items-center gap-1.5">
                              <Sparkles className="h-3 w-3" /> Top Notes
                            </span>
                            <p className="text-xs text-burgundy font-semibold mt-1 pl-4.5">
                              {scent.notes.top.join(", ")}
                            </p>
                          </div>

                          {/* Heart */}
                          <div>
                            <span className="text-[9px] uppercase tracking-wider text-gold font-bold flex items-center gap-1.5">
                              <Heart className="h-3 w-3" /> Heart Notes
                            </span>
                            <p className="text-xs text-burgundy font-semibold mt-1 pl-4.5">
                              {scent.notes.heart.join(", ")}
                            </p>
                          </div>

                          {/* Base */}
                          <div>
                            <span className="text-[9px] uppercase tracking-wider text-gold font-bold flex items-center gap-1.5">
                              <Trees className="h-3 w-3" /> Base Notes
                            </span>
                            <p className="text-xs text-burgundy font-semibold mt-1 pl-4.5">
                              {scent.notes.base.join(", ")}
                            </p>
                          </div>
                        </div>

                        {/* Profiles comparison */}
                        <div className="space-y-2.5">
                          <h5 className="text-[10px] uppercase tracking-[0.2em] text-burgundy/50 font-bold border-b border-burgundy/10 pb-1.5">
                            Scent Profile Intensity
                          </h5>
                          {Object.entries(scent.profile).map(([key, val]) => (
                            <div key={key} className="flex flex-col">
                              <div className="flex justify-between text-[10px] uppercase tracking-wider text-burgundy/70">
                                <span>{key}</span>
                                <span>{val}%</span>
                              </div>
                              <div className="h-1.5 bg-burgundy/5 rounded-full mt-1 overflow-hidden">
                                <motion.div
                                  initial={{ width: 0 }}
                                  animate={{ width: `${val}%` }}
                                  transition={{ duration: 0.8 }}
                                  className="h-full bg-burgundy rounded-full"
                                />
                              </div>
                            </div>
                          ))}
                        </div>

                        <div className="mt-8 flex items-center justify-between border-t border-burgundy/10 pt-4">
                          <span className="font-display text-lg text-burgundy font-medium">
                            {scent.sizes[scent.sizes.length - 1].price}{" "}
                            <span className="text-xs font-sans text-burgundy/40">
                              ({scent.sizes[scent.sizes.length - 1].size})
                            </span>
                          </span>
                          <button
                            onClick={() => {
                              handleAddToCart(scent);
                              setIsComparing(false);
                            }}
                            className="inline-flex items-center gap-2 rounded-full bg-burgundy hover:bg-gold hover:text-burgundy text-cream text-xs font-bold uppercase tracking-wider py-2 px-5 transition-colors"
                          >
                            <ShoppingBag className="h-3.5 w-3.5" /> Select Scent
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Compare Modal Footer */}
              <div className="bg-cream border-t border-burgundy/10 p-5 flex items-center justify-between">
                <button
                  onClick={() => setCompareList([])}
                  className="text-xs text-burgundy/60 hover:text-burgundy uppercase tracking-wider font-semibold"
                >
                  Clear comparison list
                </button>
                <button
                  onClick={() => setIsComparing(false)}
                  className="rounded-full bg-burgundy text-cream hover:bg-burgundy-deep px-6 py-2.5 text-xs font-bold uppercase tracking-widest transition-all duration-300"
                >
                  Close Suite
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
