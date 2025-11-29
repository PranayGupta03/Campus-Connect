import { useState, useEffect } from 'react';
import { Card, Badge, Button, Avatar } from '../common';
import { useAuth } from '../../contexts/AuthContext';
import { userService } from '../../services/userService';
import { resourceService } from '../../services/resourceService';
import { lostAndFoundService } from '../../services/lostAndFoundService';
import { announcementService } from '../../services/announcementService';
import { User, Booking, LostAndFoundItem, Announcement } from '../../types';
import {
    Users,
    Package,
    Bell,
    Shield,
    Calendar,
    Search,
    Trash2
} from 'lucide-react';
import { format, parseISO } from 'date-fns';
import { AnnouncementModal } from './AnnouncementModal';

export const AdminDashboard = () => {
    const { user } = useAuth();
    const [users, setUsers] = useState<User[]>([]);
    const [bookings, setBookings] = useState<Booking[]>([]);
    const [lostFoundItems, setLostFoundItems] = useState<LostAndFoundItem[]>([]);
    const [announcements, setAnnouncements] = useState<Announcement[]>([]);
    const [activeTab, setActiveTab] = useState<'overview' | 'users' | 'bookings' | 'lostfound'>('overview');
    const [isAnnouncementModalOpen, setIsAnnouncementModalOpen] = useState(false);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        loadAllData();
    }, []);

    const loadAllData = async () => {
        setLoading(true);
        try {
            const [allUsers, allBookings, allItems, allAnnouncements] = await Promise.all([
                userService.getAllUsers(),
                resourceService.getAllBookings(),
                lostAndFoundService.getItems(),
                announcementService.getAnnouncements()
            ]);

            setUsers(allUsers);
            setBookings(allBookings);
            setLostFoundItems(allItems);
            setAnnouncements(allAnnouncements);
        } catch (error) {
            console.error('Error loading admin data:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleCreateAnnouncement = async (data: Omit<Announcement, 'id' | 'createdAt'>) => {
        await announcementService.createAnnouncement(data);
        const updated = await announcementService.getAnnouncements();
        setAnnouncements(updated);
    };

    const handleDeleteUser = async (userId: string) => {
        if (window.confirm('Are you sure you want to delete this user? This action cannot be undone.')) {
            try {
                await userService.deleteUser(userId);
                setUsers(users.filter(u => u.id !== userId));
            } catch (error) {
                console.error('Error deleting user:', error);
                alert('Failed to delete user');
            }
        }
    };

    const stats = {
        totalUsers: users.length,
        students: users.filter(u => u.role === 'student').length,
        faculty: users.filter(u => u.role === 'faculty').length,
        activeBookings: bookings.filter(b => b.status === 'approved').length,
        pendingBookings: bookings.filter(b => b.status === 'pending').length,
        lostItems: lostFoundItems.filter(i => i.category === 'lost' && i.status !== 'claimed').length,
        foundItems: lostFoundItems.filter(i => i.category === 'found' && i.status !== 'claimed').length,
    };

    if (loading) {
        return <div className="flex justify-center p-8">Loading admin dashboard...</div>;
    }

    return (
        <div className="space-y-8">
            {/* Header */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                    <h1 className="text-3xl font-bold text-slate-900 dark:text-white">
                        Admin Portal
                    </h1>
                    <p className="text-slate-600 dark:text-slate-400 mt-1">
                        Welcome back, Vice Chancellor {user?.name}
                    </p>
                </div>
                <Button onClick={() => setIsAnnouncementModalOpen(true)} className="w-full md:w-auto">
                    <Bell className="w-4 h-4 mr-2" />
                    System Announcement
                </Button>
            </div>

            {/* Stats Overview */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {/* ... stats cards ... */}
                <Card className="bg-blue-50 dark:bg-blue-900/20 border-blue-100 dark:border-blue-800">
                    <div className="flex items-center gap-4">
                        <div className="p-3 bg-blue-100 dark:bg-blue-800 rounded-lg">
                            <Users className="w-6 h-6 text-blue-600 dark:text-blue-300" />
                        </div>
                        <div>
                            <p className="text-sm text-slate-600 dark:text-slate-400">Total Users</p>
                            <p className="text-2xl font-bold text-slate-900 dark:text-white">{stats.totalUsers}</p>
                            <p className="text-xs text-slate-500">{stats.students} Students • {stats.faculty} Faculty</p>
                        </div>
                    </div>
                </Card>

                <Card className="bg-green-50 dark:bg-green-900/20 border-green-100 dark:border-green-800">
                    <div className="flex items-center gap-4">
                        <div className="p-3 bg-green-100 dark:bg-green-800 rounded-lg">
                            <Calendar className="w-6 h-6 text-green-600 dark:text-green-300" />
                        </div>
                        <div>
                            <p className="text-sm text-slate-600 dark:text-slate-400">Active Bookings</p>
                            <p className="text-2xl font-bold text-slate-900 dark:text-white">{stats.activeBookings}</p>
                            <p className="text-xs text-slate-500">{stats.pendingBookings} Pending Approval</p>
                        </div>
                    </div>
                </Card>

                <Card className="bg-amber-50 dark:bg-amber-900/20 border-amber-100 dark:border-amber-800">
                    <div className="flex items-center gap-4">
                        <div className="p-3 bg-amber-100 dark:bg-amber-800 rounded-lg">
                            <Package className="w-6 h-6 text-amber-600 dark:text-amber-300" />
                        </div>
                        <div>
                            <p className="text-sm text-slate-600 dark:text-slate-400">Lost & Found</p>
                            <p className="text-2xl font-bold text-slate-900 dark:text-white">{stats.lostItems + stats.foundItems}</p>
                            <p className="text-xs text-slate-500">{stats.lostItems} Lost • {stats.foundItems} Found</p>
                        </div>
                    </div>
                </Card>

                <Card className="bg-purple-50 dark:bg-purple-900/20 border-purple-100 dark:border-purple-800">
                    <div className="flex items-center gap-4">
                        <div className="p-3 bg-purple-100 dark:bg-purple-800 rounded-lg">
                            <Shield className="w-6 h-6 text-purple-600 dark:text-purple-300" />
                        </div>
                        <div>
                            <p className="text-sm text-slate-600 dark:text-slate-400">System Status</p>
                            <p className="text-2xl font-bold text-slate-900 dark:text-white">Active</p>
                            <p className="text-xs text-slate-500">All systems operational</p>
                        </div>
                    </div>
                </Card>
            </div>

            {/* Tabs Navigation */}
            <div className="flex gap-2 border-b border-slate-200 dark:border-slate-700 overflow-x-auto pb-1">
                {(['overview', 'users', 'bookings', 'lostfound'] as const).map(tab => (
                    <button
                        key={tab}
                        onClick={() => setActiveTab(tab)}
                        className={`px-4 py-2 font-medium transition-colors border-b-2 whitespace-nowrap ${activeTab === tab
                            ? 'border-blue-600 text-blue-600'
                            : 'border-transparent text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                            }`}
                    >
                        {tab.charAt(0).toUpperCase() + tab.slice(1)}
                    </button>
                ))}
            </div>

            {/* Tab Content */}
            <div className="min-h-[400px]">
                {activeTab === 'overview' && (
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                        <Card>
                            <h3 className="text-lg font-bold mb-4">Recent Announcements</h3>
                            <div className="space-y-4">
                                {announcements.slice(0, 5).map(announcement => (
                                    <div key={announcement.id} className="p-3 bg-slate-50 dark:bg-slate-800 rounded-lg">
                                        <div className="flex justify-between items-start">
                                            <h4 className="font-medium text-slate-900 dark:text-white">{announcement.title}</h4>
                                            <Badge variant={announcement.priority === 'high' ? 'danger' : 'info'} size="sm">
                                                {announcement.priority}
                                            </Badge>
                                        </div>
                                        <p className="text-sm text-slate-600 dark:text-slate-400 mt-1 line-clamp-2">
                                            {announcement.content}
                                        </p>
                                        <p className="text-xs text-slate-500 mt-2">
                                            Posted by {announcement.authorName} • {format(parseISO(announcement.createdAt), 'MMM dd, yyyy')}
                                        </p>
                                    </div>
                                ))}
                            </div>
                        </Card>

                        <Card>
                            <h3 className="text-lg font-bold mb-4">Recent Registrations</h3>
                            <div className="space-y-4">
                                {users.slice(0, 5).map(user => (
                                    <div key={user.id} className="flex items-center gap-3 p-2 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-lg transition-colors">
                                        <Avatar src={user.avatar} alt={user.name} />
                                        <div className="flex-1">
                                            <p className="font-medium text-slate-900 dark:text-white">{user.name}</p>
                                            <p className="text-xs text-slate-500 capitalize">{user.role} • {user.department || user.course}</p>
                                        </div>
                                        <div className="text-xs text-slate-400">
                                            {format(parseISO(user.createdAt || new Date().toISOString()), 'MMM dd')}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </Card>
                    </div>
                )}

                {activeTab === 'users' && (
                    <Card>
                        <div className="flex justify-between items-center mb-6">
                            <h3 className="text-lg font-bold">User Management</h3>
                            <div className="flex gap-2">
                                <div className="relative">
                                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                                    <input
                                        type="text"
                                        placeholder="Search users..."
                                        className="pl-9 pr-4 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                                    />
                                </div>
                            </div>
                        </div>
                        <div className="overflow-x-auto">
                            <table className="w-full text-sm text-left">
                                <thead className="text-xs text-slate-500 uppercase bg-slate-50 dark:bg-slate-800">
                                    <tr>
                                        <th className="px-6 py-3">User</th>
                                        <th className="px-6 py-3">Role</th>
                                        <th className="px-6 py-3">Department/Course</th>
                                        <th className="px-6 py-3">Joined</th>
                                        <th className="px-6 py-3">Status</th>
                                        <th className="px-6 py-3">Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {users.map(user => (
                                        <tr key={user.id} className="bg-white dark:bg-slate-900 border-b dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/50">
                                            <td className="px-6 py-4 font-medium text-slate-900 dark:text-white flex items-center gap-3">
                                                <Avatar src={user.avatar} alt={user.name} size="sm" />
                                                <div>
                                                    <div>{user.name}</div>
                                                    <div className="text-xs text-slate-500">{user.email}</div>
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 capitalize">
                                                <Badge variant={user.role === 'faculty' ? 'warning' : user.role === 'admin' ? 'danger' : 'info'}>
                                                    {user.role}
                                                </Badge>
                                            </td>
                                            <td className="px-6 py-4">
                                                {user.department || user.course || '-'}
                                            </td>
                                            <td className="px-6 py-4">
                                                {format(parseISO(user.createdAt || new Date().toISOString()), 'MMM dd, yyyy')}
                                            </td>
                                            <td className="px-6 py-4">
                                                <Badge variant="success">Active</Badge>
                                            </td>
                                            <td className="px-6 py-4">
                                                <button
                                                    onClick={() => handleDeleteUser(user.id)}
                                                    className="p-1 text-slate-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded transition-colors"
                                                    title="Delete User"
                                                >
                                                    <Trash2 size={16} />
                                                </button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </Card>
                )}

                {activeTab === 'bookings' && (
                    <Card>
                        <h3 className="text-lg font-bold mb-6">All Resource Bookings</h3>
                        <div className="overflow-x-auto">
                            <table className="w-full text-sm text-left">
                                <thead className="text-xs text-slate-500 uppercase bg-slate-50 dark:bg-slate-800">
                                    <tr>
                                        <th className="px-6 py-3">Resource</th>
                                        <th className="px-6 py-3">User</th>
                                        <th className="px-6 py-3">Date & Time</th>
                                        <th className="px-6 py-3">Purpose</th>
                                        <th className="px-6 py-3">Status</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {bookings.map(booking => (
                                        <tr key={booking.id} className="bg-white dark:bg-slate-900 border-b dark:border-slate-800">
                                            <td className="px-6 py-4 font-medium text-slate-900 dark:text-white">
                                                {booking.resourceName}
                                                <div className="text-xs text-slate-500 capitalize">{booking.resourceType.replace('_', ' ')}</div>
                                            </td>
                                            <td className="px-6 py-4">
                                                {booking.userName}
                                            </td>
                                            <td className="px-6 py-4">
                                                {booking.date ? format(parseISO(booking.date), 'MMM dd, yyyy') : 'N/A'}
                                                <div className="text-xs text-slate-500">{booking.startTime} - {booking.endTime}</div>
                                            </td>
                                            <td className="px-6 py-4 max-w-xs truncate">
                                                {booking.purpose}
                                            </td>
                                            <td className="px-6 py-4">
                                                <Badge variant={
                                                    booking.status === 'approved' ? 'success' :
                                                        booking.status === 'rejected' ? 'danger' :
                                                            booking.status === 'pending' ? 'warning' : 'default'
                                                }>
                                                    {booking.status}
                                                </Badge>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </Card>
                )}

                {activeTab === 'lostfound' && (
                    <Card>
                        <h3 className="text-lg font-bold mb-6">Lost & Found Registry</h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                            {lostFoundItems.map(item => (
                                <div key={item.id} className="p-4 border border-slate-200 dark:border-slate-700 rounded-lg">
                                    <div className="flex justify-between items-start mb-2">
                                        <Badge variant={item.category === 'lost' ? 'danger' : 'success'}>
                                            {item.category.toUpperCase()}
                                        </Badge>
                                        <Badge variant={item.status === 'verified' ? 'success' : item.status === 'pending' ? 'warning' : 'default'}>
                                            {item.status}
                                        </Badge>
                                    </div>
                                    <h4 className="font-medium text-slate-900 dark:text-white mb-1">{item.title}</h4>
                                    <p className="text-sm text-slate-600 dark:text-slate-400 mb-2 line-clamp-2">{item.description}</p>
                                    <div className="text-xs text-slate-500 space-y-1">
                                        <p>📍 {item.location}</p>
                                        <p>👤 {item.reportedByName}</p>
                                        <p>📅 {format(parseISO(item.createdAt), 'MMM dd, yyyy')}</p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </Card>
                )}
            </div>

            <AnnouncementModal
                isOpen={isAnnouncementModalOpen}
                onClose={() => setIsAnnouncementModalOpen(false)}
                onSubmit={handleCreateAnnouncement}
                authorId={user?.id || 'admin'}
                authorName={user?.name || 'Vice Chancellor'}
            />
        </div>
    );
};
