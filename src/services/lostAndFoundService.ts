import {
    collection,
    addDoc,
    updateDoc,
    deleteDoc,
    doc,
    getDocs,
    query,
    where
} from 'firebase/firestore';
import { db } from '../firebase/config';
import { LostAndFoundItem } from '../types';

const COLLECTION_NAME = 'lostAndFound';

class LostAndFoundService {
    // Get all items
    async getItems(): Promise<LostAndFoundItem[]> {
        try {
            const querySnapshot = await getDocs(collection(db, COLLECTION_NAME));
            const items = querySnapshot.docs.map(doc => ({
                id: doc.id,
                ...doc.data()
            } as LostAndFoundItem));

            // Sort in memory
            return items.sort((a, b) =>
                new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
            );
        } catch (error) {
            console.error('Error fetching items:', error);
            return [];
        }
    }

    // Get items by category
    async getItemsByCategory(category: 'lost' | 'found'): Promise<LostAndFoundItem[]> {
        try {
            const q = query(
                collection(db, COLLECTION_NAME),
                where('category', '==', category)
            );
            const querySnapshot = await getDocs(q);
            const items = querySnapshot.docs.map(doc => ({
                id: doc.id,
                ...doc.data()
            } as LostAndFoundItem));

            // Sort in memory
            return items.sort((a, b) =>
                new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
            );
        } catch (error) {
            console.error('Error fetching items by category:', error);
            return [];
        }
    }

    // Get items by status
    async getItemsByStatus(status: LostAndFoundItem['status']): Promise<LostAndFoundItem[]> {
        try {
            const q = query(
                collection(db, COLLECTION_NAME),
                where('status', '==', status)
            );
            const querySnapshot = await getDocs(q);
            const items = querySnapshot.docs.map(doc => ({
                id: doc.id,
                ...doc.data()
            } as LostAndFoundItem));

            console.log(`Fetched ${items.length} items with status: ${status}`);

            // Sort in memory
            return items.sort((a, b) =>
                new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
            );
        } catch (error) {
            console.error('Error fetching items by status:', error);
            console.error('Status requested:', status);
            return [];
        }
    }

    // Get verified items (for students to view)
    async getVerifiedItems(): Promise<LostAndFoundItem[]> {
        return this.getItemsByStatus('verified');
    }

    // Get item by ID
    async getItemById(id: string): Promise<LostAndFoundItem | null> {
        try {
            const items = await this.getItems();
            return items.find(item => item.id === id) || null;
        } catch (error) {
            console.error('Error fetching item by ID:', error);
            return null;
        }
    }

    // Create new item
    async createItem(itemData: Omit<LostAndFoundItem, 'id' | 'status' | 'createdAt' | 'updatedAt'>): Promise<LostAndFoundItem> {
        try {
            const newItem = {
                ...itemData,
                status: 'pending' as const,
                createdAt: new Date().toISOString(),
                updatedAt: new Date().toISOString()
            };

            console.log('Creating item:', newItem);
            const docRef = await addDoc(collection(db, COLLECTION_NAME), newItem);
            console.log('Item created with ID:', docRef.id);

            return {
                id: docRef.id,
                ...newItem
            };
        } catch (error) {
            console.error('Error creating item:', error);
            throw error;
        }
    }

    // Update item (for faculty verification)
    async updateItem(id: string, updates: Partial<LostAndFoundItem>): Promise<LostAndFoundItem | null> {
        try {
            const docRef = doc(db, COLLECTION_NAME, id);
            const updateData = {
                ...updates,
                updatedAt: new Date().toISOString()
            };

            await updateDoc(docRef, updateData);
            console.log('Item updated:', id);

            // Fetch and return updated item
            const updatedItem = await this.getItemById(id);
            return updatedItem;
        } catch (error) {
            console.error('Error updating item:', error);
            return null;
        }
    }

    // Verify item (faculty only)
    async verifyItem(id: string, facultyId: string, facultyName: string): Promise<LostAndFoundItem | null> {
        console.log('Verifying item:', id);
        return this.updateItem(id, {
            status: 'verified',
            verifiedBy: facultyId,
            verifiedByName: facultyName,
            verifiedAt: new Date().toISOString()
        });
    }

    // Reject item (faculty only)
    async rejectItem(id: string): Promise<LostAndFoundItem | null> {
        console.log('Rejecting item:', id);
        return this.updateItem(id, {
            status: 'rejected'
        });
    }

    // Mark as claimed
    async claimItem(id: string, userId: string): Promise<LostAndFoundItem | null> {
        return this.updateItem(id, {
            status: 'claimed',
            claimedBy: userId,
            claimedAt: new Date().toISOString()
        });
    }

    // Delete item
    async deleteItem(id: string): Promise<boolean> {
        try {
            const docRef = doc(db, COLLECTION_NAME, id);
            await deleteDoc(docRef);
            return true;
        } catch (error) {
            console.error('Error deleting item:', error);
            return false;
        }
    }
}

export const lostAndFoundService = new LostAndFoundService();
