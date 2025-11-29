import { Card, Badge } from '../common';
import { mockDataService } from '../../services/mockData';
import { resourceService } from '../../services/resourceService';
import { lostAndFoundService } from '../../services/lostAndFoundService';
import { useAuth } from '../../contexts/AuthContext';
import { Calendar, MessageSquare, CheckCircle, Bell, Megaphone, Clock, Package } from 'lucide-react';
import { Link } from 'react-router-dom';
import { format, parseISO } from 'date-fns';
import { useState, useEffect } from 'react';
import { AnnouncementModal } from './AnnouncementModal';
import { announcementService } from '../../services/announcementService';
import { emailService } from '../../services/emailService';
import { Announcement, Booking, LostAndFoundItem } from '../../types';

export const FacultyDashboard = () => {
  const { user } = useAuth();
  const classes = mockDataService.getClasses();
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [pendingLostFound, setPendingLostFound] = useState<LostAndFoundItem[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);

  useEffect(() => {
    loadAnnouncements();
    loadPendingBookings();
    loadPendingLostFound();
  }, []);

  const loadAnnouncements = async () => {
    const data = await announcementService.getAnnouncements();
    setAnnouncements(data);
  };

  const loadPendingBookings = async () => {
    try {
      const pendingBookings = await resourceService.getPendingBookings();
      setBookings(pendingBookings);
    } catch (error) {
      console.error('Error loading pending bookings:', error);
      setBookings([]);
    }
  };

  const loadPendingLostFound = async () => {
    try {
      const pending = await lostAndFoundService.getItemsByStatus('pending');
      setPendingLostFound(pending);
    } catch (error) {
      console.error('Error loading pending lost & found:', error);
      setPendingLostFound([]);
    }
  };

  const handleCreateAnnouncement = async (data: Omit<Announcement, 'id' | 'createdAt'>) => {
    // 1. Save to DB
    const newAnnouncement = await announcementService.createAnnouncement(data);

    // 2. Refresh list
    setAnnouncements(prev => [newAnnouncement, ...prev]);

    // 3. Send emails
    const students = mockDataService.getAllUsers().filter(u => u.role === 'student');
    await emailService.sendAnnouncementEmail(students, {
      title: data.title,
      content: data.content,
      date: data.date,
      authorName: user?.name || 'Faculty'
    });
  };

  const handleApproveBooking = async (bookingId: string) => {
    try {
      await resourceService.updateBookingStatus(bookingId, 'approved', user?.name || 'Faculty');
      await loadPendingBookings(); // Refresh the list
    } catch (error) {
      console.error('Error approving booking:', error);
    }
  };

  const handleRejectBooking = async (bookingId: string) => {
    try {
      await resourceService.updateBookingStatus(bookingId, 'rejected', user?.name || 'Faculty');
      await loadPendingBookings(); // Refresh the list
    } catch (error) {
      console.error('Error rejecting booking:', error);
    }
  };

  const handleVerifyLostFound = async (itemId: string) => {
    try {
      await lostAndFoundService.verifyItem(itemId, user?.id || '', user?.name || 'Faculty');
      await loadPendingLostFound(); // Refresh the list
    } catch (error) {
      console.error('Error verifying item:', error);
    }
  };

  const handleRejectLostFound = async (itemId: string) => {
    try {
      await lostAndFoundService.rejectItem(itemId);
      await loadPendingLostFound(); // Refresh the list
    } catch (error) {
      console.error('Error rejecting item:', error);
    }
  };

  const discussions = mockDataService.getDiscussions().slice(0, 3);
  const notifications = mockDataService.getNotifications(user?.id || '').slice(0, 3);

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {[
          { icon: Calendar, label: 'My Classes', value: classes.length },
          { icon: Megaphone, label: 'Announcements', value: announcements.length },
          { icon: MessageSquare, label: 'Discussions', value: discussions.length },
          { icon: CheckCircle, label: 'Pending Approvals', value: bookings.length }
        ].map((item, index) => {
          const Icon = item.icon;
          return (
            <Card key={index}>
              <div className="flex items-center gap-4">
                <div className="p-3 bg-indigo-100 dark:bg-indigo-900/30 rounded-lg">
                  <Icon className="w-6 h-6 text-indigo-600 dark:text-indigo-400" />
                </div>
                <div>
                  <p className="text-sm text-slate-600 dark:text-slate-400">{item.label}</p>
                  <p className="text-2xl font-bold text-slate-900 dark:text-white">{item.value}</p>
                </div>
              </div>
            </Card>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <Calendar className="w-5 h-5" />
                My Classes
              </h2>
              <Link to="/dashboard" className="text-blue-600 hover:text-blue-700 text-sm font-medium">
                Manage
              </Link>
            </div>
            <div className="space-y-3">
              {classes.length > 0 ? (
                classes.map((cls) => (
                  <div
                    key={cls.id}
                    className="p-4 bg-slate-50 dark:bg-slate-700/50 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2">
                      <div className="flex-1">
                        <h3 className="font-semibold text-slate-900 dark:text-white">
                          {cls.code}: {cls.title}
                        </h3>
                        <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
                          {cls.schedule.map(s => `${s.day} ${s.startTime}-${s.endTime}`).join(' | ')}
                        </p>
                        <p className="text-sm text-slate-600 dark:text-slate-400">{cls.room}</p>
                      </div>
                      <Badge variant="primary" size="sm" className="self-start sm:self-auto">
                        {cls.students} students
                      </Badge>
                    </div>
                  </div>
                ))
              ) : (
                <p className="text-slate-600 dark:text-slate-400">No classes assigned</p>
              )}
            </div>
          </Card>

          <Card>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <Megaphone className="w-5 h-5" />
                Recent Announcements
              </h2>
              <button
                onClick={() => setIsModalOpen(true)}
                className="text-blue-600 hover:text-blue-700 text-sm font-medium"
              >
                New Announcement
              </button>
            </div>
            <div className="space-y-3">
              {announcements.length > 0 ? (
                announcements.map((ann) => (
                  <div
                    key={ann.id}
                    className="p-4 bg-slate-50 dark:bg-slate-700/50 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors"
                  >
                    <div className="flex items-start justify-between mb-2">
                      <h3 className="font-semibold text-slate-900 dark:text-white">{ann.title}</h3>
                      <Badge
                        variant={
                          ann.priority === 'high'
                            ? 'danger'
                            : ann.priority === 'medium'
                              ? 'warning'
                              : 'info'
                        }
                        size="sm"
                      >
                        {ann.priority}
                      </Badge>
                    </div>
                    <p className="text-sm text-slate-600 dark:text-slate-400 line-clamp-2">
                      {ann.content}
                    </p>
                  </div>
                ))
              ) : (
                <p className="text-slate-600 dark:text-slate-400">No announcements</p>
              )}
            </div>
          </Card>

          <Card>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <MessageSquare className="w-5 h-5" />
                Student Discussions
              </h2>
              <Link to="/discussions" className="text-blue-600 hover:text-blue-700 text-sm font-medium">
                View All
              </Link>
            </div>
            <div className="space-y-3">
              {discussions.length > 0 ? (
                discussions.map((discussion) => (
                  <div
                    key={discussion.id}
                    className="p-4 bg-slate-50 dark:bg-slate-700/50 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors"
                  >
                    <div className="flex items-start justify-between mb-2">
                      <div className="flex-1">
                        <h3 className="font-semibold text-slate-900 dark:text-white">{discussion.title}</h3>
                        <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
                          by {discussion.authorName}
                        </p>
                      </div>
                      <Badge variant="info" size="sm">
                        {discussion.category}
                      </Badge>
                    </div>
                    <div className="flex items-center gap-4 text-sm text-slate-600 dark:text-slate-400">
                      <span className="flex items-center gap-1">
                        <MessageSquare size={14} />
                        {discussion.replies} replies
                      </span>
                      <span>👍 {discussion.likes}</span>
                    </div>
                  </div>
                ))
              ) : (
                <p className="text-slate-600 dark:text-slate-400">No discussions</p>
              )}
            </div>
          </Card>
        </div>

        <div className="space-y-6">
          <Card>
            <h2 className="text-lg font-bold text-slate-900 dark:text-white mb-4 flex items-center gap-2">
              <CheckCircle className="w-5 h-5" />
              Pending Approvals
            </h2>
            <div className="space-y-3">
              {bookings.length > 0 ? (
                bookings.slice(0, 5).map((booking) => (
                  <div
                    key={booking.id}
                    className="p-3 bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-lg"
                  >
                    <p className="font-medium text-slate-900 dark:text-white text-sm">
                      {booking.resourceName}
                    </p>
                    <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
                      {booking.userName}
                    </p>
                    <p className="text-xs text-slate-600 dark:text-slate-400">
                      {booking.date ? format(parseISO(booking.date), 'MMM dd') : 'N/A'} {booking.startTime}
                    </p>
                    <div className="flex gap-2 mt-2">
                      <button
                        onClick={() => handleApproveBooking(booking.id)}
                        className="flex-1 px-2 py-1 text-xs font-medium bg-green-600 hover:bg-green-700 text-white rounded transition-colors"
                      >
                        Approve
                      </button>
                      <button
                        onClick={() => handleRejectBooking(booking.id)}
                        className="flex-1 px-2 py-1 text-xs font-medium bg-red-600 hover:bg-red-700 text-white rounded transition-colors"
                      >
                        Reject
                      </button>
                    </div>
                  </div>
                ))
              ) : (
                <p className="text-slate-600 dark:text-slate-400 text-sm">No pending approvals</p>
              )}
            </div>
          </Card>

          <Card>
            <h2 className="text-lg font-bold text-slate-900 dark:text-white mb-4 flex items-center gap-2">
              <Package className="w-5 h-5" />
              Lost & Found Approvals
            </h2>
            <div className="space-y-3">
              {pendingLostFound.length > 0 ? (
                pendingLostFound.slice(0, 5).map((item) => (
                  <div
                    key={item.id}
                    className="p-3 bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 rounded-lg"
                  >
                    <div className="flex items-start justify-between mb-2">
                      <div className="flex-1">
                        <p className="font-medium text-slate-900 dark:text-white text-sm">
                          {item.title}
                        </p>
                        <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
                          {item.category === 'lost' ? '🔍 Lost' : '✅ Found'} • {item.itemType}
                        </p>
                        <p className="text-xs text-slate-600 dark:text-slate-400">
                          📍 {item.location}
                        </p>
                        <p className="text-xs text-slate-500 dark:text-slate-500 mt-1">
                          Reported by {item.reportedByName}
                        </p>
                      </div>
                    </div>
                    <div className="flex gap-2 mt-2">
                      <button
                        onClick={() => handleVerifyLostFound(item.id)}
                        className="flex-1 px-2 py-1 text-xs font-medium bg-green-600 hover:bg-green-700 text-white rounded transition-colors"
                      >
                        ✓ Verify
                      </button>
                      <button
                        onClick={() => handleRejectLostFound(item.id)}
                        className="flex-1 px-2 py-1 text-xs font-medium bg-red-600 hover:bg-red-700 text-white rounded transition-colors"
                      >
                        ✗ Reject
                      </button>
                    </div>
                  </div>
                ))
              ) : (
                <p className="text-slate-600 dark:text-slate-400 text-sm">No pending items</p>
              )}
            </div>
          </Card>

          <Card>
            <h2 className="text-lg font-bold text-slate-900 dark:text-white mb-4 flex items-center gap-2">
              <Bell className="w-5 h-5" />
              Notifications
            </h2>
            <div className="space-y-3">
              {notifications.length > 0 ? (
                notifications.map((notif) => (
                  <div
                    key={notif.id}
                    className={`p-3 rounded-lg text-sm ${notif.read
                      ? 'bg-slate-100 dark:bg-slate-700/50 text-slate-600 dark:text-slate-400'
                      : 'bg-blue-50 dark:bg-blue-900/20 text-blue-900 dark:text-blue-100 border border-blue-200 dark:border-blue-800'
                      }`}
                  >
                    <p className="font-medium">{notif.title}</p>
                    <p className="text-xs opacity-75 mt-1">{notif.message}</p>
                  </div>
                ))
              ) : (
                <p className="text-slate-600 dark:text-slate-400 text-sm">No notifications</p>
              )}
            </div>
          </Card>

          <Card>
            <h2 className="text-lg font-bold text-slate-900 dark:text-white mb-4 flex items-center gap-2">
              <Clock className="w-5 h-5" />
              Quick Stats
            </h2>
            <div className="space-y-3 text-sm">
              <div className="flex justify-between items-center">
                <span className="text-slate-600 dark:text-slate-400">Total Students</span>
                <span className="font-semibold text-slate-900 dark:text-white">
                  {classes.reduce((sum, c) => sum + c.students, 0)}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-slate-600 dark:text-slate-400">Total Credits</span>
                <span className="font-semibold text-slate-900 dark:text-white">
                  {classes.reduce((sum, c) => sum + c.credits, 0)}
                </span>
              </div>
              <div className="flex justify-between items-center pt-3 border-t border-slate-200 dark:border-slate-700">
                <span className="text-slate-600 dark:text-slate-400">Pending Tasks</span>
                <span className="font-semibold text-slate-900 dark:text-white">{bookings.length}</span>
              </div>
            </div>
          </Card>
        </div>
      </div>

      <AnnouncementModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSubmit={handleCreateAnnouncement}
        authorId={user?.id || ''}
        authorName={user?.name || 'Faculty'}
      />
    </div >
  );
};
