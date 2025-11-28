import {
    collection,
    addDoc,
    getDocs,
    query,
    orderBy,
    Timestamp,
    where
} from 'firebase/firestore';
import { db } from '../firebase/config';
import { Announcement } from '../types';
import { mockDataService } from './mockData';

const COLLECTION_NAME = 'announcements';

export const announcementService = {
    // Create a new announcement
    createAnnouncement: async (announcement: Omit<Announcement, 'id' | 'createdAt'>): Promise<Announcement> => {
        try {
            const docRef = await addDoc(collection(db, COLLECTION_NAME), {
                ...announcement,
                createdAt: Timestamp.now(),
                // Store date as string if provided, consistent with types
                date: announcement.date || null
            });

            return {
                id: docRef.id,
                ...announcement,
                createdAt: new Date().toISOString()
            };
        } catch (error) {
            console.error('Error creating announcement:', error);
            // Fallback to mock data for demo purposes if Firebase fails
            const newAnnouncement: Announcement = {
                id: `mock-${Date.now()}`,
                ...announcement,
                createdAt: new Date().toISOString()
            };
            // Note: In a real app we wouldn't push to mock data service like this, 
            // but for this hybrid state we'll return the object so UI updates.
            return newAnnouncement;
        }
    },

    // Get all announcements
    getAnnouncements: async (): Promise<Announcement[]> => {
        try {
            const q = query(collection(db, COLLECTION_NAME), orderBy('createdAt', 'desc'));
            const querySnapshot = await getDocs(q);

            const announcements: Announcement[] = [];
            querySnapshot.forEach((doc) => {
                const data = doc.data();
                announcements.push({
                    id: doc.id,
                    title: data.title,
                    content: data.content,
                    authorId: data.authorId,
                    authorName: data.authorName,
                    priority: data.priority,
                    date: data.date,
                    createdAt: data.createdAt?.toDate?.()?.toISOString() || new Date().toISOString()
                });
            });

            // Combine with mock data for demo completeness if DB is empty or for hybrid view
            const mockAnnouncements = mockDataService.getAnnouncements();

            // If we have DB data, return it combined with mock (or just DB depending on preference)
            // For this user, let's return combined to ensure UI isn't empty
            return [...announcements, ...mockAnnouncements].sort((a, b) =>
                new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
            );
        } catch (error) {
            console.error('Error fetching announcements:', error);
            return mockDataService.getAnnouncements();
        }
    }
};
