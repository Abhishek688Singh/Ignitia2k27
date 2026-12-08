import { useCallback, useEffect, useState } from "react";
import { AxiosError } from "axios";
import {
  verifyPayment,
  type CreateOrderData,
  type VerifyPaymentPayload,
} from "../api/payments";
import { useAuth } from "../context/AuthContext";
import type { ApiErrorResponse, Event } from "../types";

interface RazorpayFailureResponse {
  error?: {
    code?: string;
    description?: string;
    reason?: string;
  };
}

interface RazorpayInstance {
  open: () => void;
  on: (
    event: "payment.failed",
    handler: (response: RazorpayFailureResponse) => void
  ) => void;
}

interface RazorpayOptions {
  key: string;
  order_id: string;
  amount: number;
  currency: string;
  name: string;
  description: string;
  prefill?: {
    name?: string;
    email?: string;
  };
  notes?: Record<string, string>;
  theme?: {
    color: string;
  };
  modal?: {
    ondismiss?: () => void;
  };
  handler: (response: VerifyPaymentPayload) => void | Promise<void>;
}

declare global {
  interface Window {
    Razorpay?: new (options: RazorpayOptions) => RazorpayInstance;
  }
}

const RAZORPAY_CHECKOUT_SRC = "https://checkout.razorpay.com/v1/checkout.js";

const loadRazorpayScript = (): Promise<void> => {
  if (typeof window !== "undefined" && window.Razorpay) {
    return Promise.resolve();
  }

  return new Promise((resolve, reject) => {
    const existing = document.querySelector<HTMLScriptElement>(
      `script[src="${RAZORPAY_CHECKOUT_SRC}"]`
    );
    if (existing) {
      existing.addEventListener("load", () => resolve(), { once: true });
      existing.addEventListener(
        "error",
        () => reject(new Error("Failed to load Razorpay checkout script")),
        { once: true }
      );
      return;
    }

    const script = document.createElement("script");
    script.src = RAZORPAY_CHECKOUT_SRC;
    script.async = true;
    script.onload = () => resolve();
    script.onerror = () =>
      reject(new Error("Failed to load Razorpay checkout script"));
    document.body.appendChild(script);
  });
};

interface PaymentModalProps {
  event: Event;
  order: CreateOrderData;
  onSuccess: (event: Event) => void;
  onClose: (message?: string) => void;
}

export default function PaymentModal({
  event,
  order,
  onSuccess,
  onClose,
}: PaymentModalProps) {
  const { user } = useAuth();
  const [status, setStatus] = useState<
    "loading" | "open" | "verifying" | "failed" | "cancelled"
  >("loading");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const openCheckout = useCallback(async () => {
    setStatus("loading");
    setErrorMessage(null);

    try {
      await loadRazorpayScript();
      if (!window.Razorpay) {
        throw new Error("Razorpay checkout is unavailable");
      }

      const rzp = new window.Razorpay({
        key: order.keyId,
        order_id: order.orderId,
        amount: order.amount,
        currency: order.currency,
        name: "IGNITIA 2K27",
        description: event.name,
        prefill: {
          name: user?.student_name || "",
        },
        notes: {
          internal_order_id: order.internalOrderId || "",
        },
        theme: { color: "#e09f3e" },
        modal: {
          ondismiss: () => {
            setStatus("cancelled");
            onClose("Payment cancelled.");
          },
        },
        handler: async (response) => {
          setStatus("verifying");
          try {
            const verified = await verifyPayment({
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_order_id: response.razorpay_order_id,
              razorpay_signature: response.razorpay_signature,
            });
            if (verified.status === "paid") {
              onSuccess(event);
            } else {
              setStatus("failed");
              setErrorMessage("Payment could not be verified.");
            }
          } catch (err) {
            const axiosErr = err as AxiosError<ApiErrorResponse>;
            setStatus("failed");
            setErrorMessage(
              axiosErr.response?.data?.error?.message ||
                "Payment verification failed."
            );
          }
        },
      });

      rzp.on("payment.failed", (response) => {
        setStatus("failed");
        setErrorMessage(
          response.error?.description ||
            "Payment failed. Please try again."
        );
      });

      setStatus("open");
      rzp.open();
    } catch (err) {
      setStatus("failed");
      setErrorMessage(
        err instanceof Error ? err.message : "Unable to open Razorpay checkout"
      );
    }
  }, [event, onClose, onSuccess, order, user]);

  useEffect(() => {
    openCheckout();
  }, [openCheckout]);

  if (status !== "failed" && status !== "verifying") {
    return null;
  }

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
          <p style={{ margin: 0 }}>Verifying payment...</p>
        ) : (
          <>
            <h3 style={{ marginBottom: "0.5rem" }}>Payment Not Completed</h3>
            <p
              style={{
                fontSize: "0.9rem",
                color: "#fca5a5",
                marginBottom: "1.25rem",
              }}
            >
              {errorMessage}
            </p>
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
