// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAnalytics } from "firebase/analytics";
import { getFirestore } from "firebase/firestore"; // ✅ Firestore
import { getAuth } from "firebase/auth"

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyBkXfQAhEO7T5ofe6dR2cpFiRd4yLtUKhs",
  authDomain: "appcourier-c5197.firebaseapp.com",
  projectId: "appcourier-c5197",
  storageBucket: "appcourier-c5197.firebasestorage.app",
  messagingSenderId: "477964663229",
  appId: "1:477964663229:web:b3df4f9cf135c57ca6fad4",
  measurementId: "G-JL92WHE6VN"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const analytics = getAnalytics(app);
export const auth = getAuth(app)

// ✅ Initialize Firestore
const db = getFirestore(app);

// ✅ Export db
export { db };
