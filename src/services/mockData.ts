import { User, Event, Class, Booking, Discussion, Notification, Connection, Announcement, Resource, Comment } from '../types';

const MOCK_USERS: User[] = [
  {
    id: 'student1',
    name: 'Alex Johnson',
    email: 'alex@campus.edu',
    role: 'student',
    course: 'Computer Science',
    department: 'Engineering',
    year: 2,
    avatar: 'https://i.pravatar.cc/150?img=1',
    bio: 'Passionate about web development',
    createdAt: '2024-01-01',
    updatedAt: '2024-11-01'
  },
  {
    id: 'student2',
    name: 'Sarah Williams',
    email: 'sarah@campus.edu',
    role: 'student',
    course: 'Business Administration',
    department: 'Business',
    year: 3,
    avatar: 'https://i.pravatar.cc/150?img=2',
    bio: 'Entrepreneurship enthusiast',
    createdAt: '2024-01-05',
    updatedAt: '2024-11-01'
  },
  {
    id: 'faculty1',
    name: 'Dr. Michael Brown',
    email: 'mbrown@campus.edu',
    role: 'faculty',
    department: 'Engineering',
    avatar: 'https://i.pravatar.cc/150?img=3',
    bio: 'Professor of Computer Science',
    createdAt: '2023-01-01',
    updatedAt: '2024-11-01'
  },
  {
    id: 'faculty2',
    name: 'Prof. Emily Davis',
    email: 'edavis@campus.edu',
    role: 'faculty',
    department: 'Business',
    avatar: 'https://i.pravatar.cc/150?img=4',
    bio: 'Associate Professor of Management',
    createdAt: '2023-01-05',
    updatedAt: '2024-11-01'
  }
];

const MOCK_EVENTS: Event[] = [
  {
    id: 'event1',
    title: 'Web Development Bootcamp',
    description: 'Learn modern web development with React and Node.js',
    date: '2024-12-15',
    startTime: '10:00',
    endTime: '16:00',
    location: 'Tech Building, Room 101',
    category: 'workshop',
    capacity: 50,
    registrations: 32,
    organizerId: 'faculty1',
    organizerName: 'Dr. Michael Brown',
    createdAt: '2024-11-20'
  },
  {
    id: 'event2',
    title: 'Annual Coding Competition',
    description: 'Showcase your coding skills and win prizes',
    date: '2024-12-20',
    startTime: '09:00',
    endTime: '17:00',
    location: 'Main Auditorium',
    category: 'competition',
    capacity: 100,
    registrations: 67,
    organizerId: 'faculty1',
    organizerName: 'Dr. Michael Brown',
    createdAt: '2024-11-18'
  },
  {
    id: 'event3',
    title: 'Campus Cultural Night',
    description: 'Celebrate diversity and culture on campus',
    date: '2024-12-10',
    startTime: '18:00',
    endTime: '22:00',
    location: 'Central Amphitheater',
    category: 'social',
    capacity: 200,
    registrations: 145,
    organizerId: 'student1',
    organizerName: 'Alex Johnson',
    createdAt: '2024-11-15'
  }
];

const MOCK_CLASSES: Class[] = [
  {
    id: 'class1',
    code: 'CS101',
    title: 'Introduction to Computer Science',
    instructor: 'Dr. Michael Brown',
    instructorId: 'faculty1',
    schedule: [
      { day: 'Monday', startTime: '09:00', endTime: '10:30' },
      { day: 'Wednesday', startTime: '09:00', endTime: '10:30' },
      { day: 'Friday', startTime: '09:00', endTime: '10:30' }
    ],
    room: 'Tech Building 101',
    students: 45,
    credits: 3
  },
  {
    id: 'class2',
    code: 'BUS201',
    title: 'Business Management',
    instructor: 'Prof. Emily Davis',
    instructorId: 'faculty2',
    schedule: [
      { day: 'Tuesday', startTime: '10:00', endTime: '11:30' },
      { day: 'Thursday', startTime: '10:00', endTime: '11:30' }
    ],
    room: 'Business Center 204',
    students: 38,
    credits: 3
  }
];

const MOCK_BOOKINGS: Booking[] = [
  {
    id: 'booking1',
    userId: 'student1',
    userName: 'Alex Johnson',
    resourceType: 'study_room',
    resourceName: 'Study Room A',
    date: '2024-12-05',
    startTime: '14:00',
    endTime: '16:00',
    purpose: 'Group project meeting',
    status: 'approved',
    createdAt: '2024-11-25',
    approvedBy: 'faculty1',
    approvalDate: '2024-11-25'
  },
  {
    id: 'booking2',
    userId: 'student2',
    userName: 'Sarah Williams',
    resourceType: 'library',
    resourceName: 'Library Desk 5',
    date: '2024-12-06',
    startTime: '09:00',
    endTime: '12:00',
    purpose: 'Research and study',
    status: 'approved',
    createdAt: '2024-11-24',
    approvedBy: 'faculty1',
    approvalDate: '2024-11-24'
  },
  {
    id: 'booking3',
    userId: 'student1',
    userName: 'Alex Johnson',
    resourceType: 'lab',
    resourceName: 'Lab 3',
    date: '2024-12-08',
    startTime: '15:00',
    endTime: '17:00',
    purpose: 'Programming assignment',
    status: 'pending',
    createdAt: '2024-11-26'
  }
];

const MOCK_DISCUSSIONS: Discussion[] = [
  {
    id: 'disc1',
    title: 'Best practices for React hooks',
    content: 'What are the best practices when using React hooks? I\'m especially interested in custom hooks.',
    category: 'academic',
    authorId: 'student1',
    authorName: 'Alex Johnson',
    authorRole: 'student',
    authorAvatar: 'https://i.pravatar.cc/150?img=1',
    replies: 5,
    likes: 12,
    views: 47,
    createdAt: '2024-11-20',
    updatedAt: '2024-11-21',
    comments: [
      {
        id: 'comment1',
        content: 'Great question! Here are some key practices...',
        authorId: 'faculty1',
        authorName: 'Dr. Michael Brown',
        authorRole: 'faculty',
        authorAvatar: 'https://i.pravatar.cc/150?img=3',
        likes: 8,
        createdAt: '2024-11-21'
      }
    ]
  },
  {
    id: 'disc2',
    title: 'Study group for final exams',
    content: 'Anyone interested in forming a study group? We can meet in the library or study rooms.',
    category: 'general',
    authorId: 'student2',
    authorName: 'Sarah Williams',
    authorRole: 'student',
    authorAvatar: 'https://i.pravatar.cc/150?img=2',
    replies: 8,
    likes: 15,
    views: 62,
    createdAt: '2024-11-19',
    updatedAt: '2024-11-22'
  }
];

const MOCK_NOTIFICATIONS: Notification[] = [
  {
    id: 'notif1',
    userId: 'student1',
    title: 'Event Registered',
    message: 'You have successfully registered for Web Development Bootcamp',
    type: 'event',
    read: false,
    link: '/events',
    createdAt: '2024-11-26'
  },
  {
    id: 'notif2',
    userId: 'student1',
    title: 'Booking Approved',
    message: 'Your booking for Study Room A has been approved',
    type: 'booking',
    read: false,
    link: '/bookings',
    createdAt: '2024-11-25'
  },
  {
    id: 'notif3',
    userId: 'student1',
    title: 'New Reply to Discussion',
    message: 'Dr. Michael Brown replied to your discussion on React hooks',
    type: 'discussion',
    read: true,
    link: '/discussions',
    createdAt: '2024-11-21'
  }
];

const MOCK_CONNECTIONS: Connection[] = [
  {
    id: 'conn1',
    userId: 'student1',
    connectedUserId: 'student2',
    connectedUserName: 'Sarah Williams',
    connectedUserAvatar: 'https://i.pravatar.cc/150?img=2',
    connectedUserRole: 'student',
    course: 'Business Administration',
    year: 3,
    status: 'connected',
    createdAt: '2024-10-15'
  }
];

const MOCK_ANNOUNCEMENTS: Announcement[] = [
  {
    id: 'announ1',
    title: 'Campus Maintenance Notice',
    content: 'The library will be undergoing maintenance from Dec 5-7. Please plan accordingly.',
    authorId: 'faculty1',
    authorName: 'Dr. Michael Brown',
    priority: 'high',
    createdAt: '2024-11-26'
  },
  {
    id: 'announ2',
    title: 'Exam Schedule Released',
    content: 'Final exam schedule is now available on the student portal.',
    authorId: 'faculty2',
    authorName: 'Prof. Emily Davis',
    priority: 'high',
    createdAt: '2024-11-25'
  }
];

const MOCK_RESOURCES: Resource[] = [
  {
    id: 'res1',
    name: 'Study Room A',
    type: 'study_room',
    capacity: 6,
    location: 'Building A, 2nd Floor',
    available: 2,
    description: 'Equipped with whiteboard and video conferencing'
  },
  {
    id: 'res2',
    name: 'Library Desk 5',
    type: 'library',
    capacity: 1,
    location: 'Main Library, Reading Section',
    available: 1,
    description: 'Quiet study desk near windows'
  },
  {
    id: 'res3',
    name: 'Lab 3',
    type: 'lab',
    capacity: 30,
    location: 'Tech Building, 3rd Floor',
    available: 12,
    description: 'Programming lab with 30 workstations'
  }
];

export const mockDataService = {
  getUser: (id: string): User | undefined => {
    return MOCK_USERS.find(u => u.id === id);
  },

  getAllUsers: (): User[] => {
    return MOCK_USERS;
  },

  getEvents: (): Event[] => {
    return MOCK_EVENTS;
  },

  getEventById: (id: string): Event | undefined => {
    return MOCK_EVENTS.find(e => e.id === id);
  },

  getClasses: (): Class[] => {
    return MOCK_CLASSES;
  },

  getClassById: (id: string): Class | undefined => {
    return MOCK_CLASSES.find(c => c.id === id);
  },

  getBookings: (): Booking[] => {
    return MOCK_BOOKINGS;
  },

  getBookingsByUser: (userId: string): Booking[] => {
    return MOCK_BOOKINGS.filter(b => b.userId === userId);
  },

  getDiscussions: (): Discussion[] => {
    return MOCK_DISCUSSIONS;
  },

  getDiscussionById: (id: string): Discussion | undefined => {
    return MOCK_DISCUSSIONS.find(d => d.id === id);
  },

  getNotifications: (userId: string): Notification[] => {
    return MOCK_NOTIFICATIONS.filter(n => n.userId === userId);
  },

  getConnections: (userId: string): Connection[] => {
    return MOCK_CONNECTIONS.filter(c => c.userId === userId && c.status === 'connected');
  },

  getAnnouncements: (): Announcement[] => {
    return MOCK_ANNOUNCEMENTS;
  },

  getResources: (): Resource[] => {
    return MOCK_RESOURCES;
  },

  getResourceById: (id: string): Resource | undefined => {
    return MOCK_RESOURCES.find(r => r.id === id);
  }
};
