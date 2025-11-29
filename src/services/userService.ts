import {
  collection,
  query,
  where,
  getDocs,
  addDoc,
  updateDoc,
  deleteDoc,
  doc,
  serverTimestamp,
  getDoc
} from 'firebase/firestore';
import { db } from '../firebase/config';
import { User, Connection, UserRole } from '../types';

export const userService = {
  // Get all users (optionally filtered by role)
  getAllUsers: async (role?: UserRole): Promise<User[]> => {
    try {
      const usersRef = collection(db, 'users');
      const q = role
        ? query(usersRef, where('role', '==', role))
        : query(usersRef);

      const snapshot = await getDocs(q);
      return snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      } as User));
    } catch (error) {
      console.error('Error fetching users:', error);
      throw error;
    }
  },

  // Get connections for a specific user
  getUserConnections: async (userId: string): Promise<Connection[]> => {
    try {
      const connectionsRef = collection(db, 'connections');
      // Query where the user is either the requester or the recipient
      const q1 = query(connectionsRef, where('userId', '==', userId));
      const q2 = query(connectionsRef, where('connectedUserId', '==', userId));

      const [snapshot1, snapshot2] = await Promise.all([getDocs(q1), getDocs(q2)]);

      const connections1 = snapshot1.docs.map(doc => ({ id: doc.id, ...doc.data() } as Connection));
      const connections2 = snapshot2.docs.map(doc => ({ id: doc.id, ...doc.data() } as Connection));

      return [...connections1, ...connections2];
    } catch (error) {
      console.error('Error fetching connections:', error);
      throw error;
    }
  },

  // Send a connection request
  sendConnectionRequest: async (currentUserId: string, targetUserId: string, targetUserName: string, targetUserRole: UserRole, targetUserAvatar?: string): Promise<string> => {
    try {
      // Check if connection already exists
      const connectionsRef = collection(db, 'connections');
      const q = query(
        connectionsRef,
        where('userId', '==', currentUserId),
        where('connectedUserId', '==', targetUserId)
      );
      const existing = await getDocs(q);

      if (!existing.empty) {
        throw new Error('Connection request already sent');
      }

      // Get current user details for the connection record
      const currentUserDoc = await getDoc(doc(db, 'users', currentUserId));
      if (!currentUserDoc.exists()) throw new Error('Current user not found');
      const currentUserData = currentUserDoc.data() as User;

      const newConnection = {
        userId: currentUserId,
        connectedUserId: targetUserId,
        connectedUserName: targetUserName,
        connectedUserAvatar: targetUserAvatar || '',
        connectedUserRole: targetUserRole,
        // Store requester details so the recipient knows who sent it
        requesterName: currentUserData.name,
        requesterAvatar: currentUserData.avatar || '',
        requesterRole: currentUserData.role,
        status: 'pending',
        createdAt: new Date().toISOString()
      };

      const docRef = await addDoc(connectionsRef, newConnection);
      return docRef.id;
    } catch (error) {
      console.error('Error sending connection request:', error);
      throw error;
    }
  },

  // Accept a connection request
  acceptConnectionRequest: async (connectionId: string): Promise<void> => {
    try {
      const connectionRef = doc(db, 'connections', connectionId);
      await updateDoc(connectionRef, {
        status: 'connected',
        updatedAt: new Date().toISOString()
      });
    } catch (error) {
      console.error('Error accepting connection:', error);
      throw error;
    }
  },

  // Reject or remove a connection
  removeConnection: async (connectionId: string): Promise<void> => {
    try {
      await deleteDoc(doc(db, 'connections', connectionId));
    } catch (error) {
      console.error('Error removing connection:', error);
      throw error;
    }
  },

  // Delete a user (Admin only)
  deleteUser: async (userId: string): Promise<void> => {
    try {
      await deleteDoc(doc(db, 'users', userId));
    } catch (error) {
      console.error('Error deleting user:', error);
      throw error;
    }
  }
};
