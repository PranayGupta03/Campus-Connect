# Campus Connect

A comprehensive role-based campus management platform built with React, TypeScript, and Tailwind CSS. Connect with your campus community, manage your academic life, and discover opportunities all in one place.

## Features

### Core Features
- **Role-Based Access**: Distinct experiences for Students, Faculty, and Admin users
- **Responsive Design**: Fully mobile-optimized interface works on all devices
- **Dark Mode**: Toggle between light and dark themes
- **Multi-Language Support**: English and Hindi language options
- **Voice-Enabled Chatbot**: AI assistant with speech recognition and text-to-speech

### For Students
- **Dashboard**: Overview of connections, discussions, events, and notifications
- **Class Management**: View your schedule and course information
- **Event Discovery**: Browse and register for campus events
- **Resource Booking**: Reserve study rooms, library seats, and lab slots
- **Peer Connections**: Find and connect with other students
- **Discussions**: Engage in academic and community forums
- **Calendar**: Manage all your events and bookings in one place

### For Faculty
- **Dashboard**: Monitor student activity and manage classroom operations
- **Class Schedule**: View and manage your teaching schedule
- **Announcements**: Make announcements to your classes
- **Student Discussions**: Monitor and participate in class discussions
- **Event Management**: Create and organize campus events
- **Booking Approvals**: Review and approve student resource bookings
- **Analytics**: View class statistics and engagement metrics

### Chatbot Features
- **Voice-Enabled**: Speak to interact with the assistant (Web Speech API)
- **Bilingual Support**: English and Hindi language options
- **Smart Intents**: Understands common queries like:
  - "Show my classes"
  - "What events are coming?"
  - "Book a study room"
  - "Check my bookings"
  - And more...

## Tech Stack

- **Frontend Framework**: React 18+ with TypeScript
- **Routing**: React Router v7
- **Styling**: Tailwind CSS
- **Animations**: Framer Motion
- **Icons**: Lucide React
- **Date Handling**: date-fns
- **State Management**: React Context API
- **Build Tool**: Vite
- **Package Manager**: npm

## Project Structure

```
src/
├── components/
│   ├── common/              # Reusable UI components (Button, Card, Modal, etc.)
│   ├── dashboard/           # Dashboard components (Student & Faculty)
│   ├── layout/              # Layout components (Navbar, Sidebar)
│   ├── Chatbot.tsx          # Voice-enabled chatbot
│   └── ProtectedRoute.tsx   # Route protection based on auth
├── contexts/
│   ├── AuthContext.tsx      # Authentication state
│   ├── ThemeContext.tsx     # Dark mode toggle
│   ├── LanguageContext.tsx  # Language preference
│   └── ChatbotContext.tsx   # Chatbot state
├── pages/
│   ├── Landing.tsx          # Landing page
│   ├── Login.tsx            # Login page
│   ├── Signup.tsx           # Signup page
│   ├── Dashboard.tsx        # Main dashboard
│   ├── Discussions.tsx      # Discussions forum
│   ├── Connections.tsx      # Peer network
│   ├── ResourceBooking.tsx  # Resource booking
│   ├── Calendar.tsx         # Calendar view
│   ├── Profile.tsx          # User profile
│   └── Settings.tsx         # User settings
├── services/
│   ├── mockData.ts          # Mock data for development
│   └── authService.ts       # Authentication service
├── types/
│   └── index.ts             # TypeScript type definitions
├── App.tsx                  # Main app component
└── main.tsx                 # Application entry point
```

## Getting Started

### Prerequisites
- Node.js 16+
- npm 8+

### Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd campus-connect
```

2. Install dependencies:
```bash
npm install
```

3. Start the development server:
```bash
npm run dev
```

4. Open http://localhost:5173 in your browser

### Build for Production
```bash
npm run build
```

### Preview Production Build
```bash
npm run preview
```

### Run Linter
```bash
npm run lint
```

### Type Check
```bash
npm run typecheck
```

## Demo Accounts

You can login with these demo accounts:

**Student Account**
- Email: `alex@campus.edu`
- Password: `demo`

**Faculty Account**
- Email: `mbrown@campus.edu`
- Password: `demo`

## Features Walkthrough

### 1. Authentication
- Sign up with name, email, password, role (Student/Faculty), and optional course/department
- Login with email and password
- Google OAuth stub (frontend demo)
- Session persists across page refreshes

### 2. Dashboards
- **Student Dashboard**: View connections, discussions, upcoming events, notifications, resource bookings, and quick actions
- **Faculty Dashboard**: Manage classes, make announcements, monitor discussions, approve bookings, and view analytics

### 3. Discussions Forum
- Browse discussions by category (General, Academic, Events, Resources)
- Search for specific topics
- View discussion threads with replies
- See user profiles and badges

### 4. Connections Network
- Find and connect with peers
- See recommended connections based on course/department
- View connection profiles
- Message connections (UI ready)

### 5. Resource Booking
- Book study rooms, library seats, lab slots, and equipment
- View availability calendar
- Manage your bookings (approve, reject, cancel)
- Faculty can approve/reject pending bookings

### 6. Calendar
- View all events, classes, bookings in one calendar
- Multiple view modes (Month, Week, Day)
- Color-coded event categories
- Navigate between time periods

### 7. Voice-Enabled Chatbot
- Click the chatbot button at bottom-right
- Type or speak your question (requires microphone permission)
- Toggle between English and Hindi
- Get instant AI responses with text-to-speech

## Keyboard Shortcuts

- `Enter` in chatbot input: Send message
- `Shift + M` in chatbot: Start voice recognition

## Browser Compatibility

- Chrome/Chromium 90+
- Firefox 88+
- Safari 14+
- Edge 90+

**Note**: Voice features require HTTPS in production and work best on Chrome.

## State Management

The application uses React Context API for state management:

- **AuthContext**: User authentication and profile
- **ThemeContext**: Dark mode preference
- **LanguageContext**: Language selection (English/Hindi)
- **ChatbotContext**: Chatbot state and messages

## Mock Data

The application uses mock data stored in `/src/services/mockData.ts`. This includes:

- 20+ sample users (students and faculty)
- Multiple events and classes
- Discussion threads with comments
- Sample notifications
- Resource bookings
- Announcements

## Customization

### Adding New Features
1. Create a new page component in `/src/pages/`
2. Add routes in `/src/App.tsx`
3. Create any needed context in `/src/contexts/`
4. Use existing UI components from `/src/components/common/`

### Modifying Mock Data
Edit `/src/services/mockData.ts` to change sample users, events, or other data.

### Tailwind Customization
Edit `tailwind.config.js` to customize colors, fonts, or spacing.

## Accessibility

- ARIA labels on interactive elements
- Keyboard navigation support
- Color contrast compliant
- Screen reader friendly

## Performance

- Code splitting with React Router
- Lazy loading of components
- Optimized re-renders with React.memo
- Minimal bundle size

## Future Enhancements

- Backend integration with Node.js/Express
- Real-time notifications with WebSockets
- Video conferencing for classes
- Mobile native apps (React Native)
- Advanced search and filtering
- User preferences and notification settings
- Grade management system
- File sharing and collaboration tools

## Contributing

1. Create a feature branch
2. Make your changes
3. Test thoroughly
4. Submit a pull request

## License

MIT License - feel free to use this project for personal or commercial purposes.

## Support

For issues, questions, or suggestions:
1. Check existing GitHub issues
2. Create a new issue with detailed description
3. Include screenshots if applicable

## Acknowledgments

- Built with React and TypeScript
- UI components styled with Tailwind CSS
- Icons from Lucide React
- Animations with Framer Motion
- Mock data for demonstration purposes

---

**Happy Learning! 🎓**
