# Elite Wellness Spa - Appointment Management System

## Overview

This is a full-stack appointment management system designed for Elite Wellness Spa. The application combines a React frontend with TypeScript, shadcn/ui components, and external API integrations for appointment scheduling, customer management, and business operations. The system is built as a frontend-only application that connects to external services via APIs.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend-Only Architecture
- **Framework**: React with TypeScript and Vite for build tooling
- **UI Library**: shadcn/ui components built on top of Radix UI primitives
- **Styling**: Tailwind CSS with custom CSS variables for theming
- **State Management**: TanStack Query (React Query) for server state management
- **Routing**: Wouter for lightweight client-side routing
- **API Integration**: Direct HTTP requests to external appointment management APIs

### External API Integration
- **Services API**: https://2b474c57fe64.ngrok-free.app/api/business/services
- **Request Format**: POST with {"business_id": 1, "language": "en"}
- **Response Handling**: Direct frontend consumption of external API responses
- **No Backend**: All backend functionality handled by external services

### Key Design Decisions
- **Frontend-First Approach**: The application prioritizes frontend functionality with external API integration rather than building a full backend
- **Demo Mode**: Authentication system includes demo credentials for immediate access
- **Component-Based Architecture**: Heavy use of reusable UI components from shadcn/ui
- **Type Safety**: Full TypeScript implementation across frontend and shared schemas

## Key Components

### Core Features
1. **Dashboard**: Real-time metrics display for appointments, customers, and services
2. **Calendar View**: Multi-view calendar (day/week/month) for appointment management
3. **Customer Management**: CRUD operations for customer data with language preferences
4. **Service Management**: Business service catalog with pricing and duration
5. **Business Configuration**: Hours, phone numbers, and operational settings
6. **Call Analytics**: Voice analytics, sentiment analysis, and call insights
7. **Translation Management**: Multi-language support for customer communications

### UI Components
- **Layout System**: Sidebar navigation with responsive header
- **Data Tables**: Sortable and filterable tables for data management
- **Charts**: Recharts integration for analytics visualization
- **Forms**: React Hook Form with Zod validation
- **Modals**: Dialog components for data entry and editing

## Data Flow

### External API Integration
- Services data fetched from `https://2b474c57fe64.ngrok-free.app/api/business/services`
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