# Elite Wellness Spa - Appointment Management System

## Overview

This is a full-stack appointment management system for Elite Wellness Spa, designed to streamline appointment scheduling, customer management, and business operations. It functions as a frontend-only application, integrating with external APIs to provide a comprehensive solution for spa management. The system aims to enhance efficiency, customer satisfaction, and overall business performance for wellness enterprises.

## Recent Changes (January 2025)

- **Subscription Plans Enhancement**: Implemented dynamic `button_title` field support from Flask API
- **UI/UX Improvements**: Fixed plan highlighting to only show current plan, removed "Most Popular" badges
- **API Integration**: Updated payload structure to use `business_id` instead of `customer_id` for consistency
- **React Hooks Stability**: Resolved component re-rendering issues with stable hook patterns
- **Authentication Flow**: Multi-tenant architecture correctly uses business ID 19 for API calls

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

The application is built with React and TypeScript using Vite, styled with Tailwind CSS and shadcn/ui components. It employs a multi-tenant architecture where each business admin accesses their specific data via a shared `business_id`. Server state is managed by TanStack Query, and Wouter handles client-side routing. Authentication is secure, supporting JWT tokens and social logins (Google, Facebook, Apple).

Key architectural decisions include:
- **Multi-Tenant Architecture**: Data segregation and access control based on `business_id`.
- **Secure Authentication**: JWT-based authentication with social login integration.
- **API-Driven**: All backend functionality is handled by external services, making the frontend responsible for direct HTTP requests and response handling.
- **Component-Based UI**: Extensive use of reusable components from shadcn/ui.
- **Type Safety**: Comprehensive TypeScript implementation throughout the frontend.
- **Dynamic Content**: Subscription plans, pricing, features, and various business data are fetched dynamically from APIs.
- **Payment Integration**: Stripe integration for subscription management, supporting multiple pricing tiers and secure payment processing.
- **Mobile Responsiveness**: Designed with a mobile-first approach, including mobile navigation and optimized layouts.

Core features include:
- **Authentication System**: Email/password and social provider login.
- **Multi-Tenant Dashboard**: Business-specific metrics and data display.
- **Business Phone Management**: Admin control over personal and business-assigned phone numbers.
- **Service Management**: CRUD operations with multi-language support.
- **Customer Management**: Business-specific customer data, including call history integration.
- **Calendar View**: Multi-view calendar for appointment management (day/week/month).
- **Call Analytics**: Voice analytics, sentiment analysis, and call insights.
- **Translation Management**: Multi-language support for customer communications.
- **Subscription Management**: Dynamic plan display, upgrade/downgrade logic, and automated billing cycle detection.

## External Dependencies

- **React 18**: Frontend framework.
- **TypeScript**: Language.
- **Vite**: Build tool.
- **Tailwind CSS**: Styling.
- **shadcn/ui**: Component library (built on Radix UI).
- **TanStack Query**: Server state management.
- **Wouter**: Client-side routing.
- **React Hook Form**: Form management.
- **Zod**: Schema validation.
- **Drizzle ORM & Drizzle Kit**: Database operations and migrations (for potential future backend integration, though currently frontend-only).
- **PostgreSQL (via Neon serverless)**: Database (for potential future backend integration).
- **Ngrok**: For external API tunneling.
- **Date-fns**: Date manipulation.
- **Recharts**: Charting and visualization.
- **Stripe**: Payment processing.
- **Google, Facebook, Apple**: For social login authentication.