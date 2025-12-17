# BIDIFY: Celebrate, Bid, Own Unique

A dual-platform (web + mobile) auction marketplace for Pakistani creators, artists, and collectors.

## Project Overview

BIDIFY is a secure auction platform designed specifically for Pakistani creators to sell and buy handcrafted and collectible items. The platform emphasizes authenticity through CNIC-based verification, fraud prevention, and multiple auction formats.

## Technology Stack

### Frontend
- **Web**: React.js with Vite
- **Mobile**: React Native with Expo SDK 54
- **State Management**: React Context API / Redux Toolkit
- **UI Framework**: Material-UI (Web), React Native Paper (Mobile)
- **Styling**: Tailwind CSS / Styled Components

### Backend
- **Platform**: Firebase (Firestore, Cloud Functions, Authentication, Storage)
- **Database**: Firebase Firestore (NoSQL, real-time)
- **Serverless**: Firebase Cloud Functions (Node.js)

### External Integrations
- **Identity Verification**: NADRA Pak Identity API
- **Payment Gateways**: Stripe, Easypaisa, JazzCash
- **Notifications**: Firebase Cloud Messaging (FCM)

## Project Structure

```
BIDIFY/
├── web/                    # React.js web application
├── mobile/                 # React Native + Expo app
├── functions/              # Firebase Cloud Functions
├── shared/                 # Shared code between web/mobile
├── firebase.json           # Firebase configuration
└── README.md
```

## Development Phases

This project is being developed in 50 phases:
- **Phases 1-5**: Project Setup & Foundation
- **Phases 6-10**: Authentication & User Management
- **Phases 11-15**: Core Auction System
- **Phases 16-20**: Real-time Features & Firebase Integration
- **Phases 21-25**: Payment Integration
- **Phases 26-30**: Fraud Prevention & Security
- **Phases 31-35**: Review & Rating System
- **Phases 36-40**: User Interface & Experience
- **Phases 41-45**: Advanced Features & Optimization
- **Phases 46-50**: Testing, Deployment & Documentation

## Getting Started

### Prerequisites
- Node.js 18+ and npm/yarn
- Firebase CLI
- Expo CLI
- Git

### Installation

```bash
# Clone the repository
git clone <repository-url>
cd BIDIFY

# Install dependencies for web
cd web
npm install

# Install dependencies for mobile
cd ../mobile
npm install

# Install dependencies for functions
cd ../functions
npm install
```

### Development

```bash
# Web development
cd web
npm run dev

# Mobile development (with Expo)
cd mobile
npx expo start

# Firebase functions
cd functions
npm run serve
```

## Architecture Principles

This project follows clean architecture principles:
- **High Cohesion**: Related functionality grouped together
- **Low Coupling**: Minimal dependencies between modules
- **Separation of Concerns**: Clear boundaries between layers
- **Dependency Inversion**: Depend on abstractions, not concretions

## Team

- **FAIZAN AHMAD** - Backend Development
- **HAMAYUN AWAN** - Frontend Development
- **KHADIJA AZHAR BUTT** - Documentation

## License

[To be determined]

