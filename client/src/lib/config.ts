// Centralized API configuration
const getApiBaseUrl = () => {
  const envUrl = import.meta.env.VITE_EXTERNAL_API_BASE_URL;
  
  // Check if the environment variable is properly set
  if (!envUrl || envUrl === 'undefined' || envUrl === 'VITE_EXTERNAL_API_BASE_URL' || envUrl.includes('VITE_EXTERNAL_API_BASE_URL')) {
    // Fallback to the current ngrok URL - configured via .env file
    console.warn('VITE_EXTERNAL_API_BASE_URL not set, using fallback URL');
    return 'https://332fcc80fcaf.ngrok-free.app';
  }
  
  return envUrl;
};

export const API_CONFIG = {
  get BASE_URL() {
    return getApiBaseUrl();
  },
  HEADERS: {
    'Content-Type': 'application/json',
    'ngrok-skip-browser-warning': 'true'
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