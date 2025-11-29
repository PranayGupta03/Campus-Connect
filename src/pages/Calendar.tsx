import { useState, useEffect } from 'react';
import { Card, Badge, Button, TextArea } from '../components/common';
import { mockDataService } from '../services/mockData';
import { announcementService } from '../services/announcementService';
import { googleCalendarService } from '../services/googleCalendarService';
import { Event } from '../types';
import {
  Calendar,
  ChevronLeft,
  ChevronRight,
  Clock,
  MapPin,
  Loader2,
  X
} from 'lucide-react';
import {
  format,
  parseISO,
  startOfMonth,
  endOfMonth,
  eachDayOfInterval,
  startOfWeek,
  endOfWeek,
  isSameMonth,
  isSameDay
} from 'date-fns';
import { motion, AnimatePresence } from 'framer-motion';

interface DateNote {
  date: string;
  note: string;
  createdAt: string;
}

export const CalendarPage = () => {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [events, setEvents] = useState<Event[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [dateNotes, setDateNotes] = useState<DateNote[]>([]);
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [showNoteModal, setShowNoteModal] = useState(false);
  const [noteText, setNoteText] = useState('');

  useEffect(() => {
    const fetchAllData = async () => {
      setIsLoading(true);
      const now = new Date();
      const start = new Date(now.getFullYear(), 0, 1);
      const end = new Date(now.getFullYear() + 1, 11, 31);

      // Google Calendar events
      const googleEvents = await googleCalendarService.getEvents(start, end);

      // Mock events (local/test events)
      const mockEvents = mockDataService.getEvents() as Event[];

      // Announcements as all-day events
      const announcements = await announcementService.getAnnouncements();
      const announcementEvents: Event[] = announcements
        .filter((a: any) => a.date)
        .map((a: any) => ({
          id: a.id,
          title: a.title,
          description: a.content || '',
          date: a.date!,
          startTime: 'All Day',
          endTime: '',
          location: 'Announcement',
          category: 'announcement' as const,
          capacity: 0,
          registrations: 0,
          organizerId: a.authorId || 'system',
          organizerName: a.authorName || 'System',
          createdAt: a.createdAt || new Date().toISOString()
        }));

      const combinedEvents: Event[] = [
        ...googleEvents,
        ...mockEvents,
        ...announcementEvents
      ];

      setEvents(combinedEvents);
      setIsLoading(false);
    };

    fetchAllData();

    // Load notes from localStorage
    const savedNotes = typeof window !== 'undefined'
      ? localStorage.getItem('calendarNotes')
      : null;
    if (savedNotes) {
      setDateNotes(JSON.parse(savedNotes));
    }
  }, []);

  const upcomingEvents = events
    .filter(e => new Date(e.date) >= new Date())
    .sort(
      (a, b) =>
        new Date(a.date).getTime() - new Date(b.date).getTime()
    )
    .slice(0, 5);

  const monthStart = startOfMonth(currentDate);
  const monthEnd = endOfMonth(currentDate);
  const weekStart = startOfWeek(monthStart);
  const weekEnd = endOfWeek(monthEnd);

  const days = eachDayOfInterval({ start: weekStart, end: weekEnd });

  const getEventsForDate = (date: Date) => {
    return events.filter(e => {
      const eventDate = parseISO(e.date);
      return isSameDay(eventDate, date);
    });
  };

  const getNoteForDate = (date: Date) => {
    const dateStr = format(date, 'yyyy-MM-dd');
    return dateNotes.find(note => note.date === dateStr);
  };

  const handleDateClick = (date: Date) => {
    setSelectedDate(date);
    const existingNote = getNoteForDate(date);
    if (existingNote) {
      setNoteText(existingNote.note);
    } else {
      setNoteText('');
    }
    setShowNoteModal(true);
  };

  const handleSaveNote = () => {
    if (!selectedDate || !noteText.trim()) return;

    const dateStr = format(selectedDate, 'yyyy-MM-dd');
    const newNote: DateNote = {
      date: dateStr,
      note: noteText,
      createdAt: new Date().toISOString()
    };

    const updatedNotes = dateNotes.filter(n => n.date !== dateStr);
    updatedNotes.push(newNote);

    setDateNotes(updatedNotes);
    localStorage.setItem('calendarNotes', JSON.stringify(updatedNotes));

    setShowNoteModal(false);
    setNoteText('');
    setSelectedDate(null);
  };

  const handleDeleteNote = () => {
    if (!selectedDate) return;

    const dateStr = format(selectedDate, 'yyyy-MM-dd');
    const updatedNotes = dateNotes.filter(n => n.date !== dateStr);

    setDateNotes(updatedNotes);
    localStorage.setItem('calendarNotes', JSON.stringify(updatedNotes));

    setShowNoteModal(false);
    setNoteText('');
    setSelectedDate(null);
  };

  const importantDates = dateNotes.sort(
    (a, b) =>
      new Date(a.date).getTime() - new Date(b.date).getTime()
  );

  const renderCalendar = () => {
    return (
      <div className="grid grid-cols-7 gap-2">
        {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
          <div
            key={day}
            className="text-center font-bold text-slate-700 dark:text-slate-300 py-2"
          >
            {day}
          </div>
        ))}
        {days.map(day => {
          const dayEvents = getEventsForDate(day);
          const dayNote = getNoteForDate(day);
          const isCurrentMonth = isSameMonth(day, currentDate);
          const isToday = isSameDay(day, new Date());

          return (
            <motion.div
              key={day.toString()}
              whileHover={{ scale: 1.02 }}
              className={`p-1 md:p-2 min-h-20 md:min-h-28 border rounded-lg cursor-pointer transition-all ${isCurrentMonth
                ? 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 hover:shadow-md'
                : 'bg-slate-100 dark:bg-slate-900 border-slate-300 dark:border-slate-600 opacity-50'
                } ${isToday ? 'ring-2 ring-blue-500' : ''}`}
              onClick={() => handleDateClick(day)}
            >
              <p
                className={`font-semibold text-xs md:text-sm mb-1 md:mb-2 ${isCurrentMonth
                  ? 'text-slate-900 dark:text-white'
                  : 'text-slate-500 dark:text-slate-400'
                  } ${isToday ? 'text-blue-600 dark:text-blue-400' : ''}`}
              >
                {format(day, 'd')}
              </p>
              <div className="space-y-1">
                {dayEvents.slice(0, 1).map(event => (
                  <div
                    key={event.id}
                    className="text-[10px] md:text-xs p-0.5 md:p-1 bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-300 rounded truncate"
                    title={event.title}
                  >
                    {event.title}
                  </div>
                ))}
                {dayNote && (
                  <div
                    className="text-[10px] md:text-xs p-0.5 md:p-1 bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 rounded line-clamp-2"
                    title={dayNote.note}
                  >
                    📝 {dayNote.note}
                  </div>
                )}
                {dayEvents.length > 1 && (
                  <p className="text-[10px] md:text-xs text-slate-500 dark:text-slate-400">
                    +{dayEvents.length - 1} more
                  </p>
                )}
              </div>
            </motion.div>
          );
        })}
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-950 dark:to-slate-900 pt-20 pb-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-slate-900 dark:text-white mb-2">
            Calendar
          </h1>
          <p className="text-slate-600 dark:text-slate-400">
            Manage your schedule, events, announcements & notes
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            <Card>
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-bold text-slate-900 dark:text-white">
                  {format(currentDate, 'MMMM yyyy')}
                </h2>
                <div className="flex gap-2">
                  <button
                    onClick={() =>
                      setCurrentDate(
                        new Date(
                          currentDate.getFullYear(),
                          currentDate.getMonth() - 1
                        )
                      )
                    }
                    className="p-2 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-lg transition-colors"
                  >
                    <ChevronLeft size={20} />
                  </button>
                  <button
                    onClick={() => setCurrentDate(new Date())}
                    className="px-4 py-2 bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 rounded-lg text-sm font-medium"
                  >
                    Today
                  </button>
                  <button
                    onClick={() =>
                      setCurrentDate(
                        new Date(
                          currentDate.getFullYear(),
                          currentDate.getMonth() + 1
                        )
                      )
                    }
                    className="p-2 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-lg transition-colors"
                  >
                    <ChevronRight size={20} />
                  </button>
                </div>
              </div>

              {isLoading ? (
                <div className="flex justify-center py-12">
                  <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
                </div>
              ) : (
                renderCalendar()
              )}
            </Card>

            {/* Important Dates Section */}
            {importantDates.length > 0 && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-gradient-to-r from-blue-500 to-blue-600 rounded-lg p-6 shadow-lg"
              >
                <div className="flex items-center gap-2 mb-4">
                  <Calendar className="w-5 h-5 text-white" />
                  <h3 className="text-lg font-bold text-white">
                    Important Dates & Notes
                  </h3>
                </div>
                <div className="space-y-3">
                  {importantDates.map(note => (
                    <motion.div
                      key={note.date}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      className="bg-white/10 backdrop-blur-sm rounded-lg p-4 border border-white/20"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex-1">
                          <p className="text-white font-semibold text-sm mb-1">
                            {format(
                              parseISO(note.date),
                              'EEEE, MMMM dd, yyyy'
                            )}
                          </p>
                          <p className="text-blue-100 text-sm">
                            {note.note}
                          </p>
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </div>
              </motion.div>
            )}
          </div>

          <div>
            <Card>
              <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-4 flex items-center gap-2">
                <Calendar className="w-5 h-5" />
                Upcoming Events
              </h3>
              <div className="space-y-3">
                {isLoading ? (
                  <div className="flex justify-center py-4">
                    <Loader2 className="w-6 h-6 animate-spin text-blue-600" />
                  </div>
                ) : upcomingEvents.length === 0 ? (
                  <p className="text-slate-500 text-sm">
                    No upcoming events found.
                  </p>
                ) : (
                  upcomingEvents.map(event => (
                    <div
                      key={event.id}
                      className="p-3 bg-slate-50 dark:bg-slate-700/50 rounded-lg"
                    >
                      <p className="font-semibold text-sm text-slate-900 dark:text-white truncate">
                        {event.title}
                      </p>
                      <div className="space-y-1 mt-2">
                        <div className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-400">
                          <Calendar size={12} />
                          {format(parseISO(event.date), 'MMM dd, yyyy')}
                        </div>
                        <div className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-400">
                          <Clock size={12} />
                          {event.startTime}
                          {event.endTime && ` - ${event.endTime}`}
                        </div>
                        <div className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-400">
                          <MapPin size={12} />
                          {event.location}
                        </div>
                      </div>
                      <Badge
                        variant={
                          event.category === 'announcement'
                            ? 'primary'
                            : 'danger'
                        }
                        size="sm"
                        className="mt-2 inline-block capitalize"
                      >
                        {event.category}
                      </Badge>
                    </div>
                  ))
                )}
              </div>
            </Card>
          </div>
        </div>
      </div>

      {/* Note Modal */}
      <AnimatePresence>
        {showNoteModal && selectedDate && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="bg-white dark:bg-slate-800 rounded-lg shadow-xl max-w-md w-full"
            >
              <div className="p-6">
                <div className="flex justify-between items-center mb-4">
                  <h3 className="text-xl font-bold text-slate-900 dark:text-white">
                    Add Note for {format(selectedDate, 'MMM dd, yyyy')}
                  </h3>
                  <button
                    onClick={() => setShowNoteModal(false)}
                    className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-300"
                  >
                    <X size={24} />
                  </button>
                </div>

                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                      Note/Remark
                    </label>
                    <TextArea
                      value={noteText}
                      onChange={e => setNoteText(e.target.value)}
                      placeholder="Enter your note or remark..."
                      rows={4}
                      className="w-full"
                    />
                  </div>

                  <div className="flex gap-3 pt-4">
                    <Button
                      onClick={handleSaveNote}
                      className="flex-1"
                      disabled={!noteText.trim()}
                    >
                      Save Note
                    </Button>
                    {getNoteForDate(selectedDate) && (
                      <Button
                        onClick={handleDeleteNote}
                        variant="outline"
                        className="bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 hover:bg-red-100 dark:hover:bg-red-900/30"
                      >
                        Delete
                      </Button>
                    )}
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
