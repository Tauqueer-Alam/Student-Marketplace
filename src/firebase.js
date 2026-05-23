import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";

const firebaseConfig = {
  apiKey: "AIzaSyCtJzS_h9EK2t1lJ6eStTHqpxAJHe-V53k",
  authDomain: "student-marketplace-6b3ba.firebaseapp.com",
  projectId: "student-marketplace-6b3ba",
  storageBucket: "student-marketplace-6b3ba.firebasestorage.app",
  messagingSenderId: "36227695802",
  appId: "1:36227695802:web:4b65abcc2a4f10e9f76e83",
  measurementId: "G-VCMS03ZCST"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
export const storage = getStorage(app);
