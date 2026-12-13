import { createContext, useCallback, useEffect, useMemo, useRef, useState } from "react";

export const AppContext = createContext();

function readStorage(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

export function AppProvider({ children }) {
  const [student, setStudent] = useState(() => readStorage("student", null));
  const [cart, setCart] = useState(() => readStorage("cart", []));
  const [orders, setOrders] = useState(() => readStorage("orders", []));
  const [darkMode, setDarkMode] = useState(() => localStorage.getItem("darkMode") === "true");

  const [toast, setToast] = useState(null);
  const toastTimer = useRef(null);

  const showToast = useCallback((message, type = "success") => {
    if (toastTimer.current) clearTimeout(toastTimer.current);
    setToast({ message, type, id: Date.now() });
    toastTimer.current = setTimeout(() => setToast(null), 3000);
  }, []);

  useEffect(() => {
    localStorage.setItem("student", JSON.stringify(student));
  }, [student]);

  useEffect(() => {
    localStorage.setItem("cart", JSON.stringify(cart));
  }, [cart]);

  useEffect(() => {
    localStorage.setItem("orders", JSON.stringify(orders));
  }, [orders]);

  useEffect(() => {
    localStorage.setItem("darkMode", String(darkMode));
    document.documentElement.setAttribute("data-theme", darkMode ? "dark" : "light");
  }, [darkMode]);

  useEffect(() => {
    return () => {
      if (toastTimer.current) clearTimeout(toastTimer.current);
    };
  }, []);

  const toggleDarkMode = useCallback(() => {
    setDarkMode((prev) => !prev);
  }, []);

  const addToCart = useCallback(
    (item) => {
      let updatedExisting = false;
      setCart((prev) => {
        const existing = prev.find((p) => p.id === item.id);
        if (existing) {
          updatedExisting = true;
          return prev.map((p) =>
            p.id === item.id ? { ...p, quantity: p.quantity + 1 } : p
          );
        }
        return [...prev, { ...item, quantity: 1 }];
      });
      showToast(
        updatedExisting
          ? `${item.name} quantity updated 🛒`
          : `${item.name} added to cart! 🛒`
      );
    },
    [showToast]
  );

  const increaseQuantity = useCallback((id) => {
    setCart((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, quantity: item.quantity + 1 } : item
      )
    );
  }, []);

  const decreaseQuantity = useCallback((id) => {
    setCart((prev) =>
      prev
        .map((item) =>
          item.id === id ? { ...item, quantity: item.quantity - 1 } : item
        )
        .filter((item) => item.quantity > 0)
    );
  }, []);

  const removeItem = useCallback(
    (id) => {
      setCart((prev) => prev.filter((item) => item.id !== id));
      showToast("Item removed from cart", "info");
    },
    [showToast]
  );

  const clearCart = useCallback(() => setCart([]), []);

  const cartTotal = useMemo(
    () => cart.reduce((total, item) => total + item.price * item.quantity, 0),
    [cart]
  );

  const cartCount = useMemo(
    () => cart.reduce((total, item) => total + item.quantity, 0),
    [cart]
  );

  const contextValue = useMemo(
    () => ({
      student,
      setStudent,
      cart,
      setCart,
      orders,
      setOrders,
      addToCart,
      increaseQuantity,
      decreaseQuantity,
      removeItem,
      clearCart,
      cartTotal,
      cartCount,
      darkMode,
      toggleDarkMode,
      toast,
      showToast,
    }),
    [
      student,
      cart,
      orders,
      addToCart,
      increaseQuantity,
      decreaseQuantity,
      removeItem,
      clearCart,
      cartTotal,
      cartCount,
      darkMode,
      toggleDarkMode,
      toast,
      showToast,
    ]
  );

  return (
    <AppContext.Provider value={contextValue}>
      {children}
    </AppContext.Provider>
  );
}
