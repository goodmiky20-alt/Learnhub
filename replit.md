# CodeCraft - Interactive Programming Learning Platform

## Overview

CodeCraft is a full-stack web application that provides interactive programming education through hands-on coding exercises, real-time feedback, and progressive skill building. The platform supports multiple programming languages (Python, JavaScript, Java, C++, Go, Rust, TypeScript, Swift, C#, Ruby, PHP, Kotlin) and offers a comprehensive learning experience with lessons, exercises, progress tracking, and achievements.

The application follows a modern monorepo structure with a React frontend, Express backend, and PostgreSQL database, all designed to provide seamless user authentication via Replit's OAuth system and interactive code execution capabilities.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript for type safety and modern development
- **Routing**: Wouter for lightweight client-side routing
- **State Management**: TanStack Query (React Query) for server state management and caching
- **UI Components**: Radix UI primitives with shadcn/ui design system for accessible, customizable components
- **Styling**: Tailwind CSS with CSS variables for theming support (light/dark mode)
- **Build Tool**: Vite for fast development and optimized production builds
- **Code Editor**: Custom code editor component with syntax highlighting and multi-language support

### Backend Architecture
- **Runtime**: Node.js with Express.js framework
- **Language**: TypeScript with ES modules for modern JavaScript features
- **API Design**: RESTful APIs with structured error handling and logging middleware
- **Authentication**: Replit OAuth integration with session-based authentication
- **Session Storage**: PostgreSQL-based session store for scalability
- **Database Access**: Drizzle ORM for type-safe database operations
- **Development**: Hot reloading with Vite integration for full-stack development

### Database Design
- **Database**: PostgreSQL with connection pooling via Neon serverless
- **Schema**: Structured relational design with the following key entities:
  - Users (authentication and profile data)
  - Languages (programming language metadata)
  - Lessons (structured learning content)
  - Exercises (hands-on coding challenges)
  - Progress (user completion tracking)
  - Achievements (gamification system)
  - Code Executions (user code submission history)
- **Migrations**: Drizzle Kit for schema migrations and database versioning
- **Validation**: Zod schemas for runtime type validation and API contract enforcement

### Authentication & Authorization
- **Provider**: Replit OAuth 2.0 with OpenID Connect
- **Session Management**: Express sessions with PostgreSQL storage
- **Security**: HTTP-only cookies, CSRF protection, and secure session configuration
- **User Management**: Automatic user creation/updates on OAuth callbacks
- **Route Protection**: Middleware-based authentication checks for protected endpoints

### Development & Deployment
- **Development Server**: Vite dev server with Express backend proxy
- **Error Handling**: Global error middleware with structured error responses
- **Logging**: Request/response logging with performance metrics
- **Build Process**: Separate client/server builds with optimized bundling
- **Environment**: Environment-based configuration for database, OAuth, and session secrets

## External Dependencies

### Core Infrastructure
- **Database**: PostgreSQL (configured for Neon serverless)
- **Authentication**: Replit OAuth 2.0 service
- **Session Store**: PostgreSQL-based session storage

### Third-party Libraries
- **UI Components**: Radix UI component library for accessibility
- **Styling**: Tailwind CSS for utility-first styling
- **Database**: Drizzle ORM with Neon serverless driver
- **State Management**: TanStack Query for server state
- **Validation**: Zod for schema validation
- **Date Handling**: date-fns for date manipulation
- **Development**: Various build tools (Vite, esbuild, TypeScript)

### Development Tools
- **Code Quality**: TypeScript for static typing
- **Build Tools**: Vite for frontend, esbuild for backend bundling  
- **Hot Reload**: Vite development server with backend proxy
- **Error Tracking**: Replit-specific development tools and error overlays