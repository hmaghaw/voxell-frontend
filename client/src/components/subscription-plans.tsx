import { useState, useEffect } from "react";
import React from "react";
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

// Helper function to get plan icon based on name
const getPlanIcon = (planName: string): React.ReactNode => {
  const name = planName.toLowerCase();
  if (name.includes('starter')) return <Zap className="w-6 h-6" />;
  if (name.includes('professional')) return <Star className="w-6 h-6" />;
  if (name.includes('enterprise')) return <Crown className="w-6 h-6" />;
  return <Zap className="w-6 h-6" />;
};

// Helper function to determine if plan is popular (usually Professional)
const isPlanPopular = (planName: string): boolean => {
  return planName.toLowerCase().includes('professional');
};

// Helper function to get plan ID for Stripe
const getPlanId = (planName: string): string => {
  const name = planName.toLowerCase();
  if (name.includes('starter')) return 'starter';
  if (name.includes('professional')) return 'professional';
  if (name.includes('enterprise')) return 'enterprise';
  return 'starter';
};

// Helper function to get button text
const getButtonText = (planName: string): string => {
  if (planName.toLowerCase().includes('enterprise')) return 'Contact Sales';
  return 'Start Free Trial';
};

// Helper function to get button variant
const getButtonVariant = (planName: string): "default" | "outline" | "secondary" => {
  const name = planName.toLowerCase();
  if (name.includes('professional')) return 'default';
  if (name.includes('enterprise')) return 'secondary';
  return 'outline';
};

interface SubscriptionPlansProps {
  currentPlan?: string;
}

export default function SubscriptionPlans({ currentPlan = "starter" }: SubscriptionPlansProps) {
  const [isAnnual, setIsAnnual] = useState(false);
  const { toast } = useToast();

  // Get current business ID from authenticated user (moved outside to avoid hook order issues)
  const businessId = getBusinessId();
  const fallbackId = localStorage.getItem('business_id') || 
                    localStorage.getItem('customer_id') ||
                    localStorage.getItem('businessId');
  
  const customerId = businessId ? parseInt(businessId) : (fallbackId ? parseInt(fallbackId) : null);
  
  // Debug: Log the customer ID being used for API calls
  console.log('💼 Using customer_id:', customerId, 'for subscription plans API');

  // Fetch subscription plans from external API
  const { data: plansData, isLoading, error } = useQuery({
    queryKey: ['subscription-plans', customerId],
    queryFn: () => {
      if (!customerId) {
        throw new Error('No business ID available - please log in');
      }
      
      console.log('Fetching subscription plans for customer_id:', customerId);
      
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
          customer_id: customerId
        })
      });
    },
    enabled: !!customerId, // Only fetch if we have a valid customer ID
  }) as { data: SubscriptionPlansResponse | undefined; isLoading: boolean; error: any };

  // Check for success/cancel parameters in URL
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
        variant: "destructive",
      });
      // Clean up URL parameters
      window.history.replaceState({}, '', window.location.pathname);
    }
  }, [toast]);

  const handlePlanSelection = (planId: string, planName: string, price: number) => {
    if (planId === "enterprise") {
      // Handle enterprise contact sales
      window.open("mailto:sales@elitewellness.ca?subject=Enterprise Plan Inquiry", "_blank");
      return;
    }
    
    // This will be handled by the StripeCheckout component
    console.log(`Selected plan: ${planName} at $${price}/${isAnnual ? 'year' : 'month'}`);
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="text-center">
          <Loader2 className="w-8 h-8 animate-spin mx-auto mb-4" />
          <p className="text-muted-foreground">Loading subscription plans...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center py-12 max-w-md mx-auto">
        <p className="text-red-500 mb-4 font-semibold">Failed to load subscription plans</p>
        <div className="text-sm text-muted-foreground mb-6 text-left bg-muted/50 p-4 rounded-lg">
          <p className="font-medium mb-2">Your Flask API server appears to be offline:</p>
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

  if (!plansData) {
    return (
      <div className="text-center py-12">
        <p className="text-muted-foreground">No subscription plans available</p>
      </div>
    );
  }

  // Find current plan and detect billing cycle
  const currentPlanFromAPI = [...(plansData?.monthly || []), ...(plansData?.yearly || [])].find(p => p.is_current_plan);
  
  // Set billing toggle based on current plan if found
  const currentPlanIsYearly = plansData?.yearly?.some(p => p.is_current_plan) || false;
  
  // Update isAnnual state based on current plan on first load
  React.useEffect(() => {
    if (currentPlanFromAPI) {
      setIsAnnual(currentPlanIsYearly);
    }
  }, [currentPlanFromAPI, currentPlanIsYearly]);

  const plans = isAnnual ? (plansData?.yearly || []) : (plansData?.monthly || []);
  
  // Helper function to determine plan order for upgrade/downgrade logic
  const getPlanOrder = (planName: string): number => {
    const name = planName.toLowerCase();
    if (name.includes('starter')) return 1;
    if (name.includes('professional')) return 2; 
    if (name.includes('enterprise')) return 3;
    return 0;
  };
  
  // Helper function to get button text based on current plan
  const getUpgradeDowngradeButtonText = (plan: SubscriptionPlan): string => {
    if (plan.is_current_plan) return 'Current Plan';
    if (plan.plan_name.toLowerCase().includes('enterprise')) return 'Contact Sales';
    
    if (currentPlanFromAPI) {
      const currentOrder = getPlanOrder(currentPlanFromAPI.plan_name);
      const planOrder = getPlanOrder(plan.plan_name);
      
      if (planOrder > currentOrder) {
        return `Upgrade to ${plan.plan_name}`;
      } else if (planOrder < currentOrder) {
        return `Downgrade to ${plan.plan_name}`;
      }
    }
    
    return 'Start Free Trial';
  };

  return (
    <div className="space-y-6">
      {/* Billing Toggle */}
      <div className="flex items-center justify-center space-x-4">
        <Label htmlFor="billing-toggle" className={!isAnnual ? "font-semibold" : ""}>
          Monthly
        </Label>
        <Switch
          id="billing-toggle"
          checked={isAnnual}
          onCheckedChange={setIsAnnual}
        />
        <Label htmlFor="billing-toggle" className={isAnnual ? "font-semibold" : ""}>
          Annual
          {plansData?.yearly?.length > 0 && plansData.yearly[0]?.annual_savings && (
            <Badge variant="secondary" className="ml-2">
              Save ${plansData.yearly[0].annual_savings}
            </Badge>
          )}
        </Label>
      </div>

      {/* Plans Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {plans.map((plan) => {
          const planId = getPlanId(plan.plan_name);
          const isCurrentPlan = plan.is_current_plan || false;
          const planIcon = getPlanIcon(plan.plan_name);
          const dynamicButtonText = getUpgradeDowngradeButtonText(plan);
          const buttonVariant = getButtonVariant(plan.plan_name);
          const isPopular = isPlanPopular(plan.plan_name);

          return (
            <Card key={plan.subscription_plan_id} className={`relative ${isPopular ? 'border-primary shadow-lg' : ''}`}>
              {isPopular && (
                <div className="absolute -top-3 left-1/2 transform -translate-x-1/2">
                  <Badge variant="default">
                    Most Popular
                  </Badge>
                </div>
              )}

              {isCurrentPlan && (
                <div className="absolute -top-3 right-4">
                  <Badge variant="secondary">
                    Current Plan
                  </Badge>
                </div>
              )}

              <CardHeader className="text-center pb-4">
                <div className="flex items-center justify-center mb-2">
                  {planIcon}
                </div>
                <CardTitle className="text-xl font-bold">{plan.plan_name}</CardTitle>
                <p className="text-sm text-muted-foreground mt-2">
                  {plan.plan_description}
                </p>
                <div className="mt-4">
                  <div className="flex items-baseline justify-center">
                    <span className="text-3xl font-bold">${plan.final_price}</span>
                    <span className="text-muted-foreground ml-1">
                      /{isAnnual ? 'year' : 'month'}
                    </span>
                  </div>
                  {plan.original_price !== plan.final_price && (
                    <p className="text-sm text-muted-foreground mt-1 line-through">
                      Originally ${plan.original_price}/{isAnnual ? 'year' : 'month'}
                    </p>
                  )}
                  {isAnnual && plan.annual_savings && (
                    <p className="text-sm text-green-600 mt-1 font-medium">
                      Save ${plan.annual_savings} annually
                    </p>
                  )}
                </div>
              </CardHeader>

              <CardContent className="space-y-4">
                {/* ROI Display - Moved above features and centered */}
                {plan.estimated_monthly_roi > 0 && (
                  <div className="bg-green-50 dark:bg-green-900/20 p-3 rounded-lg text-center">
                    <p className="text-sm text-green-700 dark:text-green-300">
                      <span className="font-medium">Estimated Monthly ROI:</span> ${plan.estimated_monthly_roi.toLocaleString()}
                    </p>
                  </div>
                )}

                {/* Features List */}
                <ul className="space-y-2">
                  {plan.features.map((feature, index) => (
                    <li key={index} className="flex items-start space-x-2">
                      <Check className="w-4 h-4 mt-0.5 flex-shrink-0 text-green-500" />
                      <div className="text-sm">
                        <span className="font-medium">{feature.feature_name}:</span>
                        <span className="text-muted-foreground ml-1">{feature.feature_value}</span>
                      </div>
                    </li>
                  ))}
                </ul>

                {/* Action Button */}
                <div className="pt-4">
                  {isCurrentPlan ? (
                    <Button 
                      variant="outline" 
                      className="w-full" 
                      disabled
                    >
                      Current Plan
                    </Button>
                  ) : planId === "enterprise" ? (
                    <Button
                      variant={buttonVariant}
                      className="w-full"
                      onClick={() => handlePlanSelection(planId, plan.plan_name, plan.final_price)}
                    >
                      {dynamicButtonText}
                    </Button>
                  ) : (
                    <AlertDialog>
                      <AlertDialogTrigger asChild>
                        <Button
                          variant={buttonVariant}
                          className="w-full"
                        >
                          {dynamicButtonText}
                        </Button>
                      </AlertDialogTrigger>
                      <AlertDialogContent>
                        <AlertDialogHeader>
                          <AlertDialogTitle>
                            {dynamicButtonText.includes('Upgrade') && 'Upgrade to '}
                            {dynamicButtonText.includes('Downgrade') && 'Downgrade to '}
                            {!dynamicButtonText.includes('Upgrade') && !dynamicButtonText.includes('Downgrade') && 'Start '}
                            {plan.plan_name} Plan
                          </AlertDialogTitle>
                          <AlertDialogDescription>
                            {dynamicButtonText.includes('Upgrade') ? (
                              <>You're about to upgrade to the {plan.plan_name} plan at ${plan.final_price}/{isAnnual ? 'year' : 'month'}. 
                              Your billing will be updated immediately and you'll have access to all {plan.plan_name} features.</>
                            ) : dynamicButtonText.includes('Downgrade') ? (
                              <>You're about to downgrade to the {plan.plan_name} plan at ${plan.final_price}/{isAnnual ? 'year' : 'month'}. 
                              Your plan will be changed at the next billing cycle to avoid service interruption.</>
                            ) : (
                              <>You're about to start the {plan.plan_name} plan at ${plan.final_price}/{isAnnual ? 'year' : 'month'}. 
                              You'll get a 14-day free trial to explore all features.</>
                            )}
                          </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                          <AlertDialogCancel>Cancel</AlertDialogCancel>
                          <StripeCheckout
                            planType={planId as 'starter' | 'professional' | 'enterprise'}
                            billingCycle={isAnnual ? 'annual' : 'monthly'}
                            className="bg-primary text-primary-foreground hover:bg-primary/90"
                          >
                            {dynamicButtonText.includes('Upgrade') && 'Upgrade Now'}
                            {dynamicButtonText.includes('Downgrade') && 'Downgrade'}
                            {!dynamicButtonText.includes('Upgrade') && !dynamicButtonText.includes('Downgrade') && 'Start Free Trial'}
                          </StripeCheckout>
                        </AlertDialogFooter>
                      </AlertDialogContent>
                    </AlertDialog>
                  )}
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Money-Back Guarantee */}
      <div className="text-center mt-8 p-6 bg-muted/30 rounded-lg">
        <h3 className="font-semibold mb-2">30-Day Money-Back Guarantee</h3>
        <p className="text-sm text-muted-foreground">
          Try Voxxell risk-free for 30 days. If you don't see improved business operations, 
          we'll refund every penny. No questions asked.
        </p>
      </div>
    </div>
  );
}