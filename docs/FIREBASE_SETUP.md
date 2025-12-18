# Firebase Setup Guide

## Phase 2: Firebase Project Configuration

### Steps to Complete:

1. **Create Firebase Project**
   - Go to [Firebase Console](https://console.firebase.google.com/)
   - Create a new project named "BIDIFY" or "bidify-dev"
   - Enable Google Analytics (optional)

2. **Enable Firebase Services**
   - Authentication: Enable Email/Password provider
   - Firestore Database: Create database in production mode (we'll add rules)
   - Storage: Enable Firebase Storage
   - Cloud Functions: Enable (requires Blaze plan)

3. **Get Configuration**
   - Go to Project Settings > General
   - Scroll to "Your apps" section
   - Add Web app and get config
   - Add Android app (for mobile)
   - Add iOS app (for mobile)

4. **Environment Variables**
   - Create `.env` files in `web/` and `mobile/` directories
   - Add Firebase configuration values

5. **Firebase CLI Setup**
   ```bash
   npm install -g firebase-tools
   firebase login
   firebase init
   ```

6. **Deploy Security Rules**
   ```bash
   firebase deploy --only firestore:rules,storage:rules
   ```

### Configuration Files Location:
- `firebase.json` - Firebase project configuration
- `.firebaserc` - Firebase project aliases
- `firestore.rules` - Firestore security rules
- `storage.rules` - Storage security rules


