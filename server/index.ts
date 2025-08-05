// Frontend-only application with external API integration
import express from "express";
import { createServer } from "http";
import { setupVite } from "./vite";
import { stripe, SUBSCRIPTION_PLANS, type PlanType } from "./stripe";

const PORT = process.env.PORT || 5000;

async function main() {
  console.log('🚀 Starting frontend-only application...');
  console.log('🔗 All API calls go to external endpoints');
  
  const app = express();
  app.use(express.json());
  const server = createServer(app);

  // Test route to debug redirects
  app.get('/api/test-redirect', (req, res) => {
    const host = req.get('host');
    const protocol = req.protocol;
    const replitDomains = process.env.REPLIT_DOMAINS;
    res.json({
      host,
      protocol,
      replitDomains,
      constructedUrl: `https://${replitDomains || host}/settings?success=true`
    });
  });

  // Stripe payment routes
  app.post('/api/create-checkout-session', async (req, res) => {
    try {
      const { planId, planName, price, billing, businessId, successUrl, cancelUrl, metadata } = req.body;
      
      console.log('Creating checkout session for:', { planId, planName, price, billing, businessId });
      console.log('Request headers host:', req.get('host'));
      console.log('Request protocol:', req.protocol);
      console.log('Success URL will be:', successUrl);
      console.log('Metadata:', metadata);
      
      if (!planId || !planName || price === undefined || !billing || !businessId) {
        return res.status(400).json({ error: 'Missing required fields: planId, planName, price, billing, businessId' });
      }

      const session = await stripe.checkout.sessions.create({
        payment_method_types: ['card'],
        line_items: [
          {
            price_data: {
              currency: 'usd',
              product_data: {
                name: planName,
                description: `${planName} - ${billing === 'annual' ? 'Annual' : 'Monthly'} billing`,
              },
              unit_amount: Math.round(price * 100), // Convert to cents
              recurring: {
                interval: billing === 'annual' ? 'year' : 'month',
              },
            },
            quantity: 1,
          },
        ],
        mode: 'subscription',
        success_url: successUrl || `https://${process.env.REPLIT_DOMAINS || req.get('host')}/settings?success=true&plan=${planName}&billing=${billing}`,
        cancel_url: cancelUrl || `https://${process.env.REPLIT_DOMAINS || req.get('host')}/settings?canceled=true`,
        metadata: {
          business_id: businessId.toString(),
          plan_id: planId,
          plan_name: planName,
          billing_cycle: billing,
          price: price.toString(),
          ...metadata
        },
      });

      console.log('Stripe session created successfully:', {
        sessionId: session.id,
        successUrl: session.success_url,
        cancelUrl: session.cancel_url
      });
      
      res.json({ sessionId: session.id, url: session.url });
    } catch (error: any) {
      console.error('Error creating checkout session:', error);
      res.status(500).json({ error: error.message });
    }
  });

  // Webhook to handle successful payments
  app.post('/api/stripe-webhook', express.raw({ type: 'application/json' }), async (req, res) => {
    const sig = req.headers['stripe-signature'];
    let event;

    try {
      // In production, you should set this webhook secret in environment variables
      event = stripe.webhooks.constructEvent(req.body, sig as string, process.env.STRIPE_WEBHOOK_SECRET || '');
    } catch (err: any) {
      console.log(`⚠️  Webhook signature verification failed.`, err.message);
      return res.status(400).send(`Webhook Error: ${err.message}`);
    }

    // Handle the event
    switch (event.type) {
      case 'checkout.session.completed':
        const session = event.data.object;
        console.log('Payment succeeded:', session.id);
        // Here you would typically update your database with the subscription info
        break;
      case 'invoice.payment_succeeded':
        const invoice = event.data.object;
        console.log('Invoice payment succeeded:', invoice.id);
        break;
      default:
        console.log(`Unhandled event type ${event.type}`);
    }

    res.json({ received: true });
  });
  
  await setupVite(app, server);
  
  server.listen(PORT, "0.0.0.0" as any, () => {
    console.log(`✅ Frontend running on http://0.0.0.0:${PORT}`);
    console.log('📄 Ready to connect to your external APIs');
  });
}

main().catch(console.error);