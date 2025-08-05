// Centralized API configuration
export const API_CONFIG = {
  BASE_URL: import.meta.env.VITE_EXTERNAL_API_BASE_URL || "https://332fcc80fcaf.ngrok-free.app",
  HEADERS: {
    'Content-Type': 'application/json',
    'ngrok-skip-browser-warning': 'true'
  }
} as const;

// Helper function for making API requests
export async function makeAPIRequest(endpoint: string, options: RequestInit = {}) {
  const url = `${API_CONFIG.BASE_URL}${endpoint}`;
  
  const defaultOptions: RequestInit = {
    headers: API_CONFIG.HEADERS,
    ...options
  };

  const response = await fetch(url, defaultOptions);
  
  if (!response.ok) {
    const errorText = await response.text();
    console.error(`API Error [${endpoint}]:`, response.status, errorText);
    throw new Error(`API request failed: ${response.status} ${errorText}`);
  }
  
  return response.json();
}