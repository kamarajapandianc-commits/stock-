import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getAuth } from "firebase/auth";

const firebaseConfig = {
  apiKey: "AIzaSyDf9oCv3Q1u2eCEKsl55qMGfy23AYtMMiw",
  authDomain: "garlicorders-a3f35.firebaseapp.com",
  projectId: "garlicorders-a3f35",
  storageBucket: "garlicorders-a3f35.firebasestorage.app",
  messagingSenderId: "1070758822529",
  appId: "1:1070758822529:web:fad66d4b4a63271602c380"
};

const app = initializeApp(firebaseConfig);

export const db = getFirestore(app);
export const auth = getAuth(app);