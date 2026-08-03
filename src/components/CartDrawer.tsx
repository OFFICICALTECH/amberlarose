import { Link, useNavigate } from "@tanstack/react-router";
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
  Building,
  Lock,
} from "lucide-react";
import { useState, useEffect } from "react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { DbOrder } from "@/lib/orders";

export default function CartDrawer() {
  const navigate = useNavigate();
  const { items, isOpen, total, itemCount, setIsOpen, updateQuantity, removeItem, clearCart } =
    useCart();
  const [promoCode, setPromoCode] = useState("");
  const [discountPercent, setDiscountPercent] = useState(0);
  const [engravingFree, setEngravingFree] = useState(false);
  const [checkoutStep, setCheckoutStep] = useState<"cart" | "delivery" | "payment" | "success">(
    "cart",
  );
  const [appliedCodeName, setAppliedCodeName] = useState("");

  // User auth state
  const [userSession, setUserSession] = useState<{
    id: string;
    email: string;
    name?: string;
  } | null>(null);
  const [isVerifiedEmail, setIsVerifiedEmail] = useState(true);
  const [resendingEmail, setResendingEmail] = useState(false);

  // Checkout form state
  const [customerName, setCustomerName] = useState("");
  const [customerEmail, setCustomerEmail] = useState("");
  const [clientPhone, setClientPhone] = useState("");
  const [clientWhatsapp, setClientWhatsapp] = useState("");
  const [deliveryAddress, setDeliveryAddress] = useState("");
  const [engravingText, setEngravingText] = useState("");
  const [paymentMethod] = useState<"bank_transfer">("bank_transfer");

  const [isSubmittingOrder, setIsSubmittingOrder] = useState(false);
  const [createdOrder, setCreatedOrder] = useState<DbOrder | null>(null);

  // Load active auth session & pre-fill delivery details if available
  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session && session.user) {
        const u = session.user;
        setUserSession({
          id: u.id,
          email: u.email || "",
          name: u.user_metadata?.full_name || u.email?.split("@")[0] || "",
        });

        const isConfirmed = !!u.email_confirmed_at || u.app_metadata?.provider === "google";
        setIsVerifiedEmail(isConfirmed);

        setCustomerEmail(u.email || "");
        setCustomerName(u.user_metadata?.full_name || "");
        if (u.user_metadata?.phone) setClientPhone(u.user_metadata.phone);
        if (u.user_metadata?.whatsapp_number) setClientWhatsapp(u.user_metadata.whatsapp_number);
        if (u.user_metadata?.delivery_address) setDeliveryAddress(u.user_metadata.delivery_address);

        // Also attempt loading profile from database
        supabase
          .from("profiles")
          .select("*")
          .eq("id", u.id)
          .single()
          .then(({ data: prof }) => {
            if (prof) {
              if (prof.full_name) setCustomerName(prof.full_name);
              if (prof.phone) setClientPhone(prof.phone);
              if (prof.whatsapp_number) setClientWhatsapp(prof.whatsapp_number);
              if (prof.delivery_address) setDeliveryAddress(prof.delivery_address);
            }
          });
      } else {
        setUserSession(null);
        setIsVerifiedEmail(true);
      }
    });
  }, [isOpen]);

  const handleResendCheckoutConfirmation = async () => {
    const target = customerEmail || userSession?.email;
    if (!target) return;

    setResendingEmail(true);
    const { error } = await supabase.auth.resend({
      type: "signup",
      email: target,
      options: {
        emailRedirectTo: `${window.location.origin}/login?verified=true`,
      },
    });
    setResendingEmail(false);

    if (error) {
      toast.error("Failed to resend email", { description: error.message });
    } else {
      toast.success("Confirmation Email Sent!", {
        description: `We sent a new confirmation link to ${target}. Please check your inbox.`,
      });
    }
  };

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

    if (!userSession) {
      toast.error("Account Required", {
        description: "Please log in or register before placing an order.",
      });
      resetDrawer();
      navigate({ to: "/login" });
      return;
    }

    if (!isVerifiedEmail) {
      toast.error("Email Verification Required", {
        description: "Please verify your email address before placing an order.",
      });
      return;
    }

    setCheckoutStep("delivery");
  };

  const handleDeliverySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!deliveryAddress.trim()) {
      toast.error("Please enter a shipping address.");
      return;
    }
    if (!clientPhone.trim()) {
      toast.error("Please enter a phone number.");
      return;
    }

    // Save or sync complete profile details to database
    if (userSession?.id) {
      try {
        await supabase.from("profiles").upsert({
          id: userSession.id,
          full_name: customerName,
          email: customerEmail || userSession.email,
          phone: clientPhone,
          whatsapp_number: clientWhatsapp || clientPhone,
          delivery_address: deliveryAddress,
          role: "customer",
        });
      } catch (err) {
        console.error("Failed to update profile during checkout:", err);
      }
    }

    setCheckoutStep("payment");
  };

  const handlePlaceOrder = async () => {
    if (!userSession) {
      toast.error("Please log in first");
      resetDrawer();
      navigate({ to: "/login" });
      return;
    }

    setIsSubmittingOrder(true);
    toast.loading("Securing order in apothecary database...");

    const idempotencyKey = typeof crypto !== "undefined" && crypto.randomUUID ? crypto.randomUUID() : Math.random().toString(36).substring(2) + Date.now().toString(36);

    const orderItemsPayload = items.map((item) => ({
      productId: item.productId,
      productName: item.name,
      size: item.size,
      unitPrice: item.priceNum,
      quantity: item.quantity,
    }));

    const { data: checkoutRes, error: checkoutError } = await supabase.functions.invoke("checkout", {
      body: {
        userId: userSession.id,
        customerDetails: {
          name: customerName || userSession.name || "Valued Customer",
          email: customerEmail || userSession.email,
          phone: clientPhone,
          whatsapp: clientWhatsapp || clientPhone,
          address: deliveryAddress,
        },
        items: orderItemsPayload,
        promoCode: promoCode.trim().toUpperCase(),
        engravingText: engravingText,
        paymentMethod: paymentMethod,
        idempotencyKey,
      },
    });

    const error = checkoutError?.message || checkoutRes?.error;
    const order = checkoutRes?.order;

    toast.dismiss();
    setIsSubmittingOrder(false);

    if (error || !order) {
      toast.error("Failed to create order", { description: error || "Please try again." });
      return;
    }

    setCreatedOrder(order);

    // Bank Transfer — direct to success/dashboard
    toast.success("Order Created!", {
      description: "Your order has been received. Please complete your bank transfer.",
    });
    setCheckoutStep("success");
    clearCart();
  };

  const resetDrawer = () => {
    setIsOpen(false);
    setTimeout(() => {
      setCheckoutStep("cart");
      setCreatedOrder(null);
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
                  {checkoutStep === "success" && "Order Received"}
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
              {/* UNVERIFIED EMAIL ALERT IN CART */}
              {userSession && !isVerifiedEmail && (
                <div className="mb-5 bg-amber-50 border border-amber-200 p-4 rounded-xl text-amber-900 text-xs space-y-2">
                  <p className="font-semibold text-amber-950">Email Verification Required</p>
                  <p className="text-amber-800">
                    Please verify your email address before placing an order. We sent a link to{" "}
                    <strong>{customerEmail || userSession.email}</strong>.
                  </p>
                  <button
                    type="button"
                    onClick={handleResendCheckoutConfirmation}
                    disabled={resendingEmail}
                    className="w-full bg-amber-600 hover:bg-amber-700 text-white py-2 px-3 rounded-full text-xs font-semibold transition-colors disabled:opacity-60 shadow-xs mt-1"
                  >
                    {resendingEmail ? "Sending..." : "Resend Confirmation Email"}
                  </button>
                </div>
              )}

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
                  <div className="space-y-4">
                    <span className="text-[10px] uppercase tracking-[0.25em] text-gold font-bold flex items-center gap-1">
                      <MapPin size={12} /> Delivery Sanctuary Coordinates
                    </span>

                    <div>
                      <label className="block text-xs uppercase tracking-wider text-burgundy/70 font-medium mb-1">
                        Full Name *
                      </label>
                      <input
                        type="text"
                        required
                        value={customerName}
                        onChange={(e) => setCustomerName(e.target.value)}
                        placeholder="Client Name"
                        className="w-full rounded-full border border-burgundy/15 bg-background py-2.5 px-4 text-sm focus:border-gold focus:outline-none"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs uppercase tracking-wider text-burgundy/70 font-medium mb-1">
                          Phone Number *
                        </label>
                        <input
                          type="tel"
                          required
                          value={clientPhone}
                          onChange={(e) => setClientPhone(e.target.value)}
                          placeholder="+234 803 123 4567"
                          className="w-full rounded-full border border-burgundy/15 bg-background py-2.5 px-4 text-sm focus:border-gold focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="block text-xs uppercase tracking-wider text-burgundy/70 font-medium mb-1">
                          WhatsApp Number *
                        </label>
                        <input
                          type="tel"
                          required
                          value={clientWhatsapp}
                          onChange={(e) => setClientWhatsapp(e.target.value)}
                          placeholder="+234 803 123 4567"
                          className="w-full rounded-full border border-burgundy/15 bg-background py-2.5 px-4 text-sm focus:border-gold focus:outline-none"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs uppercase tracking-wider text-burgundy/70 font-medium mb-1">
                        Delivery Address *
                      </label>
                      <textarea
                        required
                        rows={3}
                        value={deliveryAddress}
                        onChange={(e) => setDeliveryAddress(e.target.value)}
                        placeholder="Apartment suite, street address, estate, city, state"
                        className="w-full rounded-2xl border border-burgundy/15 bg-background py-2.5 px-4 text-sm focus:border-gold focus:outline-none resize-none"
                      />
                    </div>

                    <div className="p-4 bg-cream border border-gold/20 rounded-xl space-y-2">
                      <div className="flex justify-between text-xs font-semibold">
                        <span>Personalization Cap Engraving</span>
                        <span className="text-gold uppercase tracking-widest">
                          {engravingFree ? "FREE" : "Option available"}
                        </span>
                      </div>
                      <input
                        type="text"
                        maxLength={12}
                        value={engravingText}
                        onChange={(e) => setEngravingText(e.target.value)}
                        placeholder="Engrave initials (e.g. A.P. 2026)"
                        className="w-full rounded-full border border-burgundy/10 bg-background py-2 px-4 text-xs focus:border-gold focus:outline-none"
                      />
                    </div>
                  </div>

                  <div className="pt-6 border-t border-burgundy/10 flex gap-4">
                    <button
                      type="button"
                      onClick={() => setCheckoutStep("cart")}
                      className="flex-1 rounded-full border border-burgundy/20 hover:bg-cream/40 py-3 text-xs font-bold uppercase tracking-wider"
                    >
                      Back
                    </button>
                    <button
                      type="submit"
                      className="flex-1 rounded-full bg-burgundy hover:bg-burgundy-deep text-cream py-3 text-xs font-bold uppercase tracking-wider transition-colors"
                    >
                      Proceed to Payment
                    </button>
                  </div>
                </form>
              )}

              {/* STEP 3: PRIVATE CHECKOUT & PAYMENT SELECTION */}
              {checkoutStep === "payment" && (
                <div className="space-y-6 h-full flex flex-col justify-between">
                  <div className="space-y-5">
                    <span className="text-[10px] uppercase tracking-[0.25em] text-gold font-bold flex items-center gap-1">
                      <CreditCard size={12} /> Payment Method & Verification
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
                          <span className="text-burgundy/60">Courier Delivery</span>
                          <span>{formatNaira(shippingFee)}</span>
                        </div>
                        <div className="border-t border-burgundy/10 pt-3 flex justify-between text-sm font-bold mt-2">
                          <span>Total Sovereign Bill</span>
                          <span className="text-gold font-mono">
                            {formatNaira(finalTotal + (engravingText && !engravingFree ? 3500 : 0))}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* PAYMENT METHOD — BANK TRANSFER ONLY */}
                    <div className="space-y-3">
                      <p className="text-xs uppercase tracking-wider text-burgundy/70 font-semibold">
                        Payment Method:
                      </p>

                      <div className="flex items-center justify-between p-3.5 rounded-xl border border-gold bg-gold/10 font-semibold">
                        <div className="flex items-center gap-3">
                          <Building size={18} className="text-gold" />
                          <div>
                            <span className="text-xs block font-medium">Direct Bank Transfer</span>
                            <span className="text-[10px] text-burgundy/50">
                              Manual transfer — admin confirms after verification
                            </span>
                          </div>
                        </div>
                        <input type="radio" name="payMethod" checked readOnly className="accent-burgundy" />
                      </div>

                      <div className="p-4 bg-cream border border-gold/30 rounded-xl text-xs space-y-1">
                        <p className="font-bold text-burgundy">After placing your order:</p>
                        <p className="text-burgundy/80">
                          Your bank account details will appear in your <strong>Dashboard</strong>. Transfer the exact amount and submit your payment proof there.
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="pt-6 border-t border-burgundy/10 flex gap-4">
                    <button
                      onClick={() => setCheckoutStep("delivery")}
                      className="flex-1 rounded-full border border-burgundy/20 hover:bg-cream/40 py-3 text-xs font-bold uppercase tracking-wider"
                    >
                      Back
                    </button>
                    <button
                      onClick={handlePlaceOrder}
                      disabled={isSubmittingOrder}
                      className="flex-1 rounded-full bg-burgundy hover:bg-burgundy-deep text-cream py-3 text-xs font-bold uppercase tracking-wider transition-colors shadow-md disabled:opacity-60"
                    >
                      {isSubmittingOrder ? "Creating Order..." : "Confirm & Pay"}
                    </button>
                  </div>
                </div>
              )}

              {/* STEP 4: SUCCESS OVERVIEW WITH UNIQUE ORDER ID */}
              {checkoutStep === "success" && createdOrder && (
                <div className="flex flex-col items-center justify-center text-center py-6 h-full">
                  <div className="h-16 w-16 rounded-full bg-gold/10 border-2 border-gold flex items-center justify-center text-gold mb-4 animate-pulse">
                    <Check size={32} />
                  </div>

                  <span className="text-[10px] uppercase tracking-[0.3em] text-gold font-bold">
                    Order Confirmation
                  </span>
                  <h3 className="font-display italic text-2xl text-burgundy mt-1">
                    Your order has been received successfully.
                  </h3>

                  {/* DISPLAY UNIQUE ORDER ID & PAYMENT REFERENCE */}
                  <div className="my-5 bg-gold/15 border border-gold/40 rounded-2xl px-6 py-4 w-full space-y-3">
                    <div>
                      <p className="text-[10px] uppercase tracking-widest text-burgundy/60 font-semibold">
                        Your Unique Order ID
                      </p>
                      <h2 className="font-mono text-2xl font-bold text-burgundy mt-0.5 tracking-wider">
                        {createdOrder.order_number}
                      </h2>
                    </div>
                    {createdOrder.payment_reference && (
                      <div className="border-t border-gold/30 pt-2">
                        <p className="text-[10px] uppercase tracking-widest text-burgundy/60 font-semibold">
                          Payment Reference
                        </p>
                        <p className="font-mono text-lg font-bold text-gold mt-0.5 tracking-wider">
                          {createdOrder.payment_reference}
                        </p>
                      </div>
                    )}
                  </div>

                  <div className="bg-background border border-burgundy/10 rounded-2xl p-4 w-full text-left space-y-2 text-xs">
                    <div className="flex justify-between">
                      <span className="text-burgundy/60">Total Amount:</span>
                      <span className="font-mono font-bold text-gold">
                        {formatNaira(createdOrder.total_amount)}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-burgundy/60">Payment Method:</span>
                      <span className="uppercase font-semibold">Direct Bank Transfer</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-burgundy/60">Order Status:</span>
                      <span className="font-semibold">{createdOrder.order_status}</span>
                    </div>
                  </div>

                  <div className="w-full mt-6 space-y-3">
                    <Link
                      to="/dashboard"
                      onClick={resetDrawer}
                      className="w-full block rounded-full bg-burgundy hover:bg-burgundy-deep text-cream text-xs font-semibold uppercase tracking-wider py-3.5 text-center transition-all shadow-md"
                    >
                      View Bank Details & Submit Transfer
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
