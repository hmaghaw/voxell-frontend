import Stripe from 'stripe';

if (!process.env.STRIPE_SECRET_KEY) {
  throw new Error('Missing required Stripe secret: STRIPE_SECRET_KEY');
}

export const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);

// Subscription plans configuration
export const SUBSCRIPTION_PLANS = {
  starter: {
    name: 'Starter Plan',
    priceId: 'price_starter', // You'll need to create these in Stripe Dashboard
    monthlyPrice: 99,
    annualPrice: 79.20, // 20% discount
    features: [
      'Basic appointment scheduling',
      'Customer management',
      'Email notifications',
      'Basic reporting'
    ]
  },
  professional: {
    name: 'Professional Plan',
    priceId: 'price_professional',
    monthlyPrice: 249,
    annualPrice: 199.20, // 20% discount
    features: [
      'Everything in Starter',
      'Advanced analytics',
      'SMS notifications',
      'Call recording',
      'Priority support'
    ]
  },
  enterprise: {
    name: 'Enterprise Plan',
    priceId: 'price_enterprise',
    monthlyPrice: 599,
    annualPrice: 479.20, // 20% discount
    features: [
      'Everything in Professional',
      'Custom integrations',
      'Advanced reporting',
      'Dedicated support',
      'Custom branding'
    ]
  }
} as const;

export type PlanType = keyof typeof SUBSCRIPTION_PLANS;