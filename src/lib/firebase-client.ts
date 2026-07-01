import { getApp, getApps, initializeApp, type FirebaseApp } from "firebase/app";
import { getAuth, GoogleAuthProvider, type Auth } from "firebase/auth";

let app: FirebaseApp | null = null;
let auth: Auth | null = null;
let provider: GoogleAuthProvider | null = null;

function getFirebaseConfig() {
  const firebaseConfig = {
    apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
    authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
    projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
    storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
    messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
    appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID
  };

  return firebaseConfig;
}

export function getFirebaseClientConfigError() {
  const firebaseConfig = getFirebaseConfig();
  if (!firebaseConfig.apiKey || !firebaseConfig.projectId) {
    return "Firebase Client 환경변수가 설정되지 않았습니다.";
  }
  return null;
}

function getFirebaseApp() {
  if (app) return app;

  const firebaseConfig = getFirebaseConfig();
  if (!firebaseConfig.apiKey || !firebaseConfig.projectId) {
    throw new Error("Firebase Client 환경변수가 설정되지 않았습니다.");
  }

  app = getApps().length ? getApp() : initializeApp(firebaseConfig);
  return app;
}

export function getFirebaseAuth() {
  if (!auth) {
    auth = getAuth(getFirebaseApp());
  }
  return auth;
}

export function getGoogleProvider() {
  if (!provider) {
    provider = new GoogleAuthProvider();
    provider.setCustomParameters({ prompt: "select_account" });
  }
  return provider;
}
