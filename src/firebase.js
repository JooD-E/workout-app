import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getAuth, GoogleAuthProvider } from "firebase/auth";

const firebaseConfig = {
  apiKey: "AIzaSyDcG7EO-zRoUgaK_Hjf5CclqjH9Kkc17zE",
  authDomain: "workout-app-3cc38.firebaseapp.com",
  projectId: "workout-app-3cc38",
  storageBucket: "workout-app-3cc38.firebasestorage.app",
  messagingSenderId: "853736357575",
  appId: "1:853736357575:web:0b4e1f8f84bccad27808e2"
};

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();