export interface Event {
  id: string;
  name: string;
  type: string;
  description: string;
  day: 1 | 2;
  price: number;
  isPaid: boolean;
  registrationRequired: boolean;
  isOpen: boolean;
}

export interface RegisteredEvent extends Event {
  orderId: string | null;
  registeredAt: string;
}

export interface EventFilters {
  type?: string;
  day?: 1 | 2 | "all";
}

export interface User {
  student_id: string;
  student_name: string;
}

export interface AuthResponse {
  success: boolean;
  message?: string;
  accessToken: string;
  user: User;
}

export interface ApiErrorResponse {
  success: false;
  error: {
    code: string;
    message: string;
  };
}
