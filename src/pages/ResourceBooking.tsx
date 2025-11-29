import { useState, useEffect } from 'react';
import { Card, Badge, Button, Input } from '../components/common';
import { resourceService } from '../services/resourceService';
import { useAuth } from '../contexts/AuthContext';
import { Calendar, MapPin, Users, Clock, CheckCircle, AlertCircle, Trash2, Video } from 'lucide-react';
import { format, parseISO } from 'date-fns';
import { motion } from 'framer-motion';
import { Resource, Booking } from '../types';

export const ResourceBooking = () => {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState<'book' | 'my-bookings' | 'approvals'>('my-bookings');
  const [resourceType, setResourceType] = useState('study_room');

  const [resources, setResources] = useState<Resource[]>([]);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [pendingBookings, setPendingBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState<string | null>(null);

  // Form State
  const [selectedDate, setSelectedDate] = useState('');
  const [startTime, setStartTime] = useState('');
  const [endTime, setEndTime] = useState('');
  const [duration, setDuration] = useState<number>(0);
  const [purpose, setPurpose] = useState('');
  const [selectedResource, setSelectedResource] = useState<string>('');

  useEffect(() => {
    fetchData();
    // Initialize demo resources if needed
    resourceService.initializeResources();
  }, [user]);

  // Calculate duration when start/end times change
  useEffect(() => {
    if (startTime && endTime) {
      const [startHour, startMin] = startTime.split(':').map(Number);
      const [endHour, endMin] = endTime.split(':').map(Number);

      const startMinutes = startHour * 60 + startMin;
      const endMinutes = endHour * 60 + endMin;

      const durationInMinutes = endMinutes - startMinutes;
      const durationInHours = durationInMinutes / 60;

      setDuration(durationInHours > 0 ? durationInHours : 0);
    } else {
      setDuration(0);
    }
  }, [startTime, endTime]);

  const fetchData = async () => {
    if (!user) return;
    try {
      setLoading(true);
      const [fetchedResources, fetchedBookings] = await Promise.all([
        resourceService.getAllResources(),
        resourceService.getBookingsByUser(user.id)
      ]);
      setResources(fetchedResources);
      setBookings(fetchedBookings);

      if (user.role === 'faculty') {
        const pending = await resourceService.getPendingBookings();
        setPendingBookings(pending);
      }
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateBooking = async () => {
    if (!user || !selectedResource || !selectedDate || !startTime || !endTime) return;

    try {
      setActionLoading('create');
      const resource = resources.find(r => r.id === selectedResource);

      await resourceService.createBooking({
        userId: user.id,
        userName: user.name,
        resourceType: resourceType as any,
        resourceName: resource?.name || 'Unknown Resource',
        date: selectedDate,
        startTime,
        endTime,
        purpose
      });

      // Reset form and refresh
      setSelectedDate('');
      setStartTime('');
      setEndTime('');
      setPurpose('');
      setSelectedResource('');
      await fetchData();
      setActiveTab('my-bookings');
    } catch (error) {
      console.error('Error creating booking:', error);
    } finally {
      setActionLoading(null);
    }
  };

  const handleUpdateStatus = async (bookingId: string, status: 'approved' | 'rejected') => {
    if (!user) return;
    try {
      setActionLoading(bookingId);
      await resourceService.updateBookingStatus(bookingId, status, user.name);
      await fetchData();
    } catch (error) {
      console.error('Error updating status:', error);
    } finally {
      setActionLoading(null);
    }
  };

  const statusColors = {
    approved: 'success',
    pending: 'warning',
    rejected: 'danger',
    completed: 'default',
    cancelled: 'danger'
  } as const;

  const filteredResources = resources.filter(r => {
    if (resourceType === 'schedule_meet') {
      return r.type === 'study_room' && r.description?.includes('faculty'); // Filter for faculty meeting resources
    }
    return r.type === resourceType;
  });

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-950 dark:to-slate-900 pt-20 pb-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-slate-900 dark:text-white mb-2">Resource Booking</h1>
          <p className="text-slate-600 dark:text-slate-400">Book study rooms, labs, and other resources</p>
        </div>

        <div className="mb-6 flex gap-4 border-b border-slate-200 dark:border-slate-700 overflow-x-auto pb-1">
          {['my-bookings', 'book', user?.role === 'faculty' && 'approvals']
            .filter(Boolean)
            .map(tab => (
              <button
                key={tab as string}
                onClick={() => setActiveTab(tab as any)}
                className={`px-4 py-3 font-medium border-b-2 transition-colors -mb-px ${activeTab === tab
                  ? 'border-blue-600 text-blue-600 dark:text-blue-400'
                  : 'border-transparent text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-300'
                  }`}
              >
                {tab === 'my-bookings' && 'My Bookings'}
                {tab === 'book' && 'Book Resource'}
                {tab === 'approvals' && 'Pending Approvals'}
              </button>
            ))}
        </div>

        {activeTab === 'my-bookings' && (
          <div className="space-y-4">
            {bookings.length > 0 ? (
              bookings.map((booking, index) => (
                <motion.div
                  key={booking.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.05 }}
                >
                  <Card>
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                          <h3 className="text-lg font-semibold text-slate-900 dark:text-white">
                            {booking.resourceName}
                          </h3>
                          <Badge variant={statusColors[booking.status as keyof typeof statusColors]}>
                            {booking.status.charAt(0).toUpperCase() + booking.status.slice(1)}
                          </Badge>
                        </div>
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-4 text-sm">
                          <div className="flex items-center gap-2 text-slate-600 dark:text-slate-400">
                            <Calendar size={16} />
                            {booking.date ? format(parseISO(booking.date), 'MMM dd, yyyy') : 'N/A'}
                          </div>
                          <div className="flex items-center gap-2 text-slate-600 dark:text-slate-400">
                            <Clock size={16} />
                            {booking.startTime} - {booking.endTime}
                          </div>
                          <div className="flex items-center gap-2 text-slate-600 dark:text-slate-400">
                            <Users size={16} />
                            {booking.resourceType === 'study_room' && booking.resourceName.includes('Faculty') ? 'Meeting' : booking.resourceType}
                          </div>
                          <div className="text-slate-600 dark:text-slate-400">
                            {booking.purpose}
                          </div>
                        </div>
                        {booking.approvalDate && (
                          <p className="text-xs text-slate-500 dark:text-slate-400 mt-3">
                            Approved on {format(parseISO(booking.approvalDate), 'MMM dd, yyyy')} by {booking.approvedBy}
                          </p>
                        )}
                      </div>
                    </div>
                  </Card>
                </motion.div>
              ))
            ) : (
              <Card>
                <div className="text-center py-12">
                  <Calendar size={48} className="mx-auto text-slate-300 dark:text-slate-600 mb-4" />
                  <p className="text-slate-600 dark:text-slate-400">No bookings yet</p>
                  <Button size="sm" className="mt-4" onClick={() => setActiveTab('book')}>
                    Book a Resource
                  </Button>
                </div>
              </Card>
            )}
          </div>
        )}

        {activeTab === 'book' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 space-y-6">
              <Card>
                <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-6">
                  Create New Booking
                </h2>
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                      Resource Type
                    </label>
                    <select
                      value={resourceType}
                      onChange={(e) => {
                        setResourceType(e.target.value);
                        setSelectedResource('');
                      }}
                      className="w-full px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                    >
                      <option value="library">Library Seat</option>
                      <option value="study_room">Study Room</option>
                      <option value="lab">Lab Slot</option>
                      <option value="equipment">Equipment</option>
                      <option value="schedule_meet">Schedule Meet (Faculty)</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                      Select Resource
                    </label>
                    <select
                      value={selectedResource}
                      onChange={(e) => setSelectedResource(e.target.value)}
                      className="w-full px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                    >
                      <option value="">-- Select --</option>
                      {filteredResources.map(r => (
                        <option key={r.id} value={r.id}>{r.name} ({r.location})</option>
                      ))}
                    </select>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <Input
                      type="date"
                      label="Date"
                      value={selectedDate}
                      onChange={(e) => setSelectedDate(e.target.value)}
                    />
                    <Input
                      type="time"
                      label="Start Time"
                      value={startTime}
                      onChange={(e) => setStartTime(e.target.value)}
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <Input
                      type="time"
                      label="End Time"
                      value={endTime}
                      onChange={(e) => setEndTime(e.target.value)}
                    />
                    <Input
                      type="number"
                      label="Duration (hours)"
                      value={duration > 0 ? duration.toFixed(2) : ''}
                      placeholder="Auto-calculated"
                      readOnly
                      className="bg-slate-50 dark:bg-slate-800"
                    />
                  </div>

                  <Input
                    label="Purpose"
                    placeholder="e.g., Group study, Assignment work"
                    value={purpose}
                    onChange={(e) => setPurpose(e.target.value)}
                  />

                  <Button
                    fullWidth
                    onClick={handleCreateBooking}
                    disabled={!selectedResource || !selectedDate || !startTime || !endTime || actionLoading === 'create'}
                  >
                    {actionLoading === 'create' ? 'Reserving...' : 'Reserve Resource'}
                  </Button>
                </div>
              </Card>
            </div>

            <div className="space-y-4">
              <Card>
                <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-4">
                  Available Resources
                </h3>
                <div className="space-y-3">
                  {filteredResources.length > 0 ? (
                    filteredResources.map(resource => (
                      <div
                        key={resource.id}
                        className="p-3 bg-slate-50 dark:bg-slate-700/50 rounded-lg"
                      >
                        <p className="font-medium text-slate-900 dark:text-white">
                          {resource.name}
                        </p>
                        <div className="text-sm text-slate-600 dark:text-slate-400 mt-2 space-y-1">
                          <p className="flex items-center gap-2">
                            <MapPin size={14} /> {resource.location}
                          </p>
                          {resource.capacity && (
                            <p className="flex items-center gap-2">
                              <Users size={14} /> Capacity: {resource.capacity}
                            </p>
                          )}
                          <p className="flex items-center gap-2">
                            <CheckCircle size={14} /> Available: {resource.available}
                          </p>
                        </div>
                      </div>
                    ))
                  ) : (
                    <p className="text-slate-500 dark:text-slate-400 text-sm">No resources available for this category.</p>
                  )}
                </div>
              </Card>
            </div>
          </div>
        )}

        {activeTab === 'approvals' && user?.role === 'faculty' && (
          <div className="space-y-4">
            {pendingBookings.length > 0 ? (
              pendingBookings.map((booking, index) => (
                <motion.div
                  key={booking.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.05 }}
                >
                  <Card>
                    <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                      <div className="flex-1">
                        <h3 className="text-lg font-semibold text-slate-900 dark:text-white">
                          {booking.resourceName}
                        </h3>
                        <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
                          Requested by {booking.userName}
                        </p>
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-4 text-sm">
                          <div className="flex items-center gap-2 text-slate-600 dark:text-slate-400">
                            <Calendar size={16} />
                            {booking.date ? format(parseISO(booking.date), 'MMM dd, yyyy') : 'N/A'}
                          </div>
                          <div className="flex items-center gap-2 text-slate-600 dark:text-slate-400">
                            <Clock size={16} />
                            {booking.startTime} - {booking.endTime}
                          </div>
                          <div className="text-slate-600 dark:text-slate-400">
                            {booking.purpose}
                          </div>
                        </div>
                      </div>
                      <div className="flex gap-2 w-full sm:w-auto">
                        <Button
                          size="sm"
                          className="bg-green-600 hover:bg-green-700 flex-1 sm:flex-none"
                          onClick={() => handleUpdateStatus(booking.id, 'approved')}
                          disabled={actionLoading === booking.id}
                        >
                          <CheckCircle size={16} className="mr-1" />
                          Approve
                        </Button>
                        <Button
                          size="sm"
                          variant="danger"
                          className="flex-1 sm:flex-none"
                          onClick={() => handleUpdateStatus(booking.id, 'rejected')}
                          disabled={actionLoading === booking.id}
                        >
                          <AlertCircle size={16} className="mr-1" />
                          Reject
                        </Button>
                      </div>
                    </div>
                  </Card>
                </motion.div>
              ))
            ) : (
              <Card>
                <div className="text-center py-12">
                  <CheckCircle size={48} className="mx-auto text-slate-300 dark:text-slate-600 mb-4" />
                  <p className="text-slate-600 dark:text-slate-400">No pending approvals</p>
                </div>
              </Card>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
