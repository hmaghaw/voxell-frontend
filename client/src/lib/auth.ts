// Authentication utilities and context management

export interface AuthState {
  isAuthenticated: boolean;
  token: string | null;
  businessId: string | null;
  adminId: string | null;
  adminName: string | null;
  adminPhone: string | null;
}

export const getAuthState = (): AuthState => {
  if (typeof window === 'undefined') {
    return {
      isAuthenticated: false,
      token: null,
      businessId: null,
      adminId: null,
      adminName: null,
      adminPhone: null,
    };
  }

  const token = localStorage.getItem('authToken');
  const businessId = localStorage.getItem('businessId');
  const adminId = localStorage.getItem('adminId');
  const adminName = localStorage.getItem('adminName');
  const adminPhone = localStorage.getItem('adminPhone');

  return {
    isAuthenticated: !!token && !!businessId && !!adminId,
    token,
    businessId,
    adminId,
    adminName,
    adminPhone,
  };
};

export const setAuthState = (authData: {
  token: string;
  businessId: string;
  adminId: string;
  adminName: string;
  adminPhone?: string;
}) => {
  localStorage.setItem('authToken', authData.token);
  localStorage.setItem('businessId', authData.businessId);
  localStorage.setItem('adminId', authData.adminId);
  localStorage.setItem('adminName', authData.adminName);
  if (authData.adminPhone) {
    localStorage.setItem('adminPhone', authData.adminPhone);
  }
};

export const getBusinessId = (): string | null => {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem('business_id') || localStorage.getItem('businessId');
};

export const clearAuthState = () => {
  localStorage.removeItem('authToken');
  localStorage.removeItem('businessId');
  localStorage.removeItem('adminId');
  localStorage.removeItem('adminName');
  localStorage.removeItem('adminPhone');
};

export const getAuthHeaders = () => {
  const token = localStorage.getItem('authToken');
  return token ? { 'Authorization': `Bearer ${token}` } : {};
};

// Check if user is authenticated and redirect if not
export const requireAuth = () => {
  const authState = getAuthState();
  if (!authState.isAuthenticated) {
    window.location.href = '/login';
    return false;
  }
  return true;
};

// Check token expiration (if using JWT)
export const isTokenExpired = (token: string): boolean => {
  try {
    const payload = JSON.parse(atob(token.split('.')[1]));
    const currentTime = Math.floor(Date.now() / 1000);
    return payload.exp < currentTime;
  } catch {
    return true;
  }
};

// Auto logout on token expiration
export const checkTokenValidity = () => {
  const token = localStorage.getItem('authToken');
  if (token && isTokenExpired(token)) {
    clearAuthState();
    window.location.href = '/login';
    return false;
  }
  return true;
};

// Social login redirect handlers
export const handleSocialLoginCallback = async (provider: string, code: string) => {
  try {
    const response = await fetch(`/api/auth/${provider}/callback`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ code }),
    });

    if (response.ok) {
      const authData = await response.json();
      setAuthState(authData);
      window.location.href = '/dashboard';
      return true;
    }
    return false;
  } catch (error) {
    console.error('Social login callback error:', error);
    return false;
  }
};