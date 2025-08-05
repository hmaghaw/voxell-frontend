# Elite Wellness Spa - Appointment Management System

## Overview

This is a full-stack appointment management system designed for Elite Wellness Spa. The application combines a React frontend with TypeScript, shadcn/ui components, and external API integrations for appointment scheduling, customer management, and business operations. The system is built as a frontend-only application that connects to external services via APIs.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Multi-Tenant Business Management Architecture
- **Framework**: React with TypeScript and Vite for build tooling
- **UI Library**: shadcn/ui components built on top of Radix UI primitives
- **Styling**: Tailwind CSS with custom CSS variables for theming
- **State Management**: TanStack Query (React Query) for server state management
- **Routing**: Wouter for lightweight client-side routing
- **Authentication**: Secure login with JWT tokens, social login (Google, Facebook, Apple)
- **Multi-Tenancy**: Business_id shared across all screens after admin authentication
- **API Integration**: Direct HTTP requests to external appointment management APIs

### External API Integration
- **Services API**: https://8e87a6b0797a.ngrok-free.app/api/business/services
- **Request Format**: POST with {"business_id": 1, "language": "en"}
- **Response Handling**: Direct frontend consumption of external API responses
- **No Backend**: All backend functionality handled by external services

### Key Design Decisions
- **Multi-Tenant Architecture**: Each business admin has access to their business data via business_id sharing
- **Secure Authentication**: JWT-based authentication with social login integration (Google, Facebook, Apple)
- **Business Phone Management**: Admins can manage their personal phone and business-assigned phone numbers
- **Request-Based Business Numbers**: First-time users can request business phone number assignment
- **Component-Based Architecture**: Heavy use of reusable UI components from shadcn/ui
- **Type Safety**: Full TypeScript implementation across frontend and shared schemas

## Key Components

### Core Features
1. **Authentication System**: Secure login with email/password and social providers
2. **Multi-Tenant Dashboard**: Business-specific metrics and data display
3. **Business Phone Management**: Admin phone settings and business phone assignment
4. **Service Management**: CRUD operations with translation support for multiple languages
5. **Customer Management**: Business-specific customer data with language preferences
6. **Calendar View**: Multi-view calendar (day/week/month) for appointment management
7. **Call Analytics**: Voice analytics, sentiment analysis, and call insights
8. **Translation Management**: Multi-language support for customer communications

### UI Components
- **Layout System**: Sidebar navigation with responsive header
- **Data Tables**: Sortable and filterable tables for data management
- **Charts**: Recharts integration for analytics visualization
- **Forms**: React Hook Form with Zod validation
- **Modals**: Dialog components for data entry and editing

## Data Flow

### External API Integration
- Services data fetched from `https://8e87a6b0797a.ngrok-free.app/api/business/services`
- POST requests with business_id and language parameters
- Error handling with toast notifications

### Database Schema
- **Business**: Core business entity with timezone and status
- **Customer**: Customer information with language preferences
- **Service**: Business services with pricing and duration
- **Appointments**: Scheduling data with status tracking
- **Business Configuration**: Hours, phones, and messages

### State Management
- TanStack Query for server state caching and synchronization
- Custom hooks for authentication and theme management
- Local state for UI interactions and form data

## External Dependencies

### Core Libraries
- **React 18**: Frontend framework
- **TypeScript**: Type safety and development experience
- **Vite**: Build tool and development server
- **Tailwind CSS**: Utility-first styling
- **shadcn/ui**: Component library built on Radix UI

### Database & ORM
- **Drizzle ORM**: Type-safe database operations
- **PostgreSQL**: Primary database (via Neon serverless)
- **Drizzle Kit**: Database migrations and schema management

### State & Routing
- **TanStack Query**: Server state management
- **Wouter**: Lightweight routing
- **React Hook Form**: Form management
- **Zod**: Schema validation

### External Services
- **Ngrok**: External API tunneling for appointment services
- **Date-fns**: Date manipulation and formatting
- **Recharts**: Chart and visualization library

## Deployment Strategy

### Development Environment
- **Vite Dev Server**: Hot module replacement and fast refresh
- **TypeScript Checking**: Continuous type checking during development
- **Replit Integration**: Development environment optimized for Replit

### Production Build
- **Frontend Build**: Vite builds optimized React application to `dist/public`
- **Server Build**: esbuild compiles Express server to `dist/index.js`
- **Asset Optimization**: Automatic code splitting and tree shaking
- **Environment Variables**: Database URL and external API configuration

### Database Management
- **Schema Deployment**: `drizzle-kit push` for schema synchronization
- **Migration System**: Automated migration generation and execution
- **Connection Pooling**: Neon serverless PostgreSQL with connection pooling

The application follows a modern frontend-first architecture with external API integration, making it suitable for deployment as a static frontend with serverless functions or as a containerized application with the Express server.

## Recent Changes

### February 5, 2025
- **Dynamic Subscription Plans Integration**: Replaced hardcoded subscription plans with real API data from GET /api/subscription-plans endpoint
- **Real-time Pricing Display**: System now fetches and displays actual pricing, features, estimated ROI, and annual savings from external API
- **Enhanced Plan Features**: Each plan shows feature_name and feature_value pairs with estimated monthly ROI calculations
- **API-Driven Plan Configuration**: Plans automatically adapt to API changes including pricing adjustments and feature updates
- **Stripe Payment Integration**: Complete Stripe subscription system integrated with all three pricing tiers (Starter $99, Professional $249, Enterprise $599)
- **Secure Payment Processing**: Implemented Stripe Checkout with proper session handling, success/failure redirects, and webhook support for subscription management
- **Professional Payment Flow**: Created StripeCheckout component with loading states, error handling, and seamless integration with existing subscription plans
- **Payment Confirmation System**: Added URL-based success/cancel handling with user-friendly toast notifications and automatic URL cleanup
- **Complete .env Configuration Migration**: Successfully migrated from Replit Secrets to .env file configuration for all environment variables
- **Centralized API Configuration**: Implemented unified makeAPIRequest() function in client/src/lib/config.ts replacing all hardcoded URLs
- **Infrastructure Modernization**: Updated all API calls across 25+ files including business hours, customers, call conversations, services, dashboard, calendar, phone numbers, and appointment management
- **Environment-Based Deployment**: Enhanced flexibility for different environments with single .env configuration change
- **API URL Management**: Created robust fallback system ensuring compatibility with current ngrok URL (https://332fcc80fcaf.ngrok-free.app)
- **Complete API Centralization**: Fixed Calendar, Services, and Phone Numbers forms by updating all remaining hardcoded fetch calls to use centralized makeAPIRequest function
- **Enhanced ROI Display**: Centered Estimated Monthly ROI text and positioned it above Features section in subscription plans for better visibility
- **Smart Subscription Management**: Updated subscription plans to use POST /api/subscription-plans with customer_id payload and implemented intelligent current plan detection using is_current_plan field
- **Dynamic Plan Buttons**: Implemented upgrade/downgrade logic with plans to the left of current plan showing "Downgrade to [Plan]" and plans to the right showing "Upgrade to [Plan]"
- **Automatic Billing Cycle Detection**: System now automatically sets monthly/yearly toggle based on customer's current plan billing cycle from API response
- **Verified API Integration**: Confirmed successful Flask API connectivity across all endpoints with centralized configuration working correctly

### January 31, 2025
- **Call Conversations System**: Built complete call management interface with scrollable call list and conversation viewer
- **Call History Integration**: Connected to Flask API endpoints for call metadata and conversation transcripts
- **Interactive Call Records**: Clickable table rows with customer names, timestamps, duration, and call direction
- **Conversation Popup**: Modal dialog displaying full call transcripts with speaker identification and timestamps
- **Advanced Call Filtering System**: Comprehensive filtering with customer name search, date ranges, channel/direction dropdowns
- **Real-time Filter Integration**: All filters properly integrated with API payload format (customer_name, direction, communication_channel, start_date_from/to)
- **Dynamic Filter UI**: Quick filter dropdowns, advanced filter popup, active filter badges with individual remove options
- **Error-free Components**: Fixed Select component validation issues for proper form handling
- **Comprehensive Customer Management**: Complete CRUD system with scrollable customer list, form validation, and integrated call history
- **Customer-Call Integration**: "View Calls" functionality showing individual customer call history with clickable conversation transcripts
- **Advanced Customer Operations**: Add/Edit/Delete customers with confirmation dialogs, phone number display, and status management
- **Seamless User Experience**: Modal-based forms, real-time data updates, and intuitive navigation between customers and their call records
- **Comprehensive Appointment Calendar**: Built visual day/week/month calendar views displaying appointments in proper date grids
- **Calendar API Integration**: Connected to Flask API with date range filtering for appointment data retrieval
- **Appointment Management System**: Created user-friendly components for creating, rescheduling, and canceling appointments
- **Service Integration**: Fetches available services from API for appointment creation with duration and pricing
- **Customer Management**: Supports both existing customers and new customer creation during appointment booking
- **Interactive Calendar Features**: Hover actions, dropdown menus, and proper status handling for appointments
- **Visual Appointment Display**: Color-coded status badges, proper time formatting, and responsive grid layouts
- **Comprehensive Dashboard**: Built complete business overview with Today's Overview Panel, Call Summary, Customer Insights, and Service Performance
- **Daily Schedule Integration**: Enhanced Today's Overview with detailed daily schedule showing today's appointments with times, customer names, services, and status
- **Real-time Metrics**: Dashboard displays live data from all API endpoints with key performance indicators and trends
- **Data Integration**: Seamlessly connects appointments, calls, customers, and services data for comprehensive business intelligence
- **Streamlined Navigation**: Dashboard provides quick access to all major sections with focused "View All" links (removed "New Appointment" button per user request)
- **Menu Reorganization**: Reordered sidebar navigation to prioritize core business functions: Dashboard, Calendar, Customers, Services, Call Conversations, Business Hours, Phone Numbers, Translations, Settings
- **Removed Call Insights**: Eliminated Call Insights menu item to focus on essential business operations and reduce navigation complexity
- **Mobile-Responsive Design**: Implemented comprehensive mobile-friendly UI with mobile navigation, bottom navigation bar, responsive grid layouts, and mobile-optimized card views
- **Mobile Navigation System**: Created mobile header with hamburger menu, slide-out navigation drawer, and bottom navigation for quick access to top 5 menu items
- **Responsive Components**: Updated dashboard metrics, customer management, and call conversations with mobile-first responsive design patterns
- **Touch-Friendly Interface**: Optimized button sizes, spacing, and tap targets for mobile devices with proper responsive breakpoints

### January 30, 2025
- **Google OAuth Successfully Configured**: Google authentication now working with Replit domain
- **OAuth Setup Guide**: Interactive guide with copy-to-clipboard functionality for redirect URIs  
- **Domain Configuration**: Properly configured for testing with Replit domain (1b508cc8-944c-4d37-9ed6-0934fa85b53c-00-2jwasb0kbfe30.spock.replit.dev)
- **Error Handling**: Enhanced OAuth error handling with automatic setup guide triggers
- **Authentication Flow**: Working OAuth consent screen reached - users can now authenticate with Google
- **Secure Authentication Implementation**: Complete Flask API specification with encrypted password storage
- **Database Schema**: Comprehensive schema supporting both email/password and social login authentication
- **Mixed Authentication Support**: Users can have both traditional login and social login methods