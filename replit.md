# Overview

InvoiceGen is a full-stack web application for creating and managing professional invoices. Built with React frontend and Express.js backend, it provides an intuitive interface for generating invoices with automatic calculations, PDF export capabilities, and email functionality. The application uses a modern tech stack with TypeScript, Tailwind CSS, and Drizzle ORM for database operations.

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend Architecture
- **Framework**: React 18 with TypeScript using Vite as the build tool
- **UI Library**: shadcn/ui components built on Radix UI primitives for accessible, customizable interface elements
- **Styling**: Tailwind CSS with CSS variables for theming support (light/dark modes)
- **State Management**: TanStack Query (React Query) for server state management and caching
- **Routing**: Wouter for lightweight client-side routing
- **Form Handling**: React Hook Form with Zod validation for type-safe form management

## Backend Architecture
- **Runtime**: Node.js with Express.js framework
- **Language**: TypeScript with ES modules
- **Database**: PostgreSQL with Drizzle ORM for type-safe database operations
- **Schema Validation**: Zod for runtime type checking and API validation
- **Development**: Hot module replacement via Vite integration for seamless development experience

## Data Storage
- **Database**: PostgreSQL configured via Drizzle ORM
- **Schema**: Single invoices table with JSONB field for line items, supporting complex invoice structures
- **Migration**: Drizzle Kit for database schema migrations and management
- **Fallback**: In-memory storage implementation for development/testing scenarios

## Key Features
- **Invoice Management**: Full CRUD operations for invoices with automatic numbering
- **Dynamic Calculations**: Real-time subtotal, tax, and discount calculations
- **PDF Generation**: Browser-based PDF export using print functionality
- **Email Integration**: Nodemailer for sending invoices via email
- **Responsive Design**: Mobile-first design with print-optimized styling

## Development Workflow
- **Build Process**: Vite for frontend bundling, esbuild for backend compilation
- **Type Safety**: Shared schema definitions between frontend and backend
- **Code Organization**: Monorepo structure with clear separation between client, server, and shared code
- **Path Aliases**: Configured aliases for clean import statements and better code organization

# External Dependencies

## Core Framework Dependencies
- **@neondatabase/serverless**: Serverless PostgreSQL database driver
- **drizzle-orm**: Type-safe ORM for database operations
- **@tanstack/react-query**: Server state management and caching
- **react-hook-form**: Form state management and validation
- **@hookform/resolvers**: Zod integration for form validation

## UI and Styling
- **@radix-ui/***: Comprehensive set of accessible UI primitives (accordion, dialog, dropdown, etc.)
- **tailwindcss**: Utility-first CSS framework
- **class-variance-authority**: Component variant management
- **lucide-react**: Modern icon library

## Development Tools
- **vite**: Fast build tool and development server
- **tsx**: TypeScript execution for Node.js
- **@replit/vite-plugin-cartographer**: Replit development integration
- **@replit/vite-plugin-runtime-error-modal**: Enhanced error reporting

## Additional Libraries
- **nodemailer**: Email sending functionality
- **date-fns**: Date manipulation and formatting
- **wouter**: Lightweight routing library
- **zod**: Schema validation and type inference
- **nanoid**: Unique ID generation