import { getApp, getApps, initializeApp } from "firebase/app";
import { initializeFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyDME3k3YSVwXMGHvYeJKvX7RCudWzFkfok",
  authDomain: "real-estate-app-f5634.firebaseapp.com",
  projectId: "real-estate-app-f5634",
  storageBucket: "real-estate-app-f5634.firebasestorage.app",
  messagingSenderId: "158468426983",
  appId: "1:158468426983:web:6db900fb3c407a05162642",
};

const app = getApps().length ? getApp() : initializeApp(firebaseConfig);

export const db = initializeFirestore(app, {
  experimentalForceLongPolling: true,
});