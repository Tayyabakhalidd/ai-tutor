import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getAuth, GoogleAuthProvider } from "firebase/auth";

const firebaseConfig = {
  apiKey: "AIzaSyCjz5GCo5-rtd3nne3EX98dkg-ADRf_kRg",
  authDomain: "ai-tutor-48b45.firebaseapp.com",
  projectId: "ai-tutor-48b45",
  storageBucket: "ai-tutor-48b45.firebasestorage.app",
  messagingSenderId: "364896113912",
  appId: "1:364896113912:web:21a726dcdd62b238c7970d"
};

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();