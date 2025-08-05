# Elite Wellness Spa - AI-Powered Business Management Platform

An enterprise-grade AI-powered business management platform specializing in voice communication and flexible subscription management for Canadian businesses.

## 🚀 Features

### Core Platform
- **Multi-Tenant Architecture**: Business-specific data segregation with secure access control
- **Subscription Management**: Dynamic pricing with 3-tier plans (Free, Professional, Premium)
- **Stripe Integration**: Secure payment processing with business metadata tracking
- **Voice AI Analytics**: Advanced call insights and sentiment analysis
- **Real-time Dashboard**: Business intelligence with comprehensive metrics

### Authentication & Security
- **JWT-based Authentication**: Secure token-based authentication system
- **Social Login Support**: Google, Facebook, and Apple integration
- **Multi-tenant Security**: Business ID-based access control
- **Secure API Integration**: External Flask API backend connectivity

### Business Management
- **Customer Management**: Complete CRUD operations with call history integration
- **Service Management**: Multi-language service offerings
- **Calendar Integration**: Day/week/month appointment scheduling views
- **Phone Management**: Business and personal phone number administration
- **Translation Management**: Multi-language customer communication support

## 🛠 Tech Stack

### Frontend
- **React 18** with TypeScript
- **Vite** for build tooling and development
- **Tailwind CSS** + **shadcn/ui** for modern UI components
- **TanStack Query** for server state management
- **Wouter** for client-side routing
- **React Hook Form** + **Zod** for form validation

### Backend Integration
- **Express.js** for API routing
- **Flask API** backend (external service)
- **PostgreSQL** with Drizzle ORM
- **Stripe** for payment processing
- **Ngrok** for API tunneling during development

### Mobile & Responsive
- **Mobile-first design** with adaptive layouts
- **Responsive navigation** with mobile optimization
- **Touch-friendly interfaces** for all device types

## 📱 Key Components

### Subscription Plans
- **Dynamic Plan Display**: API-driven subscription tiers with real-time pricing
- **Current Plan Highlighting**: Visual indication of active subscription
- **Stripe Checkout Integration**: Seamless payment processing with business metadata
- **Billing Cycle Support**: Monthly and annual billing options

### Voice Analytics
- **Call Conversation Tracking**: Advanced filtering and search capabilities
- **Sentiment Analysis**: AI-powered emotional insights from customer interactions
- **Call History Integration**: Complete conversation logs with business context

### Dashboard Analytics
- **Business Intelligence**: Comprehensive metrics and KPI tracking
- **Real-time Updates**: Live data synchronization with external APIs
- **Multi-tenant Data**: Business-specific analytics and reporting

## 🚦 Getting Started

### Prerequisites
- Node.js 18+ and npm
- PostgreSQL database (Neon serverless recommended)
- Stripe account for payment processing
- External Flask API service (ngrok tunnel for development)

### Environment Variables
Create a `.env` file with the following variables:
```env
# Database
DATABASE_URL=your_postgresql_connection_string

# Authentication
JWT_SECRET_KEY=your_jwt_secret
GOOGLE_CLIENT_ID=your_google_client_id
GOOGLE_CLIENT_SECRET=your_google_client_secret

# Stripe
STRIPE_SECRET_KEY=your_stripe_secret_key
VITE_STRIPE_PUBLIC_KEY=your_stripe_public_key

# External API
VITE_EXTERNAL_API_BASE_URL=your_flask_api_base_url
```

### Installation & Development
```bash
# Install dependencies
npm install

# Start development server
npm run dev

# The application will be available at http://localhost:5000
```

### Database Setup
```bash
# Push database schema changes
npm run db:push

# Generate database types
npm run db:generate
```

## 🏗 Architecture

### Multi-Tenant Design
- Each business operates with isolated data using `business_id`
- Secure API routing with business context validation
- Shared UI components with business-specific data binding

### API Integration Pattern
- Frontend-only application connecting to external Flask API
- Real-time data synchronization with fallback mock data for development
- Secure authentication flow with JWT token management

### Subscription Management
- Dynamic plan fetching from external API
- Stripe metadata includes business context for proper billing
- Automated upgrade/downgrade logic with billing cycle detection

## 🔧 Development

### Key Files
- `client/src/components/subscription-plans-stable.tsx` - Main subscription interface
- `client/src/components/stripe-checkout.tsx` - Payment processing
- `server/index.ts` - Express server with Stripe integration
- `shared/schema.ts` - Database schema and type definitions

### API Integration
The platform integrates with an external Flask API for all business logic:
- Authentication endpoints for login/logout
- Subscription plan management
- Customer and service CRUD operations
- Call analytics and voice insights

## 📊 Recent Updates (January 2025)

- **Enhanced Subscription Plans**: Dynamic `button_title` field support from Flask API
- **Improved UI/UX**: Current plan highlighting without "Most Popular" badges
- **API Structure Updates**: Consistent `business_id` usage throughout the platform
- **React Hooks Stability**: Resolved component re-rendering issues
- **Stripe Integration**: Business metadata tracking in payment sessions

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📝 License

This project is proprietary software for Elite Wellness Spa business management.

## 🆘 Support

For support and questions, please contact the development team or refer to the project documentation in `replit.md`.