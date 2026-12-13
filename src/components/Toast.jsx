import { useContext, useEffect, useState } from "react";
import { AppContext } from "../context/AppContext";

export default function Toast() {
  const { toast } = useContext(AppContext);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (toast) {
      setVisible(true);
    } else {
      const t = setTimeout(() => setVisible(false), 300);
      return () => clearTimeout(t);
    }
  }, [toast]);

  if (!toast && !visible) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className={`toast toast--${toast?.type || "success"} ${toast ? "toast--in" : "toast--out"}`}
    >
      <span className="toast__icon" aria-hidden="true">
        {toast?.type === "info" ? "ℹ️" : toast?.type === "error" ? "❌" : "✅"}
      </span>
      <span>{toast?.message}</span>
    </div>
  );
}
