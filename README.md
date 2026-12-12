# trip-ish — global hotel metasearch & group trip planner

> *Every stay on Earth — compared across Google.com & top OTAs.*

**trip-ish** (`let's trip`) is a cross-platform multi-OTA & **Google.com / Google Hotels** metasearch and real-time collaborative group trip planning application built with **React + TypeScript + Tailwind CSS**, synced via **Cloud Firestore**, and packaged natively for **Android** using **Capacitor**.

---

## Features

- **Unlimited Worldwide Hotel Discovery + Google.com Integration:**
  - 16 curated stays across India & iconic global hubs PLUS real-time open-world hotel discovery via OpenStreetMap Nominatim for any city or hotel on Earth.
  - First-class **Google Hotels** (`google.com/travel/hotels`) and **Google.com Web Search** handoffs alongside **Booking.com**, **MakeMyTrip**, and **Agoda**.
- **Natural-Language Search:** Parse queries like `"hotels in Shimla for 3 nights in January"` or `"boutique stays in Tokyo for 5 nights"` via Gemini (`VITE_GEMINI_API_KEY`) or deterministic local NLP fallback with removable filter chips.
- **Multi-User Real-Time Room Sync:** Live collaborative rooms (`?trip=<room-code>`) powered by **Cloud Firestore** (`onSnapshot` + Firebase Anonymous Auth) with automatic `BroadcastChannel` + `localStorage` fallback.
- **INR (`₹`) & USD (`$`) Currency Switcher:** Instant 1-tap currency toggle across property cards, live deal breakdowns, shortlists, and itinerary badges.
- **Collaborative Shortlist & Itinerary Board:** Upvote stays (including live-discovered global hotels), share shortlists natively (`@capacitor/share` / Web Share API), assign hotels to trip dates, and post notes in the Group Discussion feed.
