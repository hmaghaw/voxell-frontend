# Elite Wellness Spa - Appointment Management System

## Overview

Elite Wellness Spa is a modern appointment management system designed to handle scheduling, customer management, and service booking for wellness and spa businesses. Originally built as Voxxell (a voice analytics platform), it has been completely transformed to work with the Windsurf Appointment System database schema. The system maintains the professional purple gradient design and comprehensive dashboard UI while now managing appointments, customers, services, and business operations.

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
- **Database**: PostgreSQL with Windsurf Appointment System schema
- **ORM**: Drizzle ORM with type-safe schema definitions for appointment management
- **Schema**: Complete appointment system with businesses, customers, services, appointments, business hours, and translations
- **Storage**: In-memory storage implementation populated with Elite Wellness Spa demo data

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
1. **Appointment Dashboard**: Today's appointments, revenue metrics, customer statistics, service overview
2. **Appointment Management**: Schedule new appointments, view upcoming bookings, manage appointment status
3. **Customer Management**: Customer database, contact information, appointment history, language preferences
4. **Service Management**: Service catalog, pricing, duration settings, availability
5. **Reports**: Appointment analytics, revenue reports, customer insights, service performance
6. **Business Hours**: Operating hours configuration, holiday management, availability settings
7. **Settings**: Business profile, notification preferences, system configuration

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
1. **Business**: Business information, timezone, status
2. **Customers**: Customer profiles, contact details, language preferences, notes
3. **Services**: Service catalog with pricing, duration, descriptions, buffer times
4. **Appointments**: Appointment scheduling with status tracking, notes, timestamps
5. **Business Hours**: Operating hours per day of week, closed days
6. **Business Messages**: Customizable system messages and greetings
7. **Translations**: Multi-language support for service names and descriptions

### Demo Data Integration
- Elite Wellness Spa business with complete service catalog (massages, facials, consultations)
- Sample customers with realistic profiles and appointment histories
- Pre-configured business hours (Mon-Fri 9AM-6PM, Sat 9AM-3PM, Sun closed)
- Today's appointments and upcoming bookings for demonstration
- Revenue and appointment metrics with realistic data

## Recent Changes (January 2025)

### Major Platform Transformation
- **Pivoted from Voice Analytics to Appointment Management**: Complete schema transformation from call/voice analytics to appointment booking system
- **Integrated Windsurf Database Schema**: Implemented full appointment system database with businesses, customers, services, appointments, and business hours
- **Updated API Layer**: All routes now handle appointment management instead of voice analytics
- **Demo Business Setup**: Elite Wellness Spa with realistic services (Deep Tissue Massage $120, Facial Treatment $85, Consultation $50)
- **Real-time Dashboard**: Appointment metrics, revenue tracking, customer statistics

### Call Transcript Integration (January 29, 2025)
- **Database Integration**: Updated system to use existing call transcript data stored in appointment table's `callTranscript` field
- **Call Transcript Viewer**: Created comprehensive viewer component that displays phone conversation scripts from database
- **Calendar Integration**: Added "View Call Script" buttons in calendar day view for appointments with recorded conversations
- **Multi-language Support**: System displays conversation transcripts in multiple languages (English, Spanish) as stored in database
- **Call Details Display**: Shows call duration, customer information, service details alongside conversation transcripts

### MySQL Integration & Management System (January 29, 2025)
- **MySQL Database Support**: Updated Flask backend to connect to user's actual MySQL databases (appointment_db and call_history)
- **Real Database Schema Integration**: Implemented complete Windsurf appointment system schema with businesses, customers, services, appointments, business hours, phone numbers, and translations
- **Call History Integration**: Connected to separate call_history database for retrieving actual phone conversation transcripts
- **Comprehensive Management APIs**: Created full CRUD APIs for businesses, services, customers, business hours, phone numbers, and translations
- **Management UI Pages**: Built complete management interfaces for translations, services, business hours, business phones, and customer management
- **Multi-language Translation System**: Full support for Arabic, French, Chinese, Spanish, and English with translation management interface
- **Sample Data Integration**: Used user's provided sample data for testing all management systems with realistic business scenarios

### Server Architecture Cleanup (January 29, 2025)
- **Removed Node.js Server Confusion**: Disabled TypeScript server to eliminate conflicts and database connection errors
- **Pure Flask Backend**: System now runs exclusively on Python Flask server (`flask_server/app.py`) on port 5000
- **MySQL Schema Ready**: Complete MySQL schema and sample data files prepared (`mysql_init/01_schema.sql`, `mysql_init/02_sample_data.sql`)
- **Flask Server Operational**: Flask API server successfully running and responding to health checks
- **Database Connection Pending**: Awaiting user's MySQL credentials to connect to actual database

## External Dependencies

### Core Framework Dependencies  
- **React Ecosystem**: React, React DOM, React Router (Wouter)
- **UI Framework**: Radix UI components, Tailwind CSS
- **Backend**: Express.js, Drizzle ORM
- **Development**: Vite, TypeScript, ESBuild

### Database and Storage
- **Database**: PostgreSQL with Windsurf Appointment System schema
- **ORM**: Drizzle ORM with appointment management types
- **Storage**: In-memory implementation with appointment demo data

### Utility Libraries
- **Validation**: Zod for schema validation
- **Date Handling**: date-fns for appointment scheduling
- **Styling**: class-variance-authority, clsx for conditional classes
- **Charts**: Recharts for appointment analytics visualization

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