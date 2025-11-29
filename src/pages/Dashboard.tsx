import { useAuth } from '../contexts/AuthContext';
import { StudentDashboard } from '../components/dashboard/StudentDashboard';
import { FacultyDashboard } from '../components/dashboard/FacultyDashboard';
import { AdminDashboard } from '../components/dashboard/AdminDashboard';

export const Dashboard = () => {
  const { user } = useAuth();

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-950 dark:to-slate-900 pt-20 pb-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {user?.role !== 'admin' && (
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-slate-900 dark:text-white mb-2">
              {user?.role === 'faculty' ? 'Faculty' : 'Student'} Dashboard
            </h1>
            <p className="text-slate-600 dark:text-slate-400">
              Welcome back, {user?.name}
            </p>
          </div>
        )}

        {user?.role === 'admin' ? (
          <AdminDashboard />
        ) : user?.role === 'faculty' ? (
          <FacultyDashboard />
        ) : (
          <StudentDashboard />
        )}
      </div>
    </div>
  );
};
