import { initializeApp } from 'firebase/app';
import {
  getAuth,
  setPersistence,
  browserLocalPersistence,
  GoogleAuthProvider,
} from 'firebase/auth';
import {
  initializeFirestore,
  getFirestore,
  enableNetwork,
  doc,
  getDocFromServer,
  type Firestore,
} from 'firebase/firestore';
import firebaseConfig from '../firebase-applet-config.json';

export const app = initializeApp(firebaseConfig);

function createFirestoreInstance(): Firestore {
  const isBrowser = typeof window !== 'undefined';
  try {
    return initializeFirestore(
      app,
      {
        ...(isBrowser
          ? {
              experimentalAutoDetectLongPolling: true,
              experimentalLongPollingOptions: {
                timeoutSeconds: 8,
              },
            }
          : {}),
        ignoreUndefinedProperties: true,
      },
      firebaseConfig.firestoreDatabaseId
    );
  } catch {
    return getFirestore(app, firebaseConfig.firestoreDatabaseId);
  }
}

export const db = createFirestoreInstance();
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();

// Keep user permanently signed in across browser reloads and restarts
setPersistence(auth, browserLocalPersistence).catch((err) => {
  console.warn('[Firebase Auth Persistence Warning]:', err);
});

let connectionRetryTimer: ReturnType<typeof setTimeout> | null = null;
let connectionCheckResolved = false;
let isConnectionCheckInFlight = false;
const connectionWaiters: Array<() => void> = [];

function markConnectionCheckSettled(): void {
  if (connectionCheckResolved) return;
  connectionCheckResolved = true;
  while (connectionWaiters.length > 0) {
    connectionWaiters.shift()?.();
  }
}

function waitForAuthReadyWithCap(maxWaitMs = 2000): Promise<void> {
  if (typeof window === 'undefined' || typeof auth.authStateReady !== 'function') {
    return Promise.resolve();
  }
  return new Promise((resolve) => {
    let settled = false;
    const done = () => {
      if (settled) return;
      settled = true;
      window.clearTimeout(timer);
      resolve();
    };
    const timer = window.setTimeout(done, maxWaitMs);
    auth.authStateReady().then(done, done);
  });
}

export function waitForInitialFirestoreCheck(maxWaitMs = 12000): Promise<void> {
  if (connectionCheckResolved || typeof window === 'undefined') {
    return Promise.resolve();
  }
  return new Promise((resolve) => {
    const done = () => {
      window.clearTimeout(timer);
      resolve();
    };
    const timer = window.setTimeout(done, maxWaitMs);
    connectionWaiters.push(done);
  });
}

async function testConnection(attempt = 0): Promise<void> {
  if (isConnectionCheckInFlight) return;
  if (typeof navigator !== 'undefined' && navigator.onLine === false) {
    markConnectionCheckSettled();
    return;
  }
  isConnectionCheckInFlight = true;
  try {
    // Wait briefly for persisted Auth credentials so Firestore does not open
    // an unauthenticated Listen stream only to immediately tear it down on credential change.
    if (attempt === 0) {
      await waitForAuthReadyWithCap(1200);
    }
    await getDocFromServer(doc(db, 'test', 'connection'));
    markConnectionCheckSettled();
  } catch (error) {
    const code =
      error && typeof error === 'object' && 'code' in error
        ? String((error as { code?: unknown }).code || '')
        : '';
    // A permission-denied response confirms the Firestore backend is reachable and rules are active
    if (code === 'permission-denied') {
      markConnectionCheckSettled();
      return;
    }

    const message = error instanceof Error ? error.message : String(error);
    const isOfflineError =
      code === 'unavailable' ||
      message.includes('the client is offline') ||
      message.includes('Could not reach Cloud Firestore backend');

    if (
      isOfflineError &&
      (typeof navigator === 'undefined' || navigator.onLine !== false)
    ) {
      if (attempt < 1) {
        if (connectionRetryTimer) {
          clearTimeout(connectionRetryTimer);
        }
        connectionRetryTimer = setTimeout(() => {
          connectionRetryTimer = null;
          void testConnection(attempt + 1);
        }, 3000);
        return;
      }
      console.error('Please check your Firebase configuration.');
    }
    markConnectionCheckSettled();
  } finally {
    isConnectionCheckInFlight = false;
  }
}

if (typeof window !== 'undefined') {
  const scheduleConnectionCheck = () => {
    const startCheck = () => {
      void testConnection(0);
    };
    const runWhenIdle = () => {
      const idle = (
        window as Window & {
          requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
        }
      ).requestIdleCallback;
      if (typeof idle === 'function') {
        idle(startCheck, { timeout: 2500 });
      } else {
        setTimeout(startCheck, 600);
      }
    };
    setTimeout(runWhenIdle, 1000);
  };

  if (document.readyState === 'complete') {
    scheduleConnectionCheck();
  } else {
    window.addEventListener('load', scheduleConnectionCheck, { once: true });
  }

  window.addEventListener('online', () => {
    if (!connectionCheckResolved || isConnectionCheckInFlight) return;
    void enableNetwork(db).then(() => testConnection(0)).catch(() => {});
  });
}

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId: string | undefined;
    email: string | null | undefined;
    emailVerified: boolean | undefined;
    isAnonymous: boolean | undefined;
    tenantId: string | null | undefined;
    providerInfo: {
      providerId: string;
      displayName: string | null;
      email: string | null;
      photoUrl: string | null;
    }[];
  };
}

type FirestoreErrorReporter = (info: FirestoreErrorInfo) => void;
let firestoreErrorReporter: FirestoreErrorReporter | null = null;

export function registerFirestoreErrorReporter(reporter: FirestoreErrorReporter): void {
  firestoreErrorReporter = reporter;
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData.map((provider) => ({
          providerId: provider.providerId,
          displayName: provider.displayName,
          email: provider.email,
          photoUrl: provider.photoURL,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  if (firestoreErrorReporter && !(path && path.startsWith('errorLogs'))) {
    try {
      firestoreErrorReporter(errInfo);
    } catch {
      // Never block throwing the structured Firestore error
    }
  }
  throw new Error(JSON.stringify(errInfo));
}
