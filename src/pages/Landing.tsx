import { useNavigate } from 'react-router-dom';
import { Button } from '../components/common';
import { BookOpen, Users, Calendar, MessageSquare, Zap, Shield } from 'lucide-react';
import { motion } from 'framer-motion';

export const Landing = () => {
  const navigate = useNavigate();

  const features = [
    {
      icon: Users,
      title: 'Build Connections',
      description: 'Connect with peers and faculty members across your campus'
    },
    {
      icon: MessageSquare,
      title: 'Engage in Discussions',
      description: 'Share ideas and collaborate with the community'
    },
    {
      icon: Calendar,
      title: 'Manage Your Schedule',
      description: 'Stay updated with events, classes, and bookings'
    },
    {
      icon: Zap,
      title: 'Smart Assistant',
      description: 'Voice-enabled chatbot to help you find information'
    },
    {
      icon: Shield,
      title: 'Secure Platform',
      description: 'Your data and privacy are protected'
    },
    {
      icon: BookOpen,
      title: 'Resource Booking',
      description: 'Easily book libraries, labs, and study rooms'
    }
  ];

  return (
    <div className="min-h-screen bg-white dark:bg-slate-900">
      <nav className="fixed top-0 left-0 right-0 bg-white dark:bg-slate-800 shadow-md z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-2">
              <BookOpen className="w-8 h-8 text-blue-600" />
              <span className="text-xl font-bold text-slate-900 dark:text-white">Campus Connect</span>
            </div>
            <div className="flex gap-4">
              <Button variant="ghost" size="sm" onClick={() => navigate('/login')}>
                Sign In
              </Button>
              <Button size="sm" onClick={() => navigate('/signup')}>
                Sign Up
              </Button>
            </div>
          </div>
        </div>
      </nav>

      <div className="pt-20">
        <section className="relative overflow-hidden bg-gradient-to-r from-blue-600 to-blue-800 text-white py-20 sm:py-32">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8 }}
              className="text-center"
            >
              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold mb-6">
                Your Campus, Connected
              </h1>
              <p className="text-xl sm:text-2xl mb-8 text-blue-100 max-w-3xl mx-auto">
                Connect with your community, manage your academic life, and discover opportunities
                all in one place
              </p>
              <div className="flex gap-4 justify-center">
                <Button
                  size="lg"
                  variant="secondary"
                  onClick={() => navigate('/signup')}
                  className="text-blue-600 hover:text-blue-700"
                >
                  Get Started
                </Button>
                <Button
                  size="lg"
                  variant="outline"
                  onClick={() => navigate('/login')}
                  className="border-white text-white hover:bg-white/10"
                >
                  Sign In
                </Button>
              </div>
            </motion.div>
          </div>
        </section>

        <section className="py-20 bg-slate-50 dark:bg-slate-800">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <motion.div
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              transition={{ duration: 0.8 }}
              className="text-center mb-16"
            >
              <h2 className="text-3xl sm:text-4xl font-bold text-slate-900 dark:text-white mb-4">
                Features for Everyone
              </h2>
              <p className="text-lg text-slate-600 dark:text-slate-400">
                Whether you're a student or faculty member, we have tools for you
              </p>
            </motion.div>

            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
              {features.map((feature, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: index * 0.1 }}
                  className="bg-white dark:bg-slate-700 rounded-lg p-8 shadow-md hover:shadow-lg transition-shadow"
                >
                  <feature.icon className="w-12 h-12 text-blue-600 mb-4" />
                  <h3 className="text-xl font-semibold text-slate-900 dark:text-white mb-2">
                    {feature.title}
                  </h3>
                  <p className="text-slate-600 dark:text-slate-300">
                    {feature.description}
                  </p>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        <section className="py-20 bg-white dark:bg-slate-900">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid md:grid-cols-2 gap-12 items-center">
              <motion.div
                initial={{ opacity: 0, x: -20 }}
                whileInView={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.8 }}
              >
                <h2 className="text-3xl sm:text-4xl font-bold text-slate-900 dark:text-white mb-6">
                  For Students
                </h2>
                <ul className="space-y-4">
                  {[
                    'Discover and attend campus events',
                    'Find and connect with other students',
                    'Book study rooms and resources',
                    'Manage your class schedule',
                    'Engage in academic discussions'
                  ].map((item, index) => (
                    <li key={index} className="flex items-start gap-3">
                      <div className="w-6 h-6 rounded-full bg-blue-100 dark:bg-blue-900 flex items-center justify-center flex-shrink-0 mt-1">
                        <svg className="w-4 h-4 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                        </svg>
                      </div>
                      <span className="text-slate-700 dark:text-slate-300">{item}</span>
                    </li>
                  ))}
                </ul>
              </motion.div>
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                whileInView={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.8 }}
                className="bg-gradient-to-br from-blue-100 to-blue-50 dark:from-blue-900/20 dark:to-blue-800/20 rounded-lg p-8 h-64 flex items-center justify-center"
              >
                <Users className="w-32 h-32 text-blue-400 opacity-50" />
              </motion.div>
            </div>
          </div>
        </section>

        <section className="py-20 bg-slate-50 dark:bg-slate-800">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid md:grid-cols-2 gap-12 items-center">
              <motion.div
                initial={{ opacity: 0, x: -20 }}
                whileInView={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.8 }}
                className="bg-gradient-to-br from-indigo-100 to-indigo-50 dark:from-indigo-900/20 dark:to-indigo-800/20 rounded-lg p-8 h-64 flex items-center justify-center"
              >
                <Calendar className="w-32 h-32 text-indigo-400 opacity-50" />
              </motion.div>
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                whileInView={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.8 }}
              >
                <h2 className="text-3xl sm:text-4xl font-bold text-slate-900 dark:text-white mb-6">
                  For Faculty
                </h2>
                <ul className="space-y-4">
                  {[
                    'Manage your class schedule',
                    'Make announcements to students',
                    'Monitor student discussions',
                    'Approve resource bookings',
                    'Organize campus events'
                  ].map((item, index) => (
                    <li key={index} className="flex items-start gap-3">
                      <div className="w-6 h-6 rounded-full bg-indigo-100 dark:bg-indigo-900 flex items-center justify-center flex-shrink-0 mt-1">
                        <svg className="w-4 h-4 text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                        </svg>
                      </div>
                      <span className="text-slate-700 dark:text-slate-300">{item}</span>
                    </li>
                  ))}
                </ul>
              </motion.div>
            </div>
          </div>
        </section>

        <section className="py-20 bg-gradient-to-r from-blue-600 to-blue-800 text-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              whileInView={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.8 }}
            >
              <h2 className="text-3xl sm:text-4xl font-bold mb-6">
                Ready to Join?
              </h2>
              <p className="text-xl text-blue-100 mb-8 max-w-2xl mx-auto">
                Connect with your campus community today and unlock a world of opportunities
              </p>
              <Button
                size="lg"
                variant="secondary"
                onClick={() => navigate('/signup')}
                className="text-blue-600 hover:text-blue-700"
              >
                Create Your Account
              </Button>
            </motion.div>
          </div>
        </section>

        <footer className="bg-slate-900 text-white py-12">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center">
              <div className="flex items-center justify-center gap-2 mb-4">
                <BookOpen className="w-6 h-6" />
                <span className="text-xl font-bold">Campus Connect</span>
              </div>
              <p className="text-slate-400 mb-4">Connecting your campus community</p>
              <p className="text-slate-500 text-sm">&copy; 2024 Campus Connect. All rights reserved.</p>
            </div>
          </div>
        </footer>
      </div>
    </div>
  );
};
