// External API service for appointment management
const EXTERNAL_API_BASE = "https://8e87a6b0797a.ngrok-free.app";

interface ServiceRequest {
  business_id: number;
  language: string;
}

interface Service {
  service_id: number;
  business_id: number;
  name: string;
  price: string;
  duration_minutes: number;
  description?: string;
}

class ExternalAPIService {
  private async makeRequest<T>(endpoint: string, payload: any): Promise<T> {
    const response = await fetch(`${EXTERNAL_API_BASE}${endpoint}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
        'ngrok-skip-browser-warning': 'true'
      },
      body: JSON.stringify(payload)
    });

    if (!response.ok) {
      throw new Error(`API Error ${response.status}: ${response.statusText}`);
    }

    return response.json();
  }

  async getServices(businessId: number = 1, language: string = "en"): Promise<Service[]> {
    return this.makeRequest<Service[]>('/api/business/services', {
      business_id: businessId,
      language: language
    });
  }
}

export const externalAPI = new ExternalAPIService();
export type { Service };