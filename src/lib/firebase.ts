
import { initializeApp, getApps, getApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';

const firebaseConfig = {
  projectId: "studio-7835864532-6521f",
  appId: "1:486948526768:web:e0ff8c9d3cefaa842f3975",
  storageBucket: "studio-7835864532-6521f.firebasestorage.app",
  apiKey: "AIzaSyDWlwmwGdqMb_8YgKPBP7vzzaKT3qbOTVw",
  authDomain: "studio-7835864532-6521f.firebaseapp.com",
  measurementId: "",
  messagingSenderId: "486948526768",
};

// Initialize Firebase
const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();
const auth = getAuth(app);

export { app, auth };
