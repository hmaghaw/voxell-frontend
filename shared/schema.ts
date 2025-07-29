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
  appointment_date: string;
  status: string;
  notes?: string;
}

export interface ServicesResponse {
  business_id: number;
  count: number;
  services: Service[];
}