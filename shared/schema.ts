// Frontend-only types for external API integration
// No database schema needed - all data comes from external APIs

export interface Service {
  service_id: number;
  business_id: number;
  name: string;
  description: string;
  duration_minutes: number;
  price: number;
  buffer_before_minutes?: number;
  buffer_after_minutes?: number;
  translated_name?: string;
  translated_description?: string;
  is_active?: boolean;
}

export interface Business {
  business_id: number;
  name: string;
  timezone?: string;
  status: string;
}

export interface Customer {
  customer_id: number;
  business_id: number;
  customer_phone: string;
  first_name: string;
  last_name: string;
  email?: string;
}

export interface Appointment {
  appointment_id: number;
  business_id: number;
  customer_id: number;
  service_id: number;
  start_time: string; // datetime string
  end_time: string; // datetime string
  status: string;
  notes?: string;
  // Additional fields from API response
  customer_name?: string;
  service_name?: string;
  customer_phone?: string;
}

export interface AppointmentRequest {
  business_id: number;
  start_date?: string; // YYYY-MM-DD format
  end_date?: string; // YYYY-MM-DD format
  status?: string; // optional filter
}

export interface AppointmentResponse {
  business_id: number;
  appointments: Appointment[];
}

export interface CreateAppointmentRequest {
  business_id: number;
  customer_id?: number;
  service_id: number;
  start_time: string; // ISO datetime string
  end_time: string; // ISO datetime string
  notes?: string;
  // For new customers
  customer_first_name?: string;
  customer_last_name?: string;
  customer_email?: string;
  customer_phone?: string;
}

export interface UpdateAppointmentRequest {
  appointment_id: number;
  start_time?: string;
  end_time?: string;
  status?: string;
  notes?: string;
}

export interface Service {
  service_id: number;
  business_id: number;
  service_name: string;
  service_description?: string;
  duration_minutes: number;
  price: number;
}

export interface ServicesResponse {
  business_id: number;
  count: number;
  services: Service[];
}

// Authentication and Business Management Schema
export interface BusinessAdmin {
  id: string;
  businessId: string;
  email: string;
  passwordHash: string;
  adminName: string;
  adminPhone?: string;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface BusinessInfo {
  id: string;
  name: string;
  timezone: string;
  status: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface BusinessPhone {
  id: string;
  businessId: string;
  phoneNumber: string;
  isActive: boolean;
  assignedAt: Date;
  assignedBy?: string;
}

export interface BusinessNumberRequest {
  id: string;
  businessId: string;
  adminId: string;
  email?: string;
  message?: string;
  status: string; // pending, approved, rejected
  requestedByAdmin: boolean;
  requestedAt: Date;
  processedAt?: Date;
  processedBy?: string;
}

export interface SocialLogin {
  id: string;
  adminId: string;
  provider: string; // google, facebook, apple, etc.
  providerId: string;
  email?: string;
  createdAt: Date;
}

// Authentication Response Types
export interface LoginResponse {
  success: boolean;
  token: string;
  admin_id: string;
  business_id: string;
  admin_name: string;
  admin_phone?: string;
}

export interface RegisterResponse {
  success: boolean;
  message: string;
  admin_id?: string;
  business_id?: string;
}