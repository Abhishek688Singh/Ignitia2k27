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

export interface VerifyPaymentData {
  orderId: string;
  status: "paid";
}

export interface OrderStatusData {
  orderId: string;
  status: "created" | "paid" | "failed";
  payments: unknown[];
}

export const createOrder = async (eventId: string): Promise<CreateOrderData> => {
  const { data } = await apiClient.post<{
    success: boolean;
    data: CreateOrderData;
  }>(`/events/${eventId}/register`);
  return data.data;
};

export const verifyPayment = async (
  payload: VerifyPaymentPayload
): Promise<VerifyPaymentData> => {
  const { data } = await apiClient.post<{
    success: boolean;
    data: VerifyPaymentData;
  }>("/payments/verify", payload);
  return data.data;
};

export const getOrderStatus = async (
  orderId: string
): Promise<OrderStatusData> => {
  const { data } = await apiClient.get<{
    success: boolean;
    data: OrderStatusData;
  }>(`/payments/status/${orderId}`);
  return data.data;
};
