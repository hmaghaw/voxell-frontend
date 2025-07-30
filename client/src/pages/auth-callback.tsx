import React, { useEffect, useState } from 'react';
import { useLocation } from 'wouter';
import { processOAuthCallback, handleSocialLoginSuccess } from '@/lib/socialAuth';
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

        // Process the OAuth callback
        const authResult = await processOAuthCallback(
          provider as 'google' | 'facebook' | 'apple',
          code,
          state
        );

        // Handle successful authentication
        handleSocialLoginSuccess(authResult);

        setStatus('success');
        setMessage('Authentication successful! Redirecting...');

        toast({
          title: "Login Successful",
          description: `Successfully signed in with ${provider}`,
        });

        // Redirect to dashboard after a short delay
        setTimeout(() => {
          setLocation('/');
        }, 2000);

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