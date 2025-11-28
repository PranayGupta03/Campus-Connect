import {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signInWithPopup,
  GoogleAuthProvider,
  signOut
} from 'firebase/auth';
import { auth, db } from '../firebase/config';
import { doc, setDoc, getDoc } from 'firebase/firestore';
import { User } from '../types';

const USER_STORAGE_KEY = 'cc_user';

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface SignupData extends LoginCredentials {
  name: string;
  confirmPassword: string;
  role: 'student' | 'faculty';
  course?: string;
  department?: string;
  year?: number;
}

export const authService = {
  signup: async (data: SignupData): Promise<{ user: User; token: string }> => {
    if (data.password !== data.confirmPassword) {
      throw new Error('Passwords do not match');
    }

    if (!data.email || !data.password || !data.name) {
      throw new Error('Missing required fields');
    }

    // Create user in Firebase Auth
    const userCredential = await createUserWithEmailAndPassword(
      auth,
      data.email,
      data.password
    );

    const mockUser: User = {
      id: userCredential.user.uid,
      name: data.name,
      email: data.email,
      role: data.role,
      course: data.course,
      department: data.department,
      year: data.year,
      avatar: `https://i.pravatar.cc/150?img=${Math.floor(Math.random() * 100)}`,
      bio: '',
      createdAt: new Date().toISOString().split('T')[0],
      updatedAt: new Date().toISOString().split('T')[0]
    };

    // Save user data to Firestore
    await setDoc(doc(db, 'users', userCredential.user.uid), mockUser);

    const token = await userCredential.user.getIdToken();
    localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(mockUser));

    return { user: mockUser, token };
  },

  login: async (credentials: LoginCredentials): Promise<{ user: User; token: string }> => {
    // Sign in with Firebase
    const userCredential = await signInWithEmailAndPassword(
      auth,
      credentials.email,
      credentials.password
    );

    // Get user data from Firestore
    const userDoc = await getDoc(doc(db, 'users', userCredential.user.uid));

    if (!userDoc.exists()) {
      throw new Error('User data not found');
    }

    const mockUser = userDoc.data() as User;
    const token = await userCredential.user.getIdToken();

    localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(mockUser));

    return { user: mockUser, token };
  },

  googleLogin: async (): Promise<{ user: User; token: string }> => {
    const provider = new GoogleAuthProvider();

    // Sign in with Google popup
    const result = await signInWithPopup(auth, provider);

    // Check if user exists in Firestore
    const userDoc = await getDoc(doc(db, 'users', result.user.uid));

    let mockUser: User;

    if (userDoc.exists()) {
      // Existing user
      mockUser = userDoc.data() as User;
    } else {
      // New user - create profile
      mockUser = {
        id: result.user.uid,
        name: result.user.displayName || 'User',
        email: result.user.email || '',
        role: 'student',
        avatar: result.user.photoURL || `https://i.pravatar.cc/150?img=${Math.floor(Math.random() * 100)}`,
        bio: '',
        createdAt: new Date().toISOString().split('T')[0],
        updatedAt: new Date().toISOString().split('T')[0]
      };

      // Save to Firestore
      await setDoc(doc(db, 'users', result.user.uid), mockUser);
    }

    const token = await result.user.getIdToken();
    localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(mockUser));

    return { user: mockUser, token };
  },

  logout: async (): Promise<void> => {
    await signOut(auth);
    localStorage.removeItem(USER_STORAGE_KEY);
  },

  getCurrentUser: (): User | null => {
    const user = localStorage.getItem(USER_STORAGE_KEY);
    return user ? JSON.parse(user) : null;
  },

  getToken: async (): Promise<string | null> => {
    return auth.currentUser ? await auth.currentUser.getIdToken() : null;
  },

  isAuthenticated: (): boolean => {
    return !!auth.currentUser;
  }
};