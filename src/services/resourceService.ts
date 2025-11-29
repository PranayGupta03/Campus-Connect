import {
    collection,
    query,
    where,
    getDocs,
    addDoc,
    updateDoc,
    doc,
    writeBatch
} from 'firebase/firestore';
import { db } from '../firebase/config';
import { Resource, Booking } from '../types';

export const resourceService = {
    // Get all resources
    getAllResources: async (): Promise<Resource[]> => {
        try {
            const resourcesRef = collection(db, 'resources');
            const snapshot = await getDocs(resourcesRef);
            return snapshot.docs.map(doc => ({
                id: doc.id,
                ...doc.data()
            } as Resource));
        } catch (error) {
            console.error('Error fetching resources:', error);
            throw error;
        }
    },

    // Get bookings for a specific user
    getBookingsByUser: async (userId: string): Promise<Booking[]> => {
        try {
            const bookingsRef = collection(db, 'bookings');
            const q = query(bookingsRef, where('userId', '==', userId));
            const snapshot = await getDocs(q);
            return snapshot.docs.map(doc => ({
                id: doc.id,
                ...doc.data()
            } as Booking));
        } catch (error) {
            console.error('Error fetching user bookings:', error);
            throw error;
        }
    },

    // Get all bookings (for admin)
    getAllBookings: async (): Promise<Booking[]> => {
        try {
            const bookingsRef = collection(db, 'bookings');
            const snapshot = await getDocs(bookingsRef);
            return snapshot.docs.map(doc => ({
                id: doc.id,
                ...doc.data()
            } as Booking));
        } catch (error) {
            console.error('Error fetching all bookings:', error);
            throw error;
        }
    },

    // Get all pending bookings (for faculty approval)
    getPendingBookings: async (): Promise<Booking[]> => {
        try {
            const bookingsRef = collection(db, 'bookings');
            const q = query(bookingsRef, where('status', '==', 'pending'));
            const snapshot = await getDocs(q);
            return snapshot.docs.map(doc => ({
                id: doc.id,
                ...doc.data()
            } as Booking));
        } catch (error) {
            console.error('Error fetching pending bookings:', error);
            throw error;
        }
    },

    // Create a new booking
    createBooking: async (bookingData: Omit<Booking, 'id' | 'createdAt' | 'status'>): Promise<string> => {
        try {
            const bookingsRef = collection(db, 'bookings');
            const newBooking = {
                ...bookingData,
                status: 'pending',
                createdAt: new Date().toISOString()
            };
            const docRef = await addDoc(bookingsRef, newBooking);
            return docRef.id;
        } catch (error) {
            console.error('Error creating booking:', error);
            throw error;
        }
    },

    // Update booking status (Approve/Reject)
    updateBookingStatus: async (bookingId: string, status: 'approved' | 'rejected', approvedBy?: string): Promise<void> => {
        try {
            const bookingRef = doc(db, 'bookings', bookingId);
            const updateData: any = {
                status,
                updatedAt: new Date().toISOString()
            };

            if (status === 'approved' && approvedBy) {
                updateData.approvedBy = approvedBy;
                updateData.approvalDate = new Date().toISOString();
            }

            await updateDoc(bookingRef, updateData);
        } catch (error) {
            console.error('Error updating booking status:', error);
            throw error;
        }
    },

    // Initialize demo resources if none exist
    initializeResources: async (): Promise<void> => {
        try {
            const resourcesRef = collection(db, 'resources');
            const snapshot = await getDocs(resourcesRef);

            if (snapshot.empty) {
                const batch = writeBatch(db);
                const demoResources: Omit<Resource, 'id'>[] = [
                    // Study Rooms
                    { name: 'Study Room A', type: 'study_room', location: 'Library 1st Floor', capacity: 4, available: 1 },
                    { name: 'Study Room B', type: 'study_room', location: 'Library 2nd Floor', capacity: 6, available: 1 },
                    { name: 'Quiet Zone Pod 1', type: 'study_room', location: 'Student Center', capacity: 2, available: 1 },

                    // Labs
                    { name: 'Computer Lab 101', type: 'lab', location: 'Tech Block A', capacity: 30, available: 1 },
                    { name: 'Physics Lab', type: 'lab', location: 'Science Block', capacity: 20, available: 1 },
                    { name: 'Chemistry Lab', type: 'lab', location: 'Science Block', capacity: 20, available: 1 },

                    // Equipment
                    { name: 'Projector A', type: 'equipment', location: 'AV Room', available: 1 },
                    { name: 'Laptop Cart', type: 'equipment', location: 'IT Support', available: 1 },
                    { name: 'DSLR Camera Kit', type: 'equipment', location: 'Media Center', available: 1 },

                    // Library
                    { name: 'Reading Corner Seat', type: 'library', location: 'Library Main Hall', available: 1 },
                    { name: 'Research Desk', type: 'library', location: 'Library 3rd Floor', available: 1 },

                    // Faculty Meeting (Virtual Resource)
                    { name: 'Faculty Office Hours', type: 'study_room', location: 'Faculty Block / Online', available: 1, description: 'Schedule a meeting with faculty' }
                ];

                demoResources.forEach(resource => {
                    const newDocRef = doc(resourcesRef);
                    batch.set(newDocRef, resource);
                });

                await batch.commit();
                console.log('Demo resources initialized');
            }
        } catch (error) {
            console.error('Error initializing resources:', error);
        }
    }
};
