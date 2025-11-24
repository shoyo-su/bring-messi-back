# Bring Messi Back 🔵🔴

A fan-made tribute website celebrating Lionel Messi's legendary Barcelona career, featuring a digital petition and fan video gallery.

## Features

- **Tribute Page**: Celebrating Messi's 672 goals and 35 trophies with Barcelona
- **Digital Petition**: Interactive voting system for fans to show support
- **Fan Gallery**: Upload and share 30-second video messages
- **Real-time Updates**: Live vote counts powered by Firebase

## Tech Stack

- React 18
- Vite
- Tailwind CSS
- Firebase (Auth, Firestore, Storage)
- Lucide React (Icons)

## Setup Instructions

### 1. Install Dependencies

```bash
npm install
```

### 2. Configure Firebase

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Create a new project (or use existing)
3. Enable **Authentication** with Anonymous sign-in
4. Create a **Firestore Database** (start in production mode)
5. Create a **Storage** bucket
6. Go to Project Settings > General > Your apps
7. Register a web app and copy the Firebase config

### 3. Set Environment Variables

Copy `.env.example` to `.env`:

```bash
cp .env.example .env
```

Edit `.env` and replace with your Firebase configuration:

```env
VITE_FIREBASE_CONFIG={"apiKey":"YOUR_API_KEY","authDomain":"YOUR_PROJECT_ID.firebaseapp.com",...}
VITE_APP_ID=bring-messi-back
```

### 4. Firebase Security Rules

#### Firestore Rules

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /artifacts/{appId}/public/data/{document=**} {
      allow read: if true;
      allow write: if request.auth != null;
    }
  }
}
```

#### Storage Rules

```javascript
rules_version = '2';
service firebase.storage {
  match /b/{bucket}/o {
    match /artifacts/{appId}/public/data/videos/{allPaths=**} {
      allow read: if true;
      allow write: if request.auth != null
                   && request.resource.size < 15 * 1024 * 1024
                   && request.resource.contentType.matches('video/.*');
    }
  }
}
```

### 5. Run the App

```bash
npm run dev
```

Visit `http://localhost:5173` in your browser.

## Build for Production

```bash
npm run build
npm run preview
```

## Project Structure

```
bmb2/
├── src/
│   ├── App.jsx          # Main component with all features
│   ├── main.jsx         # React entry point
│   └── index.css        # Tailwind styles
├── index.html           # HTML entry
├── vite.config.js       # Vite configuration
├── tailwind.config.js   # Tailwind configuration
└── package.json         # Dependencies
```

## Features Breakdown

### Authentication
- Anonymous sign-in by default
- Custom token support for advanced use cases

### Vote/Petition System
- One vote per user (tracked by Firebase Auth UID)
- Real-time vote count updates
- Optimistic UI updates for better UX

### Video Gallery
- Upload 30-second video messages
- 15MB file size limit
- Real-time video feed
- Firebase Storage integration

## Color Palette

- Barcelona Blue: `#004D98`
- Barcelona Red: `#A50044`
- Gold: `#D5B048`
- Sky Blue: `#43A1D5`

## Credits

This is a fan-made initiative celebrating Lionel Messi's legacy. Not officially affiliated with FC Barcelona or Lionel Messi.

**Visca el Barça!** 🔵🔴
