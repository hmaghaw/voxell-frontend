// Social Authentication Configuration and Handlers
export interface SocialAuthConfig {
  google: {
    clientId: string;
    redirectUri: string;
  };
  facebook: {
    appId: string;
    redirectUri: string;
  };
  apple: {
    clientId: string;
    redirectUri: string;
  };
}

// Get the current domain dynamically
const getCurrentDomain = () => {
  // Check if we have a custom domain configured
  const customDomain = import.meta.env.VITE_CUSTOM_DOMAIN;
  if (customDomain) {
    return customDomain.startsWith('http') ? customDomain : `https://${customDomain}`;
  }
  
  // For custom domains like coffeehome.ca
  if (window.location.hostname === 'coffeehome.ca') {
    return 'https://coffeehome.ca';
  }
  
  // For Replit, use the standard Replit domain format
  if (window.location.hostname.includes('replit.app') || window.location.hostname.includes('replit.dev')) {
    return window.location.origin;
  }
  
  // For local development
  if (window.location.hostname === 'localhost') {
    return window.location.origin;
  }
  
  // Default to current origin
  return window.location.origin;
};

// Social auth configuration - these would be environment variables in production
const socialConfig: SocialAuthConfig = {
  google: {
    clientId: import.meta.env.VITE_GOOGLE_CLIENT_ID || 'your-google-client-id',
    redirectUri: `${getCurrentDomain()}/auth/callback/google`
  },
  facebook: {
    appId: import.meta.env.VITE_FACEBOOK_APP_ID || 'your-facebook-app-id',
    redirectUri: `${getCurrentDomain()}/auth/callback/facebook`
  },
  apple: {
    clientId: import.meta.env.VITE_APPLE_CLIENT_ID || 'your-apple-client-id',
    redirectUri: `${getCurrentDomain()}/auth/callback/apple`
  }
};

export interface SocialAuthResult {
  provider: string;
  token: string;
  user: {
    id: string;
    email: string;
    name: string;
    picture?: string;
  };
}

// Google OAuth handler
export const handleGoogleLogin = async (): Promise<void> => {
  const config = socialConfig.google;
  
  if (!config.clientId || config.clientId === 'your-google-client-id') {
    throw new Error('Google OAuth not configured. Please set VITE_GOOGLE_CLIENT_ID environment variable.');
  }

  const authUrl = new URL('https://accounts.google.com/o/oauth2/v2/auth');
  authUrl.searchParams.append('client_id', config.clientId);
  authUrl.searchParams.append('redirect_uri', config.redirectUri);
  authUrl.searchParams.append('response_type', 'code');
  authUrl.searchParams.append('scope', 'openid email profile');
  authUrl.searchParams.append('state', generateState());
  
  // Store state for verification
  localStorage.setItem('google_oauth_state', authUrl.searchParams.get('state')!);
  
  // Use direct window redirect (not popup) to avoid iframe issues
  window.location.href = authUrl.toString();
};

// Facebook OAuth handler
export const handleFacebookLogin = async (): Promise<void> => {
  const authUrl = new URL('https://www.facebook.com/v18.0/dialog/oauth');
  authUrl.searchParams.append('client_id', socialConfig.facebook.appId);
  authUrl.searchParams.append('redirect_uri', socialConfig.facebook.redirectUri);
  authUrl.searchParams.append('response_type', 'code');
  authUrl.searchParams.append('scope', 'email,public_profile');
  authUrl.searchParams.append('state', generateState());
  
  // Store state for verification
  localStorage.setItem('facebook_oauth_state', authUrl.searchParams.get('state')!);
  
  // Redirect to Facebook OAuth
  window.location.href = authUrl.toString();
};

// Apple OAuth handler
export const handleAppleLogin = async (): Promise<void> => {
  const authUrl = new URL('https://appleid.apple.com/auth/authorize');
  authUrl.searchParams.append('client_id', socialConfig.apple.clientId);
  authUrl.searchParams.append('redirect_uri', socialConfig.apple.redirectUri);
  authUrl.searchParams.append('response_type', 'code id_token');
  authUrl.searchParams.append('scope', 'name email');
  authUrl.searchParams.append('response_mode', 'form_post');
  authUrl.searchParams.append('state', generateState());
  
  // Store state for verification
  localStorage.setItem('apple_oauth_state', authUrl.searchParams.get('state')!);
  
  // Redirect to Apple OAuth
  window.location.href = authUrl.toString();
};

// Process OAuth callback and exchange code for tokens
export const processOAuthCallback = async (
  provider: 'google' | 'facebook' | 'apple',
  code: string,
  state: string
): Promise<SocialAuthResult> => {
  // Verify state to prevent CSRF attacks
  const storedState = localStorage.getItem(`${provider}_oauth_state`);
  if (state !== storedState) {
    throw new Error('Invalid state parameter - possible CSRF attack');
  }

  // Exchange authorization code for access token via your backend
  const response = await fetch('/api/auth/social/callback', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      provider,
      code,
      state,
      redirectUri: getSocialConfig(provider).redirectUri
    }),
  });

  if (!response.ok) {
    throw new Error(`${provider} authentication failed`);
  }

  const result = await response.json();
  
  // Clean up stored state
  localStorage.removeItem(`${provider}_oauth_state`);
  
  return result;
};

// Helper function to generate secure random state
const generateState = (): string => {
  const array = new Uint8Array(16);
  crypto.getRandomValues(array);
  return Array.from(array, byte => byte.toString(16).padStart(2, '0')).join('');
};

// Helper function to get social config
const getSocialConfig = (provider: 'google' | 'facebook' | 'apple') => {
  return socialConfig[provider];
};

// Handle social login success
export const handleSocialLoginSuccess = (authResult: SocialAuthResult) => {
  // Store authentication data
  localStorage.setItem('authToken', authResult.token);
  localStorage.setItem('adminName', authResult.user.name);
  localStorage.setItem('adminEmail', authResult.user.email);
  localStorage.setItem('socialProvider', authResult.provider);
  
  if (authResult.user.picture) {
    localStorage.setItem('adminPicture', authResult.user.picture);
  }
  
  // Business ID and admin ID should be provided by your backend after social auth
  // These would typically be assigned during the user creation/login process
  
  return authResult;
};

// Check if social auth is configured
export const isSocialAuthConfigured = () => {
  return {
    google: socialConfig.google.clientId !== 'your-google-client-id',
    facebook: socialConfig.facebook.appId !== 'your-facebook-app-id',
    apple: socialConfig.apple.clientId !== 'your-apple-client-id'
  };
};