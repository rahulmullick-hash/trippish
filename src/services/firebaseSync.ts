import { initializeApp, getApps, type FirebaseApp } from 'firebase/app';
import { getAuth, signInAnonymously, type Auth } from 'firebase/auth';
import {
  doc,
  getFirestore,
  onSnapshot,
  setDoc,
  type Firestore,
} from 'firebase/firestore';
import type { SharedTripState } from '../types/trip';

const firebaseConfig = {
  apiKey:
    (import.meta.env.VITE_FIREBASE_API_KEY as string | undefined) ||
    'AIzaSyAjyRM1Pvv31WardB7OErBkmqRB7sJAfV4',
  authDomain:
    (import.meta.env.VITE_FIREBASE_AUTH_DOMAIN as string | undefined) ||
    'trippish-lets-trip.firebaseapp.com',
  projectId:
    (import.meta.env.VITE_FIREBASE_PROJECT_ID as string | undefined) ||
    'trippish-lets-trip',
  storageBucket:
    (import.meta.env.VITE_FIREBASE_STORAGE_BUCKET as string | undefined) ||
    'trippish-lets-trip.firebasestorage.app',
  messagingSenderId:
    (import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID as string | undefined) ||
    '363450289474',
  appId:
    (import.meta.env.VITE_FIREBASE_APP_ID as string | undefined) ||
    '1:363450289474:web:400f41bf0011acfe8a8cdb',
};

const databaseId = (import.meta.env.VITE_FIREBASE_DATABASE_ID as string | undefined)?.trim();

export const isFirebaseConfigured = Boolean(
  firebaseConfig.apiKey && firebaseConfig.projectId && firebaseConfig.appId
);

let cachedApp: FirebaseApp | null = null;
let cachedDb: Firestore | null = null;
let cachedAuth: Auth | null = null;

function getFirebaseServices(): { db: Firestore; auth: Auth } | null {
  if (!isFirebaseConfigured) return null;

  if (!cachedApp) {
    cachedApp = getApps().length > 0 ? getApps()[0] : initializeApp(firebaseConfig);
    cachedDb = databaseId ? getFirestore(cachedApp, databaseId) : getFirestore(cachedApp);
    cachedAuth = getAuth(cachedApp);
  }

  if (!cachedDb || !cachedAuth) return null;
  return { db: cachedDb, auth: cachedAuth };
}

export function sanitizeRoomId(raw: string): string {
  const cleaned = raw.trim().replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 32);
  return cleaned.length >= 3 ? cleaned.toLowerCase() : 'trip-dec26';
}

export function getInitialRoomId(): string {
  if (typeof window === 'undefined') return 'trip-dec26';
  const params = new URLSearchParams(window.location.search);
  const fromUrl = params.get('trip');
  if (fromUrl) {
    const valid = sanitizeRoomId(fromUrl);
    try {
      localStorage.setItem('trippish_v1_room_id', valid);
    } catch {
      // ignore storage errors
    }
    return valid;
  }
  try {
    const saved = localStorage.getItem('trippish_v1_room_id');
    if (saved) return sanitizeRoomId(saved);
  } catch {
    // ignore
  }
  return 'trip-dec26';
}

export function updateUrlWithRoomId(roomId: string): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem('trippish_v1_room_id', roomId);
    const url = new URL(window.location.href);
    url.searchParams.set('trip', roomId);
    window.history.replaceState({}, '', url.toString());
  } catch {
    // ignore history errors in sandboxed webviews
  }
}

async function ensureAuthenticatedUid(auth: Auth): Promise<string> {
  if (auth.currentUser) {
    return auth.currentUser.uid;
  }
  const cred = await signInAnonymously(auth);
  return cred.user.uid;
}

/**
 * Subscribes to real-time updates for a collaborative trip room.
 * - Uses Cloud Firestore `onSnapshot` when `VITE_FIREBASE_*` env vars are configured.
 * - Falls back seamlessly to `BroadcastChannel` + `storage` events for local multi-tab real-time sync.
 */
export function subscribeToTripRoom(
  roomId: string,
  onRemoteState: (state: SharedTripState) => void,
  onStatusChange: (status: 'firebase-live' | 'local-live' | 'connecting') => void
): () => void {
  const safeRoom = sanitizeRoomId(roomId);
  const services = getFirebaseServices();

  if (services) {
    onStatusChange('connecting');
    let unsubSnapshot: (() => void) | null = null;
    let cancelled = false;

    void ensureAuthenticatedUid(services.auth)
      .then(() => {
        if (cancelled) return;
        const roomRef = doc(services.db, 'trips', safeRoom);
        unsubSnapshot = onSnapshot(
          roomRef,
          (snap) => {
            onStatusChange('firebase-live');
            if (snap.exists()) {
              const data = snap.data() as SharedTripState;
              onRemoteState(data);
            }
          },
          () => {
            onStatusChange('local-live');
          }
        );
      })
      .catch(() => {
        if (!cancelled) onStatusChange('local-live');
      });

    return () => {
      cancelled = true;
      if (unsubSnapshot) unsubSnapshot();
    };
  }

  // Local multi-tab real-time fallback via BroadcastChannel + storage events
  onStatusChange('local-live');
  const channelName = `trippish_room_${safeRoom}`;
  const storageKey = `trippish_room_state_${safeRoom}`;
  const channel = typeof BroadcastChannel !== 'undefined' ? new BroadcastChannel(channelName) : null;

  try {
    const existing = localStorage.getItem(storageKey);
    if (existing) {
      onRemoteState(JSON.parse(existing) as SharedTripState);
    }
  } catch {
    // ignore
  }

  const handleMessage = (event: MessageEvent<SharedTripState>) => {
    if (event.data && typeof event.data.updatedAt === 'number') {
      onRemoteState(event.data);
    }
  };

  const handleStorage = (event: StorageEvent) => {
    if (event.key === storageKey && event.newValue) {
      try {
        onRemoteState(JSON.parse(event.newValue) as SharedTripState);
      } catch {
        // ignore
      }
    }
  };

  channel?.addEventListener('message', handleMessage);
  window.addEventListener('storage', handleStorage);

  return () => {
    channel?.removeEventListener('message', handleMessage);
    channel?.close();
    window.removeEventListener('storage', handleStorage);
  };
}

export async function publishTripRoomState(
  roomId: string,
  payload: Omit<SharedTripState, 'updatedAt' | 'updatedBy'>
): Promise<void> {
  const safeRoom = sanitizeRoomId(roomId);
  const services = getFirebaseServices();
  const storageKey = `trippish_room_state_${safeRoom}`;

  if (services) {
    try {
      const uid = await ensureAuthenticatedUid(services.auth);
      const stateToSave: SharedTripState = {
        ...payload,
        updatedAt: Date.now(),
        updatedBy: uid,
      };
      await setDoc(doc(services.db, 'trips', safeRoom), stateToSave);
      return;
    } catch {
      // Fall through to local broadcast if offline or rule mismatch
    }
  }

  const localState: SharedTripState = {
    ...payload,
    updatedAt: Date.now(),
    updatedBy: 'local-client',
  };

  try {
    localStorage.setItem(storageKey, JSON.stringify(localState));
  } catch {
    // ignore
  }

  if (typeof BroadcastChannel !== 'undefined') {
    const channel = new BroadcastChannel(`trippish_room_${safeRoom}`);
    channel.postMessage(localState);
    channel.close();
  }
}
