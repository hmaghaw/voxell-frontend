import React from 'react';
import { loadStripe } from '@stripe/stripe-js';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { Loader2 } from 'lucide-react';
import { getBusinessId } from '@/lib/auth';

// Initialize Stripe
const stripePromise = loadStripe(import.meta.env.VITE_STRIPE_PUBLIC_KEY!);

interface StripeCheckoutProps {
  planId: string;
  planName: string;
  price: number;
  billing: 'monthly' | 'annual';
  buttonText: string;
  variant?: 'default' | 'outline' | 'secondary';
}

export default function StripeCheckout({ 
  planId,
  planName,
  price,
  billing,
  buttonText,
  variant = 'default'
}: StripeCheckoutProps) {
  const [isLoading, setIsLoading] = React.useState(false);
  const { toast } = useToast();

  const handleSubscribe = async () => {
    if (!import.meta.env.VITE_STRIPE_PUBLIC_KEY) {
      toast({
        title: "Configuration Error",
        description: "Stripe is not properly configured. Please contact support.",
        variant: "destructive",
      });
      return;
    }

    // Get business ID for metadata
    const businessId = getBusinessId();
    const fallbackId = localStorage.getItem('business_id') || 
                      localStorage.getItem('customer_id') ||
                      localStorage.getItem('businessId');
    
    const customerId = businessId ? parseInt(businessId) : (fallbackId ? parseInt(fallbackId) : null);

    if (!customerId) {
      toast({
        title: "Authentication Error",
        description: "Please log in to continue with your subscription.",
        variant: "destructive",
      });
      return;
    }

    setIsLoading(true);

    try {
      const successUrl = `${window.location.origin}/settings?success=true&plan=${planName}&billing=${billing}`;
      const cancelUrl = `${window.location.origin}/settings?canceled=true`;
      
      console.log('Creating Stripe checkout with URLs:', { successUrl, cancelUrl });
      
      // Create checkout session with business_id metadata and subscription pricing
      const response = await fetch('/api/create-checkout-session', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          planId,
          planName,
          price,
          billing,
          businessId: customerId,
          successUrl,
          cancelUrl,
          metadata: {
            business_id: customerId.toString()
          }
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to create checkout session');
      }

      const { sessionId, url } = await response.json();

      // Redirect to Stripe Checkout
      if (url) {
        window.location.href = url;
      } else {
        const stripe = await stripePromise;
        if (!stripe) {
          throw new Error('Failed to load Stripe');
        }

        const { error } = await stripe.redirectToCheckout({
          sessionId,
        });

        if (error) {
          throw error;
        }
      }
    } catch (error: any) {
      console.error('Error:', error);
      toast({
        title: "Payment Error",
        description: error.message || 'Failed to start checkout process',
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Button
      onClick={handleSubscribe}
      disabled={isLoading}
      variant={variant}
      className="w-full"
    >
      {isLoading ? (
        <>
          <Loader2 className="w-4 h-4 mr-2 animate-spin" />
          Processing...
        </>
      ) : (
        buttonText
      )}
    </Button>
  );
}