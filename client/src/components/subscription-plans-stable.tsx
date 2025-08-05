import { useState, useEffect } from "react";
import { useToast } from "@/hooks/use-toast";
import StripeCheckout from "./stripe-checkout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Check, Star, Crown, Zap, Loader2 } from "lucide-react";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { useQuery } from '@tanstack/react-query';
import { makeAPIRequest } from '@/lib/config';
import { getBusinessId } from '@/lib/auth';

interface PlanFeature {
  feature_name: string;
  feature_value: string;
}

interface SubscriptionPlan {
  subscription_plan_id: number;
  plan_name: string;
  plan_description: string;
  final_price: number;
  original_price: number;
  estimated_monthly_roi: number;
  annual_savings?: number;
  features: PlanFeature[];
  is_current_plan?: boolean;
}

interface SubscriptionPlansResponse {
  monthly: SubscriptionPlan[];
  yearly: SubscriptionPlan[];
}

interface SubscriptionPlansProps {
  currentPlan?: string;
}

export default function SubscriptionPlansStable({ currentPlan = "starter" }: SubscriptionPlansProps) {
  // All state hooks declared first - never conditional
  const [isAnnual, setIsAnnual] = useState(false);
  const { toast } = useToast();

  // Get business ID - stable across renders
  const businessId = getBusinessId();
  const fallbackId = localStorage.getItem('business_id') || 
                    localStorage.getItem('customer_id') ||
                    localStorage.getItem('businessId');
  
  const customerId = businessId ? parseInt(businessId) : (fallbackId ? parseInt(fallbackId) : null);
  
  console.log('💼 Using business_id:', customerId, 'for subscription plans API');

  // Fetch subscription plans from external API - always called
  const { data: plansData, isLoading, error } = useQuery({
    queryKey: ['subscription-plans', customerId],
    queryFn: () => {
      if (!customerId) {
        throw new Error('No business ID available - please log in');
      }
      
      console.log('Fetching subscription plans for business_id:', customerId);
      
      return makeAPIRequest('/api/subscription-plans', {
        method: 'POST',
        mode: 'cors',
        credentials: 'omit',
        headers: {
          'Content-Type': 'application/json',
          'ngrok-skip-browser-warning': 'true',
          'Accept': 'application/json'
        },
        body: JSON.stringify({
          business_id: customerId
        })
      });
    },
    enabled: !!customerId, // Only fetch if we have a valid customer ID
  }) as { data: SubscriptionPlansResponse | undefined; isLoading: boolean; error: any };

  // Effect for URL parameters - always called
  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const success = urlParams.get('success');
    const canceled = urlParams.get('canceled');
    const plan = urlParams.get('plan');
    const billing = urlParams.get('billing');

    if (success === 'true' && plan) {
      toast({
        title: "Subscription Successful!",
        description: `You've successfully subscribed to the ${plan} plan with ${billing} billing.`,
      });
      // Clean up URL parameters
      window.history.replaceState({}, '', window.location.pathname);
    } else if (canceled === 'true') {
      toast({
        title: "Subscription Canceled",
        description: "Your subscription process was canceled. You can try again anytime.",
        variant: "destructive"
      });
      // Clean up URL parameters
      window.history.replaceState({}, '', window.location.pathname);
    }
  }, [toast]);

  // Effect for setting annual billing based on current plan - always called
  useEffect(() => {
    if (plansData) {
      const currentPlanIsYearly = plansData?.yearly?.some(p => p.is_current_plan) || false;
      const currentPlanFromAPI = [...(plansData?.monthly || []), ...(plansData?.yearly || [])].find(p => p.is_current_plan);
      
      if (currentPlanFromAPI) {
        setIsAnnual(currentPlanIsYearly);
      }
    }
  }, [plansData]);

  // Helper functions
  const getPlanIcon = (planName: string) => {
    const name = planName.toLowerCase();
    if (name.includes('starter')) return <Zap className="h-6 w-6 text-blue-500" />;
    if (name.includes('professional')) return <Star className="h-6 w-6 text-yellow-500" />;
    if (name.includes('enterprise')) return <Crown className="h-6 w-6 text-purple-500" />;
    return <Zap className="h-6 w-6 text-blue-500" />;
  };

  const getPlanOrder = (planName: string): number => {
    const name = planName.toLowerCase();
    if (name.includes('starter')) return 1;
    if (name.includes('professional')) return 2; 
    if (name.includes('enterprise')) return 3;
    return 0;
  };

  const getUpgradeDowngradeButtonText = (plan: SubscriptionPlan): string => {
    if (plan.is_current_plan) return 'Current Plan';
    if (plan.plan_name.toLowerCase().includes('enterprise')) return 'Contact Sales';
    
    if (plansData) {
      const currentPlanFromAPI = [...(plansData?.monthly || []), ...(plansData?.yearly || [])].find(p => p.is_current_plan);
      if (currentPlanFromAPI) {
        const currentOrder = getPlanOrder(currentPlanFromAPI.plan_name);
        const planOrder = getPlanOrder(plan.plan_name);
        
        if (planOrder > currentOrder) {
          return `Upgrade to ${plan.plan_name}`;
        } else if (planOrder < currentOrder) {
          return `Downgrade to ${plan.plan_name}`;
        }
      }
    }
    
    return 'Start Free Trial';
  };

  // Render loading state
  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="h-8 w-8 animate-spin" />
        <span className="ml-2 text-muted-foreground">Loading subscription plans...</span>
      </div>
    );
  }

  // Render error state
  if (error) {
    return (
      <div className="text-center py-12 space-y-4">
        <div className="p-6 bg-red-50 dark:bg-red-900/20 rounded-lg border border-red-200 dark:border-red-800">
          <h3 className="text-lg font-semibold text-red-900 dark:text-red-100 mb-2">
            Unable to load subscription plans
          </h3>
          <p className="text-red-700 dark:text-red-300 mb-4">
            Your Flask API server may be offline. Please:
          </p>
          <ol className="list-decimal list-inside space-y-1">
            <li>Start your Flask API server</li>
            <li>Run ngrok to create a tunnel</li>
            <li>Update VITE_EXTERNAL_API_BASE_URL in Secrets with the new ngrok URL</li>
            <li>Refresh this page</li>
          </ol>
          <p className="mt-3 text-xs text-muted-foreground">
            Current endpoint: {import.meta.env.VITE_EXTERNAL_API_BASE_URL || 'Not configured'}
          </p>
          <p className="mt-1 text-xs text-muted-foreground">
            Error: {error.message}
          </p>
        </div>
        <Button onClick={() => window.location.reload()}>Try Again</Button>
      </div>
    );
  }

  // Render no data state
  if (!plansData) {
    return (
      <div className="text-center py-12">
        <p className="text-muted-foreground">No subscription plans available</p>
      </div>
    );
  }

  const plans = isAnnual ? (plansData?.yearly || []) : (plansData?.monthly || []);

  return (
    <div className="space-y-6">
      <div className="text-center space-y-4">
        <h2 className="text-3xl font-bold">Choose Your Plan</h2>
        <p className="text-muted-foreground max-w-2xl mx-auto">
          Unlock powerful features to grow your wellness business with our comprehensive management platform.
        </p>
        
        <div className="flex items-center justify-center space-x-3">
          <Label htmlFor="billing-toggle" className={!isAnnual ? "font-medium" : ""}>
            Monthly
          </Label>
          <Switch
            id="billing-toggle"
            checked={isAnnual}
            onCheckedChange={setIsAnnual}
          />
          <Label htmlFor="billing-toggle" className={isAnnual ? "font-medium" : ""}>
            Annual
          </Label>
          {isAnnual && (
            <Badge variant="secondary" className="ml-2">
              Save up to 20%
            </Badge>
          )}
        </div>
      </div>

      <div className="grid md:grid-cols-3 gap-6 max-w-6xl mx-auto">
        {plans.map((plan) => (
          <Card 
            key={plan.subscription_plan_id} 
            className={`relative ${plan.is_current_plan ? 'ring-2 ring-primary' : ''} ${plan.plan_name.toLowerCase().includes('professional') ? 'border-primary shadow-lg scale-105' : ''}`}
          >
            {plan.plan_name.toLowerCase().includes('professional') && (
              <div className="absolute -top-3 left-1/2 transform -translate-x-1/2">
                <Badge className="bg-primary text-primary-foreground">
                  Most Popular
                </Badge>
              </div>
            )}
            
            {plan.is_current_plan && (
              <div className="absolute -top-3 right-3">
                <Badge variant="secondary">
                  Current Plan
                </Badge>
              </div>
            )}

            <CardHeader className="text-center space-y-4">
              <div className="flex justify-center">
                {getPlanIcon(plan.plan_name)}
              </div>
              <div>
                <CardTitle className="text-xl">{plan.plan_name}</CardTitle>
                <p className="text-sm text-muted-foreground mt-2">
                  {plan.plan_description}
                </p>
              </div>
              <div className="space-y-2">
                <div className="flex items-baseline justify-center space-x-1">
                  <span className="text-3xl font-bold">${plan.final_price}</span>
                  <span className="text-muted-foreground">
                    /{isAnnual ? 'year' : 'month'}
                  </span>
                </div>
                {plan.original_price > plan.final_price && (
                  <div className="flex items-center justify-center space-x-2">
                    <span className="text-sm text-muted-foreground line-through">
                      ${plan.original_price}
                    </span>
                    {plan.annual_savings && isAnnual && (
                      <Badge variant="secondary" className="text-xs">
                        Save ${plan.annual_savings}
                      </Badge>
                    )}
                  </div>
                )}
                <div className="text-sm text-green-600 dark:text-green-400">
                  Est. Monthly ROI: ${plan.estimated_monthly_roi?.toLocaleString() || 0}
                </div>
              </div>
            </CardHeader>

            <CardContent className="space-y-6">
              <div className="space-y-3">
                {plan.features.map((feature, index) => (
                  <div key={index} className="flex items-start space-x-3">
                    <Check className="h-4 w-4 text-green-500 mt-0.5 flex-shrink-0" />
                    <div className="text-sm">
                      <span className="font-medium">{feature.feature_name}:</span>
                      <span className="text-muted-foreground ml-1">{feature.feature_value}</span>
                    </div>
                  </div>
                ))}
              </div>

              <div className="pt-4">
                {plan.is_current_plan ? (
                  <Button className="w-full" disabled>
                    Current Plan
                  </Button>
                ) : plan.plan_name.toLowerCase().includes('enterprise') ? (
                  <AlertDialog>
                    <AlertDialogTrigger asChild>
                      <Button className="w-full" variant="secondary">
                        Contact Sales
                      </Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent>
                      <AlertDialogHeader>
                        <AlertDialogTitle>Enterprise Plan</AlertDialogTitle>
                        <AlertDialogDescription>
                          Contact our sales team for custom enterprise pricing and features tailored to your business needs.
                        </AlertDialogDescription>
                      </AlertDialogHeader>
                      <AlertDialogFooter>
                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                        <AlertDialogAction asChild>
                          <a href="mailto:sales@elitewellnessspa.com" className="inline-flex">
                            Contact Sales
                          </a>
                        </AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                ) : (
                  <StripeCheckout
                    planId={plan.subscription_plan_id.toString()}
                    planName={plan.plan_name}
                    price={plan.final_price}
                    billing={isAnnual ? 'annual' : 'monthly'}
                    buttonText={getUpgradeDowngradeButtonText(plan)}
                    variant={plan.plan_name.toLowerCase().includes('professional') ? 'default' : 'outline'}
                  />
                )}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}