import { Link } from "@tanstack/react-router";
import { useCart } from "@/hooks/useCart";
import { motion, AnimatePresence } from "motion/react";
import {
  X,
  ShoppingBag,
  Trash2,
  Plus,
  Minus,
  Sparkles,
  ArrowRight,
  Gift,
  Check,
  CreditCard,
  MapPin,
  Calendar,
} from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

export default function CartDrawer() {
  const { items, isOpen, total, itemCount, setIsOpen, updateQuantity, removeItem, clearCart } =
    useCart();
  const [promoCode, setPromoCode] = useState("");
  const [discountPercent, setDiscountPercent] = useState(0);
  const [engravingFree, setEngravingFree] = useState(false);
  const [checkoutStep, setCheckoutStep] = useState<"cart" | "delivery" | "payment" | "success">(
    "cart",
  );
  const [appliedCodeName, setAppliedCodeName] = useState("");

  // Checkout form state
  const [deliveryAddress, setDeliveryAddress] = useState("");
  const [clientPhone, setClientPhone] = useState("");
  const [engravingText, setEngravingText] = useState("");

  const handleApplyPromo = (e: React.FormEvent) => {
    e.preventDefault();
    const code = promoCode.trim().toUpperCase();

    if (code === "AMBERCONNOISSEUR20") {
      setDiscountPercent(20);
      setAppliedCodeName("AMBERCONNOISSEUR20 (20% Off)");
      toast.success("Promo Code Applied", {
        description: "20% discount has been subtracted from your total!",
      });
      setPromoCode("");
    } else if (code === "GOLDENENGRAVE") {
      setEngravingFree(true);
      setAppliedCodeName("GOLDENENGRAVE (Free Monogram)");
      toast.success("Promo Code Applied", {
        description: "Complementary custom cap engraving activated!",
      });
      setPromoCode("");
    } else {
      toast.error("Invalid Code", { description: "The promo key was not found or is expired." });
    }
  };

  const removeAppliedPromo = () => {
    setDiscountPercent(0);
    setEngravingFree(false);
    setAppliedCodeName("");
    toast.info("Promo Code Removed");
  };

  const formatNaira = (value: number) => {
    return "₦" + value.toLocaleString();
  };

  const discountAmount = Math.round((total * discountPercent) / 100);
  const shippingFee = itemCount > 0 ? 2500 : 0;
  const finalTotal = total - discountAmount + shippingFee;

  const handleStartCheckout = () => {
    if (items.length === 0) return;
    setCheckoutStep("delivery");
  };

  const handleDeliverySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!deliveryAddress.trim()) {
      toast.error("Please enter a shipping address.");
      return;
    }
    setCheckoutStep("payment");
  };

  const handlePlaceOrder = () => {
    setCheckoutStep("success");

    // Insert into order tracking in localStorage for the dashboard!
    try {
      const demoUser = localStorage.getItem("amber_demo_user");
      const orderItemsStr = items.map((item) => `${item.name} (${item.size})`).join(", ");

      const newOrder = {
        id: "ALR-" + Math.floor(1000 + Math.random() * 9000),
        date: new Date().toLocaleDateString("en-US", {
          month: "long",
          day: "numeric",
          year: "numeric",
        }),
        items: orderItemsStr,
        total: formatNaira(finalTotal),
        status: "Poured" as const,
        progress: 1,
      };

      // Put in list of orders
      const storedOrders = localStorage.getItem("amber_larose_orders") || "[]";
      const ordersList = JSON.parse(storedOrders);
      ordersList.unshift(newOrder);
      localStorage.setItem("amber_larose_orders", JSON.stringify(ordersList));

      // Also trigger updating client points
      if (demoUser) {
        const parsed = JSON.parse(demoUser);
        parsed.points = (parsed.points || 0) + Math.round(finalTotal / 1000) * 10;
        localStorage.setItem("amber_demo_user", JSON.stringify(parsed));
      }
    } catch (e) {
      console.error("Error saving mock order", e);
    }

    toast.success("Order Received", {
      description: "Your bespoke perfume batch has entered formulation!",
    });
    clearCart();
  };

  const resetDrawer = () => {
    setIsOpen(false);
    // Wait for slide-out animation before resetting step
    setTimeout(() => {
      setCheckoutStep("cart");
      setDeliveryAddress("");
      setClientPhone("");
      setEngravingText("");
    }, 400);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* OVERLAY */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={resetDrawer}
            className="fixed inset-0 z-50 bg-burgundy/50 backdrop-blur-xs"
          />

          {/* DRAWER CANVAS */}
          <motion.div
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", damping: 25, stiffness: 220 }}
            className="fixed right-0 top-0 bottom-0 z-50 flex h-full w-full max-w-md flex-col bg-[#FBF9F6] shadow-2xl border-l border-burgundy/10 text-burgundy"
          >
            {/* HEADER */}
            <div className="flex items-center justify-between border-b border-burgundy/10 px-6 py-5 bg-background">
              <div className="flex items-center gap-2">
                <ShoppingBag size={18} className="text-gold" />
                <h3 className="font-display text-xl italic font-medium">
                  {checkoutStep === "cart" && "Your Selection Suite"}
                  {checkoutStep === "delivery" && "Shipping Sanctuary"}
                  {checkoutStep === "payment" && "Private Checkout"}
                  {checkoutStep === "success" && "Order Decanted"}
                </h3>
              </div>
              <button
                onClick={resetDrawer}
                className="rounded-full p-2 hover:bg-cream hover:text-gold transition-colors text-burgundy/60"
              >
                <X size={18} />
              </button>
            </div>

            {/* CONTENT STEPS */}
            <div className="flex-1 overflow-y-auto px-6 py-6">
              {/* STEP 1: CART ITEMS */}
              {checkoutStep === "cart" && (
                <div className="h-full flex flex-col justify-between">
                  {items.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-20 text-center h-full">
                      <div className="h-16 w-16 rounded-full bg-cream flex items-center justify-center text-burgundy/40 border border-burgundy/5 mb-4">
                        <ShoppingBag size={24} />
                      </div>
                      <p className="font-display italic text-lg text-burgundy">
                        Your suite is empty
                      </p>
                      <p className="text-xs text-burgundy/50 mt-1 max-w-xs leading-relaxed">
                        Explore our Timeless and Designer perfume collections and add standard or
                        custom bottles.
                      </p>
                      <button
                        onClick={resetDrawer}
                        className="mt-6 rounded-full border border-gold bg-cream px-6 py-2.5 text-xs font-semibold uppercase tracking-wider text-burgundy hover:bg-gold-soft/20 transition-all"
                      >
                        Bespoke Boutique
                      </button>
                    </div>
                  ) : (
                    <div className="space-y-6">
                      <div className="space-y-4">
                        {items.map((item) => (
                          <motion.div
                            key={item.id}
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="flex gap-4 bg-background p-4 rounded-xl border border-burgundy/5 shadow-sm relative overflow-hidden"
                          >
                            <img
                              src={item.img}
                              alt={item.name}
                              referrerPolicy="no-referrer"
                              className="h-16 w-16 rounded-md object-cover border border-burgundy/10"
                            />
                            <div className="flex-1 min-w-0">
                              <h4 className="font-display text-base italic leading-tight text-burgundy truncate">
                                {item.name}
                              </h4>
                              <p className="text-[10px] uppercase tracking-wider text-gold font-bold mt-0.5">
                                Eau de Parfum • {item.size}
                              </p>

                              <div className="flex items-center justify-between mt-3">
                                <div className="flex items-center border border-burgundy/10 rounded-full bg-cream/30 overflow-hidden">
                                  <button
                                    onClick={() => updateQuantity(item.id, item.quantity - 1)}
                                    className="p-1.5 px-2.5 text-burgundy/60 hover:text-gold hover:bg-cream transition-colors"
                                  >
                                    <Minus size={10} />
                                  </button>
                                  <span className="font-mono text-xs px-2 font-medium">
                                    {item.quantity}
                                  </span>
                                  <button
                                    onClick={() => updateQuantity(item.id, item.quantity + 1)}
                                    className="p-1.5 px-2.5 text-burgundy/60 hover:text-gold hover:bg-cream transition-colors"
                                  >
                                    <Plus size={10} />
                                  </button>
                                </div>
                                <span className="font-display font-medium text-sm text-burgundy">
                                  {formatNaira(item.priceNum * item.quantity)}
                                </span>
                              </div>
                            </div>
                            <button
                              onClick={() => {
                                removeItem(item.id);
                                toast.info("Item removed", {
                                  description: `${item.name} has been taken out of your cart.`,
                                });
                              }}
                              className="absolute top-3 right-3 text-burgundy/30 hover:text-red-500 transition-colors p-1"
                              title="Delete Item"
                            >
                              <Trash2 size={13} />
                            </button>
                          </motion.div>
                        ))}
                      </div>

                      {/* PROMO CODES SECTION */}
                      <div className="border-t border-b border-burgundy/10 py-5 my-6">
                        {appliedCodeName ? (
                          <div className="flex items-center justify-between bg-gold/15 border border-gold/30 rounded-xl px-4 py-3 text-xs">
                            <span className="flex items-center gap-1.5 font-semibold text-burgundy">
                              <Gift size={14} className="text-gold" />
                              Applied: {appliedCodeName}
                            </span>
                            <button
                              onClick={removeAppliedPromo}
                              className="text-burgundy/40 hover:text-red-500 underline font-semibold transition-colors"
                            >
                              Remove
                            </button>
                          </div>
                        ) : (
                          <form onSubmit={handleApplyPromo} className="flex gap-2">
                            <input
                              type="text"
                              value={promoCode}
                              onChange={(e) => setPromoCode(e.target.value)}
                              placeholder="PROMO CODE (e.g. AMBERCONNOISSEUR20)"
                              className="flex-1 bg-background text-xs uppercase tracking-wider px-4 py-3 rounded-full border border-burgundy/15 focus:outline-none focus:border-gold focus:ring-1 focus:ring-gold"
                            />
                            <button
                              type="submit"
                              className="rounded-full bg-burgundy hover:bg-burgundy-deep text-cream text-[10px] font-bold uppercase tracking-wider px-5 py-3 transition-colors shadow-xs"
                            >
                              Apply
                            </button>
                          </form>
                        )}
                        <p className="text-[10px] text-burgundy/50 mt-2 italic">
                          💡 Have loyalty keys? Use your codes from the{" "}
                          <strong>Client Privileges</strong> section on your dashboard!
                        </p>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* STEP 2: DELIVERY DETAILS */}
              {checkoutStep === "delivery" && (
                <form
                  onSubmit={handleDeliverySubmit}
                  className="space-y-5 h-full flex flex-col justify-between"
                >
                  <div className="space-y-5">
                    <span className="text-[10px] uppercase tracking-[0.25em] text-gold font-bold flex items-center gap-1">
                      <MapPin size={12} /> Delivery Sanctuary Coordinates
                    </span>

                    <div>
                      <label className="block text-xs uppercase tracking-wider text-burgundy/70 font-medium mb-1.5">
                        Client Phone Number
                      </label>
                      <input
                        type="tel"
                        required
                        value={clientPhone}
                        onChange={(e) => setClientPhone(e.target.value)}
                        placeholder="e.g. +234 803 123 4567"
                        className="w-full rounded-full border border-burgundy/15 bg-background py-3 px-5 text-sm focus:border-gold focus:outline-none focus:ring-1 focus:ring-gold"
                      />
                    </div>

                    <div>
                      <label className="block text-xs uppercase tracking-wider text-burgundy/70 font-medium mb-1.5">
                        Delivery Address
                      </label>
                      <textarea
                        required
                        rows={3}
                        value={deliveryAddress}
                        onChange={(e) => setDeliveryAddress(e.target.value)}
                        placeholder="Apartment suite, street address, estate, city, state"
                        className="w-full rounded-2xl border border-burgundy/15 bg-background py-3 px-5 text-sm focus:border-gold focus:outline-none focus:ring-1 focus:ring-gold resize-none"
                      />
                    </div>

                    <div className="p-4 bg-cream border border-gold/20 rounded-xl space-y-2">
                      <div className="flex justify-between text-xs font-semibold">
                        <span>Personalization Cap Engraving</span>
                        <span className="text-gold uppercase tracking-widest">
                          {engravingFree ? "FREE" : "Option available"}
                        </span>
                      </div>
                      <p className="text-[10px] text-burgundy/60 leading-relaxed font-light">
                        Personalize your bottles (up to 12 characters). Let us etch custom initials
                        on your brass caps.
                      </p>
                      <input
                        type="text"
                        maxLength={12}
                        value={engravingText}
                        onChange={(e) => setEngravingText(e.target.value)}
                        placeholder="Engrave (e.g. A.P. 2026)"
                        className="w-full rounded-full border border-burgundy/10 bg-background py-2.5 px-4 text-xs mt-1 focus:border-gold focus:outline-none"
                      />
                    </div>
                  </div>

                  <div className="pt-6 border-t border-burgundy/10 flex gap-4">
                    <button
                      type="button"
                      onClick={() => setCheckoutStep("cart")}
                      className="flex-1 rounded-full border border-burgundy/20 hover:bg-cream/40 py-3 text-xs font-bold uppercase tracking-wider"
                    >
                      Back to Selection
                    </button>
                    <button
                      type="submit"
                      className="flex-1 rounded-full bg-burgundy hover:bg-burgundy-deep text-cream py-3 text-xs font-bold uppercase tracking-wider transition-colors"
                    >
                      Proceed to Decanting
                    </button>
                  </div>
                </form>
              )}

              {/* STEP 3: PRIVATE CHECKOUT (PAYMENT SUMMARY) */}
              {checkoutStep === "payment" && (
                <div className="space-y-6 h-full flex flex-col justify-between">
                  <div className="space-y-5">
                    <span className="text-[10px] uppercase tracking-[0.25em] text-gold font-bold flex items-center gap-1">
                      <CreditCard size={12} /> Verification & Order Dispatch
                    </span>

                    <div className="bg-background border border-burgundy/10 rounded-2xl p-5 space-y-4">
                      <h4 className="font-display italic text-lg text-burgundy border-b border-burgundy/5 pb-2">
                        Summary of Purchase
                      </h4>

                      <div className="space-y-2 text-xs">
                        <div className="flex justify-between">
                          <span className="text-burgundy/60">Blended Batches ({itemCount})</span>
                          <span>{formatNaira(total)}</span>
                        </div>
                        {discountAmount > 0 && (
                          <div className="flex justify-between text-green-600 font-medium">
                            <span>Scent Privilege Discount</span>
                            <span>-{formatNaira(discountAmount)}</span>
                          </div>
                        )}
                        <div className="flex justify-between">
                          <span className="text-burgundy/60">Luxury Courier Delivery</span>
                          <span>{formatNaira(shippingFee)}</span>
                        </div>
                        {engravingText && (
                          <div className="flex justify-between text-gold font-semibold">
                            <span>Bespoke Brass Engraving</span>
                            <span>{engravingFree ? "FREE" : "₦3,500"}</span>
                          </div>
                        )}
                        <div className="border-t border-burgundy/10 pt-3 flex justify-between text-sm font-bold mt-2">
                          <span>Total Sovereign Bill</span>
                          <span className="text-gold font-mono">
                            {formatNaira(finalTotal + (engravingText && !engravingFree ? 3500 : 0))}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="bg-cream/50 border border-gold/30 rounded-2xl p-4 text-xs leading-relaxed space-y-2.5">
                      <div className="flex items-center gap-1.5 font-bold text-gold">
                        <Sparkles size={14} /> Traditional Hand-Pour Commitment
                      </div>
                      <p className="font-light text-burgundy/80">
                        At Amber La Rose, we formulate all custom batches per order. Placing this
                        order initiates the decanting, 14-day oak maturation, and physical
                        verification inside our Lagos boutique vault.
                      </p>
                      <p className="text-[10px] text-burgundy/50 italic">
                        🔒 Safe & Secure. Paying Cash on Delivery or via Luxury Bank Transfer.
                      </p>
                    </div>
                  </div>

                  <div className="pt-6 border-t border-burgundy/10 flex gap-4">
                    <button
                      onClick={() => setCheckoutStep("delivery")}
                      className="flex-1 rounded-full border border-burgundy/20 hover:bg-cream/40 py-3 text-xs font-bold uppercase tracking-wider"
                    >
                      Back to Address
                    </button>
                    <button
                      onClick={handlePlaceOrder}
                      className="flex-1 rounded-full bg-burgundy hover:bg-burgundy-deep text-cream py-3 text-xs font-bold uppercase tracking-wider transition-colors shadow-md"
                    >
                      Place Blending Order
                    </button>
                  </div>
                </div>
              )}

              {/* STEP 4: SUCCESS OVERVIEW */}
              {checkoutStep === "success" && (
                <div className="flex flex-col items-center justify-center text-center py-10 h-full">
                  <div className="h-20 w-20 rounded-full bg-gold/10 border-2 border-gold flex items-center justify-center text-gold mb-6 animate-pulse">
                    <Check size={36} />
                  </div>

                  <span className="text-[10px] uppercase tracking-[0.3em] text-gold font-bold">
                    Apothecary Flow Activated
                  </span>
                  <h3 className="font-display italic text-3xl text-burgundy mt-2">
                    Bespoke Order Confirmed
                  </h3>

                  <p className="text-xs text-burgundy/70 mt-3 max-w-sm leading-relaxed font-light">
                    Your luxury flacons have entered formulation. The oils will mature over the next
                    few days in glass chambers before decanting and laser etching.
                  </p>

                  <div className="bg-background border border-burgundy/10 rounded-2xl p-5 w-full mt-8 text-left space-y-3.5">
                    <div className="flex items-center gap-3">
                      <div className="h-8 w-8 rounded-full bg-cream flex items-center justify-center text-burgundy/60 border border-burgundy/5">
                        <Calendar size={14} />
                      </div>
                      <div>
                        <p className="text-[10px] uppercase tracking-wider text-burgundy/40">
                          Estimated Aging Finish
                        </p>
                        <p className="text-xs font-semibold text-burgundy">In exactly 14 Days</p>
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      <div className="h-8 w-8 rounded-full bg-cream flex items-center justify-center text-burgundy/60 border border-burgundy/5">
                        <ShoppingBag size={14} />
                      </div>
                      <div>
                        <p className="text-[10px] uppercase tracking-wider text-burgundy/40">
                          Status Tracking Room
                        </p>
                        <p className="text-xs font-light text-burgundy/80">
                          Now viewable in your <strong>Client Suite Dashboard</strong> under "My
                          Orders & Aging".
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="w-full mt-8 space-y-3">
                    <Link
                      to="/dashboard"
                      onClick={resetDrawer}
                      className="w-full block rounded-full bg-burgundy hover:bg-burgundy-deep text-cream text-xs font-semibold uppercase tracking-wider py-3.5 text-center transition-all shadow-md"
                    >
                      Enter Client Dashboard Suite
                    </Link>
                    <button
                      onClick={resetDrawer}
                      className="w-full rounded-full border border-burgundy/10 hover:bg-cream/40 text-burgundy text-xs font-semibold uppercase tracking-wider py-3 transition-all"
                    >
                      Continue Exploring Boutique
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* BILL FOOTER BREAKDOWN (Only visible on Step 1) */}
            {checkoutStep === "cart" && items.length > 0 && (
              <div className="border-t border-burgundy/10 bg-background px-6 py-6 space-y-4">
                <div className="space-y-1.5 text-xs">
                  <div className="flex justify-between">
                    <span className="text-burgundy/60">Blended Subtotal</span>
                    <span className="font-mono">{formatNaira(total)}</span>
                  </div>
                  {discountAmount > 0 && (
                    <div className="flex justify-between text-green-600">
                      <span>Privilege Discount ({discountPercent}%)</span>
                      <span className="font-mono">-{formatNaira(discountAmount)}</span>
                    </div>
                  )}
                  <div className="flex justify-between">
                    <span className="text-burgundy/60">Luxury Courier Delivery</span>
                    <span className="font-mono">{formatNaira(shippingFee)}</span>
                  </div>
                  <div className="border-t border-burgundy/5 pt-3 flex justify-between text-sm font-bold">
                    <span>Estimated Sovereign Bill</span>
                    <span className="text-gold font-mono">{formatNaira(finalTotal)}</span>
                  </div>
                </div>

                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={handleStartCheckout}
                  className="w-full rounded-full bg-burgundy hover:bg-burgundy-deep text-cream text-xs font-semibold uppercase tracking-wider py-4 shadow-md flex items-center justify-center gap-2 group"
                >
                  Proceed to Order{" "}
                  <ArrowRight
                    size={14}
                    className="group-hover:translate-x-0.5 transition-transform"
                  />
                </motion.button>
              </div>
            )}
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
