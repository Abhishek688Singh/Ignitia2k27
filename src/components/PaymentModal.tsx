import { useEffect, useState } from "react";
import { AxiosError } from "axios";
import { verifyPayment, type CreateOrderData, type VerifyPaymentPayload } from "../api/payments";
import { useAuth } from "../context/AuthContext";
import type { ApiErrorResponse, Event } from "../types";

declare global {
  interface Window {
    Razorpay?: new (options: Record<string, unknown>) => {
      open: () => void;
      on: (event: string, cb: (res: { error?: { description?: string } }) => void) => void;
    };
  }
}

const CHECKOUT_SRC = "https://checkout.razorpay.com/v1/checkout.js";

const loadCheckoutScript = () => {
  if (window.Razorpay) return Promise.resolve();
  return new Promise<void>((resolve, reject) => {
    const existing = document.querySelector<HTMLScriptElement>(`script[src="${CHECKOUT_SRC}"]`);
    if (existing) {
      existing.addEventListener("load", () => resolve(), { once: true });
      existing.addEventListener("error", () => reject(new Error("Failed to load Razorpay")), { once: true });
      return;
    }
    const script = document.createElement("script");
    script.src = CHECKOUT_SRC;
    script.async = true;
    script.onload = () => resolve();
    script.onerror = () => reject(new Error("Failed to load Razorpay"));
    document.body.appendChild(script);
  });
};

export default function PaymentModal({
  event,
  order,
  onSuccess,
  onClose,
}: {
  event: Event;
  order: CreateOrderData;
  onSuccess: (event: Event) => void;
  onClose: (message?: string) => void;
}) {
  const { user } = useAuth();
  const [status, setStatus] = useState<"loading" | "open" | "verifying" | "failed">("loading");
  const [error, setError] = useState<string | null>(null);

  const openCheckout = async () => {
    setStatus("loading");
    setError(null);
    try {
      await loadCheckoutScript();
      const rzp = new window.Razorpay!({
        key: order.keyId,
        order_id: order.orderId,
        amount: order.amount,
        currency: order.currency,
        name: "IGNITIA 2K27",
        description: event.name,
        prefill: { name: user?.student_name || "" },
        notes: { internal_order_id: order.internalOrderId || "" },
        theme: { color: "#e09f3e" },
        modal: { ondismiss: () => onClose("Payment cancelled.") },
        handler: async (res: VerifyPaymentPayload) => {
          setStatus("verifying");
          try {
            const verified = await verifyPayment(res);
            if (verified.status === "paid") onSuccess(event);
            else {
              setStatus("failed");
              setError("Payment could not be verified.");
            }
          } catch (err) {
            const axiosErr = err as AxiosError<ApiErrorResponse>;
            setStatus("failed");
            setError(axiosErr.response?.data?.error?.message || "Payment verification failed.");
          }
        },
      });
      rzp.on("payment.failed", (res) => {
        setStatus("failed");
        setError(res.error?.description || "Payment failed. Please try again.");
      });
      setStatus("open");
      rzp.open();
    } catch (err) {
      setStatus("failed");
      setError(err instanceof Error ? err.message : "Unable to open Razorpay checkout");
    }
  };

  useEffect(() => {
    openCheckout();
  }, [order.orderId]);

  if (status !== "failed" && status !== "verifying") return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      style={{
        position: "fixed",
        inset: 0,
        background: "rgba(0, 0, 0, 0.72)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        zIndex: 1000,
        padding: "1rem",
      }}
    >
      <div
        style={{
          maxWidth: "400px",
          width: "100%",
          padding: "1.5rem",
          borderRadius: "14px",
          background: "#16161d",
          border: "1px solid rgba(255, 255, 255, 0.16)",
          color: "#f5f0e6",
        }}
      >
        {status === "verifying" ? (
          <p>Verifying payment...</p>
        ) : (
          <>
            <h3 style={{ marginBottom: "0.5rem" }}>Payment Not Completed</h3>
            <p style={{ fontSize: "0.9rem", color: "#fca5a5", marginBottom: "1.25rem" }}>{error}</p>
            <div style={{ display: "flex", gap: "0.75rem", justifyContent: "flex-end" }}>
              <button
                type="button"
                onClick={() => onClose()}
                style={{
                  padding: "0.5rem 0.9rem",
                  borderRadius: "8px",
                  border: "1px solid rgba(255, 255, 255, 0.2)",
                  background: "transparent",
                  color: "#f5f0e6",
                  cursor: "pointer",
                }}
              >
                Close
              </button>
              <button
                type="button"
                onClick={openCheckout}
                style={{
                  padding: "0.5rem 1rem",
                  borderRadius: "8px",
                  border: "none",
                  background: "#e09f3e",
                  color: "#0e0e12",
                  fontWeight: 600,
                  cursor: "pointer",
                }}
              >
                Retry Payment
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
