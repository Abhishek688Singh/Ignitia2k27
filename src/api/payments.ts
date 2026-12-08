import apiClient from "./client";

export interface CreateOrderData {
  orderId: string;
  amount: number;
  currency: string;
  keyId: string;
  internalOrderId?: string;
}

export interface VerifyPaymentPayload {
  razorpay_payment_id: string;
  razorpay_order_id: string;
  razorpay_signature: string;
}

export const createOrder = async (eventId: string) => {
  const { data } = await apiClient.post<{ success: boolean; data: CreateOrderData }>(
    `/events/${eventId}/register`
  );
  return data.data;
};

export const verifyPayment = async (payload: VerifyPaymentPayload) => {
  const { data } = await apiClient.post<{
    success: boolean;
    data: { orderId: string; status: "paid" };
  }>("/payments/verify", payload);
  return data.data;
};

export const getOrderStatus = async (orderId: string) => {
  const { data } = await apiClient.get<{
    success: boolean;
    data: { orderId: string; status: string; payments: unknown[] };
  }>(`/payments/status/${orderId}`);
  return data.data;
};
