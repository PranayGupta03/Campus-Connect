import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import { ThemeProvider } from './contexts/ThemeContext';
import { LanguageProvider } from './contexts/LanguageContext';
import { ChatbotProvider } from './contexts/ChatbotContext';
import { ProtectedRoute } from './components/ProtectedRoute';
import { Navbar } from './components/layout/Navbar';
import { Chatbot } from './components/Chatbot';

import { Landing } from './pages/Landing';
import { Login } from './pages/Login';
import { Signup } from './pages/Signup';
import { Dashboard } from './pages/Dashboard';
import { Discussions } from './pages/Discussions';
import { Connections } from './pages/Connections';
import { ResourceBooking } from './pages/ResourceBooking';
import { CalendarPage } from './pages/Calendar';
import { Profile } from './pages/Profile';
import { Settings } from './pages/Settings';

function App() {
  return (
    <ThemeProvider>
      <LanguageProvider>
        <AuthProvider>
          <ChatbotProvider>
            <Router>
              <Routes>
                <Route path="/" element={<Landing />} />
                <Route path="/login" element={<Login />} />
                <Route path="/signup" element={<Signup />} />

                <Route
                  path="/dashboard"
                  element={
                    <ProtectedRoute>
                      <Navbar />
                      <Dashboard />
                      <Chatbot />
                    </ProtectedRoute>
                  }
                />

                <Route
                  path="/discussions"
                  element={
                    <ProtectedRoute>
                      <Navbar />
                      <Discussions />
                      <Chatbot />
                    </ProtectedRoute>
                  }
                />

                <Route
                  path="/connections"
                  element={
                    <ProtectedRoute>
                      <Navbar />
                      <Connections />
                      <Chatbot />
                    </ProtectedRoute>
                  }
                />

                <Route
                  path="/bookings"
                  element={
                    <ProtectedRoute>
                      <Navbar />
                      <ResourceBooking />
                      <Chatbot />
                    </ProtectedRoute>
                  }
                />

                <Route
                  path="/calendar"
                  element={
                    <ProtectedRoute>
                      <Navbar />
                      <CalendarPage />
                      <Chatbot />
                    </ProtectedRoute>
                  }
                />

                <Route
                  path="/profile"
                  element={
                    <ProtectedRoute>
                      <Navbar />
                      <Profile />
                      <Chatbot />
                    </ProtectedRoute>
                  }
                />

                <Route
                  path="/settings"
                  element={
                    <ProtectedRoute>
                      <Navbar />
                      <Settings />
                      <Chatbot />
                    </ProtectedRoute>
                  }
                />

                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </Router>
            </ChatbotProvider>
        </AuthProvider>
      </LanguageProvider>
    </ThemeProvider>
  );
}

export default App;
