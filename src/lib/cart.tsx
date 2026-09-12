"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { getProductBySlug } from "./products";
import type { Product } from "./data.gen";
import { calcSubtotal } from "./pricing";

export type CartLine = {
  key: string;
  id: number;
  slug: string;
  name: string;
  price: number;
  image: string;
  gender: string;
  type: string;
  size: string;
  color?: string;
  qty: number;
};

type StoreState = {
  lines: CartLine[];
  add: (product: Product, opts?: { size?: string; color?: string; qty?: number }) => void;
  remove: (key: string) => void;
  updateQty: (key: string, qty: number) => void;
  editLine: (key: string, patch: { size?: string; color?: string }) => void;
  clear: () => void;
  count: number;
  subtotal: number;
  cartOpen: boolean;
  setCartOpen: (open: boolean) => void;
  searchOpen: boolean;
  setSearchOpen: (open: boolean) => void;
  menuOpen: boolean;
  setMenuOpen: (open: boolean) => void;
  wishlist: number[];
  toggleWishlist: (id: number) => void;
  isWishlisted: (id: number) => boolean;
  recentlyViewed: number[];
  recordRecentlyViewed: (id: number) => void;
};

const StoreContext = createContext<StoreState | null>(null);

const STORAGE_KEY = "sunny-cart-v1";
const WISHLIST_KEY = "sunny-wishlist-v1";
const RECENTLY_KEY = "sunny-recently-v1";

/** Lines are keyed by product + size + color so variants stay separate. */
export function makeLineKey(id: number, size: string, color?: string): string {
  return `${id}__${size ?? ""}__${(color ?? "").toLowerCase()}`;
}

function loadCart(): CartLine[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as CartLine[];
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter((l) => l && typeof l.id === "number" && typeof l.qty === "number")
      .map((l) => ({
        ...l,
        key: l.key ?? makeLineKey(l.id, l.size, l.color),
      }));
  } catch {
    return [];
  }
}

function loadWishlist(): number[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(WISHLIST_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as number[]) : [];
  } catch {
    return [];
  }
}

function loadRecentlyViewed(): number[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(RECENTLY_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as number[]) : [];
  } catch {
    return [];
  }
}

export function StoreProvider({ children }: { children: ReactNode }) {
  const [lines, setLines] = useState<CartLine[]>([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [wishlist, setWishlist] = useState<number[]>([]);
  const [recentlyViewed, setRecentlyViewed] = useState<number[]>([]);
  const hydrated = useRef(false);

  useEffect(() => {
    let cancelled = false;
    const id = requestAnimationFrame(() => {
      if (cancelled) return;
      setLines(loadCart());
      setWishlist(loadWishlist());
      setRecentlyViewed(loadRecentlyViewed());
      hydrated.current = true;
    });
    return () => {
      cancelled = true;
      cancelAnimationFrame(id);
    };
  }, []);

  useEffect(() => {
    if (!hydrated.current) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(lines));
    } catch {
      /* ignore quota errors */
    }
  }, [lines]);

  useEffect(() => {
    if (!hydrated.current) return;
    try {
      window.localStorage.setItem(WISHLIST_KEY, JSON.stringify(wishlist));
    } catch {
      /* ignore */
    }
  }, [wishlist]);

  useEffect(() => {
    if (!hydrated.current) return;
    try {
      window.localStorage.setItem(RECENTLY_KEY, JSON.stringify(recentlyViewed));
    } catch {
      /* ignore */
    }
  }, [recentlyViewed]);

  const add = useCallback(
    (product: Product, opts: { size?: string; color?: string; qty?: number } = {}) => {
      const size = opts.size || product.sizes[0] || "One size";
      const color = opts.color;
      const qty = opts.qty || 1;
      setLines((prev) => {
        const key = makeLineKey(product.id, size, color);
        const existing = prev.find((l) => l.key === key);
        if (existing) {
          return prev.map((l) => (l.key === key ? { ...l, qty: Math.min(20, l.qty + qty) } : l));
        }
        const line: CartLine = {
          key,
          id: product.id,
          slug: product.slug,
          name: product.name,
          price: product.price,
          image: product.image,
          gender: product.gender,
          type: product.type,
          size,
          color,
          qty,
        };
        return [...prev, line];
      });
    },
    []
  );

  const remove = useCallback((key: string) => {
    setLines((prev) => prev.filter((l) => l.key !== key));
  }, []);

  const updateQty = useCallback((key: string, qty: number) => {
    setLines((prev) =>
      qty <= 0
        ? prev.filter((l) => l.key !== key)
        : prev.map((l) => (l.key === key ? { ...l, qty: Math.min(20, qty) } : l))
    );
  }, []);

  /** Change a line's size/variant in place — merges if the new variant already exists. */
  const editLine = useCallback((key: string, patch: { size?: string; color?: string }) => {
    setLines((prev) => {
      const line = prev.find((l) => l.key === key);
      if (!line) return prev;
      const size = patch.size ?? line.size;
      const color = patch.color ?? line.color;
      const newKey = makeLineKey(line.id, size, color);
      const rest = prev.filter((l) => l.key !== key);
      const existing = rest.find((l) => l.key === newKey);
      if (existing) {
        return rest.map((l) => (l.key === newKey ? { ...l, qty: Math.min(20, l.qty + line.qty) } : l));
      }
      return [...rest, { ...line, key: newKey, size, color }];
    });
  }, []);

  const clear = useCallback(() => setLines([]), []);

  const toggleWishlist = useCallback((id: number) => {
    setWishlist((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  }, []);

  const isWishlisted = useCallback((id: number) => wishlist.includes(id), [wishlist]);

  const recordRecentlyViewed = useCallback((id: number) => {
    setRecentlyViewed((prev) => [id, ...prev.filter((x) => x !== id)].slice(0, 12));
  }, []);

  const subtotal = useMemo(() => calcSubtotal(lines), [lines]);
  const count = useMemo(() => lines.reduce((sum, l) => sum + l.qty, 0), [lines]);

  const value = useMemo(
    () => ({
      lines,
      add,
      remove,
      updateQty,
      editLine,
      clear,
      count,
      subtotal,
      cartOpen,
      setCartOpen,
      searchOpen,
      setSearchOpen,
      menuOpen,
      setMenuOpen,
      wishlist,
      toggleWishlist,
      isWishlisted,
      recentlyViewed,
      recordRecentlyViewed,
    }),
    [lines, add, remove, updateQty, editLine, clear, count, subtotal, cartOpen, searchOpen, menuOpen, wishlist, toggleWishlist, isWishlisted, recentlyViewed, recordRecentlyViewed]
  );

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore<T = StoreState>(selector?: (state: StoreState) => T): T {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error("useStore must be used within StoreProvider");
  return (selector ? selector(ctx) : ctx) as T;
}

// Re-exported for convenience in server-adjacent code that needs the lookup.
export { getProductBySlug as getProductById };

// Cart validation helpers used before checkout.
export function validateCartLine(line: CartLine): { valid: boolean; reason?: string } {
  if (!line?.id) return { valid: false, reason: "Missing product." };
  if (!(line.price > 0)) return { valid: false, reason: "This product has no price." };
  if (!(line.qty >= 1)) return { valid: false, reason: "Quantity must be at least 1." };
  if (!line.slug) return { valid: false, reason: "Missing product reference." };

  const product = getProductBySlug(line.slug);
  if (!product) {
    // Admin-managed products live in D1 and are validated at purchase time
    // server-side; the browser only needs basic sanity checks here.
    return { valid: true };
  }
  if (product.sizes.length > 0 && (!line.size || !product.sizes.includes(line.size))) {
    return { valid: false, reason: "Please pick a valid size." };
  }
  if (line.color && product.colors.length > 0 && !product.colors.includes(line.color)) {
    return { valid: false, reason: "Please pick a valid colour." };
  }
  return { valid: true };
}