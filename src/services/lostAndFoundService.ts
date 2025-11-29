import { LostAndFoundItem } from '../types';

// Mock data for lost and found items
const mockLostAndFoundItems: LostAndFoundItem[] = [
    {
        id: 'lf-1',
        title: 'Black Wallet Found',
        description: 'Found a black leather wallet near the library entrance',
        category: 'found',
        itemType: 'Wallet',
        location: 'Library Entrance',
        imageUrl: 'https://images.unsplash.com/photo-1627123424574-724758594e93?w=400',
        reportedById: 'user-2',
        reportedByName: 'Sarah Johnson',
        reportedByRole: 'student',
        status: 'verified',
        verifiedBy: 'faculty-1',
        verifiedByName: 'Dr. Smith',
        verifiedAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
        createdAt: new Date(Date.now() - 3 * 60 * 60 * 1000).toISOString(),
        updatedAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString()
    },
    {
        id: 'lf-2',
        title: 'Lost iPhone 13',
        description: 'Lost my blue iPhone 13 in the cafeteria area around 2 PM',
        category: 'lost',
        itemType: 'Phone',
        location: 'Cafeteria',
        reportedById: 'user-3',
        reportedByName: 'Mike Chen',
        reportedByRole: 'student',
        status: 'verified',
        verifiedBy: 'faculty-2',
        verifiedByName: 'Prof. Davis',
        verifiedAt: new Date(Date.now() - 1 * 60 * 60 * 1000).toISOString(),
        createdAt: new Date(Date.now() - 5 * 60 * 60 * 1000).toISOString(),
        updatedAt: new Date(Date.now() - 1 * 60 * 60 * 1000).toISOString()
    },
    {
        id: 'lf-3',
        title: 'Found Keys with Red Keychain',
        description: 'Set of keys with a red keychain found in Room 301',
        category: 'found',
        itemType: 'Keys',
        location: 'Room 301',
        imageUrl: 'https://images.unsplash.com/photo-1582139329536-e7284fece509?w=400',
        reportedById: 'user-4',
        reportedByName: 'Emily Brown',
        reportedByRole: 'student',
        status: 'pending',
        createdAt: new Date(Date.now() - 30 * 60 * 1000).toISOString(),
        updatedAt: new Date(Date.now() - 30 * 60 * 1000).toISOString()
    }
];

class LostAndFoundService {
    private items: LostAndFoundItem[] = [...mockLostAndFoundItems];

    // Get all items
    getItems(): LostAndFoundItem[] {
        return this.items.sort((a, b) =>
            new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        );
    }

    // Get items by category
    getItemsByCategory(category: 'lost' | 'found'): LostAndFoundItem[] {
        return this.items
            .filter(item => item.category === category)
            .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    }

    // Get items by status
    getItemsByStatus(status: LostAndFoundItem['status']): LostAndFoundItem[] {
        return this.items
            .filter(item => item.status === status)
            .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    }

    // Get verified items (for students to view)
    getVerifiedItems(): LostAndFoundItem[] {
        return this.items
            .filter(item => item.status === 'verified')
            .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    }

    // Get item by ID
    getItemById(id: string): LostAndFoundItem | undefined {
        return this.items.find(item => item.id === id);
    }

    // Create new item
    createItem(itemData: Omit<LostAndFoundItem, 'id' | 'status' | 'createdAt' | 'updatedAt'>): LostAndFoundItem {
        const newItem: LostAndFoundItem = {
            ...itemData,
            id: `lf-${Date.now()}`,
            status: 'pending',
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString()
        };
        this.items.push(newItem);
        return newItem;
    }

    // Update item (for faculty verification)
    updateItem(id: string, updates: Partial<LostAndFoundItem>): LostAndFoundItem | null {
        const index = this.items.findIndex(item => item.id === id);
        if (index === -1) return null;

        this.items[index] = {
            ...this.items[index],
            ...updates,
            updatedAt: new Date().toISOString()
        };
        return this.items[index];
    }

    // Verify item (faculty only)
    verifyItem(id: string, facultyId: string, facultyName: string): LostAndFoundItem | null {
        return this.updateItem(id, {
            status: 'verified',
            verifiedBy: facultyId,
            verifiedByName: facultyName,
            verifiedAt: new Date().toISOString()
        });
    }

    // Reject item (faculty only)
    rejectItem(id: string): LostAndFoundItem | null {
        return this.updateItem(id, {
            status: 'rejected'
        });
    }

    // Mark as claimed
    claimItem(id: string, userId: string): LostAndFoundItem | null {
        return this.updateItem(id, {
            status: 'claimed',
            claimedBy: userId,
            claimedAt: new Date().toISOString()
        });
    }

    // Delete item
    deleteItem(id: string): boolean {
        const index = this.items.findIndex(item => item.id === id);
        if (index === -1) return false;
        this.items.splice(index, 1);
        return true;
    }
}

export const lostAndFoundService = new LostAndFoundService();
