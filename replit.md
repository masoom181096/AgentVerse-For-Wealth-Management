# AgentFlow

## Overview

AgentFlow is a production-ready web application for visualizing and managing hierarchical agent workflows. The application provides an interactive graph-based interface for exploring agent relationships across a 4-level hierarchy: Flow → Phase → Workflow → Agent. Built with modern web technologies, it features dynamic filtering, search capabilities, data import/export functionality, and detailed agent inspection panels.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
The application uses a modern React-based architecture with TypeScript for type safety. The frontend is built using Vite as the build tool, providing fast development and optimized production builds. The UI is constructed using a component-based architecture with shadcn/ui components built on top of Radix UI primitives, ensuring accessibility and consistent design patterns.

**Key Frontend Technologies:**
- React 18 with TypeScript for component development
- Vite for build tooling and development server
- Tailwind CSS for styling with dark mode support
- React Flow for interactive graph visualization
- Framer Motion for animations and transitions
- Zustand for state management
- React Query for server state management and caching

### Backend Architecture
The backend follows a lightweight Express.js architecture serving both API endpoints and static assets. The server is designed to handle agent data retrieval and health monitoring endpoints. The architecture supports both development and production environments with different serving strategies.

**Key Backend Technologies:**
- Express.js for the web server framework
- In-memory storage implementation for development
- Static file serving for production builds
- RESTful API endpoints for data access

### Data Management
The application implements a hierarchical data model with four distinct levels:
- **Level 0**: Flow (top-level organizational unit)
- **Level 1**: Phase (major workflow phases)
- **Level 2**: Workflow (specific workflow processes)
- **Level 3**: Agent (individual processing agents)

Agent data includes detailed information such as category, reasoning, description, role, underlying data sources, and impact analysis. The system supports data import from JSON files and provides fallback mechanisms using sample data when external data sources are unavailable.

### Graph Visualization
The graph visualization uses React Flow with Dagre layout algorithms for automatic hierarchical positioning. Custom node types are implemented for different entity levels (flows, phases, workflows, agents) with distinct visual styling. The graph supports interactive features including node selection, zooming, panning, and minimap navigation.

### State Management
Application state is managed through a combination of:
- React Query for server state and caching
- React hooks for local component state
- Custom hooks for complex logic encapsulation (theme management, mobile detection, agent flow operations)

### Responsive Design
The application implements a responsive design strategy using Tailwind CSS breakpoints. It features adaptive layouts for mobile and desktop viewports, with collapsible sidebars and touch-friendly interactions for mobile devices.

### Development Tools
The development environment includes TypeScript for type checking, comprehensive component libraries, and development-specific tooling for rapid iteration. The build process supports both development and production optimization with appropriate bundling strategies.

## External Dependencies

### UI and Styling
- **shadcn/ui**: Component library built on Radix UI primitives
- **Radix UI**: Accessible component primitives for dialogs, dropdowns, navigation, and form elements
- **Tailwind CSS**: Utility-first CSS framework with PostCSS integration
- **Lucide React**: Icon library for consistent iconography
- **Framer Motion**: Animation library for smooth transitions and interactions

### Graph and Visualization
- **React Flow**: Interactive graph visualization library for node-based interfaces
- **Dagre**: Directed graph layout algorithms for automatic node positioning
- **html-to-image**: PNG export functionality for graph visualization

### Data Handling
- **React Query (@tanstack/react-query)**: Server state management and caching
- **XLSX**: Excel file parsing for data import functionality
- **Zod**: Schema validation for data structures
- **date-fns**: Date manipulation and formatting utilities

### Development and Build Tools
- **Vite**: Build tool and development server
- **TypeScript**: Static type checking
- **ESBuild**: Fast JavaScript bundler for production builds
- **React Router (wouter)**: Lightweight client-side routing

### Database and ORM
- **Drizzle ORM**: TypeScript ORM for database operations
- **Drizzle Kit**: Database migration and schema management tools
- **Neon Database**: PostgreSQL-compatible serverless database (configured but not actively used in current implementation)

### Server Technologies
- **Express.js**: Web application framework
- **connect-pg-simple**: PostgreSQL session store (available for future session management)

The application is designed to be easily deployable with minimal external dependencies, using fallback mechanisms to ensure functionality even when external services are unavailable.