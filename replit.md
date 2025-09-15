# Movie Recommendation System

## Overview

This is a full-stack movie recommendation application built with React and Express.js that provides content-based movie recommendations. Users can search for movies they enjoyed and receive personalized recommendations based on similarity matching. The system includes a Netflix dataset for movie data and uses a content-based filtering algorithm to suggest similar movies based on genres, directors, cast, and other movie attributes.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **React SPA**: Built with Vite for fast development and optimized builds
- **Component Library**: Utilizes shadcn/ui components built on Radix UI primitives for consistent, accessible UI components
- **Styling**: Tailwind CSS with custom CSS variables for theming and dark mode support
- **State Management**: TanStack Query (React Query) for server state management and caching
- **Routing**: Wouter for lightweight client-side routing
- **Form Handling**: React Hook Form with Zod validation for type-safe form validation

### Backend Architecture
- **Express.js Server**: RESTful API built with Express.js and TypeScript
- **In-Memory Storage**: Currently uses a memory-based storage implementation for movies and recommendations
- **Data Validation**: Zod schemas for request/response validation shared between client and server
- **Error Handling**: Centralized error handling middleware with structured error responses

### Data Storage Solutions
- **Database Configuration**: Drizzle ORM configured for PostgreSQL with Neon Database
- **Schema Definition**: 
  - Movies table with comprehensive metadata (title, director, cast, genres, ratings, descriptions)
  - Recommendations table storing input movies and their recommended matches with similarity scores
  - Users table for future authentication features
- **Current Implementation**: Memory storage with Netflix movie dataset for development/demo purposes

### API Design
- **Movie Operations**:
  - `GET /api/movies` - Retrieve all movies
  - `GET /api/movies/search?q=query` - Search movies by title
- **Recommendation Engine**:
  - `POST /api/recommendations` - Generate recommendations based on input movie
- **Response Format**: Structured JSON responses with consistent error handling

### External Dependencies
- **Neon Database**: Serverless PostgreSQL database for production data storage
- **Drizzle ORM**: Type-safe database toolkit for schema management and queries
- **Unsplash**: Movie poster images via API integration
- **shadcn/ui**: Component library built on Radix UI and Tailwind CSS
- **TanStack Query**: Data fetching and caching library
- **Radix UI**: Headless UI components for accessibility
- **Zod**: Runtime type validation and schema parsing

### Key Features
- **Content-Based Filtering**: Recommendation algorithm analyzes movie attributes like genres, director, cast, and description to find similar movies
- **Real-time Search**: Instant movie search with debounced input
- **Responsive Design**: Mobile-first responsive design with Tailwind CSS
- **Type Safety**: End-to-end TypeScript with shared schemas between frontend and backend
- **Error Handling**: Comprehensive error handling with user-friendly messages and suggestions
- **Performance**: Optimized with React Query caching and Vite build optimization

### Development Workflow
- **Build Process**: Vite for frontend bundling, esbuild for backend compilation
- **Database Migrations**: Drizzle Kit for schema migrations and database management  
- **Development Server**: Hot module replacement with Vite dev server
- **Type Checking**: TypeScript compilation with strict mode enabled