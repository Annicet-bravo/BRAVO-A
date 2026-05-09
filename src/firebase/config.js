import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";
import { getAnalytics, isSupported } from "firebase/analytics";

const firebaseConfig = {
  apiKey: "AIzaSyDQ3mRSY3i274F44FasNI5B8gT0_2f0mZs",
  authDomain: "personnel-944d9.firebaseapp.com",
  projectId: "personnel-944d9",
  storageBucket: "personnel-944d9.firebasestorage.app",
  messagingSenderId: "782485186307",
  appId: "1:782485186307:web:c21e3f89f452ccffb52b36",
  measurementId: "G-9XBTQ8TB9P",
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app);
export const storage = getStorage(app);

// Analytics only initializes in environments that support it (browser with cookies)
export const analytics = isSupported().then((yes) => yes ? getAnalytics(app) : null);

export default app;
