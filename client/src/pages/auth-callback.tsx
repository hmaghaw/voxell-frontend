import React, { useEffect, useState } from 'react';
import { useLocation } from 'wouter';
// Remove the import since we're handling everything in the callback component
import { useToast } from '@/hooks/use-toast';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Loader2, CheckCircle, XCircle } from 'lucide-react';

export default function AuthCallback() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [status, setStatus] = useState<'loading' | 'success' | 'error'>('loading');
  const [message, setMessage] = useState('Processing authentication...');

  useEffect(() => {
    const handleCallback = async () => {
      try {
        // Parse URL parameters
        const urlParams = new URLSearchParams(window.location.search);
        const code = urlParams.get('code');
        const state = urlParams.get('state');
        const error = urlParams.get('error');
        // Extract provider from path - handles both /auth/google/callback and /auth/callback/google
        const pathParts = window.location.pathname.split('/');
        const provider = pathParts[2] === 'callback' ? pathParts[3] : pathParts[2];

        console.log('OAuth callback received:', { code, state, error, provider, fullUrl: window.location.href });

        if (error) {
          throw new Error(`Authentication error: ${error}`);
        }

        if (!code || !state) {
          throw new Error('Missing authorization code or state parameter');
        }

        if (!['google', 'facebook', 'apple'].includes(provider)) {
          throw new Error('Invalid authentication provider');
        }

        setMessage(`Completing ${provider} authentication...`);

        // Verify state matches what we stored
        const storedState = localStorage.getItem(`${provider}_oauth_state`);
        if (state !== storedState) {
          throw new Error('Invalid state parameter - possible CSRF attack');
        }

        // **PRODUCTION CODE**: Exchange authorization code for user data via your Flask API
        setMessage(`Exchanging ${provider} authorization code...`);
        
        const socialAuthResponse = await fetch(`${import.meta.env.VITE_EXTERNAL_API_BASE_URL || "https://332fcc80fcaf.ngrok-free.app"}/api/auth/social/callback`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'X-Domain': window.location.hostname,
            'Accept': 'application/json',
            'Origin': window.location.origin,
          },
          mode: 'cors',  // Enable CORS
          credentials: 'include',  // Include cookies if needed
          body: JSON.stringify({
            provider: provider,
            code: code,
            state: state,
            redirect_uri: `${window.location.origin}/auth/callback/${provider}`
          })
        });

        if (!socialAuthResponse.ok) {
          const errorData = await socialAuthResponse.json();
          throw new Error(errorData.message || `${provider} authentication failed`);
        }

        const authData = await socialAuthResponse.json();
        
        // Store authentication data from your Flask API response
        localStorage.setItem('authToken', authData.access_token);
        localStorage.setItem('adminName', authData.admin.full_name || `${authData.admin.first_name} ${authData.admin.last_name}`);
        localStorage.setItem('adminEmail', authData.admin.email);
        localStorage.setItem('adminRole', authData.admin.role);
        localStorage.setItem('business_id', authData.business.id);
        localStorage.setItem('businessName', authData.business.name);
        localStorage.setItem('socialProvider', provider);
        localStorage.setItem('permissions', JSON.stringify(authData.admin.permissions));
        
        if (authData.admin.avatar_url) {
          localStorage.setItem('adminPicture', authData.admin.avatar_url);
        }

        // **FALLBACK TO DEMO MODE** if Flask API is unavailable
        // Remove this section once your Flask API is deployed
        if (false) {  // Change to 'true' to enable demo mode during development
          const mockUserData = {
            provider: provider,
            token: `${provider}_demo_${Date.now()}`,
            user: {
              id: `${provider}_user_` + Math.random().toString(36).substr(2, 9),
              email: 'admin@elitewellnessspa.com',
              name: `${provider.charAt(0).toUpperCase() + provider.slice(1)} Admin User`,
              picture: 'https://via.placeholder.com/150'
            }
          };

          localStorage.setItem('authToken', mockUserData.token);
          localStorage.setItem('adminName', mockUserData.user.name);
          localStorage.setItem('adminEmail', mockUserData.user.email);
          localStorage.setItem('socialProvider', mockUserData.provider);
          localStorage.setItem('adminPicture', mockUserData.user.picture);
          localStorage.setItem('business_id', '1');
        }
        
        // Clean up OAuth state
        localStorage.removeItem(`${provider}_oauth_state`);

        setStatus('success');
        setMessage('Authentication successful! Redirecting...');

        toast({
          title: "Login Successful",
          description: `Successfully signed in with ${provider}`,
        });

        // Trigger a re-check of authentication state
        window.dispatchEvent(new Event('storage'));
        
        // Redirect to dashboard after a short delay
        setTimeout(() => {
          window.location.href = '/'; // Use full page redirect to ensure state refresh
        }, 1500);

      } catch (error) {
        console.error('Authentication callback error:', error);
        setStatus('error');
        setMessage(error instanceof Error ? error.message : 'Authentication failed');
        
        toast({
          title: "Authentication Failed",
          description: "There was an error during social login. Please try again.",
          variant: "destructive",
        });

        // Redirect to login page after error
        setTimeout(() => {
          setLocation('/login');
        }, 3000);
      }
    };

    handleCallback();
  }, [setLocation, toast]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100 p-4">
      <Card className="w-full max-w-md shadow-xl">
        <CardHeader className="text-center">
          <CardTitle className="flex items-center justify-center gap-2">
            {status === 'loading' && <Loader2 className="h-6 w-6 animate-spin text-blue-600" />}
            {status === 'success' && <CheckCircle className="h-6 w-6 text-green-600" />}
            {status === 'error' && <XCircle className="h-6 w-6 text-red-600" />}
            Authentication
          </CardTitle>
        </CardHeader>
        <CardContent className="text-center">
          <p className="text-muted-foreground">{message}</p>
          {status === 'loading' && (
            <div className="mt-4">
              <div className="animate-pulse">
                <div className="h-2 bg-blue-200 rounded-full w-3/4 mx-auto"></div>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}