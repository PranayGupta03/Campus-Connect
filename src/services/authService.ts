import {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signInWithPopup,
  GoogleAuthProvider,
  signOut,
  AuthError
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
  role: 'student' | 'faculty' | 'admin';
  course?: string;
  department?: string;
  year?: number;
}

// Helper function to parse Firebase auth errors
const parseAuthError = (error: any): string => {
  if (error.code) {
    switch (error.code) {
      case 'auth/email-already-in-use':
        return 'This email is already registered. Please sign in instead.';
      case 'auth/weak-password':
        return 'Password should be at least 6 characters.';
      case 'auth/invalid-email':
        return 'Invalid email address.';
      case 'auth/user-not-found':
        return 'No account found with this email.';
      case 'auth/wrong-password':
        return 'Incorrect password.';
      case 'auth/too-many-requests':
        return 'Too many failed attempts. Please try again later.';
      case 'auth/network-request-failed':
        return 'Network error. Please check your connection.';
      case 'auth/popup-closed-by-user':
        return 'Sign-in popup was closed. Please try again.';
      default:
        return error.message || 'An error occurred. Please try again.';
    }
  }
  return error.message || 'An error occurred. Please try again.';
};

export const authService = {
  signup: async (data: SignupData): Promise<{ user: User; token: string }> => {
    try {
      if (data.password !== data.confirmPassword) {
        throw new Error('Passwords do not match');
      }

      if (!data.email || !data.password || !data.name) {
        throw new Error('Missing required fields');
      }

      if (data.password.length < 6) {
        throw new Error('Password must be at least 6 characters');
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
        avatar: `https://i.pravatar.cc/150?img=${Math.floor(Math.random() * 70) + 1}`,
        bio: '',
        createdAt: new Date().toISOString().split('T')[0],
        updatedAt: new Date().toISOString().split('T')[0]
      };

      // Remove undefined values for Firestore
      const sanitizedUser = Object.fromEntries(
        Object.entries(mockUser).filter(([_, value]) => value !== undefined)
      );

      // Save user data to Firestore
      await setDoc(doc(db, 'users', userCredential.user.uid), sanitizedUser);

      const token = await userCredential.user.getIdToken();
      localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(mockUser));

      return { user: mockUser, token };
    } catch (error: any) {
      console.error('Signup error:', error);
      throw new Error(parseAuthError(error));
    }
  },

  login: async (credentials: LoginCredentials): Promise<{ user: User; token: string }> => {
    try {
      // Sign in with Firebase
      const userCredential = await signInWithEmailAndPassword(
        auth,
        credentials.email,
        credentials.password
      );

      // Get user data from Firestore
      const userDoc = await getDoc(doc(db, 'users', userCredential.user.uid));

      if (!userDoc.exists()) {
        throw new Error('User data not found. Please sign up first.');
      }

      const mockUser = userDoc.data() as User;
      const token = await userCredential.user.getIdToken();

      localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(mockUser));

      return { user: mockUser, token };
    } catch (error: any) {
      console.error('Login error:', error);
      throw new Error(parseAuthError(error));
    }
  },

  googleLogin: async (): Promise<{ user: User; token: string; isNewUser: boolean }> => {
    try {
      const provider = new GoogleAuthProvider();
      provider.setCustomParameters({
        prompt: 'select_account'
      });

      // Sign in with Google popup
      const result = await signInWithPopup(auth, provider);

      // Check if user exists in Firestore
      const userDoc = await getDoc(doc(db, 'users', result.user.uid));

      let mockUser: User;
      let isNewUser = false;

      if (userDoc.exists()) {
        // Existing user
        mockUser = userDoc.data() as User;
      } else {
        // New user - create minimal profile (will need to complete later)
        isNewUser = true;
        mockUser = {
          id: result.user.uid,
          name: result.user.displayName || 'User',
          email: result.user.email || '',
          role: 'student', // Default role, will be updated
          avatar: result.user.photoURL || `https://i.pravatar.cc/150?img=${Math.floor(Math.random() * 70) + 1}`,
          bio: '',
          createdAt: new Date().toISOString().split('T')[0],
          updatedAt: new Date().toISOString().split('T')[0]
        };

        // Save minimal profile to Firestore
        await setDoc(doc(db, 'users', result.user.uid), mockUser);
      }

      const token = await result.user.getIdToken();
      localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(mockUser));

      return { user: mockUser, token, isNewUser };
    } catch (error: any) {
      console.error('Google login error:', error);
      throw new Error(parseAuthError(error));
    }
  },

  completeProfile: async (userId: string, profileData: {
    role: 'student' | 'faculty' | 'admin';
    course?: string;
    department?: string;
    year?: number;
  }): Promise<User> => {
    try {
      const userDoc = await getDoc(doc(db, 'users', userId));

      if (!userDoc.exists()) {
        throw new Error('User not found');
      }

      const currentUser = userDoc.data() as User;
      const updatedUser: User = {
        ...currentUser,
        role: profileData.role,
        course: profileData.course,
        department: profileData.department,
        year: profileData.year,
        updatedAt: new Date().toISOString().split('T')[0]
      };

      // Remove undefined values
      const sanitizedUser = Object.fromEntries(
        Object.entries(updatedUser).filter(([_, value]) => value !== undefined)
      );

      await setDoc(doc(db, 'users', userId), sanitizedUser);
      localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(updatedUser));

      return updatedUser;
    } catch (error: any) {
      console.error('Complete profile error:', error);
      throw new Error('Failed to update profile. Please try again.');
    }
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