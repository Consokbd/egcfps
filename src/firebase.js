// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAnalytics } from "firebase/analytics";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyAf9tJpHhyFdAI5fBeZC3K4Zxe7idB9QbY",
  authDomain: "egcfps-f5845.firebaseapp.com",
  projectId: "egcfps-f5845",
  storageBucket: "egcfps-f5845.firebasestorage.app",
  messagingSenderId: "200108128563",
  appId: "1:200108128563:web:c56242362dbdc4c2e02646",
  measurementId: "G-D7XMWY9T0Q"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const analytics = getAnalytics(app);