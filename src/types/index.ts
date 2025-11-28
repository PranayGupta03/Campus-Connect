export type UserRole = 'student' | 'faculty' | 'admin';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  course?: string;
  department?: string;
  year?: number;
  avatar?: string;
  bio?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Event {
  id: string;
  title: string;
  description: string;
  date: string;
  startTime: string;
  endTime: string;
  location: string;
  category: 'academic' | 'social' | 'workshop' | 'competition' | 'other';
  capacity: number;
  registrations: number;
  organizerId: string;
  organizerName: string;
  image?: string;
  createdAt: string;
}

export interface Class {
  id: string;
  code: string;
  title: string;
  instructor: string;
  instructorId: string;
  schedule: ClassSchedule[];
  room: string;
  students: number;
  credits: number;
}

export interface ClassSchedule {
  day: string;
  startTime: string;
  endTime: string;
}

export interface Booking {
  id: string;
  userId: string;
  userName: string;
  resourceType: 'library' | 'study_room' | 'lab' | 'equipment';
  resourceName: string;
  date: string;
  startTime: string;
  endTime: string;
  purpose: string;
  status: 'pending' | 'approved' | 'rejected' | 'completed' | 'cancelled';
  createdAt: string;
  approvedBy?: string;
  approvalDate?: string;
}

export interface Discussion {
  id: string;
  title: string;
  content: string;
  category: 'general' | 'academic' | 'events' | 'resources';
  authorId: string;
  authorName: string;
  authorRole: UserRole;
  authorAvatar?: string;
  replies: number;
  likes: number;
  views: number;
  createdAt: string;
  updatedAt: string;
  comments?: Comment[];
}

export interface Comment {
  id: string;
  content: string;
  authorId: string;
  authorName: string;
  authorRole: UserRole;
  authorAvatar?: string;
  likes: number;
  createdAt: string;
  replies?: Comment[];
}

export interface Notification {
  id: string;
  userId: string;
  title: string;
  message: string;
  type: 'event' | 'booking' | 'discussion' | 'system' | 'announcement';
  read: boolean;
  link?: string;
  createdAt: string;
}

export interface Connection {
  id: string;
  userId: string;
  connectedUserId: string;
  connectedUserName: string;
  connectedUserAvatar?: string;
  connectedUserRole: UserRole;
  course?: string;
  year?: number;
  status: 'connected' | 'pending' | 'blocked';
  createdAt: string;
}

export interface Announcement {
  id: string;
  title: string;
  content: string;
  authorId: string;
  authorName: string;
  priority: 'low' | 'medium' | 'high';
  createdAt: string;
}

export interface Resource {
  id: string;
  name: string;
  type: 'library' | 'study_room' | 'lab' | 'equipment';
  capacity?: number;
  location: string;
  available: number;
  description?: string;
}
