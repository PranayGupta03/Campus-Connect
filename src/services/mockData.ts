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
  },
  {
    id: 'student3',
    name: 'Mike Chen',
    email: 'mike@campus.edu',
    role: 'student',
    course: 'Electrical Engineering',
    department: 'Engineering',
    year: 2,
    avatar: 'https://i.pravatar.cc/150?img=5',
    bio: 'Interested in circuit design',
    createdAt: '2024-01-10',
    updatedAt: '2024-11-01'
  },
  {
    id: 'student4',
    name: 'Emma Davis',
    email: 'emma@campus.edu',
    role: 'student',
    course: 'Computer Science',
    department: 'Engineering',
    year: 1,
    avatar: 'https://i.pravatar.cc/150?img=6',
    bio: 'First year CS student',
    createdAt: '2024-01-12',
    updatedAt: '2024-11-01'
  },
  {
    id: 'student5',
    name: 'David Wilson',
    email: 'david@campus.edu',
    role: 'student',
    course: 'Computer Science',
    department: 'Engineering',
    year: 1,
    avatar: 'https://i.pravatar.cc/150?img=7',
    bio: 'Exploring programming languages',
    createdAt: '2024-01-15',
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
    branch: '23CSE',
    authorId: 'student1',
    authorName: 'Alex Johnson',
    authorRole: 'student',
    authorAvatar: 'https://i.pravatar.cc/150?img=1',
    replies: 5,
    upvotes: 15,
    downvotes: 3,
    likes: 12,
    views: 47,
    createdAt: '2024-11-20',
    updatedAt: '2024-11-21',
    comments: [
      {
        id: 'comment1',
        content: 'Great question! Always make sure to use hooks at the top level of your component and only call them from React functions.',
        authorId: 'faculty1',
        authorName: 'Dr. Michael Brown',
        authorRole: 'faculty',
        authorAvatar: 'https://i.pravatar.cc/150?img=3',
        upvotes: 8,
        downvotes: 0,
        likes: 8,
        createdAt: '2024-11-21'
      },
      {
        id: 'comment2',
        content: 'I found this custom hook for form handling really helpful!',
        authorId: 'student2',
        authorName: 'Sarah Williams',
        authorRole: 'student',
        authorAvatar: 'https://i.pravatar.cc/150?img=2',
        upvotes: 5,
        downvotes: 1,
        likes: 4,
        createdAt: '2024-11-21'
      }
    ]
  },
  {
    id: 'disc2',
    title: 'Study group for final exams',
    content: 'Anyone interested in forming a study group for Computer Science finals? We can meet in the library or study rooms.',
    category: 'general',
    branch: '23CSE',
    authorId: 'student2',
    authorName: 'Sarah Williams',
    authorRole: 'student',
    authorAvatar: 'https://i.pravatar.cc/150?img=2',
    replies: 8,
    upvotes: 23,
    downvotes: 2,
    likes: 21,
    views: 62,
    createdAt: '2024-11-19',
    updatedAt: '2024-11-22',
    comments: [
      {
        id: 'comment3',
        content: 'I\'m interested! When are you planning to meet?',
        authorId: 'student1',
        authorName: 'Alex Johnson',
        authorRole: 'student',
        authorAvatar: 'https://i.pravatar.cc/150?img=1',
        upvotes: 3,
        downvotes: 0,
        likes: 3,
        createdAt: '2024-11-20'
      }
    ]
  },
  {
    id: 'disc3',
    title: 'Circuit Analysis Tips for 23EEE',
    content: 'Struggling with the recent circuit analysis assignment? Let\'s discuss approaches and share resources.',
    category: 'academic',
    branch: '23EEE',
    authorId: 'student3',
    authorName: 'Mike Chen',
    authorRole: 'student',
    authorAvatar: 'https://i.pravatar.cc/150?img=5',
    replies: 12,
    upvotes: 34,
    downvotes: 1,
    likes: 33,
    views: 89,
    createdAt: '2024-11-18',
    updatedAt: '2024-11-22',
    comments: [
      {
        id: 'comment4',
        content: 'The nodal analysis method worked best for me. Check the textbook chapter 4.',
        authorId: 'faculty1',
        authorName: 'Dr. Michael Brown',
        authorRole: 'faculty',
        authorAvatar: 'https://i.pravatar.cc/150?img=3',
        upvotes: 12,
        downvotes: 0,
        likes: 12,
        createdAt: '2024-11-19'
      }
    ]
  },
  {
    id: 'disc4',
    title: 'Welcome 24CSE Freshers!',
    content: 'Welcome all new Computer Science students! Feel free to ask any questions about campus life, courses, or anything else.',
    category: 'general',
    branch: '24CSE',
    authorId: 'faculty1',
    authorName: 'Dr. Michael Brown',
    authorRole: 'faculty',
    authorAvatar: 'https://i.pravatar.cc/150?img=3',
    replies: 25,
    upvotes: 45,
    downvotes: 0,
    likes: 45,
    views: 156,
    createdAt: '2024-11-15',
    updatedAt: '2024-11-22',
    comments: [
      {
        id: 'comment5',
        content: 'Thanks for the warm welcome! Any tips for first-year CS students?',
        authorId: 'student4',
        authorName: 'Emma Davis',
        authorRole: 'student',
        authorAvatar: 'https://i.pravatar.cc/150?img=6',
        upvotes: 8,
        downvotes: 0,
        likes: 8,
        createdAt: '2024-11-16'
      }
    ]
  },
  {
    id: 'disc5',
    title: 'Electrical Workshop Announcement - 24EEE',
    content: 'There will be a mandatory electrical workshop next week for all 24EEE students. Bring your safety equipment.',
    category: 'events',
    branch: '24EEE',
    authorId: 'faculty2',
    authorName: 'Prof. Emily Davis',
    authorRole: 'faculty',
    authorAvatar: 'https://i.pravatar.cc/150?img=4',
    replies: 3,
    upvotes: 18,
    downvotes: 1,
    likes: 17,
    views: 42,
    createdAt: '2024-11-22',
    updatedAt: '2024-11-22',
    comments: []
  },
  {
    id: 'disc6',
    title: 'Python vs JavaScript for beginners',
    content: 'Which programming language would you recommend for someone starting their coding journey?',
    category: 'academic',
    branch: '24CSE',
    authorId: 'student5',
    authorName: 'David Wilson',
    authorRole: 'student',
    authorAvatar: 'https://i.pravatar.cc/150?img=7',
    replies: 15,
    upvotes: 28,
    downvotes: 4,
    likes: 24,
    views: 78,
    createdAt: '2024-11-21',
    updatedAt: '2024-11-22',
    comments: [
      {
        id: 'comment6',
        content: 'Python is great for beginners due to its simple syntax!',
        authorId: 'student1',
        authorName: 'Alex Johnson',
        authorRole: 'student',
        authorAvatar: 'https://i.pravatar.cc/150?img=1',
        upvotes: 6,
        downvotes: 1,
        likes: 5,
        createdAt: '2024-11-21'
      }
    ]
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