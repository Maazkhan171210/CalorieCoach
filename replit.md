# NutriTrack Pro - Calorie Counter & Diet Tracker

## Overview

NutriTrack Pro is a comprehensive nutrition tracking application similar to MyFitnessPal. The app enables users to scan meals using camera or barcode recognition, track calorie and macro intake, set nutrition goals, and monitor progress over time. Built as a full-stack web application with responsive design for both desktop and mobile usage, the app features AI-powered food recognition, manual food search, diary tracking, and personalized insights.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript for type safety and modern development
- **Routing**: Wouter for lightweight client-side routing
- **State Management**: TanStack Query (React Query) for server state management and caching
- **Styling**: Tailwind CSS with CSS variables for theming and shadcn/ui components for consistent UI
- **Authentication**: Custom JWT-based authentication with optional Firebase integration
- **Mobile-First Design**: Responsive layout with dedicated mobile navigation and desktop header

### Backend Architecture
- **Server**: Express.js with TypeScript for API development
- **Database Layer**: Drizzle ORM with PostgreSQL schema definitions for type-safe database operations
- **Storage Strategy**: Dual approach supporting both local JSON file storage (default) and PostgreSQL database
- **Authentication**: JWT tokens with bcrypt password hashing and session management
- **API Structure**: RESTful API endpoints organized by feature domains (auth, nutrition, diary, etc.)

### Data Storage Solutions
- **Primary Database**: Drizzle ORM configured for PostgreSQL with automatic migrations
- **Fallback Storage**: Local JSON file system for development and free hosting scenarios
- **Schema Design**: Normalized tables for users, foods, food entries, water intake, weight tracking, and exercise data
- **Data Models**: Comprehensive schemas for nutrition tracking with macro breakdowns and serving size calculations

### Authentication and Authorization
- **Primary Auth**: JWT-based authentication with secure token storage
- **Optional Integration**: Firebase Authentication for Google OAuth (configurable)
- **Authorization**: Token-based middleware protecting API routes
- **Security**: Bcrypt password hashing, secure session management, and environment-based JWT secrets

### External Dependencies
- **AI Services**: OpenAI GPT-4 Vision API for intelligent food image analysis and calorie estimation
- **Nutrition Data**: Integration with nutrition APIs (Nutritionix/Edamam/USDA) for comprehensive food database
- **Barcode Recognition**: jsQR library for client-side barcode/QR code detection
- **Camera Access**: Native Web APIs (getUserMedia) for food scanning functionality
- **Charts**: Recharts library for nutrition progress visualization and weekly tracking charts
- **Development Tools**: Vite for fast development builds, ESBuild for production bundling

### Core Features Architecture
- **Food Recognition**: Camera-based meal scanning with AI analysis returning nutritional breakdowns
- **Barcode Scanning**: Real-time barcode detection for packaged food nutrition lookup
- **Nutrition Tracking**: Daily calorie and macro tracking with customizable goals
- **Progress Visualization**: Interactive charts showing weekly progress and macro distribution
- **Diary System**: Comprehensive food logging with meal categorization and historical data
- **Profile Management**: User preferences, goals, and personal nutrition targets

### SEO and Performance
- **Meta Tags**: Comprehensive Open Graph and Twitter Card implementations
- **Schema Markup**: JSON-LD structured data for search engine optimization
- **Performance**: Code splitting, lazy loading, and optimized bundle sizes
- **Responsive Design**: Mobile-first approach with adaptive layouts for all screen sizes