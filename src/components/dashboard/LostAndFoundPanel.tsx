import { useState, useEffect } from 'react';
import { Card, Badge, Button, Input, TextArea } from '../common';
import { lostAndFoundService } from '../../services/lostAndFoundService';
import { LostAndFoundItem } from '../../types';
import { Package, MapPin, Clock, User, CheckCircle, XCircle, Upload, X } from 'lucide-react';
import { format, parseISO } from 'date-fns';
import { motion, AnimatePresence } from 'framer-motion';

interface LostAndFoundPanelProps {
    userRole: 'student' | 'faculty' | 'admin';
    userId: string;
    userName: string;
}

export const LostAndFoundPanel = ({ userRole, userId, userName }: LostAndFoundPanelProps) => {
    const [items, setItems] = useState<LostAndFoundItem[]>([]);
    const [activeTab, setActiveTab] = useState<'all' | 'lost' | 'found'>('all');
    const [showReportModal, setShowReportModal] = useState(false);
    const [newItem, setNewItem] = useState({
        title: '',
        description: '',
        category: 'lost' as 'lost' | 'found',
        itemType: '',
        location: '',
        imageUrl: ''
    });

    useEffect(() => {
        loadItems();
    }, [activeTab, userRole]);

    const loadItems = async () => {
        try {
            let loadedItems: LostAndFoundItem[];

            if (userRole === 'faculty' || userRole === 'admin') {
                loadedItems = activeTab === 'all'
                    ? await lostAndFoundService.getItems()
                    : await lostAndFoundService.getItemsByCategory(activeTab);
            } else {
                loadedItems = await lostAndFoundService.getVerifiedItems();
                if (activeTab !== 'all') {
                    loadedItems = loadedItems.filter(item => item.category === activeTab);
                }
            }

            setItems(loadedItems);
        } catch (error) {
            console.error('Error loading items:', error);
            setItems([]);
        }
    };

    const handleSubmitReport = async () => {
        if (!newItem.title.trim() || !newItem.location.trim()) return;

        try {
            await lostAndFoundService.createItem({
                ...newItem,
                reportedById: userId,
                reportedByName: userName,
                reportedByRole: userRole
            });

            setNewItem({
                title: '',
                description: '',
                category: 'lost',
                itemType: '',
                location: '',
                imageUrl: ''
            });
            setShowReportModal(false);
            await loadItems();
        } catch (error) {
            console.error('Error submitting report:', error);
            alert('Failed to submit report. Please try again.');
        }
    };

    const handleVerify = async (itemId: string) => {
        try {
            await lostAndFoundService.verifyItem(itemId, userId, userName);
            await loadItems();
        } catch (error) {
            console.error('Error verifying item:', error);
            alert('Failed to verify item. Please try again.');
        }
    };

    const handleReject = async (itemId: string) => {
        try {
            await lostAndFoundService.rejectItem(itemId);
            await loadItems();
        } catch (error) {
            console.error('Error rejecting item:', error);
            alert('Failed to reject item. Please try again.');
        }
    };

    const handleMarkSolved = async (itemId: string) => {
        try {
            await lostAndFoundService.claimItem(itemId, userId);
            await loadItems();
        } catch (error) {
            console.error('Error marking item as solved:', error);
            alert('Failed to mark item as solved. Please try again.');
        }
    };

    const getStatusBadge = (status: LostAndFoundItem['status']) => {
        const variants = {
            pending: { variant: 'warning' as const, text: 'Pending Verification' },
            verified: { variant: 'success' as const, text: 'Verified' },
            claimed: { variant: 'info' as const, text: 'Solved' },
            rejected: { variant: 'danger' as const, text: 'Rejected' }
        };
        const config = variants[status];
        return <Badge variant={config.variant} size="sm">{config.text}</Badge>;
    };

    return (
        <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <h2 className="text-2xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
                        <Package className="w-6 h-6 text-blue-600" />
                        Lost & Found
                    </h2>
                    <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
                        Report lost items or help others find their belongings
                    </p>
                </div>
                <Button onClick={() => setShowReportModal(true)} size="sm" className="w-full sm:w-auto">
                    <Upload size={16} className="mr-2" />
                    Report Item
                </Button>
            </div>

            <div className="flex gap-2 border-b border-slate-200 dark:border-slate-700 overflow-x-auto pb-1">
                {(['all', 'lost', 'found'] as const).map(tab => (
                    <button
                        key={tab}
                        onClick={() => setActiveTab(tab)}
                        className={`px-4 py-2 font-medium transition-colors border-b-2 ${activeTab === tab
                            ? 'border-blue-600 text-blue-600'
                            : 'border-transparent text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                            }`}
                    >
                        {tab.charAt(0).toUpperCase() + tab.slice(1)}
                    </button>
                ))}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {items.length > 0 ? (
                    items.map((item, index) => (
                        <motion.div
                            key={item.id}
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: index * 0.05 }}
                        >
                            <Card hover className="h-full">
                                <div className="space-y-3">
                                    {item.imageUrl && (
                                        <div className="w-full h-40 bg-slate-100 dark:bg-slate-800 rounded-lg overflow-hidden">
                                            <img
                                                src={item.imageUrl}
                                                alt={item.title}
                                                className="w-full h-full object-cover"
                                            />
                                        </div>
                                    )}

                                    <div>
                                        <div className="flex items-start justify-between gap-2 mb-2">
                                            <h3 className="font-semibold text-slate-900 dark:text-white line-clamp-1">
                                                {item.title}
                                            </h3>
                                            <Badge
                                                variant={item.category === 'lost' ? 'danger' : 'success'}
                                                size="sm"
                                            >
                                                {item.category}
                                            </Badge>
                                        </div>
                                        {getStatusBadge(item.status)}
                                    </div>

                                    <p className="text-sm text-slate-600 dark:text-slate-400 line-clamp-2">
                                        {item.description}
                                    </p>

                                    <div className="space-y-2 text-xs text-slate-600 dark:text-slate-400">
                                        {item.itemType && (
                                            <div className="flex items-center gap-2">
                                                <Package size={14} />
                                                <span>{item.itemType}</span>
                                            </div>
                                        )}
                                        <div className="flex items-center gap-2">
                                            <MapPin size={14} />
                                            <span>{item.location}</span>
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <User size={14} />
                                            <span>{item.reportedByName}</span>
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <Clock size={14} />
                                            <span>{format(parseISO(item.createdAt), 'MMM dd, yyyy HH:mm')}</span>
                                        </div>
                                    </div>

                                    {(userRole === 'faculty' || userRole === 'admin') && item.status === 'pending' && (
                                        <div className="flex gap-2 pt-2 border-t border-slate-200 dark:border-slate-700">
                                            <Button
                                                size="sm"
                                                variant="outline"
                                                onClick={() => handleVerify(item.id)}
                                                className="flex-1 bg-green-50 dark:bg-green-900/20 text-green-600 dark:text-green-400 hover:bg-green-100 dark:hover:bg-green-900/30"
                                            >
                                                <CheckCircle size={14} className="mr-1" />
                                                Verify
                                            </Button>
                                            <Button
                                                size="sm"
                                                variant="outline"
                                                onClick={() => handleReject(item.id)}
                                                className="flex-1 bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 hover:bg-red-100 dark:hover:bg-red-900/30"
                                            >
                                                <XCircle size={14} className="mr-1" />
                                                Reject
                                            </Button>
                                        </div>
                                    )}

                                    {item.status === 'verified' && item.verifiedByName && (
                                        <div className="text-xs text-green-600 dark:text-green-400 flex items-center gap-1">
                                            <CheckCircle size={12} />
                                            Verified by {item.verifiedByName}
                                        </div>
                                    )}

                                    {/* Mark as Solved button for item owner */}
                                    {item.status === 'verified' && item.reportedById === userId && (
                                        <div className="pt-2 border-t border-slate-200 dark:border-slate-700">
                                            <Button
                                                size="sm"
                                                variant="outline"
                                                onClick={() => handleMarkSolved(item.id)}
                                                className="w-full bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400 hover:bg-blue-100 dark:hover:bg-blue-900/30"
                                            >
                                                <CheckCircle size={14} className="mr-1" />
                                                Mark as Solved
                                            </Button>
                                        </div>
                                    )}

                                    {item.status === 'claimed' && (
                                        <div className="text-xs text-blue-600 dark:text-blue-400 flex items-center gap-1">
                                            <CheckCircle size={12} />
                                            Marked as solved
                                        </div>
                                    )}
                                </div>
                            </Card>
                        </motion.div>
                    ))
                ) : (
                    <div className="col-span-full">
                        <Card>
                            <div className="text-center py-12">
                                <Package size={48} className="mx-auto text-slate-300 dark:text-slate-600 mb-4" />
                                <p className="text-slate-600 dark:text-slate-400">No items found</p>
                            </div>
                        </Card>
                    </div>
                )}
            </div>

            <AnimatePresence>
                {showReportModal && (
                    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
                        <motion.div
                            initial={{ opacity: 0, scale: 0.9 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.9 }}
                            className="bg-white dark:bg-slate-800 rounded-lg shadow-xl max-w-md w-full max-h-[90vh] overflow-y-auto"
                        >
                            <div className="p-6">
                                <div className="flex justify-between items-center mb-4">
                                    <h3 className="text-xl font-bold text-slate-900 dark:text-white">
                                        Report Item
                                    </h3>
                                    <button
                                        onClick={() => setShowReportModal(false)}
                                        className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-300"
                                    >
                                        <X size={24} />
                                    </button>
                                </div>

                                <div className="space-y-4">
                                    <div>
                                        <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                                            Category *
                                        </label>
                                        <div className="flex gap-2">
                                            <button
                                                onClick={() => setNewItem({ ...newItem, category: 'lost' })}
                                                className={`flex-1 px-4 py-2 rounded-lg font-medium transition-colors ${newItem.category === 'lost'
                                                    ? 'bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400'
                                                    : 'bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-400'
                                                    }`}
                                            >
                                                Lost
                                            </button>
                                            <button
                                                onClick={() => setNewItem({ ...newItem, category: 'found' })}
                                                className={`flex-1 px-4 py-2 rounded-lg font-medium transition-colors ${newItem.category === 'found'
                                                    ? 'bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400'
                                                    : 'bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-400'
                                                    }`}
                                            >
                                                Found
                                            </button>
                                        </div>
                                    </div>

                                    <div>
                                        <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                                            Title *
                                        </label>
                                        <Input
                                            value={newItem.title}
                                            onChange={(e) => setNewItem({ ...newItem, title: e.target.value })}
                                            placeholder="e.g., Black Wallet, iPhone 13"
                                        />
                                    </div>

                                    <div>
                                        <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                                            Item Type
                                        </label>
                                        <Input
                                            value={newItem.itemType}
                                            onChange={(e) => setNewItem({ ...newItem, itemType: e.target.value })}
                                            placeholder="e.g., Wallet, Phone, Keys, Bag"
                                        />
                                    </div>

                                    <div>
                                        <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                                            Location *
                                        </label>
                                        <Input
                                            value={newItem.location}
                                            onChange={(e) => setNewItem({ ...newItem, location: e.target.value })}
                                            placeholder="e.g., Library, Cafeteria, Room 301"
                                            icon={<MapPin size={18} />}
                                        />
                                    </div>

                                    <div>
                                        <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                                            Description
                                        </label>
                                        <TextArea
                                            value={newItem.description}
                                            onChange={(e) => setNewItem({ ...newItem, description: e.target.value })}
                                            placeholder="Provide details about the item..."
                                            rows={3}
                                        />
                                    </div>

                                    <div>
                                        <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                                            Image URL (Optional)
                                        </label>
                                        <Input
                                            value={newItem.imageUrl}
                                            onChange={(e) => setNewItem({ ...newItem, imageUrl: e.target.value })}
                                            placeholder="https://example.com/image.jpg"
                                        />
                                        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                                            Paste a URL to an image of the item
                                        </p>
                                    </div>

                                    <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-3">
                                        <p className="text-xs text-blue-700 dark:text-blue-300">
                                            <strong>Note:</strong> Your report will be reviewed by faculty before being visible to others.
                                        </p>
                                    </div>

                                    <div className="flex gap-3 pt-4">
                                        <Button
                                            onClick={handleSubmitReport}
                                            className="flex-1"
                                            disabled={!newItem.title.trim() || !newItem.location.trim()}
                                        >
                                            Submit Report
                                        </Button>
                                        <Button
                                            onClick={() => setShowReportModal(false)}
                                            variant="outline"
                                        >
                                            Cancel
                                        </Button>
                                    </div>
                                </div>
                            </div>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </div>
    );
};
