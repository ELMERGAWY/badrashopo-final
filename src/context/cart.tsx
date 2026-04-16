import React, { createContext, useContext, useEffect, useMemo, useState } from "react";
import { toast } from "sonner";

export type CartProduct = {
  id: string;
  name: string;
  price: number;
  image_url?: string | null;
};

export type CartItem = {
  product: CartProduct;
  qty: number;
};

type CartState = {
  merchantId: string | null;
  items: CartItem[];
};

type CartContextValue = {
  isOpen: boolean;
  open: () => void;
  close: () => void;
  toggle: () => void;
  state: CartState;
  itemCount: number;
  subtotal: number;
  addItem: (merchantId: string, product: CartProduct) => void;
  increment: (productId: string) => void;
  decrement: (productId: string) => void;
  remove: (productId: string) => void;
  clear: () => void;
  setMerchant: (merchantId: string | null) => void;
};

const CartContext = createContext<CartContextValue | null>(null);

const STORAGE_KEY = "badrashopo_cart_v1";

function safeParse(raw: string | null): CartState | null {
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as CartState;
    if (!parsed || typeof parsed !== "object") return null;
    if (!("items" in parsed)) return null;
    return {
      merchantId: parsed.merchantId ?? null,
      items: Array.isArray(parsed.items) ? parsed.items : [],
    };
  } catch {
    return null;
  }
}

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [isOpen, setIsOpen] = useState(false);
  const [state, setState] = useState<CartState>(() => safeParse(localStorage.getItem(STORAGE_KEY)) ?? { merchantId: null, items: [] });

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }, [state]);

  const itemCount = useMemo(() => state.items.reduce((s, i) => s + i.qty, 0), [state.items]);
  const subtotal = useMemo(() => state.items.reduce((s, i) => s + i.product.price * i.qty, 0), [state.items]);

  const value = useMemo<CartContextValue>(() => {
    const open = () => setIsOpen(true);
    const close = () => setIsOpen(false);
    const toggle = () => setIsOpen((v) => !v);

    const setMerchant = (merchantId: string | null) => setState((prev) => ({ ...prev, merchantId }));

    const clear = () => setState({ merchantId: null, items: [] });

    const addItem = (merchantId: string, product: CartProduct) => {
      setState((prev) => {
        if (prev.merchantId && prev.merchantId !== merchantId && prev.items.length > 0) {
          toast.error("السلة تحتوي على منتجات من متجر آخر. تم تفريغ السلة.");
          return { merchantId, items: [{ product, qty: 1 }] };
        }

        const existing = prev.items.find((x) => x.product.id === product.id);
        if (existing) {
          return {
            merchantId: prev.merchantId ?? merchantId,
            items: prev.items.map((x) => (x.product.id === product.id ? { ...x, qty: x.qty + 1 } : x)),
          };
        }
        return { merchantId: prev.merchantId ?? merchantId, items: [...prev.items, { product, qty: 1 }] };
      });
      toast.success(`تمت إضافة ${product.name} للسلة`);
      setIsOpen(true);
    };

    const increment = (productId: string) => {
      setState((prev) => ({ ...prev, items: prev.items.map((x) => (x.product.id === productId ? { ...x, qty: x.qty + 1 } : x)) }));
    };

    const decrement = (productId: string) => {
      setState((prev) => ({
        ...prev,
        items: prev.items
          .map((x) => (x.product.id === productId ? { ...x, qty: Math.max(1, x.qty - 1) } : x))
          .filter((x) => x.qty > 0),
      }));
    };

    const remove = (productId: string) => {
      setState((prev) => {
        const nextItems = prev.items.filter((x) => x.product.id !== productId);
        return { merchantId: nextItems.length ? prev.merchantId : null, items: nextItems };
      });
    };

    return {
      isOpen,
      open,
      close,
      toggle,
      state,
      itemCount,
      subtotal,
      addItem,
      increment,
      decrement,
      remove,
      clear,
      setMerchant,
    };
  }, [isOpen, state, itemCount, subtotal]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used within CartProvider");
  return ctx;
}

