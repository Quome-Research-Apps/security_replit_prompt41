# LearnHub - Online Course Platform

## Overview

LearnHub is a full-stack online education platform built with React, Express, and PostgreSQL. It enables users to browse courses as students, purchase individual courses or subscriptions, and become instructors to create and sell their own courses. The platform includes video lessons, quizzes, progress tracking, reviews, and certificate generation.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript
- **Routing**: Wouter (lightweight React router)
- **State Management**: TanStack React Query for server state caching and synchronization
- **UI Components**: shadcn/ui component library built on Radix UI primitives
- **Styling**: Tailwind CSS with CSS variables for theming (light/dark mode support)
- **Forms**: React Hook Form with Zod validation via @hookform/resolvers
- **Build Tool**: Vite with custom Replit plugins for development

### Backend Architecture
- **Framework**: Express.js with TypeScript
- **API Design**: RESTful JSON API under `/api/*` routes
- **Authentication**: Replit Auth via OpenID Connect (OIDC) with Passport.js
- **Session Management**: express-session with PostgreSQL session store (connect-pg-simple)
- **Database ORM**: Drizzle ORM with PostgreSQL dialect

### Data Storage
- **Database**: PostgreSQL accessed via Drizzle ORM
- **Schema Location**: `shared/schema.ts` contains all table definitions using Drizzle's pgTable
- **Key Tables**: users, sessions, userProfiles, courses, lessons, quizQuestions, resources, purchases, subscriptions, lessonProgress, courseProgress, reviews
- **Schema Validation**: Zod schemas generated from Drizzle schemas via drizzle-zod

### Authentication & Authorization
- **Auth Provider**: Replit Auth (OpenID Connect)
- **Session Storage**: PostgreSQL-backed sessions table
- **User Roles**: student and instructor roles stored in userProfiles table
- **Protected Routes**: `isAuthenticated` middleware guards API endpoints requiring login

### Project Structure
```
client/           # React frontend
  src/
    components/   # Reusable UI components
    pages/        # Route page components
    hooks/        # Custom React hooks
    lib/          # Utilities and query client
server/           # Express backend
  routes.ts       # API route definitions
  storage.ts      # Data access layer interface
  db.ts           # Database connection
  replit_integrations/auth/  # Replit Auth implementation
shared/           # Shared code between client and server
  schema.ts       # Drizzle database schema
  models/         # Type definitions
```

### Build & Deployment
- **Development**: `npm run dev` runs tsx to execute TypeScript directly
- **Production Build**: Custom build script using esbuild for server bundling and Vite for client
- **Database Migrations**: `npm run db:push` uses drizzle-kit to push schema changes

## External Dependencies

### Database
- **PostgreSQL**: Primary database, connection via `DATABASE_URL` environment variable
- **Drizzle Kit**: Schema migrations and database management

### Authentication
- **Replit Auth**: OIDC-based authentication requiring `ISSUER_URL`, `REPL_ID`, and `SESSION_SECRET` environment variables

### UI Libraries
- **Radix UI**: Accessible component primitives (dialog, dropdown, tabs, etc.)
- **Lucide React**: Icon library
- **embla-carousel-react**: Carousel functionality
- **react-day-picker**: Date picker component
- **recharts**: Charting library for analytics

### Form & Validation
- **Zod**: Runtime type validation
- **React Hook Form**: Form state management
- **drizzle-zod**: Generate Zod schemas from Drizzle tables

### Development Tools
- **Vite**: Frontend build and dev server
- **esbuild**: Server bundling for production
- **Replit Vite Plugins**: Runtime error overlay, cartographer, and dev banner