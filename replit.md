# Overview

AcademicTracker is a comprehensive student academic management application built as a full-stack web application. It provides students with tools to track assignments, manage grades, view academic calendars, and monitor their overall academic performance including GPA calculations. The application features a modern, responsive interface with real-time notifications for upcoming assignments and due dates.

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend Architecture
- **React with TypeScript** - Component-based architecture using functional components and hooks
- **Vite** - Modern build tool and development server for fast development experience
- **Wouter** - Lightweight client-side routing library for navigation
- **TanStack Query** - Data fetching, caching, and synchronization for API interactions
- **Tailwind CSS** - Utility-first CSS framework for styling
- **Shadcn/ui** - Pre-built accessible UI components built on Radix UI primitives
- **React Hook Form with Zod** - Form management with schema validation

## Backend Architecture
- **Express.js** - Node.js web framework serving REST API endpoints
- **TypeScript** - Type-safe server-side development
- **In-Memory Storage** - Currently using a memory-based storage implementation with plans for database integration
- **Modular Route Structure** - Organized API endpoints for courses, assignments, and grades
- **Middleware Pipeline** - Request logging, JSON parsing, and error handling

## Data Management
- **Drizzle ORM** - Type-safe database toolkit configured for PostgreSQL
- **Schema-First Design** - Shared TypeScript schemas between frontend and backend
- **Zod Validation** - Runtime type checking and validation for data integrity
- **Prepared Database Schema** - Tables for courses, assignments, and grades with proper relationships

## Component Design Patterns
- **Compound Components** - Complex UI components like forms and dialogs
- **Custom Hooks** - Reusable logic for mobile detection, toast notifications, and form handling
- **Provider Pattern** - Context-based state management for global application state
- **Responsive Design** - Mobile-first approach with adaptive layouts

## Development Features
- **Hot Module Replacement** - Fast development iteration with Vite
- **Type Safety** - End-to-end TypeScript coverage from database to UI
- **Path Aliases** - Simplified imports using @/ prefix for client code
- **ESM Modules** - Modern JavaScript module system throughout

# External Dependencies

## UI and Styling
- **Radix UI** - Headless UI primitives for accessibility and functionality
- **Tailwind CSS** - Utility-first CSS framework with custom design system
- **Lucide React** - Modern icon library for consistent iconography
- **Class Variance Authority** - Type-safe CSS class composition
- **Date-fns** - Date manipulation and formatting utilities

## Data and State Management
- **TanStack React Query** - Server state management and caching
- **React Hook Form** - Performant form library with minimal re-renders
- **Zod** - Schema validation library for type-safe data validation

## Database and ORM
- **Drizzle ORM** - Type-safe database toolkit
- **@neondatabase/serverless** - Serverless PostgreSQL driver
- **PostgreSQL** - Primary database system (configured but not yet implemented)

## Development Tools
- **Vite** - Build tool and development server
- **ESBuild** - Fast JavaScript bundler for production builds
- **TypeScript** - Static type checking and enhanced developer experience
- **PostCSS with Autoprefixer** - CSS processing and vendor prefixing

## Notification System
- **Browser Notification API** - Native browser notifications for assignment reminders
- **Cron Jobs** - Scheduled task execution for automated notifications (node-cron)

## Deployment Considerations
- **Replit Integration** - Configured for Replit hosting environment
- **Environment Variables** - DATABASE_URL configuration for production deployment
- **Static File Serving** - Express configured to serve built frontend assets