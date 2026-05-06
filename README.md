# SafeSense

Mobile-first AI-powered emergency detection PWA built with React, Tailwind, Framer Motion, and Firebase.

## Features
- Phone OTP authentication using Firebase Auth
- Simulated sensor monitoring with AI risk scoring
- Real-time alerts with countdown and cancel flow
- Firestore-backed alert history, contacts, and settings
- Bottom navigation and mobile-first UI
- PWA support with app manifest
- Firebase Cloud Functions backend skeleton

## Setup
1. Copy `.env.example` to `.env`
2. Populate Firebase config values and Google Maps API key
3. Install dependencies:
   ```bash
   npm install --legacy-peer-deps
   ```
4. Run the app:
   ```bash
   npm run dev
   ```

## Firebase
- Collections used: `users`, `alerts`, `contacts`, `settings`
- Realtime DB status updates available under `status/{userId}`
- Example Cloud Function in `functions/src/index.ts`

## Notes
- The app currently uses a mock AI scoring formula and simulated sensor data.
- Replace the mock logic with a real ML model by updating `src/context/AppContext.tsx`.
- Set up Firebase Hosting and functions deployment separately if needed.
