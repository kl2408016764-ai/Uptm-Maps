import { initializeApp } from "firebase/app";
// TAMBAH DUA IMPORT INI:
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyCtK5QMhVqDGDmxTTfEuWjcXEcQUmufQec",
  authDomain: "uptm-maps.firebaseapp.com",
  projectId: "uptm-maps",
  storageBucket: "uptm-maps.firebasestorage.app", // Pastikan ini betul ikut console
  messagingSenderId: "805097459593",
  appId: "1:805097459593:web:4e2eb860000f797b0e1b58"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// TAMBAH EXPORT INI (WAJIB):
export const auth = getAuth(app);
export const db = getFirestore(app);

export default app;