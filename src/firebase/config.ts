import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

// Your web app's Firebase configuration
// Get this from Firebase Console > Project Settings > Your apps > Web app
const firebaseConfig = {
    apiKey: "AIzaSyDk0IPlmbuhtpMQM8Bm1bFn1FQZTpTkef4",
    authDomain: "campus-connect-pranay.firebaseapp.com",
    projectId: "campus-connect-pranay",
    storageBucket: "campus-connect-pranay.firebasestorage.app",
    messagingSenderId: "677289727456",
    appId: "1:677289727456:web:862e41d23b156c1879c785"


};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Firebase Authentication and get a reference to the service
export const auth = getAuth(app);

// Initialize Cloud Firestore and get a reference to the service
export const db = getFirestore(app);

export default app;