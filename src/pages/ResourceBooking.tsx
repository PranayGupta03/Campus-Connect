import { useState } from 'react';
import { Card, Badge, Button, Input } from '../components/common';
import { mockDataService } from '../services/mockData';
import { useAuth } from '../contexts/AuthContext';
import { Calendar, MapPin, Users, Clock, CheckCircle, AlertCircle, Trash2 } from 'lucide-react';
import { format, parseISO } from 'date-fns';
import { motion } from 'framer-motion';

export const ResourceBooking = () => {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState<'book' | 'my-bookings' | 'approvals'>('my-bookings');
  const [resourceType, setResourceType] = useState('study_room');

  const resources = mockDataService.getResources();
  const bookings = mockDataService.getBookingsByUser(user?.id || '');
  const allBookings = mockDataService.getBookings();
  const pendingBookings = allBookings.filter(b => b.status === 'pending');

  const statusColors = {
    approved: 'success',
    pending: 'warning',
    rejected: 'danger',
    completed: 'default',
    cancelled: 'danger'
  } as const;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-950 dark:to-slate-900 pt-20 pb-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-slate-900 dark:text-white mb-2">Resource Booking</h1>
          <p className="text-slate-600 dark:text-slate-400">Book study rooms, labs, and other resources</p>
        </div>

        <div className="mb-6 flex gap-4 border-b border-slate-200 dark:border-slate-700">
          {['my-bookings', 'book', user?.role === 'faculty' && 'approvals']
            .filter(Boolean)
            .map(tab => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab as any)}
                className={`px-4 py-3 font-medium border-b-2 transition-colors -mb-px ${
                  activeTab === tab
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
                            {format(parseISO(booking.date), 'MMM dd, yyyy')}
                          </div>
                          <div className="flex items-center gap-2 text-slate-600 dark:text-slate-400">
                            <Clock size={16} />
                            {booking.startTime} - {booking.endTime}
                          </div>
                          <div className="flex items-center gap-2 text-slate-600 dark:text-slate-400">
                            <Users size={16} />
                            {booking.resourceType}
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
                      {booking.status === 'approved' && (
                        <Button variant="danger" size="sm" className="ml-4">
                          <Trash2 size={16} />
                          Cancel
                        </Button>
                      )}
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
                      onChange={(e) => setResourceType(e.target.value)}
                      className="w-full px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                    >
                      <option value="library">Library Seat</option>
                      <option value="study_room">Study Room</option>
                      <option value="lab">Lab Slot</option>
                      <option value="equipment">Equipment</option>
                    </select>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <Input type="date" label="Date" />
                    <Input type="time" label="Start Time" />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <Input type="time" label="End Time" />
                    <Input type="number" label="Duration (hours)" placeholder="2" />
                  </div>

                  <Input label="Purpose" placeholder="e.g., Group study, Assignment work" />

                  <Button fullWidth>Reserve Resource</Button>
                </div>
              </Card>
            </div>

            <div className="space-y-4">
              <Card>
                <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-4">
                  Available Resources
                </h3>
                <div className="space-y-3">
                  {resources
                    .filter(r => r.type === resourceType)
                    .map(resource => (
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
                    ))}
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
                    <div className="flex items-start justify-between">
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
                            {format(parseISO(booking.date), 'MMM dd, yyyy')}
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
                      <div className="flex gap-2 ml-4">
                        <Button size="sm" className="bg-green-600 hover:bg-green-700">
                          <CheckCircle size={16} />
                          Approve
                        </Button>
                        <Button size="sm" variant="danger">
                          <AlertCircle size={16} />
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
