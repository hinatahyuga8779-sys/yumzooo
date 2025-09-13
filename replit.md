# Overview

Yumzo is a mobile-first food delivery application built with React and Express. The application allows users to browse restaurants, view menus, add items to cart, and place orders with integrated payment processing. It features a comprehensive admin dashboard for restaurant and menu management, real-time order tracking, and user authentication through Replit's OIDC system.

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend Architecture
- **Framework**: React 18 with TypeScript using Vite for development and building
- **Routing**: Wouter for lightweight client-side routing
- **UI Components**: Radix UI primitives with shadcn/ui component library
- **Styling**: Tailwind CSS with custom CSS variables for theming
- **State Management**: TanStack Query (React Query) for server state management
- **Form Handling**: React Hook Form with Zod validation
- **Mobile-First Design**: Responsive layout optimized for mobile devices with bottom navigation

## Backend Architecture
- **Framework**: Express.js with TypeScript running on Node.js
- **Database ORM**: Drizzle ORM for type-safe database operations
- **API Design**: RESTful API structure with organized route handlers
- **Middleware**: Custom logging, error handling, and session management
- **Development**: Hot reload with Vite integration for full-stack development

## Authentication System
- **Provider**: Replit OIDC (OpenID Connect) integration
- **Session Management**: Express sessions with PostgreSQL session store using connect-pg-simple
- **Authorization**: Role-based access control with admin privileges
- **Security**: HTTP-only cookies, secure session configuration

## Database Design
- **Database**: PostgreSQL with Neon serverless hosting
- **Schema Management**: Drizzle Kit for migrations and schema management
- **Core Tables**: 
  - Users with profile information and admin roles
  - Restaurants with details, ratings, and delivery information
  - Menu categories and items with pricing and descriptions
  - Orders and order items for transaction tracking
  - Reviews system for restaurant feedback
  - Sessions table for authentication state

## Payment Processing
- **Payment Gateway**: Stripe integration for secure payment processing
- **Frontend**: Stripe Elements React components for payment forms
- **Backend**: Stripe webhook handling for payment confirmation
- **Security**: Environment-based API key management

## Development Tools
- **Build System**: Vite with React plugin and TypeScript support
- **Code Quality**: TypeScript strict mode, ESLint configuration
- **Development Experience**: Hot module replacement, error overlays
- **Path Aliases**: Organized imports with @ prefixes for components and utilities

# External Dependencies

## Core Infrastructure
- **Database**: Neon PostgreSQL serverless database with connection pooling
- **Authentication**: Replit OIDC service for user authentication and authorization
- **Payment Processing**: Stripe API for payment processing and webhook handling
- **Session Storage**: PostgreSQL-backed session storage for authentication persistence

## Development and Deployment
- **Package Management**: npm with package-lock.json for dependency locking
- **Build Tool**: Vite for development server and production builds
- **Runtime**: Node.js with ES modules support
- **Environment**: Replit hosting platform with automatic deployments

## Third-Party Libraries
- **UI Framework**: Radix UI component primitives for accessible UI components
- **Styling**: Tailwind CSS for utility-first styling
- **HTTP Client**: Native fetch API for server communication
- **Form Validation**: Zod schema validation library
- **Date Handling**: date-fns for date manipulation and formatting
- **Icons**: Lucide React for consistent iconography