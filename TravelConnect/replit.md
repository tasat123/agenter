# Overview

"Let's Travel" is an AI-powered travel companion web application with comprehensive tourism features including personalized itineraries, interactive maps, voice chat capabilities, and user preference management. The application features a complete 5-step onboarding wizard with multilingual support (ES/EN), voice-powered interactions, and a consistent blue-to-pink gradient design system (Gemini-style). Built as a mobile-first PWA with enhanced user experience and accessibility.

# User Preferences

Preferred communication style: Simple, everyday language.

# Recent Changes (August 2025)

## Lía AI Tour Guide Integration
- **Date:** August 21, 2025
- **Changes:** Complete OpenAI-powered tour guide implementation:
  - Backend API endpoints: POST /api/chat, POST /api/itinerary/update, GET /api/realtime/token
  - Lía personality system with Spanish seed message and comprehensive prompts
  - Real-time chat integration with context from user preferences
  - Itinerary generation and display within chat interface
  - Loading states and error handling for API interactions
  - Secure OpenAI key management (never exposed to client)
- **AI Features:** 
  - Personalized responses based on user context (city, interests, budget, pace)
  - Dynamic itinerary creation with real coordinates and timing
  - Bilingual support (ES/EN) with context-aware language switching
  - JSON response format for structured itinerary data

## Onboarding System Restructure
- **Date:** August 20, 2025
- **Changes:** Complete 5-step onboarding flow implemented:
  1. Name + Language selection (ES/EN)
  2. Interests selection with grid layout
  3. Travel preferences (budget, pace, walking)
  4. Summary preview of selections
  5. Finish screen with positive messaging
- **Language System:** Implemented dynamic UI language switching with translations for Spanish and English
- **Form Validation:** Added proper validation preventing advancement without required fields

## Design System Implementation
- **Date:** August 20, 2025
- **Changes:** Consistent blue-to-pink gradient palette applied throughout:
  - All buttons use brand gradient or outline variants
  - Selection states highlight with gradient
  - Step indicators show progress with gradient
  - Bottom navigation uses gradient container
  - Finish screen features gradient success icon
- **Component Updates:** Chat bubbles, voice interface, and navigation all use consistent styling

## Voice and Chat Interface Enhancement
- **Date:** August 20, 2025
- **Changes:** 
  - ChatPage with message bubbles and gradient styling
  - VoiceChatPage with animated waveform visualizer
  - Voice states: idle/listening/speaking with smooth animations
  - Bottom navigation with multilingual labels
  - Proper routing between all major pages

# System Architecture

## Frontend Architecture
The application uses a React-based single-page application (SPA) architecture with TypeScript and Vite for development tooling. The frontend follows a component-based structure with a centralized state management system using Zustand for application state. The UI is built using Tailwind CSS with shadcn/ui components and a custom blue-pink gradient design system.

**Key Design Decisions:**
- Mobile-first responsive design approach for optimal user experience on smartphones
- Component-based architecture for reusability and maintainability
- Centralized routing using wouter for lightweight client-side navigation
- Custom hook pattern for shared functionality like mobile detection and toast notifications
- Multilingual support system with dynamic UI language switching
- Consistent gradient design system applied across all interactive elements

## Backend Architecture
The backend is implemented as an Express.js server with TypeScript, providing REST API endpoints for data management. The application uses a layered architecture with separate concerns for routing, storage, and business logic.

**API Structure:**
- RESTful endpoints for places, itineraries, and chat functionality
- WebSocket support for real-time voice chat features
- Middleware for request logging, error handling, and CORS management
- Modular route organization with clear separation of concerns

## Data Storage Solutions
The application uses PostgreSQL as the primary database with Drizzle ORM for type-safe database operations. The database schema supports users, places, itineraries, stops, and chat messages with proper relationships and constraints.

**Schema Design:**
- Normalized relational structure with foreign key relationships
- JSON fields for flexible data storage (preferences, settings, opening hours)
- Proper indexing strategy for performance optimization
- Database migrations managed through Drizzle Kit

## Authentication and Authorization
Currently implements a basic user system with username/password authentication. The application stores user preferences and settings in the database with session-based authentication using connect-pg-simple for PostgreSQL session storage.

**Security Features:**
- Session-based authentication with secure cookie handling
- User preference and settings management with language persistence
- Input validation using Zod schemas with comprehensive form validation
- CORS configuration for cross-origin request handling

## Internationalization System
- **Translation System:** Complete Spanish/English translations for UI elements
- **Dynamic Language Switching:** Immediate UI updates when language is changed
- **Persistent Language Preference:** User language choice stored in global state
- **Component Integration:** All major components support multilingual display

# External Dependencies

## Maps Integration
- **Google Maps JavaScript API** for interactive map rendering and place search functionality
- Custom MapsService wrapper for marker management, polyline routing, and info windows
- Fallback to Mapbox if Google Maps becomes unavailable

## Voice AI Integration
- **ElevenLabs Conversational AI** for voice-powered tour guide functionality
- WebSocket-based real-time voice communication
- Audio streaming and recording capabilities for natural conversation flow

## UI and Styling
- **Tailwind CSS** for utility-first styling approach
- **shadcn/ui** component library for consistent, accessible UI components
- **Radix UI** primitives for low-level accessible component building blocks
- **Lucide React** for consistent iconography

## Development and Build Tools
- **Vite** for fast development server and optimized production builds
- **TypeScript** for type safety and improved developer experience
- **ESBuild** for server-side bundling and compilation
- **Drizzle Kit** for database schema management and migrations

## Database and Hosting
- **Neon Database** (@neondatabase/serverless) for serverless PostgreSQL hosting
- **PostgreSQL** as the primary relational database system
- Connection pooling and serverless optimization for scalable deployment

## State Management and Data Fetching
- **Zustand** for lightweight, flexible state management
- **TanStack Query** for server state management, caching, and synchronization
- **React Hook Form** with Zod resolvers for form handling and validation

## Additional Utilities
- **date-fns** for date manipulation and formatting
- **clsx** and **class-variance-authority** for conditional CSS class management
- **embla-carousel-react** for touch-friendly carousel components
- **wouter** for lightweight client-side routing