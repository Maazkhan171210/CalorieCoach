import { initializeApp } from "firebase/app";
import { getAuth, signInWithRedirect, GoogleAuthProvider, getRedirectResult, signOut } from "firebase/auth";

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: `${import.meta.env.VITE_FIREBASE_PROJECT_ID}.firebaseapp.com`,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: `${import.meta.env.VITE_FIREBASE_PROJECT_ID}.firebasestorage.app`,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
};

// Only initialize Firebase if configuration is available
let app: any = null;
let auth: any = null;
let provider: GoogleAuthProvider | null = null;

if (firebaseConfig.apiKey && firebaseConfig.projectId && firebaseConfig.appId) {
  try {
    app = initializeApp(firebaseConfig);
    auth = getAuth(app);
    provider = new GoogleAuthProvider();
  } catch (error) {
    console.warn("Firebase initialization failed:", error);
  }
}

export const firebaseAuth = auth;

export function isFirebaseConfigured(): boolean {
  return !!auth && !!provider;
}

export function loginWithGoogle(): Promise<void> {
  if (!auth || !provider) {
    throw new Error("Firebase not configured. Please add your Firebase credentials to environment variables.");
  }
  return signInWithRedirect(auth, provider);
}

export async function handleRedirect(): Promise<any> {
  if (!auth) return null;
  
  try {
    const result = await getRedirectResult(auth);
    return result;
  } catch (error) {
    console.error("Firebase redirect error:", error);
    throw error;
  }
}

export function logoutFromFirebase(): Promise<void> {
  if (!auth) {
    return Promise.resolve();
  }
  return signOut(auth);
}
