import { useState, useEffect } from "react";
import {
  Search,
  Package,
  ShoppingBag,
  CheckCircle2,
  Clock,
  Plus,
  Edit2,
  Trash2,
  RefreshCw,
  User,
  MapPin,
  CreditCard,
  X,
  AlertCircle,
  Eye,
  Building,
  CheckCheck,
  XCircle,
  Landmark,
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import {
  fetchAllOrders,
  updateOrderStatus,
  DbOrder,
  getOrderStatusLabel,
  getOrderStatusColor,
} from "@/lib/orders";
import {
  fetchProducts,
  createProduct,
  updateProduct,
  deleteProduct,
  Product,
} from "@/lib/products";
import {
  getAllBankAccounts,
  saveBankAccount,
  deleteBankAccount,
  getAllPayments,
  adminVerifyPayment,
  BankAccount,
} from "@/lib/payments";
import type { DbPayment } from "@/lib/orders";
import { toast } from "sonner";

export default function AdminDashboard() {
  const [activeTab, setActiveTab] = useState<"orders" | "products" | "payments" | "bank_config">("orders");
  const [orders, setOrders] = useState<DbOrder[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [loadingOrders, setLoadingOrders] = useState(true);
  const [loadingProducts, setLoadingProducts] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedOrder, setSelectedOrder] = useState<DbOrder | null>(null);

  // Payment verification state
  const [payments, setPayments] = useState<DbPayment[]>([]);
  const [loadingPayments, setLoadingPayments] = useState(false);
  const [rejectingPaymentId, setRejectingPaymentId] = useState<string | null>(null);
  const [rejectReason, setRejectReason] = useState("");

  // Bank account config state
  const [bankAccounts, setBankAccounts] = useState<BankAccount[]>([]);
  const [loadingBanks, setLoadingBanks] = useState(false);
  const [bankForm, setBankForm] = useState({
    id: "",
    bank_name: "",
    account_name: "",
    account_number: "",
    transfer_instructions: "",
    currency: "NGN",
    is_active: true,
  });
  const [editingBank, setEditingBank] = useState<BankAccount | null>(null);
  const [bankFormOpen, setBankFormOpen] = useState(false);
  const [savingBank, setSavingBank] = useState(false);

  // Product modal state
  const [isProductModalOpen, setIsProductModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);

  // Product form fields
  const [prodName, setProdName] = useState("");
  const [prodDesc, setProdDesc] = useState("");
  const [prodPrice, setProdPrice] = useState<number>(14000);
  const [prodCategory, setProdCategory] = useState("Timeless");
  const [prodStock, setProdStock] = useState<number>(50);
  const [prodAvailable, setProdAvailable] = useState(true);
  const [submittingProduct, setSubmittingProduct] = useState(false);

  const loadData = async () => {
    setLoadingOrders(true);
    setLoadingProducts(true);

    const [ordersData, productsData] = await Promise.all([fetchAllOrders(), fetchProducts()]);

    setOrders(ordersData);
    setProducts(productsData);
    setLoadingOrders(false);
    setLoadingProducts(false);
  };

  const loadPayments = async () => {
    setLoadingPayments(true);
    const data = await getAllPayments();
    setPayments(data);
    setLoadingPayments(false);
  };

  const loadBankAccounts = async () => {
    setLoadingBanks(true);
    const data = await getAllBankAccounts();
    setBankAccounts(data);
    setLoadingBanks(false);
  };

  useEffect(() => {
    loadData();
    loadPayments();
    loadBankAccounts();
  }, []);

  const handleStatusChange = async (orderId: string, newStatus: DbOrder["order_status"]) => {
    toast.loading("Updating order status...");
    const { success, error } = await updateOrderStatus(orderId, newStatus);
    toast.dismiss();

    if (success) {
      toast.success("Order Status Updated", {
        description: `Order #${orderId.slice(0, 8)} status set to ${newStatus}`,
      });
      setOrders((prev) =>
        prev.map((o) => (o.id === orderId ? { ...o, order_status: newStatus } : o)),
      );
      if (selectedOrder && selectedOrder.id === orderId) {
        setSelectedOrder((prev) => (prev ? { ...prev, order_status: newStatus } : null));
      }
    } else {
      toast.error("Failed to update status", { description: error || "Unknown error" });
    }
  };

  const handleVerifyPayment = async (payment: DbPayment, action: "confirm" | "reject") => {
    const orderId = payment.order_id;
    toast.loading(action === "confirm" ? "Confirming payment..." : "Rejecting payment...");
    const { success, error } = await adminVerifyPayment(
      payment.id,
      orderId,
      action,
      { rejectionReason: action === "reject" ? rejectReason : undefined }
    );
    toast.dismiss();
    if (success) {
      toast.success(action === "confirm" ? "Payment Confirmed!" : "Payment Rejected");
      setRejectingPaymentId(null);
      setRejectReason("");
      await loadPayments();
      await loadData();
    } else {
      toast.error("Action failed", { description: error || "Unknown error" });
    }
  };

  const handleSaveBank = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingBank(true);
    const payload: Partial<BankAccount> = {
      bank_name: bankForm.bank_name,
      account_name: bankForm.account_name,
      account_number: bankForm.account_number,
      transfer_instructions: bankForm.transfer_instructions,
      currency: bankForm.currency,
      is_active: bankForm.is_active,
    };
    if (editingBank) payload.id = editingBank.id;
    const { success, error } = await saveBankAccount(payload);
    setSavingBank(false);
    if (success) {
      toast.success(editingBank ? "Bank Account Updated" : "Bank Account Added");
      setBankFormOpen(false);
      setEditingBank(null);
      setBankForm({ id: "", bank_name: "", account_name: "", account_number: "", transfer_instructions: "", currency: "NGN", is_active: true });
      await loadBankAccounts();
    } else {
      toast.error("Failed to save", { description: error });
    }
  };

  const handleDeleteBank = async (id: string) => {
    if (!confirm("Are you sure you want to delete this bank account?")) return;
    const { success, error } = await deleteBankAccount(id);
    if (success) {
      toast.success("Bank account deleted.");
      await loadBankAccounts();
    } else {
      toast.error("Delete failed", { description: error });
    }
  };

  const openEditBank = (b: BankAccount) => {
    setEditingBank(b);
    setBankForm({
      id: b.id,
      bank_name: b.bank_name,
      account_name: b.account_name,
      account_number: b.account_number,
      transfer_instructions: b.transfer_instructions || "",
      currency: b.currency,
      is_active: b.is_active,
    });
    setBankFormOpen(true);
  };

  const openAddBank = () => {
    setEditingBank(null);
    setBankForm({ id: "", bank_name: "", account_name: "", account_number: "", transfer_instructions: "", currency: "NGN", is_active: true });
    setBankFormOpen(true);
  };

  const handleConfirmBankTransfer = async (orderId: string) => {
    toast.loading("Confirming bank transfer payment...");
    const { success, error } = await updateOrderStatus(orderId, "payment_confirmed");
    toast.dismiss();

    if (success) {
      toast.success("Bank Transfer Confirmed!", {
        description: "Order payment status set to Payment Confirmed.",
      });
      setOrders((prev) =>
        prev.map((o) =>
          o.id === orderId
            ? { ...o, payment_status: "paid", order_status: "payment_confirmed" }
            : o,
        ),
      );
      if (selectedOrder && selectedOrder.id === orderId) {
        setSelectedOrder((prev) =>
          prev ? { ...prev, payment_status: "paid", order_status: "payment_confirmed" } : null,
        );
      }
    } else {
      toast.error("Bank transfer confirmation failed", { description: error || "Unknown error" });
    }
  };

  const openAddProductModal = () => {
    setEditingProduct(null);
    setProdName("");
    setProdDesc("");
    setProdPrice(14000);
    setProdCategory("Timeless");
    setProdStock(50);
    setProdAvailable(true);
    setIsProductModalOpen(true);
  };

  const openEditProductModal = (prod: Product) => {
    setEditingProduct(prod);
    setProdName(prod.name);
    setProdDesc(prod.description || "");
    setProdPrice(prod.price);
    setProdCategory(prod.category);
    setProdStock(prod.stock_quantity);
    setProdAvailable(prod.is_available);
    setIsProductModalOpen(true);
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmittingProduct(true);

    if (editingProduct) {
      const { success, error } = await updateProduct(editingProduct.id, {
        name: prodName,
        description: prodDesc,
        price: prodPrice,
        category: prodCategory,
        stock_quantity: prodStock,
        is_available: prodAvailable,
      });

      if (success) {
        toast.success("Product Updated", { description: `${prodName} was modified successfully.` });
        setIsProductModalOpen(false);
        loadData();
      } else {
        toast.error("Update failed", { description: error });
      }
    } else {
      const { product, error } = await createProduct({
        name: prodName,
        description: prodDesc,
        price: prodPrice,
        category: prodCategory,
        stockQuantity: prodStock,
        isAvailable: prodAvailable,
      });

      if (product) {
        toast.success("Product Created", { description: `${prodName} added to catalogue.` });
        setIsProductModalOpen(false);
        loadData();
      } else {
        toast.error("Creation failed", { description: error });
      }
    }
    setSubmittingProduct(false);
  };

  const handleDeleteProduct = async (prodId: string, prodName: string) => {
    if (!confirm(`Are you sure you want to delete ${prodName}?`)) return;

    toast.loading(`Deleting ${prodName}...`);
    const { success, error } = await deleteProduct(prodId);
    toast.dismiss();

    if (success) {
      toast.success("Product Deleted", { description: `${prodName} removed from catalogue.` });
      setProducts((prev) => prev.filter((p) => p.id !== prodId));
    } else {
      toast.error("Delete failed", { description: error });
    }
  };

  // Filtered orders search
  const filteredOrders = orders.filter((o) => {
    const query = searchQuery.toLowerCase().trim();
    return (
      o.order_number.toLowerCase().includes(query) ||
      o.customer_name.toLowerCase().includes(query) ||
      o.customer_email.toLowerCase().includes(query)
    );
  });

  return (
    <div className="space-y-6">
      {/* ADMIN CONTROLS HEADER */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-burgundy/10 pb-4">
        <div>
          <span className="text-[10px] uppercase tracking-[0.3em] text-gold font-bold bg-burgundy/10 px-2.5 py-0.5 rounded-full border border-burgundy/20">
            Amber La Rose Sovereign Operations
          </span>
          <h2 className="font-display text-2xl italic text-burgundy mt-1">
            Admin Management Console
          </h2>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setActiveTab("orders")}
            className={`px-4 py-2 rounded-full text-xs font-bold uppercase tracking-wider transition-all ${
              activeTab === "orders"
                ? "bg-burgundy text-cream shadow"
                : "bg-cream/40 border border-burgundy/15 text-burgundy hover:bg-cream"
            }`}
          >
            <ShoppingBag size={14} className="inline mr-1.5" /> Orders ({orders.length})
          </button>
          <button
            onClick={() => setActiveTab("products")}
            className={`px-4 py-2 rounded-full text-xs font-bold uppercase tracking-wider transition-all ${
              activeTab === "products"
                ? "bg-burgundy text-cream shadow"
                : "bg-cream/40 border border-burgundy/15 text-burgundy hover:bg-cream"
            }`}
          >
            <Package size={14} className="inline mr-1.5" /> Products ({products.length})
          </button>
          <button
            onClick={() => { setActiveTab("payments"); loadPayments(); }}
            className={`px-4 py-2 rounded-full text-xs font-bold uppercase tracking-wider transition-all ${
              activeTab === "payments"
                ? "bg-burgundy text-cream shadow"
                : "bg-cream/40 border border-burgundy/15 text-burgundy hover:bg-cream"
            }`}
          >
            <CreditCard size={14} className="inline mr-1.5" /> Payments ({payments.filter(p => p.payment_status === "payment_submitted_for_verification").length})
          </button>
          <button
            onClick={() => { setActiveTab("bank_config"); loadBankAccounts(); }}
            className={`px-4 py-2 rounded-full text-xs font-bold uppercase tracking-wider transition-all ${
              activeTab === "bank_config"
                ? "bg-burgundy text-cream shadow"
                : "bg-cream/40 border border-burgundy/15 text-burgundy hover:bg-cream"
            }`}
          >
            <Landmark size={14} className="inline mr-1.5" /> Bank Config
          </button>
          <button
            onClick={loadData}
            className="p-2 rounded-full border border-burgundy/15 text-burgundy hover:bg-cream transition-colors"
            title="Refresh Data"
          >
            <RefreshCw size={14} />
          </button>
        </div>
      </div>

      {/* TAB 1: ORDERS MANAGEMENT */}
      {activeTab === "orders" && (
        <div className="space-y-6">
          {/* SEARCH BAR */}
          <div className="relative">
            <Search
              size={16}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-burgundy/40"
            />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by Order ID (e.g. ALR-20260722), Customer Name, or Email..."
              className="w-full rounded-full border border-burgundy/15 bg-background py-3 pl-11 pr-4 text-sm text-burgundy focus:border-gold focus:outline-none shadow-xs"
            />
          </div>

          {loadingOrders ? (
            <div className="text-center py-12">
              <div className="h-8 w-8 border-2 border-burgundy border-t-transparent rounded-full animate-spin mx-auto" />
              <p className="text-xs font-display italic text-burgundy mt-2">Loading Orders...</p>
            </div>
          ) : filteredOrders.length === 0 ? (
            <div className="bg-background border border-burgundy/10 rounded-2xl p-8 text-center text-burgundy/60">
              <ShoppingBag size={32} className="mx-auto mb-2 opacity-40" />
              <p className="font-display italic text-base">No orders found matching search.</p>
            </div>
          ) : (
            <div className="bg-background border border-burgundy/10 rounded-2xl overflow-hidden shadow-xs">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs text-burgundy">
                  <thead className="bg-cream/60 border-b border-burgundy/10 text-[10px] uppercase tracking-wider font-semibold text-burgundy/70">
                    <tr>
                      <th className="px-4 py-3">Order ID</th>
                      <th className="px-4 py-3">Customer</th>
                      <th className="px-4 py-3">Total</th>
                      <th className="px-4 py-3">Payment</th>
                      <th className="px-4 py-3">Status</th>
                      <th className="px-4 py-3">Date</th>
                      <th className="px-4 py-3 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-burgundy/5">
                    {filteredOrders.map((ord) => (
                      <tr key={ord.id} className="hover:bg-cream/20 transition-colors">
                        <td className="px-4 py-3.5 font-mono font-bold text-burgundy">
                          {ord.order_number}
                        </td>
                        <td className="px-4 py-3.5">
                          <p className="font-medium">{ord.customer_name}</p>
                          <p className="text-[10px] text-burgundy/50">{ord.customer_email}</p>
                        </td>
                        <td className="px-4 py-3.5 font-mono font-semibold text-gold">
                          ₦{Number(ord.total_amount).toLocaleString()}
                        </td>
                        <td className="px-4 py-3.5">
                          <span
                            className={`inline-flex items-center px-2 py-0.5 rounded text-[10px] uppercase tracking-wider font-semibold ${
                              ord.payment_status === "paid"
                                ? "bg-green-100 text-green-800"
                                : "bg-amber-100 text-amber-800"
                            }`}
                          >
                            {ord.payment_status}
                          </span>
                        </td>
                        <td className="px-4 py-3.5">
                          <select
                            value={ord.order_status}
                            onChange={(e) =>
                              handleStatusChange(ord.id, e.target.value as DbOrder["order_status"])
                            }
                            className="bg-background border border-burgundy/15 rounded-md px-2 py-1 text-xs text-burgundy focus:border-gold focus:outline-none"
                          >
                            <option value="pending_payment">Pending Payment</option>
                            <option value="awaiting_payment_verification">Awaiting Verification</option>
                            <option value="payment_confirmed">Payment Confirmed</option>
                            <option value="processing">Processing</option>
                            <option value="shipped">Shipped</option>
                            <option value="delivered">Delivered</option>
                            <option value="payment_issue">Payment Issue</option>
                          </select>
                        </td>
                        <td className="px-4 py-3.5 text-[11px] text-burgundy/60 whitespace-nowrap">
                          {new Date(ord.created_at).toLocaleDateString()}
                        </td>
                        <td className="px-4 py-3.5 text-right space-x-1 whitespace-nowrap">
                          <button
                            onClick={() => setSelectedOrder(ord)}
                            className="p-1.5 rounded hover:bg-cream text-burgundy/70 hover:text-gold transition-colors"
                            title="View Details"
                          >
                            <Eye size={14} />
                          </button>
                          {ord.payment_status !== "paid" && (
                            <button
                              onClick={() => handleConfirmBankTransfer(ord.id)}
                              className="px-2 py-1 rounded bg-gold/15 text-burgundy hover:bg-gold text-[10px] font-bold uppercase tracking-wider transition-colors"
                              title="Confirm Bank Transfer Payment"
                            >
                              Confirm Payment
                            </button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* SELECTED ORDER DETAIL MODAL */}
          <AnimatePresence>
            {selectedOrder && (
              <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-burgundy/50 backdrop-blur-xs">
                <motion.div
                  initial={{ scale: 0.95, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 0.95, opacity: 0 }}
                  className="bg-background border border-burgundy/10 rounded-2xl max-w-lg w-full p-6 shadow-2xl space-y-5 relative text-burgundy"
                >
                  <button
                    onClick={() => setSelectedOrder(null)}
                    className="absolute top-4 right-4 p-1 rounded-full hover:bg-cream text-burgundy/50 hover:text-burgundy"
                  >
                    <X size={18} />
                  </button>

                  <div>
                    <span className="text-[10px] uppercase tracking-wider text-gold font-bold">
                      Order Breakdown
                    </span>
                    <h3 className="font-display italic text-2xl">{selectedOrder.order_number}</h3>
                  </div>

                  <div className="bg-cream/40 p-4 rounded-xl space-y-2 text-xs">
                    <div className="flex justify-between">
                      <span className="font-semibold text-burgundy/60">Customer Name:</span>
                      <span>{selectedOrder.customer_name}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="font-semibold text-burgundy/60">Email:</span>
                      <span>{selectedOrder.customer_email}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="font-semibold text-burgundy/60">Phone:</span>
                      <span>{selectedOrder.customer_phone || "N/A"}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="font-semibold text-burgundy/60">WhatsApp:</span>
                      <span>{selectedOrder.customer_whatsapp || "N/A"}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="font-semibold text-burgundy/60">Delivery Address:</span>
                      <span className="text-right max-w-xs">{selectedOrder.delivery_address}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="font-semibold text-burgundy/60">Payment Method:</span>
                      <span className="uppercase">{selectedOrder.payment_method}</span>
                    </div>
                  </div>

                  {selectedOrder.order_items && selectedOrder.order_items.length > 0 && (
                    <div>
                      <h4 className="font-display italic text-sm mb-2 font-semibold">
                        Ordered Flacons & Items
                      </h4>
                      <div className="space-y-2">
                        {selectedOrder.order_items.map((item) => (
                          <div
                            key={item.id}
                            className="flex justify-between items-center text-xs p-2.5 bg-background border border-burgundy/10 rounded-lg"
                          >
                            <div>
                              <span className="font-semibold">{item.product_name}</span>
                              <span className="text-[10px] text-burgundy/50 block">
                                Size: {item.size} • Qty: {item.quantity}
                              </span>
                            </div>
                            <span className="font-mono font-semibold text-gold">
                              ₦{Number(item.total_price).toLocaleString()}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  <div className="border-t border-burgundy/10 pt-4 flex items-center justify-between text-sm font-bold">
                    <span>Total Sovereign Bill:</span>
                    <span className="font-mono text-gold text-lg">
                      ₦{Number(selectedOrder.total_amount).toLocaleString()}
                    </span>
                  </div>

                  {selectedOrder.payment_status !== "paid" && (
                    <button
                      onClick={() => {
                        handleConfirmBankTransfer(selectedOrder.id);
                      }}
                      className="w-full rounded-full bg-gold hover:bg-gold-soft text-burgundy text-xs font-bold uppercase tracking-wider py-3 shadow transition-all"
                    >
                      Confirm Payment Manually
                    </button>
                  )}
                </motion.div>
              </div>
            )}
          </AnimatePresence>
        </div>
      )}

      {/* TAB 2: PRODUCTS MANAGEMENT */}
      {activeTab === "products" && (
        <div className="space-y-6">
          <div className="flex justify-between items-center">
            <h3 className="font-display italic text-xl text-burgundy">Catalogue Items</h3>
            <button
              onClick={openAddProductModal}
              className="rounded-full bg-burgundy hover:bg-burgundy-deep text-cream text-xs font-semibold uppercase tracking-wider px-5 py-2.5 transition-all shadow flex items-center gap-1.5"
            >
              <Plus size={14} /> Add New Fragrance
            </button>
          </div>

          {loadingProducts ? (
            <div className="text-center py-12">
              <div className="h-8 w-8 border-2 border-burgundy border-t-transparent rounded-full animate-spin mx-auto" />
              <p className="text-xs font-display italic text-burgundy mt-2">Loading Catalogue...</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {products.map((prod) => (
                <div
                  key={prod.id}
                  className="bg-background border border-burgundy/10 rounded-2xl p-5 shadow-xs flex flex-col justify-between space-y-4"
                >
                  <div className="space-y-2">
                    <div className="flex justify-between items-start">
                      <span className="text-[10px] uppercase tracking-wider font-bold text-gold px-2 py-0.5 rounded bg-gold/10">
                        {prod.category}
                      </span>
                      <span
                        className={`text-[10px] uppercase tracking-wider font-bold px-2 py-0.5 rounded ${
                          prod.is_available
                            ? "bg-green-100 text-green-800"
                            : "bg-red-100 text-red-800"
                        }`}
                      >
                        {prod.is_available ? "Available" : "Unavailable"}
                      </span>
                    </div>

                    <h4 className="font-display italic text-2xl text-burgundy">{prod.name}</h4>
                    <p className="text-xs text-burgundy/70 line-clamp-2 font-light">
                      {prod.description}
                    </p>

                    <div className="flex justify-between items-center text-xs font-mono pt-2">
                      <span className="font-bold text-gold text-sm">
                        ₦{Number(prod.price).toLocaleString()}
                      </span>
                      <span className="text-burgundy/60">
                        Stock: <strong>{prod.stock_quantity}</strong>
                      </span>
                    </div>
                  </div>

                  <div className="flex gap-2 pt-2 border-t border-burgundy/5">
                    <button
                      onClick={() => openEditProductModal(prod)}
                      className="flex-1 rounded-full border border-burgundy/15 hover:bg-cream text-burgundy text-xs font-semibold py-2 transition-colors flex items-center justify-center gap-1"
                    >
                      <Edit2 size={12} /> Edit
                    </button>
                    <button
                      onClick={() => handleDeleteProduct(prod.id, prod.name)}
                      className="rounded-full border border-red-200 hover:bg-red-50 text-red-600 px-3 py-2 text-xs font-semibold transition-colors"
                      title="Delete Product"
                    >
                      <Trash2 size={12} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* ADD/EDIT PRODUCT MODAL */}
          <AnimatePresence>
            {isProductModalOpen && (
              <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-burgundy/50 backdrop-blur-xs">
                <motion.div
                  initial={{ scale: 0.95, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 0.95, opacity: 0 }}
                  className="bg-background border border-burgundy/10 rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-4 relative text-burgundy"
                >
                  <button
                    onClick={() => setIsProductModalOpen(false)}
                    className="absolute top-4 right-4 p-1 rounded-full hover:bg-cream text-burgundy/50 hover:text-burgundy"
                  >
                    <X size={18} />
                  </button>

                  <h3 className="font-display italic text-2xl">
                    {editingProduct ? "Edit Product" : "Add New Fragrance"}
                  </h3>

                  <form onSubmit={handleSaveProduct} className="space-y-4 text-xs">
                    <div>
                      <label className="block uppercase tracking-wider text-burgundy/70 font-semibold mb-1">
                        Product Name
                      </label>
                      <input
                        type="text"
                        required
                        value={prodName}
                        onChange={(e) => setProdName(e.target.value)}
                        placeholder="e.g. Amber Royal"
                        className="w-full rounded-full border border-burgundy/15 bg-background py-2.5 px-4 text-sm focus:border-gold focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="block uppercase tracking-wider text-burgundy/70 font-semibold mb-1">
                        Description
                      </label>
                      <textarea
                        rows={3}
                        value={prodDesc}
                        onChange={(e) => setProdDesc(e.target.value)}
                        placeholder="Artisan fragrance notes & description"
                        className="w-full rounded-2xl border border-burgundy/15 bg-background py-2.5 px-4 text-sm focus:border-gold focus:outline-none resize-none"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block uppercase tracking-wider text-burgundy/70 font-semibold mb-1">
                          Price (NGN)
                        </label>
                        <input
                          type="number"
                          required
                          value={prodPrice}
                          onChange={(e) => setProdPrice(Number(e.target.value))}
                          className="w-full rounded-full border border-burgundy/15 bg-background py-2.5 px-4 text-sm focus:border-gold focus:outline-none"
                        />
                      </div>

                      <div>
                        <label className="block uppercase tracking-wider text-burgundy/70 font-semibold mb-1">
                          Category
                        </label>
                        <select
                          value={prodCategory}
                          onChange={(e) => setProdCategory(e.target.value)}
                          className="w-full rounded-full border border-burgundy/15 bg-background py-2.5 px-4 text-sm focus:border-gold focus:outline-none"
                        >
                          <option value="Timeless">Timeless</option>
                          <option value="Designer">Designer</option>
                          <option value="Private Reserve">Private Reserve</option>
                        </select>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3 items-center">
                      <div>
                        <label className="block uppercase tracking-wider text-burgundy/70 font-semibold mb-1">
                          Stock Quantity
                        </label>
                        <input
                          type="number"
                          required
                          value={prodStock}
                          onChange={(e) => setProdStock(Number(e.target.value))}
                          className="w-full rounded-full border border-burgundy/15 bg-background py-2.5 px-4 text-sm focus:border-gold focus:outline-none"
                        />
                      </div>

                      <div className="pt-4 flex items-center gap-2">
                        <input
                          type="checkbox"
                          id="isAvail"
                          checked={prodAvailable}
                          onChange={(e) => setProdAvailable(e.target.checked)}
                          className="h-4 w-4 accent-burgundy cursor-pointer"
                        />
                        <label htmlFor="isAvail" className="font-semibold cursor-pointer">
                          Available for Purchase
                        </label>
                      </div>
                    </div>

                    <div className="pt-4 flex gap-3">
                      <button
                        type="button"
                        onClick={() => setIsProductModalOpen(false)}
                        className="flex-1 rounded-full border border-burgundy/20 hover:bg-cream py-3 font-bold uppercase tracking-wider"
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        disabled={submittingProduct}
                        className="flex-1 rounded-full bg-burgundy hover:bg-burgundy-deep text-cream py-3 font-bold uppercase tracking-wider shadow transition-colors"
                      >
                        {submittingProduct ? "Saving..." : "Save Product"}
                      </button>
                    </div>
                  </form>
                </motion.div>
              </div>
            )}
          </AnimatePresence>
        </div>
      )}
      {/* TAB 3: PAYMENT VERIFICATION */}
      {activeTab === "payments" && (
        <div className="space-y-4">
          <div className="flex items-center justify-between border-b border-burgundy/10 pb-4">
            <div>
              <h3 className="font-display text-xl italic text-burgundy">Payment Verification Queue</h3>
              <p className="text-xs text-burgundy/60 mt-0.5">Review and verify customer bank transfers.</p>
            </div>
            <button onClick={loadPayments} className="p-2 rounded-full border border-burgundy/10 text-burgundy/60 hover:bg-cream"><RefreshCw size={14} /></button>
          </div>

          {loadingPayments ? (
            <div className="text-center py-10"><div className="h-7 w-7 border-2 border-burgundy border-t-transparent rounded-full animate-spin mx-auto" /></div>
          ) : payments.length === 0 ? (
            <div className="text-center py-12 text-burgundy/50 text-sm italic">No payment submissions yet.</div>
          ) : (
            <div className="space-y-4">
              {payments.map((payment) => {
                const order = orders.find((o) => o.id === payment.order_id);
                const isPendingVerification = payment.payment_status === "payment_submitted_for_verification";
                const isPaid = payment.payment_status === "paid";

                return (
                  <div key={payment.id} className="bg-background border border-burgundy/10 rounded-2xl p-5 space-y-3">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="space-y-0.5">
                        <p className="text-[10px] uppercase tracking-wider text-burgundy/40">Order & Code</p>
                        <p className="font-mono font-bold text-burgundy">{order?.order_number || payment.order_id.slice(0, 8)} • <span className="text-gold">{payment.payment_code}</span></p>
                        <p className="text-xs text-burgundy/60">{order?.customer_name} • {order?.customer_email}</p>
                      </div>
                      <span className={`text-[10px] uppercase tracking-wider font-bold px-3 py-1 rounded-full ${
                        isPendingVerification ? "bg-amber-100 text-amber-800" :
                        isPaid ? "bg-green-100 text-green-800" :
                        "bg-red-100 text-red-800"
                      }`}>
                        {isPendingVerification ? "Awaiting Verification" : payment.payment_status}
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-2 text-xs">
                      <div><span className="text-burgundy/50">Bank Used:</span><br /><span className="font-semibold">{payment.bank_used || "—"}</span></div>
                      <div><span className="text-burgundy/50">Transaction Ref:</span><br /><span className="font-mono font-semibold">{payment.transaction_reference || "—"}</span></div>
                      <div><span className="text-burgundy/50">Amount Transferred:</span><br /><span className="font-mono font-bold text-gold">₦{Number(payment.amount).toLocaleString()}</span></div>
                      <div><span className="text-burgundy/50">Order Total:</span><br /><span className="font-mono">₦{Number(order?.total_amount || 0).toLocaleString()}</span></div>
                      <div><span className="text-burgundy/50">Submitted:</span><br /><span>{new Date(payment.created_at).toLocaleDateString()}</span></div>
                      {payment.proof_of_payment_url && (
                        <div>
                          <span className="text-burgundy/50">Proof Image:</span><br />
                          <a href={payment.proof_of_payment_url} target="_blank" rel="noreferrer" className="text-gold underline font-semibold">View Proof</a>
                        </div>
                      )}
                    </div>

                    {isPendingVerification && (
                      <div className="pt-2 border-t border-burgundy/5 space-y-2">
                        {rejectingPaymentId === payment.id ? (
                          <div className="space-y-2">
                            <input
                              type="text"
                              value={rejectReason}
                              onChange={(e) => setRejectReason(e.target.value)}
                              placeholder="Reason for rejection (required)"
                              className="w-full rounded-full border border-red-200 bg-red-50 py-2 px-3 text-xs focus:outline-none"
                            />
                            <div className="flex gap-2">
                              <button onClick={() => setRejectingPaymentId(null)} className="flex-1 rounded-full border border-burgundy/20 py-2 text-xs font-semibold">Cancel</button>
                              <button onClick={() => handleVerifyPayment(payment, "reject")} className="flex-1 rounded-full bg-red-600 text-white py-2 text-xs font-bold">Confirm Reject</button>
                            </div>
                          </div>
                        ) : (
                          <div className="flex gap-2">
                            <button
                              onClick={() => handleVerifyPayment(payment, "confirm")}
                              className="flex-1 flex items-center justify-center gap-1.5 rounded-full bg-green-600 hover:bg-green-700 text-white py-2 text-xs font-bold transition-colors"
                            >
                              <CheckCheck size={13} /> Confirm Payment
                            </button>
                            <button
                              onClick={() => setRejectingPaymentId(payment.id)}
                              className="flex-1 flex items-center justify-center gap-1.5 rounded-full bg-red-50 border border-red-200 text-red-700 hover:bg-red-100 py-2 text-xs font-bold transition-colors"
                            >
                              <XCircle size={13} /> Reject
                            </button>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* TAB 4: BANK ACCOUNT CONFIG */}
      {activeTab === "bank_config" && (
        <div className="space-y-4">
          <div className="flex items-center justify-between border-b border-burgundy/10 pb-4">
            <div>
              <h3 className="font-display text-xl italic text-burgundy">Bank Account Configuration</h3>
              <p className="text-xs text-burgundy/60 mt-0.5">Manage the bank account shown to customers during checkout.</p>
            </div>
            <button
              onClick={openAddBank}
              className="flex items-center gap-1.5 rounded-full bg-burgundy text-cream px-4 py-2 text-xs font-bold uppercase tracking-wider hover:bg-burgundy-deep transition-colors"
            >
              <Plus size={13} /> Add Account
            </button>
          </div>

          {loadingBanks ? (
            <div className="text-center py-10"><div className="h-7 w-7 border-2 border-burgundy border-t-transparent rounded-full animate-spin mx-auto" /></div>
          ) : bankAccounts.length === 0 ? (
            <div className="text-center py-12 text-burgundy/50 text-sm italic">No bank accounts configured yet.</div>
          ) : (
            <div className="space-y-3">
              {bankAccounts.map((b) => (
                <div key={b.id} className={`bg-background border rounded-2xl p-5 flex flex-wrap items-center justify-between gap-4 ${
                  b.is_active ? "border-gold/40 bg-gold/5" : "border-burgundy/10"
                }`}>
                  <div className="space-y-0.5">
                    <div className="flex items-center gap-2">
                      <Building size={14} className="text-gold" />
                      <p className="font-bold text-burgundy text-sm">{b.bank_name}</p>
                      {b.is_active && <span className="text-[10px] uppercase tracking-wider bg-green-100 text-green-800 px-2 py-0.5 rounded-full font-bold">Active</span>}
                    </div>
                    <p className="text-xs text-burgundy/70">{b.account_name}</p>
                    <p className="font-mono text-xs font-bold tracking-wider">{b.account_number}</p>
                    {b.transfer_instructions && <p className="text-[10px] text-burgundy/50 italic mt-1">{b.transfer_instructions}</p>}
                  </div>
                  <div className="flex gap-2">
                    <button onClick={() => openEditBank(b)} className="p-2 rounded-full border border-burgundy/10 hover:bg-cream text-burgundy/60 hover:text-burgundy"><Edit2 size={13} /></button>
                    <button onClick={() => handleDeleteBank(b.id)} className="p-2 rounded-full border border-red-100 hover:bg-red-50 text-red-400 hover:text-red-600"><Trash2 size={13} /></button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* BANK FORM MODAL */}
          <AnimatePresence>
            {bankFormOpen && (
              <div className="fixed inset-0 z-50 flex items-center justify-center bg-burgundy/40 backdrop-blur-xs p-4">
                <motion.div
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  className="bg-[#FBF9F6] rounded-2xl shadow-2xl p-6 w-full max-w-md space-y-4"
                >
                  <div className="flex items-center justify-between">
                    <h4 className="font-display italic text-xl text-burgundy">{editingBank ? "Edit Bank Account" : "Add Bank Account"}</h4>
                    <button onClick={() => setBankFormOpen(false)} className="p-1.5 rounded-full hover:bg-cream text-burgundy/60"><X size={16} /></button>
                  </div>

                  <form onSubmit={handleSaveBank} className="space-y-3">
                    {[{label: "Bank Name", key: "bank_name", placeholder: "e.g. GTBank"}, {label: "Account Name", key: "account_name", placeholder: "e.g. Amber La Rose Perfumery"}, {label: "Account Number", key: "account_number", placeholder: "e.g. 0123456789"}].map(({label, key, placeholder}) => (
                      <div key={key}>
                        <label className="block text-[10px] uppercase tracking-wider text-burgundy/60 font-semibold mb-1">{label} *</label>
                        <input
                          required
                          type="text"
                          value={bankForm[key as keyof typeof bankForm] as string}
                          onChange={(e) => setBankForm(prev => ({ ...prev, [key]: e.target.value }))}
                          placeholder={placeholder}
                          className="w-full rounded-full border border-burgundy/15 bg-background py-2.5 px-4 text-sm focus:border-gold focus:outline-none"
                        />
                      </div>
                    ))}

                    <div>
                      <label className="block text-[10px] uppercase tracking-wider text-burgundy/60 font-semibold mb-1">Transfer Instructions (optional)</label>
                      <textarea
                        rows={2}
                        value={bankForm.transfer_instructions}
                        onChange={(e) => setBankForm(prev => ({ ...prev, transfer_instructions: e.target.value }))}
                        placeholder="e.g. Use your order number as the narration"
                        className="w-full rounded-2xl border border-burgundy/15 bg-background py-2.5 px-4 text-sm focus:border-gold focus:outline-none resize-none"
                      />
                    </div>

                    <label className="flex items-center gap-3 text-sm cursor-pointer select-none">
                      <input
                        type="checkbox"
                        checked={bankForm.is_active}
                        onChange={(e) => setBankForm(prev => ({ ...prev, is_active: e.target.checked }))}
                        className="accent-burgundy w-4 h-4"
                      />
                      <span className="text-burgundy/80">Set as Active Account</span>
                      <span className="text-[10px] text-burgundy/40">(customers will see this account)</span>
                    </label>

                    <div className="flex gap-3 pt-2">
                      <button type="button" onClick={() => setBankFormOpen(false)} className="flex-1 rounded-full border border-burgundy/20 py-2.5 text-xs font-bold uppercase tracking-wider">Cancel</button>
                      <button type="submit" disabled={savingBank} className="flex-1 rounded-full bg-burgundy text-cream py-2.5 text-xs font-bold uppercase tracking-wider disabled:opacity-60">
                        {savingBank ? "Saving..." : "Save Account"}
                      </button>
                    </div>
                  </form>
                </motion.div>
              </div>
            )}
          </AnimatePresence>
        </div>
      )}
    </div>
  );
}
