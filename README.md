# Curiousity Box.io

An AI-powered visual learning social platform built with **React 19**, **TypeScript**, **Tailwind CSS v4**, **Three.js**, **Express** (`server.ts`), **Gemini AI**, and **Firebase** (Auth, Firestore, Hosting, Analytics).

## Core Learning Loop
1. **Pick a Learning Track** (DBMS, Computer Networking, System Design, Big Data)
2. **Scroll Short Visual Lessons** (cheat sheets, memes, Giphy GIFs, interactive mindmaps, notes, external PDF URLs)
3. **Take an AI Quiz** (via the authenticated `/api/generate-quiz` proxy or an optional browser-only personal Gemini key in **Settings**)
4. **Earn XP, Coins & Streaks** and complete Tracks (`>= 80%` score)
5. **Unlock & Place 3D Decor** in **My Room** (the 3D Study Hall)

---

## Fresh Install & Setup Guide

### Prerequisites
- **Node.js 20+** (or **Bun 1.x**)
- A **Google / Firebase** account ([Firebase Console](https://console.firebase.google.com))
- A **Gemini API Key** ([Google AI Studio](https://aistudio.google.com/apikey))
- *(Optional)* **Firebase CLI** (`npm install -g firebase-tools`) and **Google Cloud CLI** (`gcloud`) for production deployment
- *(Optional)* A **Giphy API Key** ([Giphy Developers](https://developers.giphy.com/)) for live GIF search in the Post Composer (if omitted, curated STEM GIF presets still work)

---

### Step 1: Clone & Install Dependencies
```bash
git clone <your-repo-url>
cd <your-repo-folder>
npm install
```

---

### Step 2: Create Firebase Project & Database (Fresh Setup)
1. Go to the [Firebase Console](https://console.firebase.google.com) and click **Add project** (or select your existing project).
2. **Enable Authentication**:
   - Open **Build → Authentication → Get started**.
   - Under **Sign-in method**, enable **Google** and **Email/Password**.
   - Under **Settings → Authorized domains**, make sure `localhost` (for local dev) and your production domains (`<your-project-id>.web.app`, `<your-project-id>.firebaseapp.com`, or custom domain) are listed.
3. **Create Firestore Database**:
   - Open **Build → Firestore Database → Create database**.
   - Choose a region and create either the `(default)` database or a named database (copy the exact Database ID if named).
4. **Register a Web App & Copy Credentials**:
   - Open **Project Settings** (gear icon) → **General** → **Your apps** → click the **Web (`</>`)** icon.
   - Register the app (optionally enable Google Analytics to get a `measurementId`).
   - Copy the `firebaseConfig` fields (`apiKey`, `authDomain`, `projectId`, `storageBucket`, `messagingSenderId`, `appId`, `measurementId`).
5. *(Optional)* Update `.firebaserc` with your own Firebase `projectId`:
   ```json
   {
     "projects": {
       "default": "<your-project-id>"
     }
   }
   ```

---

### Step 3: Create & Configure `.env`
Copy the template file to `.env` (both `.env` and `firebase-applet-config.json` are gitignored and must never be committed to GitHub):

```bash
cp .env.example .env
```

> **Security Note:** Restrict your Firebase Web API key in **Google Cloud Console → APIs & Services → Credentials** using **Application restrictions (HTTP referrers)** and **API restrictions** (allow only Firebase Identity Toolkit / Token Service APIs — never leave paid APIs like Generative Language API unrestricted on a client-side key). Keep `GEMINI_API_KEY` strictly in server-side `.env` or Cloud Secret Manager.

Fill in every variable in `.env`:

| Variable | Required | Where to Get It / Value |
| :--- | :--- | :--- |
| `PORT` | Yes | `3000` (Express dev & production port) |
| `NODE_ENV` | Yes | `development` locally, `production` when serving `dist/` |
| `GEMINI_API_KEY` | Recommended | Create at [aistudio.google.com/apikey](https://aistudio.google.com/apikey). Kept strictly server-side for `/api/generate-quiz`. |
| `APP_URL` | Yes | `http://localhost:3000` locally, or your deployed app/proxy URL |
| `ALLOWED_ORIGINS` | Prod | Comma-separated frontend origins allowed by CORS (e.g., `https://<project-id>.web.app,https://<project-id>.firebaseapp.com`) |
| `FIREBASE_PROJECT_ID` | Yes | Your Firebase Project ID (used by `firebase-admin` token verification & quota checks) |
| `FIREBASE_DATABASE_ID` | Yes | `(default)` or your named Firestore Database ID |
| `VITE_FIREBASE_API_KEY` | Yes | Web app `apiKey` from Firebase Project Settings |
| `VITE_FIREBASE_AUTH_DOMAIN` | Yes | `<project-id>.firebaseapp.com` |
| `VITE_FIREBASE_PROJECT_ID` | Yes | Your Firebase Project ID |
| `VITE_FIREBASE_STORAGE_BUCKET` | Yes | `<project-id>.firebasestorage.app` |
| `VITE_FIREBASE_MESSAGING_SENDER_ID` | Yes | Web app `messagingSenderId` |
| `VITE_FIREBASE_APP_ID` | Yes | Web app `appId` |
| `VITE_FIREBASE_MEASUREMENT_ID` | Optional | `G-XXXXXXXXXX` from Google Analytics (leave empty to disable Analytics) |
| `VITE_FIREBASE_DATABASE_ID` | Yes | Must match `FIREBASE_DATABASE_ID` (`(default)` or named DB ID) |
| `VITE_API_BASE_URL` | Prod (Hosting) | Leave `""` for local dev / same-origin Express; set to your Cloud Run proxy URL when deploying static frontend to Firebase Hosting |
| `VITE_GIPHY_API_KEY` | Optional | Web SDK key from [developers.giphy.com](https://developers.giphy.com/) for live GIF search |
| `VITE_FEEDBACK_FORM_URL` | Optional | Google Form URL used by the "Beta Feedback" button in the header, sidebar, and Contact page |

---

### Step 4: Deploy Firestore Security Rules
Before running the app against a fresh Firebase project, push `firestore.rules` to your Firestore database:

```bash
npx firebase login
npx firebase use <your-project-id>
npx firebase deploy --only firestore:rules
```

*(Note: If your Firestore database uses a named database ID rather than `(default)`, ensure `firebase.json` specifies `"database": "<your-database-id>"` under `"firestore"`.)*

---

### Step 5: Run Locally
```bash
npm run dev
```
Open `http://localhost:3000`. Express serves `/api/*` routes and mounts Vite middleware in development mode.

- **Lint & Type-Check**: `npm run lint`
- **Production Build**: `npm run build` (outputs static client to `dist/` and server bundle to `dist/server.cjs`)
- **Production Local Run**: `NODE_ENV=production npm run start`

---

## Production Deployment

Because **Firebase Hosting** only serves static files (`dist/`), deploy the Express Gemini proxy (`server.ts`) separately on **Google Cloud Run** (or any Node host) and point `VITE_API_BASE_URL` to it.

### Option A: Firebase Hosting (Frontend + Rules) + Cloud Run (Gemini Proxy)

#### 1. Deploy the Express Gemini Proxy to Cloud Run
First, store your Gemini API key in Google Secret Manager (recommended) or pass it securely as an env var:

```bash
gcloud config set project <your-project-id>

# One-time: create secret in Secret Manager
printf "%s" "YOUR_GEMINI_API_KEY" | gcloud secrets create GEMINI_API_KEY --data-file=-

# Deploy Express server.ts
gcloud run deploy campus-gemini-proxy \
  --source . \
  --region asia-southeast1 \
  --allow-unauthenticated \
  --port 3000 \
  --set-env-vars "NODE_ENV=production,FIREBASE_PROJECT_ID=<your-project-id>,FIREBASE_DATABASE_ID=<your-database-id>,ALLOWED_ORIGINS=https://<your-project-id>.web.app,https://<your-project-id>.firebaseapp.com" \
  --set-secrets "GEMINI_API_KEY=GEMINI_API_KEY:latest"
```

Copy the resulting Cloud Run URL (for example, `https://campus-gemini-proxy-xxxx.run.app`). Verify it responds:
```bash
curl https://campus-gemini-proxy-xxxx.run.app/api/health
```

#### 2. Build Static Frontend & Deploy to Firebase Hosting
Build with `VITE_API_BASE_URL` pointing to your Cloud Run proxy URL, then deploy Hosting and Firestore rules:

```bash
VITE_API_BASE_URL=https://campus-gemini-proxy-xxxx.run.app npm run build
npx firebase deploy --only hosting,firestore:rules
```

Your site will be live at `https://<your-project-id>.web.app`.

### Option B: Single Full-Stack Cloud Run Deployment
If you prefer hosting both the static frontend and `/api/generate-quiz` from the same Express server (leaving `VITE_API_BASE_URL=""`):

```bash
gcloud run deploy learning-campus \
  --source . \
  --region asia-southeast1 \
  --allow-unauthenticated \
  --port 3000 \
  --set-env-vars "NODE_ENV=production,FIREBASE_PROJECT_ID=<your-project-id>,FIREBASE_DATABASE_ID=<your-database-id>" \
  --set-secrets "GEMINI_API_KEY=GEMINI_API_KEY:latest"
```
Remember to add the resulting `.run.app` domain under **Firebase Console → Authentication → Settings → Authorized domains** so Google Sign-In popups work.

---

## Security & Architecture Notes
- **Authentication**: Firebase Auth (Google & Email/Password). Guest users browse in read-only mode.
- **No File Uploads**: All media (images, memes, GIFs, PDFs) are URL-embedded only; no Firebase Storage or Cloud Functions required.
- **AI Quiz Guardrails**: `/api/generate-quiz` requires a Firebase ID token verified via `firebase-admin`, enforces a 10-quizzes/day quota tracked in `users/{uid}/quizQuota/{dateKey}`, caps input length, and validates the JSON response shape. Users can also enter an optional personal Gemini key in **Settings** (stored only in browser `localStorage`) to bypass the server limit.
- **MVP Limitation (`TODO`)**: XP, coins, and level progression are currently updated client-side under owner-scoped Firestore rules. Post-MVP, move reward calculation into a trusted backend / Cloud Function.
