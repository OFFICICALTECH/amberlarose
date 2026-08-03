import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState, useEffect, useCallback } from "react";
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
  User as UserIcon,
  Phone,
  MessageSquare,
  MapPin,
  Lock,
  RefreshCw,
  Building,
  Upload,
  Copy,
  CheckCheck,
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { supabase } from "@/integrations/supabase/client";
import { fetchUserOrders, DbOrder, getOrderStatusLabel, getOrderStatusColor } from "@/lib/orders";
import { getActiveBankAccount, submitPaymentProof, BankAccount } from "@/lib/payments";
import AdminDashboard from "@/components/AdminDashboard";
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

interface UserProfile {
  id: string;
  email: string;
  fullName: string;
  phone: string;
  whatsappNumber: string;
  deliveryAddress: string;
  role: string;
}

function CustomerDashboard() {
  const navigate = useNavigate();
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<
    "orders" | "profile" | "rewards" | "account" | "admin"
  >("orders");

  // Real orders from Supabase
  const [orders, setOrders] = useState<DbOrder[]>([]);
  const [loadingOrders, setLoadingOrders] = useState(false);
  const [isEmailVerified, setIsEmailVerified] = useState(true);
  const [resendingConfirmation, setResendingConfirmation] = useState(false);

  // Bank account for payment instructions
  const [activeBankAccount, setActiveBankAccount] = useState<BankAccount | null>(null);

  const [paymentFormOrderId, setPaymentFormOrderId] = useState<string | null>(null);
  const [transactionReference, setTransactionReference] = useState("");
  const [bankUsed, setBankUsed] = useState("");
  const [amountTransferred, setAmountTransferred] = useState("");
  const [proofFile, setProofFile] = useState<File | null>(null);
  const [submittingPayment, setSubmittingPayment] = useState(false);
  const [copiedAcct, setCopiedAcct] = useState(false);
  const [copiedRef, setCopiedRef] = useState(false);

  // Profile Edit State
  const [editName, setEditName] = useState("");
  const [editPhone, setEditPhone] = useState("");
  const [editWhatsapp, setEditWhatsapp] = useState("");
  const [editAddress, setEditAddress] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [updatingProfile, setUpdatingProfile] = useState(false);

  // Scent profile interactive state
  const [scentProfile, setScentProfile] = useState<ScentProfile>({
    floral: 30,
    woody: 50,
    spicy: 20,
    fresh: 40,
  });

  const loadUserData = useCallback(async () => {
    try {
      const {
        data: { session },
      } = await supabase.auth.getSession();

      if (session && session.user) {
        const userId = session.user.id;
        const userEmail = session.user.email || "";

        const isConfirmed = !!session.user.email_confirmed_at || session.user.app_metadata?.provider === "google";
        setIsEmailVerified(isConfirmed);

        // Fetch user profile from database
        const { data: dbProfile } = await supabase
          .from("profiles")
          .select("*")
          .eq("id", userId)
          .single();

        // If no DB profile exists yet (e.g. first Google sign-in), create one automatically
        if (!dbProfile) {
          const googleFullName =
            session.user.user_metadata?.full_name ||
            session.user.user_metadata?.name ||
            userEmail.split("@")[0] ||
            "Valued Client";

          await supabase.from("profiles").upsert({
            id: userId,
            email: userEmail,
            full_name: googleFullName,
            role: "customer",
          });
        }

        const fullProfile: UserProfile = {
          id: userId,
          email: userEmail,
          fullName:
            dbProfile?.full_name ||
            session.user.user_metadata?.full_name ||
            session.user.user_metadata?.name ||
            userEmail.split("@")[0] ||
            "Valued Client",
          phone: dbProfile?.phone || session.user.user_metadata?.phone || "",
          whatsappNumber:
            dbProfile?.whatsapp_number || session.user.user_metadata?.whatsapp_number || "",
          deliveryAddress:
            dbProfile?.delivery_address || session.user.user_metadata?.delivery_address || "",
          role: dbProfile?.role || "customer",
        };

        setProfile(fullProfile);
        setEditName(fullProfile.fullName);
        setEditPhone(fullProfile.phone);
        setEditWhatsapp(fullProfile.whatsappNumber);
        setEditAddress(fullProfile.deliveryAddress);

        // Fetch user orders from Supabase
        setLoadingOrders(true);
        const userOrders = await fetchUserOrders(userId);
        setOrders(userOrders);
        setLoadingOrders(false);

        // Fetch active bank account for payment display
        const bankAcct = await getActiveBankAccount();
        setActiveBankAccount(bankAcct);
      } else {
        // Fallback for demo preview if not logged in
        const demoData = localStorage.getItem("amber_demo_user");
        if (demoData) {
          const parsed = JSON.parse(demoData);
          setProfile({
            id: "demo-user-id",
            email: parsed.email,
            fullName: parsed.name,
            phone: "+234 803 000 1122",
            whatsappNumber: "+234 803 000 1122",
            deliveryAddress: "Victoria Island, Lagos, Nigeria",
            role: "customer",
          });
        } else {
          toast.info("Please sign in first");
          navigate({ to: "/login" });
        }
      }
    } catch (err) {
      console.error("Session check error:", err);
    } finally {
      setLoading(false);
    }
  }, [navigate]);

  useEffect(() => {
    loadUserData();
  }, [loadUserData]);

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

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profile) return;

    setUpdatingProfile(true);

    const { error: profileErr } = await supabase.from("profiles").upsert({
      id: profile.id,
      full_name: editName,
      phone: editPhone,
      whatsapp_number: editWhatsapp,
      delivery_address: editAddress,
      updated_at: new Date().toISOString(),
    });

    if (profileErr) {
      toast.error("Failed to update profile", { description: profileErr.message });
      setUpdatingProfile(false);
      return;
    }

    if (newPassword.trim().length >= 6) {
      const { error: passErr } = await supabase.auth.updateUser({
        password: newPassword,
      });

      if (passErr) {
        toast.error("Password update failed", { description: passErr.message });
      } else {
        toast.success("Password Updated successfully!");
        setNewPassword("");
      }
    }

    toast.success("Profile Updated", { description: "Your customer details have been saved." });
    setProfile((prev) =>
      prev
        ? {
            ...prev,
            fullName: editName,
            phone: editPhone,
            whatsappNumber: editWhatsapp,
            deliveryAddress: editAddress,
          }
        : null,
    );
    setUpdatingProfile(false);
  };

  const getRecommendation = () => {
    const { floral, woody, spicy, fresh } = scentProfile;
    const maxVal = Math.max(floral, woody, spicy, fresh);
    if (maxVal === woody) {
      return {
        name: "Alpha Elite",
        desc: "Alpha Elite is not just a fragrance it's a statement of power and refinement. Crafted for those who lead.",
        notes:
          "Bergamot, Black Pepper, Pineapple, Lavender, Geranium, Sage, Amber, Musk, Woody Notes",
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
        desc: "Bloom is a fragrance that celebrates the beauty of becoming. Graceful yet captivating.",
        notes:
          "Bergamot, Mandarin, Neroli, Jasmine, Rose, Ylang-Ylang, Tuberose, Vanilla, Musk, Sandalwood, Patchouli",
        img: bloomImg,
      };
    } else {
      return {
        name: "Sweet Obsession",
        desc: "Sweet Obsession is the fragrance that lingers on your skin and in their thoughts.",
        notes:
          "Black Currant, Mandarin, Water Lotus, Peony, Jasmine, Rose Petals, Vanilla, Musk, Warm Woods",
        img: sweetObsessionImg,
      };
    }
  };

  const recommendedScent = getRecommendation();

  const handleSubmitPaymentProof = async (order: DbOrder) => {
    if (!transactionReference.trim() || !bankUsed.trim() || !amountTransferred.trim()) {
      toast.error("Please fill in all required fields.");
      return;
    }
    setSubmittingPayment(true);
    const result = await submitPaymentProof({
      orderId: order.id,
      amount: parseFloat(amountTransferred),
      bankUsed: bankUsed.trim(),
      transactionReference: transactionReference.trim(),
      proofUrl: null,
    });
    setSubmittingPayment(false);
    if (result.success) {
      toast.success("Payment Submitted!", {
        description: `Payment code ${result.payment_code} — Admin has been notified and will verify shortly.`,
      });
      setPaymentFormOrderId(null);
      setTransactionReference(""); setBankUsed(""); setAmountTransferred(""); setProofFile(null);
      const updatedOrders = await fetchUserOrders(order.user_id || "");
      setOrders(updatedOrders);
    } else {
      toast.error("Submission Failed", { description: result.error });
    }
  };

  const handleCopyAcctNumber = (acctNo: string) => {
    navigator.clipboard.writeText(acctNo).then(() => {
      setCopiedAcct(true);
      setTimeout(() => setCopiedAcct(false), 2000);
    });
  };

  const handleCopyRef = (ref: string) => {
    navigator.clipboard.writeText(ref).then(() => {
      setCopiedRef(true);
      setTimeout(() => setCopiedRef(false), 2000);
    });
  };

  const getProgressNumber = (status: string): number => {
    switch (status) {
      case "pending_payment": return 1;
      case "awaiting_payment_verification":
      case "payment_submitted_for_verification": return 2;
      case "payment_confirmed": return 3;
      case "processing": return 3;
      case "shipped": return 4;
      case "delivered": return 5;
      default: return 1;
    }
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

  const handleResendDashboardConfirmation = async () => {
    if (!profile?.email) return;
    setResendingConfirmation(true);
    const { error: resendErr } = await supabase.auth.resend({
      type: "signup",
      email: profile.email,
      options: {
        emailRedirectTo: `${window.location.origin}/login?verified=true`,
      },
    });
    setResendingConfirmation(false);

    if (resendErr) {
      toast.error("Failed to resend email", { description: resendErr.message });
    } else {
      toast.success("Confirmation Email Sent!", {
        description: `Sent a new verification link to ${profile.email}.`,
      });
    }
  };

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

      {/* UNVERIFIED EMAIL BANNER */}
      {!isEmailVerified && (
        <div className="bg-amber-500/10 border-b border-amber-500/20 py-3 px-6 text-amber-900 text-xs">
          <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <span className="font-semibold text-amber-950">Email Unverified:</span>
              <span>Please click the confirmation link sent to <strong>{profile?.email}</strong> to activate your account and place orders.</span>
            </div>
            <button
              onClick={handleResendDashboardConfirmation}
              disabled={resendingConfirmation}
              className="shrink-0 rounded-full bg-amber-600 hover:bg-amber-700 text-white px-4 py-1.5 text-[11px] font-semibold transition-colors disabled:opacity-60 shadow-xs"
            >
              {resendingConfirmation ? "Resending..." : "Resend Confirmation Email"}
            </button>
          </div>
        </div>
      )}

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
                {profile?.role === "admin" ? "Sovereign Administrator" : "Prestige Client"}
              </span>
              <span className="text-[10px] uppercase tracking-[0.2em] text-cream/70 font-mono">
                {profile?.email}
              </span>
            </div>
            <h1 className="mt-2 font-display text-4xl md:text-5xl italic font-light tracking-tight">
              Bonjour, {profile?.fullName || "Connoisseur"}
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
            </div>
          </motion.div>
        </div>
      </div>

      {/* DASHBOARD NAV & CONTENT */}
      <div className="flex-1 max-w-7xl w-full mx-auto px-6 py-10 lg:px-10 grid grid-cols-1 lg:grid-cols-4 gap-8">
        {/* SIDEBAR TABS */}
        <aside className="lg:col-span-1 flex flex-col gap-2">
          {[
            { id: "orders", label: "My Orders & Status", icon: Clock },
            { id: "profile", label: "Scent Profile Designer", icon: Sliders },
            { id: "rewards", label: "Client Privileges", icon: Gift },
            { id: "account", label: "My Profile & Address", icon: UserIcon },
            ...(profile?.role === "admin"
              ? [{ id: "admin", label: "Admin Management", icon: Shield }]
              : []),
          ].map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() =>
                  setActiveTab(tab.id as "orders" | "profile" | "rewards" | "account" | "admin")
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

          <div className="mt-6 rounded-xl bg-gradient-to-br from-[#1c0108] to-[#3a0b18] text-cream p-5 border border-burgundy/10 relative overflow-hidden">
            <span className="text-[10px] uppercase tracking-widest text-gold font-bold">
              Dedicated Support
            </span>
            <h4 className="font-display italic text-lg text-cream mt-1.5 leading-tight">
              Apothecary Concierge
            </h4>
            <p className="text-xs text-cream/60 mt-1 font-light leading-relaxed">
              Need custom decanting or bulk order inquiries? Chat directly on WhatsApp.
            </p>
            <a
              href="https://wa.me/2348000000000"
              target="_blank"
              rel="noreferrer"
              className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-gold hover:text-cream transition-colors"
            >
              <MessageSquare size={14} /> Open Concierge Chat
            </a>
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
                      Your Order History & Maturation Tracker
                    </h2>
                    <p className="text-xs text-burgundy/60 mt-1">
                      Track the maturation, payment, and shipment details of your custom orders.
                    </p>
                  </div>
                  <button
                    onClick={loadUserData}
                    className="p-2 rounded-full border border-burgundy/10 hover:bg-cream text-burgundy/60"
                    title="Refresh Orders"
                  >
                    <RefreshCw size={16} />
                  </button>
                </div>

                {loadingOrders ? (
                  <div className="text-center py-12">
                    <div className="h-8 w-8 border-2 border-burgundy border-t-transparent rounded-full animate-spin mx-auto" />
                    <p className="text-xs font-display italic text-burgundy mt-2">
                      Fetching your orders...
                    </p>
                  </div>
                ) : orders.length === 0 ? (
                  <div className="bg-background border border-burgundy/10 rounded-2xl p-10 text-center">
                    <ShoppingBag size={40} className="mx-auto text-burgundy/30 mb-3" />
                    <h3 className="font-display italic text-xl text-burgundy">
                      No orders placed yet
                    </h3>
                    <p className="text-xs text-burgundy/60 mt-1 max-w-sm mx-auto">
                      Explore our Timeless and Designer perfume collections and decant your first
                      bottle.
                    </p>
                    <Link
                      to="/"
                      className="mt-5 inline-block rounded-full bg-burgundy hover:bg-burgundy-deep text-cream text-xs font-semibold uppercase tracking-wider px-6 py-3 transition-colors shadow"
                    >
                      Browse Boutique
                    </Link>
                  </div>
                ) : (
                  orders.map((order) => {
                    const prog = getProgressNumber(order.order_status);
                    return (
                      <div
                        key={order.id}
                        className="bg-background border border-burgundy/10 rounded-2xl p-6 shadow-sm hover:shadow-md transition-all relative overflow-hidden"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-burgundy/5 pb-4">
                          <div>
                            <span className="text-[10px] uppercase tracking-wider text-burgundy/40 block">
                              Order Unique ID
                            </span>
                            <h4 className="font-display text-xl text-burgundy font-medium mt-0.5 font-mono">
                              {order.order_number}
                            </h4>
                            <p className="text-xs text-burgundy/60 mt-1">
                              {new Date(order.created_at).toLocaleDateString("en-US", {
                                month: "long",
                                day: "numeric",
                                year: "numeric",
                              })}{" "}
                              • Total:{" "}
                              <span className="font-semibold text-gold font-mono">
                                ₦{Number(order.total_amount).toLocaleString()}
                              </span>
                            </p>
                          </div>

                          <div className="flex flex-col items-end gap-1">
                            <span className={`text-[10px] uppercase tracking-wider font-bold px-3 py-1 rounded-full border ${getOrderStatusColor(order.order_status)}`}>
                              {getOrderStatusLabel(order.order_status)}
                            </span>
                            {order.payment_reference && (
                              <span className="text-[10px] font-mono text-burgundy/50">
                                Ref: {order.payment_reference}
                              </span>
                            )}
                          </div>
                        </div>

                        {/* ORDER ITEMS LIST */}
                        {order.order_items && order.order_items.length > 0 && (
                          <div className="py-4 border-b border-burgundy/5 space-y-2">
                            <p className="text-[10px] uppercase tracking-wider text-burgundy/40 font-bold">
                              Ordered Products
                            </p>
                            {order.order_items.map((item) => (
                              <div
                                key={item.id}
                                className="flex justify-between items-center text-xs"
                              >
                                <span className="font-medium text-burgundy">
                                  {item.product_name} ({item.size}) x{item.quantity}
                                </span>
                                <span className="font-mono text-burgundy/70">
                                  ₦{Number(item.total_price).toLocaleString()}
                                </span>
                              </div>
                            ))}
                          </div>
                        )}

                        {/* PROGRESS TRACKER */}
                        <div className="mt-5">
                          <p className="text-xs font-semibold uppercase tracking-wider text-burgundy/50 mb-3 flex items-center gap-1">
                            <Clock size={12} /> Live Fulfillment Status
                          </p>

                          <div className="grid grid-cols-5 gap-1 text-center relative mt-4">
                            <div className="absolute top-[14px] left-[10%] right-[10%] h-[2px] bg-burgundy/10 z-0" />
                            <div
                              className="absolute top-[14px] left-[10%] h-[2px] bg-gold z-0 transition-all duration-1000"
                              style={{ width: `${(Math.min(prog, 5) - 1) * 25}%` }}
                            />

                            {[
                              { step: 1, label: "Pending", desc: "Received" },
                              { step: 2, label: "Paid", desc: "Payment Confirmed" },
                              { step: 3, label: "Processing", desc: "Decanting Oils" },
                              { step: 4, label: "Shipped", desc: "In Courier Transit" },
                              { step: 5, label: "Delivered", desc: "Arrived at Address" },
                            ].map((s) => {
                              const isDone = prog >= s.step;
                              const isCurrent = prog === s.step;
                              return (
                                <div key={s.step} className="flex flex-col items-center z-10">
                                  <div
                                    className={`h-7 w-7 rounded-full flex items-center justify-center text-[11px] font-bold border transition-all ${
                                      isDone
                                        ? "bg-gold border-gold text-burgundy shadow-sm"
                                        : "bg-background border-burgundy/15 text-burgundy/40"
                                    } ${isCurrent ? "ring-4 ring-gold-soft/40 scale-110" : ""}`}
                                  >
                                    {isDone && s.step < prog ? "✓" : s.step}
                                  </div>
                                  <span
                                    className={`text-[10px] font-semibold mt-2 ${
                                      isDone ? "text-burgundy" : "text-burgundy/40"
                                    }`}
                                  >
                                    {s.label}
                                  </span>
                                </div>
                              );
                            })}
                          </div>
                        </div>

                        {/* BANK TRANSFER PAYMENT SECTION — shown when pending_payment */}
                        {order.order_status === "pending_payment" && (
                          <div className="mt-5 border-t border-burgundy/10 pt-5 space-y-3">
                            {/* Payment Reference */}
                            {order.payment_reference && (
                              <div className="bg-gold/10 border border-gold/30 rounded-xl px-4 py-3 flex items-center justify-between">
                                <div>
                                  <p className="text-[10px] uppercase tracking-widest text-burgundy/60 font-semibold">Your Payment Reference</p>
                                  <p className="font-mono text-lg font-bold text-burgundy mt-0.5 tracking-wider">{order.payment_reference}</p>
                                  <p className="text-[10px] text-burgundy/50 mt-0.5">Include this in your transfer narration if your bank allows it.</p>
                                </div>
                                <button
                                  type="button"
                                  onClick={() => handleCopyRef(order.payment_reference!)}
                                  className="text-gold hover:text-burgundy transition-colors p-2"
                                  title="Copy reference"
                                >
                                  {copiedRef ? <CheckCheck size={14} /> : <Copy size={14} />}
                                </button>
                              </div>
                            )}

                            {/* Bank Account Details */}
                            {activeBankAccount ? (
                              <div className="bg-cream border border-gold/30 rounded-xl p-4 text-xs space-y-2">
                                <p className="font-bold text-burgundy flex items-center gap-1.5">
                                  <Building size={13} className="text-gold" />
                                  Transfer to this account:
                                </p>
                                <div className="space-y-1.5 text-burgundy/80">
                                  <p><span className="font-semibold text-burgundy">Bank:</span> {activeBankAccount.bank_name}</p>
                                  <p><span className="font-semibold text-burgundy">Account Name:</span> {activeBankAccount.account_name}</p>
                                  <div className="flex items-center gap-2">
                                    <p><span className="font-semibold text-burgundy">Account No:</span>{" "}
                                      <span className="font-mono font-bold tracking-wider">{activeBankAccount.account_number}</span>
                                    </p>
                                    <button
                                      type="button"
                                      onClick={() => handleCopyAcctNumber(activeBankAccount.account_number)}
                                      className="text-gold hover:text-burgundy transition-colors"
                                      title="Copy account number"
                                    >
                                      {copiedAcct ? <CheckCheck size={13} /> : <Copy size={13} />}
                                    </button>
                                  </div>
                                  <p><span className="font-semibold text-burgundy">Amount:</span>{" "}
                                    <span className="font-mono text-gold font-bold">₦{Number(order.total_amount).toLocaleString()}</span>
                                  </p>
                                  {activeBankAccount.transfer_instructions && (
                                    <p className="text-burgundy/60 italic">{activeBankAccount.transfer_instructions}</p>
                                  )}
                                </div>
                              </div>
                            ) : (
                              <div className="bg-cream border border-burgundy/10 rounded-xl p-4 text-xs text-burgundy/60 italic">
                                Bank account details not available. Please contact support.
                              </div>
                            )}

                            {/* Payment Submission Form */}
                            {paymentFormOrderId !== order.id ? (
                              <button
                                onClick={() => {
                                  setPaymentFormOrderId(order.id);
                                  setAmountTransferred(String(order.total_amount));
                                }}
                                className="w-full flex items-center justify-center gap-2 rounded-full border-2 border-burgundy bg-burgundy hover:bg-burgundy-deep text-cream py-3 text-xs font-bold uppercase tracking-wider transition-colors shadow-md"
                              >
                                <Upload size={13} /> I Have Made Payment
                              </button>
                            ) : (
                              <div className="bg-background border border-burgundy/10 rounded-xl p-4 space-y-3">
                                <p className="text-xs font-bold text-burgundy uppercase tracking-wider">Submit Your Payment Confirmation</p>
                                <p className="text-[10px] text-burgundy/60">Order: <strong>{order.order_number}</strong> · Reference: <strong>{order.payment_reference}</strong></p>

                                <div className="space-y-2">
                                  <div>
                                    <label className="block text-[10px] uppercase tracking-wider text-burgundy/60 font-semibold mb-1">Bank You Transferred From *</label>
                                    <input
                                      type="text"
                                      value={bankUsed}
                                      onChange={(e) => setBankUsed(e.target.value)}
                                      placeholder="e.g. GTBank, Access Bank, Zenith"
                                      className="w-full rounded-full border border-burgundy/15 bg-[#FBF9F6] py-2 px-3 text-xs focus:border-gold focus:outline-none"
                                    />
                                  </div>
                                  <div>
                                    <label className="block text-[10px] uppercase tracking-wider text-burgundy/60 font-semibold mb-1">Amount Transferred (₦) *</label>
                                    <input
                                      type="number"
                                      value={amountTransferred}
                                      onChange={(e) => setAmountTransferred(e.target.value)}
                                      placeholder="e.g. 45000"
                                      className="w-full rounded-full border border-burgundy/15 bg-[#FBF9F6] py-2 px-3 text-xs focus:border-gold focus:outline-none"
                                    />
                                  </div>
                                  <div>
                                    <label className="block text-[10px] uppercase tracking-wider text-burgundy/60 font-semibold mb-1">Transaction / Reference Number *</label>
                                    <input
                                      type="text"
                                      value={transactionReference}
                                      onChange={(e) => setTransactionReference(e.target.value)}
                                      placeholder="Reference or transaction ID from your bank app"
                                      className="w-full rounded-full border border-burgundy/15 bg-[#FBF9F6] py-2 px-3 text-xs focus:border-gold focus:outline-none"
                                    />
                                  </div>
                                </div>

                                <div className="flex gap-2 pt-1">
                                  <button
                                    type="button"
                                    onClick={() => setPaymentFormOrderId(null)}
                                    className="flex-1 rounded-full border border-burgundy/20 py-2 text-xs font-semibold text-burgundy/70 hover:bg-cream transition-colors"
                                  >
                                    Cancel
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => handleSubmitPaymentProof(order)}
                                    disabled={submittingPayment}
                                    className="flex-1 rounded-full bg-burgundy hover:bg-burgundy-deep text-cream py-2 text-xs font-bold uppercase tracking-wider transition-colors disabled:opacity-60"
                                  >
                                    {submittingPayment ? "Submitting..." : "Confirm Payment Submitted"}
                                  </button>
                                </div>
                              </div>
                            )}
                          </div>
                        )}

                        {/* AWAITING VERIFICATION BADGE */}

                        {(order.order_status === "awaiting_payment_verification" || order.order_status === "payment_submitted_for_verification") && (
                          <div className="mt-4 bg-blue-50 border border-blue-200 rounded-xl px-4 py-3 text-xs text-blue-800 flex items-center gap-2">
                            <Clock size={13} className="shrink-0" />
                            <div>
                              <strong>Payment Submitted</strong> — The admin has been notified and will verify your bank transfer manually.
                              {order.payments && order.payments[0]?.payment_code && (
                                <p className="mt-0.5 font-mono font-bold">Payment Code: {order.payments[0].payment_code}</p>
                              )}
                            </div>
                          </div>
                        )}

                        {/* PAYMENT CONFIRMED */}
                        {order.order_status === "payment_confirmed" && (
                          <div className="mt-4 bg-emerald-50 border border-emerald-200 rounded-xl px-4 py-3 text-xs text-emerald-800 flex items-center gap-2">
                            <CheckCircle2 size={13} className="shrink-0" />
                            <strong>Payment Confirmed</strong> — Your order is now being processed.
                          </div>
                        )}

                        {/* PAYMENT ISSUE */}
                        {(order.order_status === "payment_issue" || order.order_status === "payment_rejected") && (
                          <div className="mt-4 bg-red-50 border border-red-200 rounded-xl px-4 py-3 text-xs text-red-800">
                            <p className="font-bold">Payment Verification Issue</p>
                            {order.payments && order.payments[0]?.rejection_reason && (
                              <p className="mt-1">Reason: {order.payments[0].rejection_reason}</p>
                            )}
                            <p className="mt-1 text-red-600">Please contact us or make a new transfer and resubmit.</p>
                          </div>
                        )}
                      </div>
                    );
                  })
                )}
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
                      Adjust your fragrance accords to reveal your personalized scent
                      recommendation.
                    </p>
                  </div>
                  <Sliders className="text-burgundy/40" size={24} />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
                  <div className="md:col-span-7 bg-background border border-burgundy/10 p-6 rounded-2xl shadow-sm space-y-6">
                    <h3 className="font-display italic text-xl text-burgundy border-b border-burgundy/5 pb-2">
                      Fragrance Accord Ratios
                    </h3>

                    {[
                      {
                        key: "floral" as const,
                        label: "Floral & Radiant",
                        desc: "Jasmine, Tuberose, Damask Rose notes",
                      },
                      {
                        key: "woody" as const,
                        label: "Woody & Majestic",
                        desc: "Virginia Cedar, Sandalwood, Agarwood notes",
                      },
                      {
                        key: "spicy" as const,
                        label: "Spicy & Mysterious",
                        desc: "Tobacco, Cardamom, Black Coffee accents",
                      },
                      {
                        key: "fresh" as const,
                        label: "Fresh & Crisp",
                        desc: "Grapefruit, Bergamot, Sea Breeze notes",
                      },
                    ].map((accord) => (
                      <div key={accord.key} className="space-y-2">
                        <div className="flex justify-between items-center text-xs">
                          <div>
                            <span className="font-semibold text-burgundy">{accord.label}</span>
                            <span className="block text-[10px] text-burgundy/50">
                              {accord.desc}
                            </span>
                          </div>
                          <span className="font-mono text-xs font-semibold text-gold bg-gold/10 px-2 py-0.5 rounded">
                            {scentProfile[accord.key]}%
                          </span>
                        </div>
                        <input
                          type="range"
                          min="0"
                          max="100"
                          value={scentProfile[accord.key]}
                          onChange={(e) =>
                            setScentProfile((prev) => ({
                              ...prev,
                              [accord.key]: parseInt(e.target.value),
                            }))
                          }
                          className="w-full accent-burgundy cursor-pointer h-2 bg-cream rounded-full appearance-none outline-none"
                        />
                      </div>
                    ))}
                  </div>

                  <div className="md:col-span-5 flex flex-col justify-between bg-gradient-to-br from-cream to-gold-soft/30 border border-gold/30 p-6 rounded-2xl shadow-sm">
                    <div className="space-y-4">
                      <span className="text-[10px] uppercase tracking-[0.25em] text-gold font-bold flex items-center gap-1">
                        <Sparkles size={12} /> Bespoke Recommendation
                      </span>

                      <div className="aspect-[4/5] rounded-xl overflow-hidden shadow border border-burgundy/5 bg-background max-h-56">
                        <img
                          src={recommendedScent.img}
                          alt={recommendedScent.name}
                          className="h-full w-full object-cover"
                        />
                      </div>

                      <h4 className="font-display text-2xl italic text-burgundy mt-2">
                        {recommendedScent.name}
                      </h4>
                      <p className="text-xs text-burgundy/70 leading-relaxed font-light">
                        {recommendedScent.desc}
                      </p>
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
                  <div className="bg-background border border-gold/40 rounded-2xl p-6 shadow-sm relative overflow-hidden flex flex-col justify-between">
                    <div>
                      <span className="text-[10px] uppercase tracking-wider text-gold font-bold">
                        Privilege Level Tier reward
                      </span>
                      <h3 className="font-display text-2xl italic text-burgundy mt-1">
                        Free Gold Bottle Engraving
                      </h3>
                      <p className="text-xs text-burgundy/70 mt-2 leading-relaxed">
                        Personalize any 50ml flacon with a bespoke gold monogram (up to 12
                        characters).
                      </p>
                    </div>
                    <div className="mt-6 pt-4 border-t border-burgundy/5 flex items-center justify-between">
                      <div className="font-mono bg-cream text-burgundy text-xs font-semibold px-3 py-1.5 rounded border border-burgundy/10">
                        GOLDENENGRAVE
                      </div>
                      <button
                        onClick={() => {
                          navigator.clipboard.writeText("GOLDENENGRAVE");
                          toast.success("Code Copied", { description: "Apply at checkout." });
                        }}
                        className="text-xs font-bold text-gold hover:text-burgundy"
                      >
                        Copy Code
                      </button>
                    </div>
                  </div>

                  <div className="bg-background border border-burgundy/10 rounded-2xl p-6 shadow-sm relative overflow-hidden flex flex-col justify-between">
                    <div>
                      <span className="text-[10px] uppercase tracking-wider text-burgundy/40 font-bold">
                        Maturation loyalty coupon
                      </span>
                      <h3 className="font-display text-2xl italic text-burgundy mt-1">
                        20% Off Next Blend
                      </h3>
                      <p className="text-xs text-burgundy/70 mt-2 leading-relaxed">
                        Enjoy 20% discount on any signature blend perfume from our luxury
                        collection.
                      </p>
                    </div>
                    <div className="mt-6 pt-4 border-t border-burgundy/5 flex items-center justify-between">
                      <div className="font-mono bg-cream text-burgundy text-xs font-semibold px-3 py-1.5 rounded border border-burgundy/10">
                        AMBERCONNOISSEUR20
                      </div>
                      <button
                        onClick={() => {
                          navigator.clipboard.writeText("AMBERCONNOISSEUR20");
                          toast.success("Code Copied", { description: "Apply at checkout." });
                        }}
                        className="text-xs font-bold text-gold hover:text-burgundy"
                      >
                        Copy Code
                      </button>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}

            {/* MY ACCOUNT & PROFILE EDIT TAB */}
            {activeTab === "account" && (
              <motion.div
                key="account"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                transition={{ duration: 0.4 }}
                className="space-y-6"
              >
                <div className="flex items-center justify-between border-b border-burgundy/10 pb-4">
                  <div>
                    <h2 className="font-display text-2xl italic text-burgundy">
                      Manage Customer Profile
                    </h2>
                    <p className="text-xs text-burgundy/60 mt-1">
                      Update your phone numbers, delivery coordinates, and security credentials.
                    </p>
                  </div>
                  <UserIcon className="text-burgundy/40" size={24} />
                </div>

                <form
                  onSubmit={handleUpdateProfile}
                  className="bg-background border border-burgundy/10 rounded-2xl p-6 shadow-sm space-y-5"
                >
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs uppercase tracking-wider text-burgundy/70 font-semibold mb-1">
                        Full Name
                      </label>
                      <input
                        type="text"
                        required
                        value={editName}
                        onChange={(e) => setEditName(e.target.value)}
                        className="w-full rounded-full border border-burgundy/15 bg-background py-2.5 px-4 text-sm text-burgundy focus:border-gold focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-xs uppercase tracking-wider text-burgundy/70 font-semibold mb-1">
                        Email Address (Account)
                      </label>
                      <input
                        type="email"
                        disabled
                        value={profile?.email || ""}
                        className="w-full rounded-full border border-burgundy/10 bg-cream/40 py-2.5 px-4 text-sm text-burgundy/60 cursor-not-allowed"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs uppercase tracking-wider text-burgundy/70 font-semibold mb-1">
                        Phone Number
                      </label>
                      <input
                        type="tel"
                        value={editPhone}
                        onChange={(e) => setEditPhone(e.target.value)}
                        placeholder="e.g. +234 803 123 4567"
                        className="w-full rounded-full border border-burgundy/15 bg-background py-2.5 px-4 text-sm text-burgundy focus:border-gold focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-xs uppercase tracking-wider text-burgundy/70 font-semibold mb-1">
                        WhatsApp Number
                      </label>
                      <input
                        type="tel"
                        value={editWhatsapp}
                        onChange={(e) => setEditWhatsapp(e.target.value)}
                        placeholder="e.g. +234 803 123 4567"
                        className="w-full rounded-full border border-burgundy/15 bg-background py-2.5 px-4 text-sm text-burgundy focus:border-gold focus:outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs uppercase tracking-wider text-burgundy/70 font-semibold mb-1">
                      Delivery Address
                    </label>
                    <textarea
                      rows={3}
                      value={editAddress}
                      onChange={(e) => setEditAddress(e.target.value)}
                      placeholder="Apartment suite, street address, estate, city, state"
                      className="w-full rounded-2xl border border-burgundy/15 bg-background py-2.5 px-4 text-sm text-burgundy focus:border-gold focus:outline-none resize-none"
                    />
                  </div>

                  <div className="pt-4 border-t border-burgundy/10">
                    <label className="block text-xs uppercase tracking-wider text-burgundy/70 font-semibold mb-1">
                      Update Password (Optional)
                    </label>
                    <input
                      type="password"
                      minLength={6}
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      placeholder="Enter new password (min 6 characters)"
                      className="w-full rounded-full border border-burgundy/15 bg-background py-2.5 px-4 text-sm text-burgundy focus:border-gold focus:outline-none max-w-md"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={updatingProfile}
                    className="rounded-full bg-burgundy hover:bg-burgundy-deep text-cream text-xs font-semibold uppercase tracking-wider px-8 py-3.5 shadow transition-colors"
                  >
                    {updatingProfile ? "Updating..." : "Save Profile Details"}
                  </button>
                </form>
              </motion.div>
            )}

            {/* ADMIN TAB */}
            {activeTab === "admin" && (
              <motion.div
                key="admin"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                transition={{ duration: 0.4 }}
              >
                <AdminDashboard />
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
