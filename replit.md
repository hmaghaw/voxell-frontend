# Voxxell - AI Voice Insight Platform

## Overview

Voxxell is a modern, full-featured business intelligence platform for analyzing voice data and customer interactions. It's built as a complete SaaS application with a React frontend, Express.js backend, and PostgreSQL database, designed to provide real-time insights from voice analytics.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript
- **Routing**: Wouter for client-side routing
- **Styling**: Tailwind CSS with Radix UI components (shadcn/ui)
- **State Management**: TanStack Query for server state
- **Build Tool**: Vite for development and production builds
- **Theme**: Light/dark mode support with custom CSS variables

### Backend Architecture
- **Framework**: Express.js with TypeScript
- **Runtime**: Node.js with ES modules
- **Session Management**: In-memory storage for demo purposes
- **API Design**: RESTful endpoints with JSON responses
- **Error Handling**: Centralized error middleware

### Database Architecture
- **Database**: PostgreSQL (configured for Neon serverless)
- **ORM**: Drizzle ORM with type-safe schema definitions
- **Migrations**: Drizzle Kit for schema management
- **Storage**: In-memory storage implementation for development/demo

## Key Components

### Authentication System
- **Implementation**: Custom session-based authentication
- **Features**: Login, registration, protected routes
- **Storage**: In-memory user storage (demo implementation)
- **Security**: Basic email/password authentication (production would use proper password hashing)

### Dashboard Layout
- **Sidebar Navigation**: Fixed sidebar with main navigation items
- **Header**: Search functionality, theme toggle, user profile dropdown
- **Responsive Design**: Mobile-first approach with collapsible sidebar
- **Protected Routes**: Authentication wrapper for all dashboard pages

### Core Pages
1. **Dashboard Overview**: KPI cards, charts, activity feed
2. **Voice Analytics**: Speech-to-text metrics, processing speed, emotion detection
3. **Call Insights**: Call volume, agent performance, duration analytics
4. **Sentiment Analysis**: Mood indicators, sentiment scoring, topic analysis
5. **Reports**: Report templates, scheduled reports, custom report builder
6. **Team Management**: User management, performance metrics, role assignment
7. **Settings**: Profile management, notifications, integrations, security

### UI Components
- **Design System**: shadcn/ui with Radix UI primitives
- **Charts**: Recharts for data visualization
- **Forms**: React Hook Form with Zod validation
- **Accessibility**: ARIA-compliant components throughout

## Data Flow

### Client-Server Communication
1. **API Layer**: Fetch-based requests with error handling
2. **Query Management**: TanStack Query for caching and synchronization
3. **Real-time Updates**: Polling-based updates (30-second intervals for metrics)
4. **State Persistence**: Local storage for theme preferences

### Database Schema
1. **Users**: Authentication and profile information
2. **Call Records**: Call metadata, duration, sentiment scores
3. **Voice Analytics**: Speech processing metrics, accuracy scores
4. **Sentiment Analysis**: Emotion breakdowns, sentiment scoring

### Mock Data Integration
- Development uses mock data generators for realistic UI testing
- API endpoints return structured mock responses
- Charts and metrics populated with sample data for demonstration

## External Dependencies

### Core Framework Dependencies
- **React Ecosystem**: React, React DOM, React Router (Wouter)
- **UI Framework**: Radix UI components, Tailwind CSS
- **Backend**: Express.js, Drizzle ORM
- **Development**: Vite, TypeScript, ESBuild

### Database and Storage
- **Database**: @neondatabase/serverless for PostgreSQL
- **ORM**: Drizzle ORM with PostgreSQL dialect
- **Session Store**: connect-pg-simple (configured but using in-memory for demo)

### Utility Libraries
- **Validation**: Zod for schema validation
- **Date Handling**: date-fns for date manipulation
- **Styling**: class-variance-authority, clsx for conditional classes
- **Charts**: Recharts for data visualization

## Deployment Strategy

### Development Environment
- **Development Server**: Vite dev server with HMR
- **Backend**: tsx for TypeScript execution
- **Database**: Local PostgreSQL or Neon serverless
- **Environment**: NODE_ENV=development

### Production Build
- **Frontend**: Vite build to static assets
- **Backend**: ESBuild bundle for Node.js
- **Assets**: Static file serving from Express
- **Environment**: NODE_ENV=production

### Configuration Management
- **Database**: DATABASE_URL environment variable required
- **Build Scripts**: Separate dev/build/start commands
- **Static Assets**: Built to dist/public directory
- **Server Bundle**: Built to dist/index.js

### Scalability Considerations
- **Database**: PostgreSQL with connection pooling
- **Session Management**: Ready for Redis/external session store
- **Static Assets**: CDN-ready static file structure
- **API Design**: RESTful with clear separation of concerns