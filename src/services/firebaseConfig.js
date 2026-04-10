import { initializeApp, getApps, getApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
// We will also add auth later, but for now we initialize it
import { getAuth } from "firebase/auth";
import { getStorage } from "firebase/storage";

const firebaseConfig = {
  apiKey: process.env.REACT_APP_FIREBASE_API_KEY,
  authDomain: process.env.REACT_APP_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.REACT_APP_FIREBASE_PROJECT_ID,
  storageBucket: process.env.REACT_APP_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.REACT_APP_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.REACT_APP_FIREBASE_APP_ID,
  measurementId: process.env.REACT_APP_FIREBASE_MEASUREMENT_ID,
};

// Defensive check: Many users forget to restart their dev server after adding .env
if (process.env.NODE_ENV === "development" && !firebaseConfig.apiKey) {
  console.error(
    `Firebase API Key is missing! 
    1. Ensure your .env file is in the root directory.
    2. Check that variable names start with REACT_APP_ (e.g., REACT_APP_FIREBASE_API_KEY).
    3. RESTART YOUR DEV SERVER (Ctrl+C and npm start).`
  );
}

const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();
export const db = getFirestore(app);
export const auth = getAuth(app);
export const storage = getStorage(app);
