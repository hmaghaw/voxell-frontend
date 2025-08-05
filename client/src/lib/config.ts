// Centralized API configuration
const getApiBaseUrl = () => {
  // Get environment variable from Vite
  const envUrl = import.meta.env.VITE_EXTERNAL_API_BASE_URL;
  
  // Debug logging
  console.log('Raw env value:', envUrl);
  console.log('All env vars:', import.meta.env);
  
  // Check if environment variable is set and valid
  if (envUrl && envUrl !== 'undefined' && !envUrl.includes('VITE_EXTERNAL_API_BASE_URL')) {
    return envUrl;
  }
  
  // Fallback URL
  console.warn('Using fallback URL - VITE_EXTERNAL_API_BASE_URL not properly set');
  return 'https://332fcc80fcaf.ngrok-free.app';
};

export const API_CONFIG = {
  get BASE_URL() {
    return getApiBaseUrl();
  },
  HEADERS: {
    'Content-Type': 'application/json',
    'ngrok-skip-browser-warning': 'true',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization, ngrok-skip-browser-warning'
  }
} as const;

// Helper function for making API requests
export async function makeAPIRequest(endpoint: string, options: RequestInit = {}, parseJSON: boolean = true) {
  try {
    const baseUrl = API_CONFIG.BASE_URL;
    const url = `${baseUrl}${endpoint}`;
    
    console.log(`Making API request to: ${url}`);
    
    const defaultOptions: RequestInit = {
      ...options,
      mode: 'cors',
      credentials: 'omit',
      headers: {
        ...API_CONFIG.HEADERS,
        ...(options.headers || {})
      }
    };

    const response = await fetch(url, defaultOptions);
    
    if (!parseJSON) {
      return response; // Return raw response for manual handling
    }
    
    if (!response.ok) {
      const errorText = await response.text();
      console.error(`API Error [${endpoint}]:`, response.status, errorText);
      throw new Error(`API request failed: ${response.status} ${errorText}`);
    }
    
    return response.json();
  } catch (error: any) {
    console.error(`API request error for ${endpoint}:`, error);
    if (error.message.includes('VITE_EXTERNAL_API_BASE_URL')) {
      throw new Error('API endpoint not configured. Please set VITE_EXTERNAL_API_BASE_URL in Replit Secrets with your ngrok URL.');
    }
    throw error;
  }
}