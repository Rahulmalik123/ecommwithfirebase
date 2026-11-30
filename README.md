# FireStorefront — React + Firebase E-Commerce

A modern, security-hardened React + TypeScript e-commerce application powered by **Firebase Authentication (Google Sign-In)**, **Cloud Firestore**, **Firestore Security Rules**, and **Firebase Cloud Functions (v2)**.

## Folder Structure

```text
ecommwithfirebase/
├── firebase.json                 # Hosting, Firestore, Functions & Emulator config
├── firestore.rules               # Strict role & owner-scoped Firestore security rules
├── firestore.indexes.json        # Composite indexes for products and orders
├── functions/                    # Firebase Cloud Functions (TypeScript)
│   └── src/
│       ├── index.ts              # Function exports
│       ├── triggers/
│       │   ├── auth.ts           # onUserCreated / onUserDeleted profile lifecycle
│       │   └── orders.ts         # createOrder (atomic tx) & onOrderStatusChanged
│       └── utils/
│           ├── admin.ts          # Firebase Admin SDK initialization
│           └── validators.ts     # Request payload validation
└── src/                          # React + TypeScript + Tailwind CSS v4 frontend
    ├── app/App.tsx               # Routing & global providers
    ├── config/                   # Firebase SDK & typed env config
    ├── components/
    │   ├── layout/               # Navbar, Footer, Layout, ProtectedRoute
    │   └── ui/                   # Reusable Button, Badge, Spinner, EmptyState
    ├── features/
    │   ├── auth/                 # Google Sign-In, AuthContext, profile sync
    │   ├── products/             # Catalog, filters, product detail, Firestore stream
    │   ├── cart/                 # Real-time Firestore cart + guest cart merge
    │   └── orders/               # Secure checkout via Cloud Function & order history
    ├── lib/                      # Currency/date formatters & constants
    └── types/                    # Shared TypeScript interfaces
```

## Getting Started

1. Copy `.env.example` to `.env.local` and fill in your Firebase project credentials.
2. Update `.firebaserc` with your Firebase project ID.
3. Enable **Google Sign-In** in Firebase Console → Authentication → Sign-in method.
4. Start the React dev server:
   ```bash
   npm run dev
   ```
5. Build and deploy Firestore rules, indexes, and Cloud Functions:
   ```bash
   npm --prefix functions run build
   firebase deploy
   ```
