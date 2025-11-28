import { Card, Badge, Avatar } from '../common';
import { mockDataService } from '../../services/mockData';
import { useAuth } from '../../contexts/AuthContext';
import { Calendar, Users, Zap, Bell, Clock, Megaphone } from 'lucide-react';
import { Link } from 'react-router-dom';
import { format, parseISO } from 'date-fns';

import { announcementService } from '../../services/announcementService';
import { Announcement, Event } from '../../types';
import { useState, useEffect } from 'react';

export const StudentDashboard = () => {
  const { user } = useAuth();
  const connections = mockDataService.getConnections(user?.id || '');
  const bookings = mockDataService.getBookingsByUser(user?.id || '');
  const notifications = mockDataService.getNotifications(user?.id || '').slice(0, 3);
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [upcomingEvents, setUpcomingEvents] = useState<Event[]>([]);

  useEffect(() => {
    const loadData = async () => {
      const allAnnouncements = await announcementService.getAnnouncements();
      setAnnouncements(allAnnouncements.slice(0, 3)); // Show top 3 announcements

      // Merge mock events with announcement events
      const mockEvents = mockDataService.getEvents();
      const announcementEvents = allAnnouncements
        .filter(a => a.date)
        .map(a => ({
          id: a.id,
          title: a.title,
          description: a.content,
          date: a.date!,
          startTime: 'All Day',
          endTime: '',
          location: 'Announcement',
          category: 'other' as const,
          capacity: 0,
          registrations: 0,
          organizerId: a.authorId,
          organizerName: a.authorName,
          createdAt: a.createdAt
        }));

      const combinedEvents = [...mockEvents, ...announcementEvents]
        .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
        .slice(0, 4);

      setUpcomingEvents(combinedEvents);
    };
    loadData();
  }, []);

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {[
          { icon: Users, label: 'Connections', value: connections.length },
          { icon: Megaphone, label: 'Announcements', value: announcements.length },
          { icon: Calendar, label: 'Upcoming Events', value: upcomingEvents.length },
          { icon: Clock, label: 'Active Bookings', value: bookings.filter(b => b.status === 'approved').length }
        ].map((item, index) => {
          const Icon = item.icon;
          return (
            <Card key={index}>
              <div className="flex items-center gap-4">
                <div className="p-3 bg-blue-100 dark:bg-blue-900/30 rounded-lg">
                  <Icon className="w-6 h-6 text-blue-600 dark:text-blue-400" />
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
                Upcoming Events
              </h2>
              <Link to="/calendar" className="text-blue-600 hover:text-blue-700 text-sm font-medium">
                View All
              </Link>
            </div>
            <div className="space-y-3">
              {upcomingEvents.length > 0 ? (
                upcomingEvents.map((event) => (
                  <div
                    key={event.id}
                    className="p-4 bg-slate-50 dark:bg-slate-700/50 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors"
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <h3 className="font-semibold text-slate-900 dark:text-white">{event.title}</h3>
                        <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
                          {format(parseISO(event.date), 'MMM dd, yyyy')} at {event.startTime}
                        </p>
                        <p className="text-sm text-slate-600 dark:text-slate-400">{event.location}</p>
                      </div>
                      <Badge variant="primary" size="sm">
                        {event.registrations}/{event.capacity}
                      </Badge>
                    </div>
                  </div>
                ))
              ) : (
                <p className="text-slate-600 dark:text-slate-400">No upcoming events</p>
              )}
            </div>
          </Card>

          <Card>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <Megaphone className="w-5 h-5" />
                Recent Announcements
              </h2>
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
        </div>

        <div className="space-y-6">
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
              <Users className="w-5 h-5" />
              My Connections
            </h2>
            <div className="space-y-3">
              {connections.length > 0 ? (
                connections.map((conn) => (
                  <div key={conn.id} className="flex items-center gap-3">
                    <Avatar src={conn.connectedUserAvatar} name={conn.connectedUserName} size="sm" />
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-slate-900 dark:text-white truncate">
                        {conn.connectedUserName}
                      </p>
                      <p className="text-xs text-slate-600 dark:text-slate-400">{conn.course}</p>
                    </div>
                    <Badge variant="default" size="sm">
                      {conn.connectedUserRole}
                    </Badge>
                  </div>
                ))
              ) : (
                <p className="text-slate-600 dark:text-slate-400 text-sm">
                  No connections yet.{' '}
                  <Link to="/connections" className="text-blue-600 hover:text-blue-700 font-medium">
                    Find connections
                  </Link>
                </p>
              )}
            </div>
          </Card>

          <Card>
            <h2 className="text-lg font-bold text-slate-900 dark:text-white mb-4 flex items-center gap-2">
              <Zap className="w-5 h-5" />
              Quick Actions
            </h2>
            <div className="space-y-2">
              <Link
                to="/bookings"
                className="block w-full px-4 py-2 text-sm font-medium text-center bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors"
              >
                Book a Resource
              </Link>
              <Link
                to="/discussions"
                className="block w-full px-4 py-2 text-sm font-medium text-center bg-slate-200 dark:bg-slate-700 hover:bg-slate-300 dark:hover:bg-slate-600 text-slate-900 dark:text-white rounded-lg transition-colors"
              >
                Start Discussion
              </Link>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
};
