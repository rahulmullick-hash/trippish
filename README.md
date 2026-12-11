# trippish — let's trip

> *Let's trip, more or less — group stays without the chaos.*

**trippish** (`let's trip`) is a cross-platform multi-OTA hotel metasearch and collaborative group trip planning application built with **React + TypeScript + Tailwind CSS** and packaged natively for **Android** using **Capacitor**.

---

## Features

- **Natural-Language Hotel Search:** Parse queries like `"bliss in krabi for 3 nights in December"` via Gemini (`VITE_GEMINI_API_KEY`) with a deterministic local NLP fallback and removable filter chips.
- **Multi-OTA Comparison & Reliable Deep-Linking:** Compare rates, perks, and cancellation terms across **Booking.com**, **MakeMyTrip**, and **Agoda** with popup-safe synchronous `<a>` handoff on web and native Chrome Custom Tabs (`@capacitor/browser`) on Android.
- **Multi-User Real-Time Room Sync:** Live collaborative rooms (`?trip=<room-code>`) powered by **Cloud Firestore** (`onSnapshot` + Firebase Anonymous Auth) with automatic `BroadcastChannel` + `localStorage` fallback.
- **INR (`₹`) & USD (`$`) Currency Switcher:** Instant 1-tap currency toggle across property cards, live deal breakdowns, shortlists, and itinerary badges.
- **Collaborative Shortlist & Itinerary Board:** Upvote stays for group consensus, share shortlists natively (`@capacitor/share` / Web Share API), assign hotels to trip dates, and post notes in the Group Discussion feed.

---

## Tech Stack

- **Web:** React 19, Vite, TypeScript, Tailwind CSS, `lucide-react`
- **Sync & Hosting:** Firebase Modular Web SDK (`firebase/firestore`, `firebase/auth`), Firebase Hosting, hardened `firestore.rules`
- **Android:** Capacitor v8 (`@capacitor/core`, `@capacitor/android`, `@capacitor/browser`, `@capacitor/share`, `@capacitor/app`)

---

## Getting Started

```bash
npm install
cp .env.example .env   # Optional: add VITE_GEMINI_API_KEY and VITE_FIREBASE_* keys
npm run dev
```

### Production Web Build & Firebase Deploy

```bash
npm run build
npx firebase-tools deploy --non-interactive
```

### Native Android Sync & Debug APK Build

```bash
npm run build
npx cap sync android
cd android && ./gradlew assembleDebug
# Output: android/app/build/outputs/apk/debug/app-debug.apk
```
