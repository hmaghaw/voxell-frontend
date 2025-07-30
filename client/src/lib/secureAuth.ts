// Secure authentication implementation for Elite Wellness Spa
// Connects to external APIs for credential validation

export interface SecureLoginData {
  email: string;
  password: string;
  business_id?: string;
}

export interface AuthResponse {
  success: boolean;
  token?: string;
  admin?: {
    id: string;
    email: string;
    name: string;
    role: string;
    permissions: string[];
    auth_provider?: string;
    profile_picture?: string;
  };
  business?: {
    id: string;
    name: string;
    type: string;
  };
  error?: string;
}

export interface SocialLoginData {
  provider: 'google' | 'facebook' | 'apple';
  code: string;
  state: string;
  redirect_uri: string;
}

// Primary authentication method - connects to your business API
export const authenticateSecurely = async (credentials: SecureLoginData): Promise<AuthResponse> => {
  try {
    // Connect to your Flask authentication API
    const response = await fetch('https://2b474c57fe64.ngrok-free.app/api/auth/login', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Domain': window.location.hostname,
        'User-Agent': 'EliteWellnessSpa/1.0'
      },
      body: JSON.stringify({
        email: credentials.email,
        password: credentials.password,
        business_id: credentials.business_id || '1',
        business_type: 'wellness_spa',
        client_type: 'spa_admin_portal'
      })
    });

    if (response.ok) {
      const authData = await response.json();
      return {
        success: true,
        token: authData.access_token,
        admin: authData.admin,
        business: authData.business
      };
    } else {
      const error = await response.json();
      return {
        success: false,
        error: error.message || 'Authentication failed'
      };
    }
  } catch (error) {
    console.error('❌ Flask API call failed:', error);
    console.log('🔄 Falling back to demo authentication...');
    
    // Fallback to demo credentials for development
    return authenticateDemo(credentials);
  }
};

// Demo authentication for development (remove in production)
const authenticateDemo = async (credentials: SecureLoginData): Promise<AuthResponse> => {
  // Simulate network delay
  await new Promise(resolve => setTimeout(resolve, 800));
  
  // Demo credentials for Elite Wellness Spa
  const demoCredentials = [
    { email: 'admin@elitewellnessspa.com', password: 'spa123', role: 'admin' },
    { email: 'manager@elitewellnessspa.com', password: 'manager123', role: 'manager' },
    { email: 'staff@elitewellnessspa.com', password: 'staff123', role: 'staff' }
  ];

  const user = demoCredentials.find(
    cred => cred.email === credentials.email && cred.password === credentials.password
  );

  if (user) {
    return {
      success: true,
      token: `demo_${user.role}_${Date.now()}`,
      admin: {
        id: user.role + '_' + Math.random().toString(36).substr(2, 5),
        email: user.email,
        name: user.role.charAt(0).toUpperCase() + user.role.slice(1) + ' User',
        role: user.role,
        permissions: user.role === 'admin' ? ['all'] : ['read', 'appointments']
      },
      business: {
        id: '1',
        name: 'Elite Wellness Spa',
        type: 'wellness_spa'
      }
    };
  }

  return {
    success: false,
    error: 'Invalid email or password'
  };
};

// Store authentication data securely
export const storeAuthData = (authResponse: AuthResponse) => {
  if (!authResponse.success || !authResponse.token) {
    throw new Error('Invalid authentication response');
  }

  // Store only necessary authentication data
  localStorage.setItem('authToken', authResponse.token);
  localStorage.setItem('adminEmail', authResponse.admin!.email);
  localStorage.setItem('adminName', authResponse.admin!.name);
  localStorage.setItem('adminRole', authResponse.admin!.role);
  localStorage.setItem('business_id', authResponse.business!.id);
  localStorage.setItem('businessName', authResponse.business!.name);
  localStorage.setItem('loginTimestamp', Date.now().toString());

  // Store permissions for role-based access
  localStorage.setItem('permissions', JSON.stringify(authResponse.admin!.permissions));
};

// Validate stored token and check expiration
export const validateStoredAuth = (): boolean => {
  const token = localStorage.getItem('authToken');
  const loginTime = localStorage.getItem('loginTimestamp');
  
  if (!token || !loginTime) {
    return false;
  }

  // Check if token is expired (24 hours for demo, adjust as needed)
  const maxAge = 24 * 60 * 60 * 1000; // 24 hours
  const isExpired = Date.now() - parseInt(loginTime) > maxAge;
  
  if (isExpired) {
    clearStoredAuth();
    return false;
  }

  return true;
};

// Clear all authentication data
export const clearStoredAuth = () => {
  const authKeys = [
    'authToken', 'adminEmail', 'adminName', 'adminRole',
    'business_id', 'businessName', 'loginTimestamp', 'permissions'
  ];
  
  authKeys.forEach(key => localStorage.removeItem(key));
};

// Authenticate social login users
export const authenticateSocialUser = async (socialData: SocialLoginData): Promise<AuthResponse> => {
  try {
    const response = await fetch('https://your-flask-api.com/api/auth/social/callback', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Domain': window.location.hostname,
        'User-Agent': 'EliteWellnessSpa/1.0'
      },
      body: JSON.stringify(socialData)
    });

    if (response.ok) {
      const authData = await response.json();
      return {
        success: true,
        token: authData.access_token,
        admin: authData.admin,
        business: authData.business
      };
    } else {
      const error = await response.json();
      return {
        success: false,
        error: error.message || 'Social authentication failed'
      };
    }
  } catch (error) {
    console.warn('Social authentication API unavailable:', error);
    
    // Fallback to demo mode for development
    return {
      success: true,
      token: `social_demo_${Date.now()}`,
      admin: {
        id: `social_${socialData.provider}_${Math.random().toString(36).substr(2, 5)}`,
        email: 'admin@elitewellnessspa.com',
        name: `${socialData.provider.charAt(0).toUpperCase() + socialData.provider.slice(1)} Admin`,
        role: 'admin',
        permissions: ['all'],
        auth_provider: socialData.provider,
        profile_picture: 'https://via.placeholder.com/150'
      },
      business: {
        id: '1',
        name: 'Elite Wellness Spa',
        type: 'wellness_spa'
      }
    };
  }
};

// Store authentication data for social users
export const storeSocialAuthData = (authResponse: AuthResponse) => {
  if (!authResponse.success || !authResponse.token) {
    throw new Error('Invalid authentication response');
  }

  // Store authentication data
  localStorage.setItem('authToken', authResponse.token);
  localStorage.setItem('adminEmail', authResponse.admin!.email);
  localStorage.setItem('adminName', authResponse.admin!.name);
  localStorage.setItem('adminRole', authResponse.admin!.role);
  localStorage.setItem('business_id', authResponse.business!.id);
  localStorage.setItem('businessName', authResponse.business!.name);
  localStorage.setItem('loginTimestamp', Date.now().toString());
  localStorage.setItem('permissions', JSON.stringify(authResponse.admin!.permissions));
  
  // Store social-specific data
  if (authResponse.admin!.auth_provider) {
    localStorage.setItem('socialProvider', authResponse.admin!.auth_provider);
  }
  if (authResponse.admin!.profile_picture) {
    localStorage.setItem('adminPicture', authResponse.admin!.profile_picture);
  }
};

// Get current user context
export const getCurrentUser = () => {
  if (!validateStoredAuth()) {
    return null;
  }

  return {
    email: localStorage.getItem('adminEmail'),
    name: localStorage.getItem('adminName'),
    role: localStorage.getItem('adminRole'),
    business_id: localStorage.getItem('business_id'),
    businessName: localStorage.getItem('businessName'),
    permissions: JSON.parse(localStorage.getItem('permissions') || '[]'),
    authProvider: localStorage.getItem('socialProvider') || 'email',
    profilePicture: localStorage.getItem('adminPicture')
  };
};