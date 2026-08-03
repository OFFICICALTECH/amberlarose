import { useState, useEffect } from "react";

export interface CartItem {
  id: string; // Combined name and size
  productId?: string; // Database product ID
  name: string;
  size: string;
  price: string; // e.g. "₦14,000" or "₦8,500"
  priceNum: number; // Numeric price for calculations
  quantity: number;
  img: string;
}

let cartItems: CartItem[] = [];
let isCartOpen = false;
const listeners = new Set<() => void>();

// Helper to parse price string to number
export function parsePriceToNumber(priceStr: string): number {
  // Extract digits
  const clean = priceStr.replace(/[^0-9]/g, "");
  const parsed = parseInt(clean, 10);
  return isNaN(parsed) ? 0 : parsed;
}

// Load from localStorage initially
if (typeof window !== "undefined") {
  try {
    const stored = localStorage.getItem("amber_larose_cart");
    if (stored) {
      cartItems = JSON.parse(stored);
    }
  } catch (e) {
    console.error("Error loading cart", e);
  }
}

function notify() {
  listeners.forEach((listener) => {
    try {
      listener();
    } catch (e) {
      console.error("Listener error in cart", e);
    }
  });
  if (typeof window !== "undefined") {
    localStorage.setItem("amber_larose_cart", JSON.stringify(cartItems));
  }
}

export const cartStore = {
  getItems() {
    return cartItems;
  },

  getIsOpen() {
    return isCartOpen;
  },

  setIsOpen(open: boolean) {
    isCartOpen = open;
    notify();
  },

  addItem(name: string, size: string, price: string, img: string, productId?: string) {
    const itemId = `${name}-${size}`;
    const existingIndex = cartItems.findIndex((item) => item.id === itemId);
    const priceNum = parsePriceToNumber(price);

    if (existingIndex > -1) {
      cartItems[existingIndex].quantity += 1;
    } else {
      cartItems.push({
        id: itemId,
        productId,
        name,
        size,
        price,
        priceNum,
        quantity: 1,
        img,
      });
    }

    // Automatically open cart when adding
    isCartOpen = true;
    notify();
  },

  removeItem(itemId: string) {
    cartItems = cartItems.filter((item) => item.id !== itemId);
    notify();
  },

  updateQuantity(itemId: string, newQty: number) {
    if (newQty <= 0) {
      cartItems = cartItems.filter((item) => item.id !== itemId);
    } else {
      cartItems = cartItems.map((item) =>
        item.id === itemId ? { ...item, quantity: newQty } : item,
      );
    }
    notify();
  },

  clearCart() {
    cartItems = [];
    notify();
  },

  getTotal() {
    return cartItems.reduce((sum, item) => sum + item.priceNum * item.quantity, 0);
  },

  getItemCount() {
    return cartItems.reduce((sum, item) => sum + item.quantity, 0);
  },
};

export function useCart() {
  const [items, setItems] = useState<CartItem[]>(cartStore.getItems());
  const [isOpen, setIsOpen] = useState<boolean>(cartStore.getIsOpen());
  const [total, setTotal] = useState<number>(cartStore.getTotal());
  const [itemCount, setItemCount] = useState<number>(cartStore.getItemCount());

  useEffect(() => {
    const handleUpdate = () => {
      setItems([...cartStore.getItems()]);
      setIsOpen(cartStore.getIsOpen());
      setTotal(cartStore.getTotal());
      setItemCount(cartStore.getItemCount());
    };

    listeners.add(handleUpdate);
    return () => {
      listeners.delete(handleUpdate);
    };
  }, []);

  return {
    items,
    isOpen,
    total,
    itemCount,
    setIsOpen: cartStore.setIsOpen,
    addItem: cartStore.addItem,
    removeItem: cartStore.removeItem,
    updateQuantity: cartStore.updateQuantity,
    clearCart: cartStore.clearCart,
  };
}
