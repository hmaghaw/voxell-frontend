import { useState, useEffect } from "react";
import { useToast } from "@/hooks/use-toast";
import StripeCheckout from "./stripe-checkout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Check, Star, Crown, Zap } from "lucide-react";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";

interface PlanFeature {
  text: string;
  included: boolean;
}

interface SubscriptionPlan {
  id: string;
  name: string;
  description: string;
  monthlyPrice: number;
  annualPrice: number;
  icon: React.ReactNode;
  popular?: boolean;
  features: PlanFeature[];
  buttonText: string;
  buttonVariant: "default" | "outline" | "secondary";
}

const plans: SubscriptionPlan[] = [
  {
    id: "starter",
    name: "Starter",
    description: "Perfect for small wellness spas getting started",
    monthlyPrice: 99,
    annualPrice: 79, // 20% discount
    icon: <Zap className="w-6 h-6" />,
    features: [
      { text: "Up to 500 calls/month", included: true },
      { text: "Basic appointment booking", included: true },
      { text: "Customer management", included: true },
      { text: "English & French support", included: true },
      { text: "Basic analytics dashboard", included: true },
      { text: "Email support", included: true },
      { text: "Advanced reporting", included: false },
      { text: "Priority support", included: false },
      { text: "Custom integrations", included: false }
    ],
    buttonText: "Start Free Trial",
    buttonVariant: "outline"
  },
  {
    id: "professional",
    name: "Professional",
    description: "Ideal for growing spas needing advanced capabilities",
    monthlyPrice: 249,
    annualPrice: 199, // 20% discount
    icon: <Star className="w-6 h-6" />,
    popular: true,
    features: [
      { text: "Up to 2,000 calls/month", included: true },
      { text: "Advanced appointment booking", included: true },
      { text: "Customer management & CRM", included: true },
      { text: "English & French support", included: true },
      { text: "Advanced analytics dashboard", included: true },
      { text: "Priority support (extended hours)", included: true },
      { text: "Advanced reporting & insights", included: true },
      { text: "Email & chat support", included: true },
      { text: "Custom integrations", included: false }
    ],
    buttonText: "Start Free Trial",
    buttonVariant: "default"
  },
  {
    id: "enterprise",
    name: "Enterprise",
    description: "Comprehensive solution for established wellness businesses",
    monthlyPrice: 599,
    annualPrice: 479, // 20% discount
    icon: <Crown className="w-6 h-6" />,
    features: [
      { text: "Unlimited calls", included: true },
      { text: "Advanced appointment booking", included: true },
      { text: "Full CRM & customer management", included: true },
      { text: "English & French support", included: true },
      { text: "Enterprise analytics dashboard", included: true },
      { text: "Dedicated account manager", included: true },
      { text: "Custom analytics & white-label reporting", included: true },
      { text: "24/7 dedicated support hotline", included: true },
      { text: "Custom integrations & API access", included: true }
    ],
    buttonText: "Contact Sales",
    buttonVariant: "secondary"
  }
];

interface SubscriptionPlansProps {
  currentPlan?: string;
}

export default function SubscriptionPlans({ currentPlan = "starter" }: SubscriptionPlansProps) {
  const [isAnnual, setIsAnnual] = useState(false);
  const { toast } = useToast();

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
          <Badge variant="secondary" className="ml-2">
            Save 20%
          </Badge>
        </Label>
      </div>

      {/* Plans Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {plans.map((plan) => {
          const price = isAnnual ? plan.annualPrice : plan.monthlyPrice;
          const isCurrentPlan = currentPlan === plan.id;
          
          return (
            <Card 
              key={plan.id} 
              className={`relative ${plan.popular ? 'border-primary shadow-lg scale-105' : ''} ${isCurrentPlan ? 'bg-muted/50' : ''}`}
            >
              {plan.popular && (
                <div className="absolute -top-3 left-1/2 transform -translate-x-1/2">
                  <Badge className="bg-primary text-primary-foreground">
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
                  {plan.icon}
                </div>
                <CardTitle className="text-xl font-bold">{plan.name}</CardTitle>
                <p className="text-sm text-muted-foreground mt-2">
                  {plan.description}
                </p>
                <div className="mt-4">
                  <div className="flex items-baseline justify-center">
                    <span className="text-3xl font-bold">${price}</span>
                    <span className="text-muted-foreground ml-1">
                      /{isAnnual ? 'year' : 'month'}
                    </span>
                  </div>
                  {isAnnual && (
                    <p className="text-sm text-muted-foreground mt-1">
                      Billed annually
                    </p>
                  )}
                </div>
              </CardHeader>

              <CardContent className="space-y-4">
                {/* Features List */}
                <ul className="space-y-2">
                  {plan.features.map((feature, index) => (
                    <li key={index} className="flex items-start space-x-2">
                      <Check 
                        className={`w-4 h-4 mt-0.5 flex-shrink-0 ${
                          feature.included 
                            ? 'text-green-500' 
                            : 'text-muted-foreground opacity-50'
                        }`}
                      />
                      <span className={`text-sm ${
                        feature.included 
                          ? 'text-foreground' 
                          : 'text-muted-foreground line-through'
                      }`}>
                        {feature.text}
                      </span>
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
                  ) : plan.id === "enterprise" ? (
                    <Button
                      variant={plan.buttonVariant}
                      className="w-full"
                      onClick={() => handlePlanSelection(plan.id, plan.name, price)}
                    >
                      {plan.buttonText}
                    </Button>
                  ) : (
                    <AlertDialog>
                      <AlertDialogTrigger asChild>
                        <Button
                          variant={plan.buttonVariant}
                          className="w-full"
                        >
                          {currentPlan === "starter" && plan.id !== "starter" ? "Upgrade to " + plan.name : plan.buttonText}
                        </Button>
                      </AlertDialogTrigger>
                      <AlertDialogContent>
                        <AlertDialogHeader>
                          <AlertDialogTitle>
                            {currentPlan === "starter" && plan.id !== "starter" ? "Upgrade" : "Start"} {plan.name} Plan
                          </AlertDialogTitle>
                          <AlertDialogDescription>
                            {currentPlan === "starter" && plan.id !== "starter" ? (
                              <>You're about to upgrade to the {plan.name} plan at ${price}/{isAnnual ? 'year' : 'month'}. 
                              Your billing will be updated immediately and you'll have access to all {plan.name} features.</>
                            ) : (
                              <>You're about to start the {plan.name} plan at ${price}/{isAnnual ? 'year' : 'month'}. 
                              You'll get a 14-day free trial to explore all features.</>
                            )}
                          </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                          <AlertDialogCancel>Cancel</AlertDialogCancel>
                          <StripeCheckout
                            planType={plan.id as 'starter' | 'professional' | 'enterprise'}
                            billingCycle={isAnnual ? 'annual' : 'monthly'}
                            className="bg-primary text-primary-foreground hover:bg-primary/90"
                          >
                            {currentPlan === "starter" && plan.id !== "starter" ? "Upgrade Now" : "Start Free Trial"}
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
          Try Elite Wellness Spa management risk-free for 30 days. If you don't see improved business operations, 
          we'll refund every penny. No questions asked.
        </p>
      </div>
    </div>
  );
}