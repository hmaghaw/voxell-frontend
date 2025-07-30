import React, { useState } from 'react';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Eye, EyeOff, Phone, Building2, Shield, Chrome } from "lucide-react";
import { FaGoogle, FaFacebook, FaApple } from "react-icons/fa";
import { 
  handleGoogleLogin, 
  handleFacebookLogin, 
  handleAppleLogin,
  isSocialAuthConfigured 
} from "@/lib/socialAuth";
import { authenticateSecurely, storeAuthData } from "@/lib/secureAuth";
import OAuthSetupGuide from "@/components/ui/oauth-setup-guide";
import { useToast } from "@/hooks/use-toast";

const loginSchema = z.object({
  email: z.string().email("Invalid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

const registerSchema = z.object({
  businessName: z.string().min(2, "Business name must be at least 2 characters"),
  adminName: z.string().min(2, "Admin name must be at least 2 characters"),
  email: z.string().email("Invalid email address"),
  password: z.string().min(8, "Password must be at least 8 characters"),
  confirmPassword: z.string(),
  adminPhone: z.string().min(10, "Phone number must be at least 10 digits"),
}).refine((data) => data.password === data.confirmPassword, {
  message: "Passwords don't match",
  path: ["confirmPassword"],
});

type LoginForm = z.infer<typeof loginSchema>;
type RegisterForm = z.infer<typeof registerSchema>;

interface LoginPageProps {
  onLoginSuccess?: () => void;
}

export default function LoginPage({ onLoginSuccess }: LoginPageProps) {
  const [isLogin, setIsLogin] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isRequestDialogOpen, setIsRequestDialogOpen] = useState(false);
  const [isSetupGuideOpen, setIsSetupGuideOpen] = useState(false);
  const [errorDialog, setErrorDialog] = useState<{open: boolean, title: string, message: string}>({
    open: false,
    title: '',
    message: ''
  });
  const { toast } = useToast();

  // Check social auth configuration
  const socialAuthConfig = isSocialAuthConfigured();

  const loginForm = useForm<LoginForm>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  const registerForm = useForm<RegisterForm>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      businessName: "",
      adminName: "",
      email: "",
      password: "",
      confirmPassword: "",
      adminPhone: "",
    },
  });

  const handleLogin = async (data: LoginForm) => {
    setIsLoading(true);
    try {
      // Use secure authentication with external API integration
      const authResult = await authenticateSecurely({
        email: data.email,
        password: data.password,
        business_id: '1' // Elite Wellness Spa business ID
      });

      if (authResult.success && authResult.token) {
        // Store authentication data securely (no passwords stored)
        storeAuthData(authResult);
        
        toast({
          title: "Login Successful",
          description: `Welcome back, ${authResult.admin?.name || 'Admin'}!`,
        });
        
        // Trigger authentication state refresh
        window.dispatchEvent(new Event('storage'));
        
        // Call the success callback to update auth state
        onLoginSuccess?.();
        
        // Redirect to dashboard
        setTimeout(() => {
          window.location.href = '/';
        }, 500);
      } else {
        toast({
          title: "Login Failed",
          description: authResult.error || "Invalid email or password",
          variant: "destructive",
        });
      }
    } catch (error) {
      console.error('Login error:', error);
      toast({
        title: "Error",
        description: "Unable to connect to authentication service. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleRegister = async (data: RegisterForm) => {
    setIsLoading(true);
    
    // Check for form validation errors
    const errors = registerForm.formState.errors;
    if (Object.keys(errors).length > 0) {
      console.error('❌ Form validation errors:', errors);
      setIsLoading(false);
      return;
    }
    
    try {
      console.log('📤 Full signup data received:', data);
      console.log('📤 Sending signup request to Flask API:', data.email);
      
      const payload = {
        businessName: data.businessName,
        adminName: data.adminName,
        email: data.email,
        password: data.password,
        adminPhone: data.adminPhone
      };
      
      console.log('📤 Payload being sent:', payload);
      console.log('📤 JSON string:', JSON.stringify(payload));
      
      const response = await fetch('https://2b474c57fe64.ngrok-free.app/api/auth/signup', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Accept': 'application/json',
          'ngrok-skip-browser-warning': 'true',
        },
        mode: 'cors',
        body: JSON.stringify(payload),
      });

      console.log('📤 Response status:', response.status);
      console.log('📤 Response headers:', Object.fromEntries(response.headers));
      
      const responseText = await response.text();
      console.log('📤 Raw response:', responseText);
      
      let signupResult;
      try {
        signupResult = JSON.parse(responseText);
      } catch (e) {
        console.error('❌ Invalid JSON response:', responseText);
        throw new Error('Invalid server response');
      }
      
      if (response.ok) {
        console.log('✅ Signup successful:', signupResult);
        
        // Store authentication data if auto-login is enabled
        if (signupResult.success && signupResult.access_token) {
          localStorage.setItem('authToken', signupResult.access_token);
          localStorage.setItem('adminEmail', signupResult.admin.email);
          localStorage.setItem('adminName', signupResult.admin.full_name);
          localStorage.setItem('adminRole', signupResult.admin.role);
          localStorage.setItem('business_id', signupResult.business.id);
          localStorage.setItem('businessName', signupResult.business.name);
          localStorage.setItem('loginTimestamp', Date.now().toString());
          localStorage.setItem('permissions', JSON.stringify(signupResult.admin.permissions));
          
          toast({
            title: "Account Created Successfully",
            description: `Welcome to Elite Wellness Spa, ${signupResult.admin.full_name}!`,
          });
          
          // Trigger authentication state refresh
          window.dispatchEvent(new Event('storage'));
          
          // Auto-login after successful signup
          onLoginSuccess?.();
          
          // Redirect to dashboard
          setTimeout(() => {
            window.location.href = '/';
          }, 500);
        } else {
          toast({
            title: "Registration Successful",
            description: "Your account has been created. Please login.",
          });
          setIsLogin(true);
          registerForm.reset();
        }
      } else {
        console.error('❌ Signup failed:', signupResult);
        console.error('❌ Response status:', response.status);
        console.error('❌ Response headers:', response.headers);
        console.error('❌ Error Details:', {
          error: signupResult.error,
          message: signupResult.message,
          success: signupResult.success
        });
        
        // Show specific error dialogs for certain error types
        if (signupResult.error === 'user_exists') {
          setErrorDialog({
            open: true,
            title: "Account Already Exists",
            message: "An account with this email address already exists. Would you like to sign in instead?"
          });
        } else if (signupResult.error === 'business_exists') {
          setErrorDialog({
            open: true,
            title: "Business Already Registered",
            message: "This business name is already registered in our system. Please contact support if you believe this is an error."
          });
        } else if (signupResult.error === 'missing_fields') {
          setErrorDialog({
            open: true,
            title: "Missing Information",
            message: "Please fill in all required fields to create your account."
          });
        } else if (signupResult.error === 'weak_password') {
          setErrorDialog({
            open: true,
            title: "Password Requirements",
            message: "Your password must be at least 8 characters long and include letters, numbers, and special characters."
          });
        } else {
          // Generic error toast for other errors
          toast({
            title: "Registration Failed",
            description: `${signupResult.message || "Unable to create account"} (Error: ${signupResult.error || response.status})`,
            variant: "destructive",
          });
        }
      }
    } catch (error) {
      console.error('❌ Signup error:', error);
      toast({
        title: "Error",
        description: "Unable to connect to registration service. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  // Social login handlers
  const handleSocialLogin = async (provider: 'google' | 'facebook' | 'apple') => {
    try {
      setIsLoading(true);
      
      switch (provider) {
        case 'google':
          await handleGoogleLogin();
          break;
        case 'facebook':
          await handleFacebookLogin();
          break;
        case 'apple':
          await handleAppleLogin();
          break;
      }
    } catch (error) {
      console.error('Social login error:', error);
      
      // Show setup guide for Google if there's any error
      if (provider === 'google') {
        setIsSetupGuideOpen(true);
        toast({
          title: "OAuth Configuration Required",
          description: "Google OAuth needs to be configured. Click 'Setup Guide' for instructions.",
          variant: "destructive",
        });
      } else {
        toast({
          title: "Social Login Error",
          description: `Failed to initiate ${provider} login. Please try again.`,
          variant: "destructive",
        });
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleRequestBusinessNumber = async () => {
    try {
      const response = await fetch('/api/auth/request-business-number', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: loginForm.getValues('email') || registerForm.getValues('email'),
          message: "Requesting business phone number assignment"
        }),
      });

      if (response.ok) {
        toast({
          title: "Request Submitted",
          description: "Your request for a business number has been submitted. You will be contacted soon.",
        });
        setIsRequestDialogOpen(false);
      } else {
        toast({
          title: "Request Failed",
          description: "Failed to submit request. Please try again.",
          variant: "destructive",
        });
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Network error. Please try again.",
        variant: "destructive",
      });
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100 p-4">
      <Card className="w-full max-w-md shadow-xl">
        <CardHeader className="space-y-1">
          <div className="flex items-center justify-center mb-4">
            <Building2 className="h-8 w-8 text-blue-600 mr-2" />
            <h1 className="text-2xl font-bold text-gray-900">Elite Wellness</h1>
          </div>
          <CardTitle className="text-2xl text-center">
            {isLogin ? 'Welcome Back' : 'Create Account'}
          </CardTitle>
          <CardDescription className="text-center">
            {isLogin 
              ? 'Sign in to your business portal' 
              : 'Set up your business management account'
            }
          </CardDescription>
        </CardHeader>

        <CardContent className="space-y-4">
          {/* Social Login Buttons */}
          <div className="space-y-2">
            <Button
              variant="outline"
              className="w-full"
              onClick={() => handleSocialLogin('google')}
              disabled={isLoading || !socialAuthConfig.google}
            >
              <FaGoogle className="w-4 h-4 mr-2" />
              Continue with Google
              {!socialAuthConfig.google && <span className="text-xs ml-2">(Configure)</span>}
            </Button>
            <div className="flex space-x-2">
              <Button
                variant="outline"
                className="flex-1"
                onClick={() => handleSocialLogin('facebook')}
                disabled={isLoading || !socialAuthConfig.facebook}
              >
                <FaFacebook className="w-4 h-4 mr-2" />
                Facebook
                {!socialAuthConfig.facebook && <span className="text-xs">(Config)</span>}
              </Button>
              <Button
                variant="outline"
                className="flex-1"
                onClick={() => handleSocialLogin('apple')}
                disabled={isLoading || !socialAuthConfig.apple}
              >
                <FaApple className="w-4 h-4 mr-2" />
                Apple
                {!socialAuthConfig.apple && <span className="text-xs">(Config)</span>}
              </Button>
            </div>
          </div>

          {/* Social Auth Configuration Notice */}
          {(!socialAuthConfig.google || !socialAuthConfig.facebook || !socialAuthConfig.apple) && (
            <Alert>
              <Shield className="h-4 w-4" />
              <AlertDescription>
                To enable social login, configure your OAuth credentials in the environment variables. 
                <Button 
                  variant="link" 
                  className="h-auto p-0 ml-1" 
                  onClick={() => setIsSetupGuideOpen(true)}
                >
                  Setup Guide
                </Button>
              </AlertDescription>
            </Alert>
          )}

          <div className="relative">
            <div className="absolute inset-0 flex items-center">
              <Separator className="w-full" />
            </div>
            <div className="relative flex justify-center text-xs uppercase">
              <span className="bg-background px-2 text-muted-foreground">Or continue with email</span>
            </div>
          </div>

          {/* Login Form */}
          {isLogin ? (
            <form onSubmit={loginForm.handleSubmit(handleLogin)} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="admin@business.com"
                  {...loginForm.register('email')}
                  className={loginForm.formState.errors.email ? 'border-red-500' : ''}
                />
                {loginForm.formState.errors.email && (
                  <p className="text-sm text-red-500">{loginForm.formState.errors.email.message}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="password">Password</Label>
                <div className="relative">
                  <Input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    placeholder="Enter your password"
                    {...loginForm.register('password')}
                    className={loginForm.formState.errors.password ? 'border-red-500' : ''}
                  />
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    className="absolute right-0 top-0 h-full px-3 py-2 hover:bg-transparent"
                    onClick={() => setShowPassword(!showPassword)}
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </Button>
                </div>
                {loginForm.formState.errors.password && (
                  <p className="text-sm text-red-500">{loginForm.formState.errors.password.message}</p>
                )}
              </div>

              <Button type="submit" className="w-full" disabled={isLoading}>
                {isLoading ? 'Signing In...' : 'Sign In'}
              </Button>
            </form>
          ) : (
            /* Register Form */
            <form onSubmit={registerForm.handleSubmit(handleRegister)} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="businessName">Business Name</Label>
                  <Input
                    id="businessName"
                    placeholder="Elite Wellness Spa"
                    {...registerForm.register('businessName')}
                    className={registerForm.formState.errors.businessName ? 'border-red-500' : ''}
                  />
                  {registerForm.formState.errors.businessName && (
                    <p className="text-sm text-red-500">{registerForm.formState.errors.businessName.message}</p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="adminName">Admin Name</Label>
                  <Input
                    id="adminName"
                    placeholder="John Smith"
                    {...registerForm.register('adminName')}
                    className={registerForm.formState.errors.adminName ? 'border-red-500' : ''}
                  />
                  {registerForm.formState.errors.adminName && (
                    <p className="text-sm text-red-500">{registerForm.formState.errors.adminName.message}</p>
                  )}
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="registerEmail">Email</Label>
                <Input
                  id="registerEmail"
                  type="email"
                  placeholder="admin@business.com"
                  {...registerForm.register('email')}
                  className={registerForm.formState.errors.email ? 'border-red-500' : ''}
                />
                {registerForm.formState.errors.email && (
                  <p className="text-sm text-red-500">{registerForm.formState.errors.email.message}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="adminPhone">Admin Phone</Label>
                <Input
                  id="adminPhone"
                  type="tel"
                  placeholder="+1 (555) 123-4567"
                  {...registerForm.register('adminPhone')}
                  className={registerForm.formState.errors.adminPhone ? 'border-red-500' : ''}
                />
                {registerForm.formState.errors.adminPhone && (
                  <p className="text-sm text-red-500">{registerForm.formState.errors.adminPhone.message}</p>
                )}
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="registerPassword">Password</Label>
                  <Input
                    id="registerPassword"
                    type="password"
                    placeholder="Min. 8 characters"
                    {...registerForm.register('password')}
                    className={registerForm.formState.errors.password ? 'border-red-500' : ''}
                  />
                  {registerForm.formState.errors.password && (
                    <p className="text-sm text-red-500">{registerForm.formState.errors.password.message}</p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="confirmPassword">Confirm Password</Label>
                  <Input
                    id="confirmPassword"
                    type="password"
                    placeholder="Confirm password"
                    {...registerForm.register('confirmPassword')}
                    className={registerForm.formState.errors.confirmPassword ? 'border-red-500' : ''}
                  />
                  {registerForm.formState.errors.confirmPassword && (
                    <p className="text-sm text-red-500">{registerForm.formState.errors.confirmPassword.message}</p>
                  )}
                </div>
              </div>

              <Button type="submit" className="w-full" disabled={isLoading}>
                {isLoading ? 'Creating Account...' : 'Create Account'}
              </Button>
            </form>
          )}

          {/* Note: Request Business Number moved to after login in Business Phones page */}
        </CardContent>

        {/* OAuth Setup Guide */}
        <OAuthSetupGuide 
          isOpen={isSetupGuideOpen} 
          onClose={() => setIsSetupGuideOpen(false)} 
        />

        {/* Error Dialog */}
        <Dialog open={errorDialog.open} onOpenChange={(open) => setErrorDialog(prev => ({...prev, open}))}>
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <Shield className="h-5 w-5 text-red-500" />
                {errorDialog.title}
              </DialogTitle>
              <DialogDescription className="text-left pt-2">
                {errorDialog.message}
              </DialogDescription>
            </DialogHeader>
            <div className="flex flex-col gap-3 pt-4">
              {errorDialog.title === "Account Already Exists" && (
                <Button 
                  onClick={() => {
                    setErrorDialog({open: false, title: '', message: ''});
                    setIsLogin(true);
                  }}
                  className="w-full"
                >
                  Sign In Instead
                </Button>
              )}
              <Button 
                variant="outline" 
                onClick={() => setErrorDialog({open: false, title: '', message: ''})}
                className="w-full"
              >
                {errorDialog.title === "Account Already Exists" ? "Try Different Email" : "Got It"}
              </Button>
            </div>
          </DialogContent>
        </Dialog>

        <CardFooter>
          <div className="w-full text-center">
            <Button
              variant="link"
              onClick={() => setIsLogin(!isLogin)}
              className="text-sm"
            >
              {isLogin 
                ? "Don't have an account? Sign up" 
                : "Already have an account? Sign in"
              }
            </Button>
          </div>
        </CardFooter>
      </Card>
    </div>
  );
}