import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { Button, Input, Card } from '../components/common';
import { Mail, Lock, Chrome, BookOpen } from 'lucide-react';
import { motion } from 'framer-motion';

export const Login = () => {
  const navigate = useNavigate();
  const { login, googleLogin, isLoading, error } = useAuth();
  const [formData, setFormData] = useState({ email: '', password: '' });
  const [formError, setFormError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');

    if (!formData.email || !formData.password) {
      setFormError('Please fill in all fields');
      return;
    }

    try {
      await login({ email: formData.email, password: formData.password });
      navigate('/dashboard');
    } catch {
      setFormError(error || 'Login failed');
    }
  };

  // UPDATED: Remove the mock data parameter
  const handleGoogleLogin = async () => {
    setFormError('');
    try {
      await googleLogin(); // No parameter - this will trigger the real Google popup
      navigate('/dashboard');
    } catch (err) {
      setFormError(error || 'Google login failed');
    }
  };

  // OPTIONAL: Remove or comment out demo login if using real Firebase
  const demoLogin = async (email: string) => {
    setFormData({ email, password: 'demo123' });
    try {
      await login({ email, password: 'demo123' });
      navigate('/dashboard');
    } catch {
      setFormError('Demo login requires Firebase setup with these demo accounts');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-slate-950 dark:to-slate-900 px-4">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-md"
      >
        <div className="flex items-center justify-center mb-8">
          <div className="flex items-center gap-2">
            <BookOpen className="w-8 h-8 text-blue-600" />
            <span className="text-2xl font-bold text-slate-900 dark:text-white">Campus Connect</span>
          </div>
        </div>

        <Card className="shadow-xl">
          <div className="mb-6">
            <h1 className="text-2xl font-bold text-slate-900 dark:text-white mb-2">Welcome Back</h1>
            <p className="text-slate-600 dark:text-slate-400">Sign in to your account</p>
          </div>

          {(formError || error) && (
            <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-300 px-4 py-3 rounded-lg mb-6">
              {formError || error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <Input
              label="Email"
              type="email"
              icon={<Mail size={18} />}
              placeholder="your@email.com"
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              disabled={isLoading}
            />

            <Input
              label="Password"
              type="password"
              icon={<Lock size={18} />}
              placeholder="••••••••"
              value={formData.password}
              onChange={(e) => setFormData({ ...formData, password: e.target.value })}
              disabled={isLoading}
            />

            <Button type="submit" fullWidth isLoading={isLoading}>
              Sign In
            </Button>
          </form>

          <div className="my-6 relative">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-slate-300 dark:border-slate-600"></div>
            </div>
            <div className="relative flex justify-center text-sm">
              <span className="px-2 bg-white dark:bg-slate-800 text-slate-500 dark:text-slate-400">Or</span>
            </div>
          </div>

          <Button
            type="button"
            variant="outline"
            fullWidth
            onClick={handleGoogleLogin}
            disabled={isLoading}
            className="mb-4"
          >
            <Chrome size={18} />
            Sign in with Google
          </Button>

          <p className="text-center text-slate-600 dark:text-slate-400 mt-6 text-sm">
            Don't have an account?{' '}
            <Link to="/signup" className="text-blue-600 hover:text-blue-700 dark:text-blue-400 font-medium">
              Sign up here
            </Link>
          </p>
        </Card>
      </motion.div>
    </div>
  );
};