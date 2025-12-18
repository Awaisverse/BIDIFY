# BIDIFY Architecture Documentation

## Clean Architecture Principles

### High Cohesion
- **Related functionality grouped together**: Each module contains related features
  - `web/src/services/` - All API service calls
  - `web/src/components/` - All UI components
  - `functions/src/auctions/` - All auction-related logic
  - `shared/types/` - All shared type definitions

### Low Coupling
- **Minimal dependencies between modules**: 
  - Web and Mobile depend on `shared/` but not on each other
  - Functions are independent and communicate via Firestore/Events
  - Services use dependency injection patterns
  - Components receive data via props, not direct imports

## Module Structure

### Web Application (`web/`)
```
web/
├── src/
│   ├── components/     # UI components (high cohesion: all UI)
│   ├── pages/          # Page components (high cohesion: all pages)
│   ├── hooks/          # Custom hooks (high cohesion: all hooks)
│   ├── context/        # Context providers (low coupling: isolated state)
│   ├── services/       # API services (low coupling: abstracted from components)
│   ├── utils/          # Utility functions
│   └── config/         # Configuration files
```

### Mobile Application (`mobile/`)
```
mobile/
├── src/
│   ├── components/     # Reusable components
│   ├── screens/        # Screen components
│   ├── navigation/     # Navigation setup
│   ├── hooks/          # Custom hooks
│   ├── context/        # Context providers
│   ├── services/       # API services (shared interface with web)
│   ├── utils/          # Utilities
│   └── config/         # Configuration
```

### Cloud Functions (`functions/`)
```
functions/
├── src/
│   ├── auth/           # Authentication functions (high cohesion)
│   ├── auctions/       # Auction logic (high cohesion)
│   ├── payments/       # Payment processing (high cohesion)
│   ├── verification/   # NADRA verification (high cohesion)
│   └── notifications/  # Notification triggers (high cohesion)
```

### Shared Module (`shared/`)
- **Types**: TypeScript interfaces and types
- **Constants**: Shared constants across platforms
- **Utils**: Utility functions used by both web and mobile

## Data Flow

1. **User Action** → Component → Service → Firebase
2. **Firebase Update** → Real-time Listener → Context → Component Update
3. **Cloud Function Trigger** → Process → Update Firestore → Notify Users

## Dependency Rules

1. Web/Mobile can depend on `shared/`
2. Web/Mobile should NOT depend on each other
3. Functions are independent and triggered by events
4. Services abstract Firebase implementation details
5. Components depend on services, not Firebase directly


