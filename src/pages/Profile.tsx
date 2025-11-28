import { useState } from 'react';
import { Card, Button, Avatar, Input, Badge } from '../components/common';
import { useAuth } from '../contexts/AuthContext';
import { Mail, MapPin, BookOpen, Trophy, FileText, Edit2, CheckCircle } from 'lucide-react';
import { motion } from 'framer-motion';

export const Profile = () => {
  const { user } = useAuth();
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({
    name: user?.name || '',
    email: user?.email || '',
    bio: user?.bio || '',
    course: user?.course || '',
    department: user?.department || '',
    year: user?.year || undefined
  });

  const stats = [
    { icon: CheckCircle, label: 'Connections', value: 8 },
    { icon: BookOpen, label: 'Discussions', value: 12 },
    { icon: Trophy, label: 'Events Attended', value: 5 }
  ];

  const achievements = [
    { name: 'Connector', description: 'Made 5 connections' },
    { name: 'Active Discussant', description: 'Posted 10 discussions' },
    { name: 'Event Explorer', description: 'Attended 3 events' }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-950 dark:to-slate-900 pt-20 pb-8">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="md:col-span-1"
          >
            <Card>
              <div className="text-center">
                <Avatar src={user?.avatar} name={user?.name} size="xl" className="mx-auto mb-4" />
                <h1 className="text-2xl font-bold text-slate-900 dark:text-white">{user?.name}</h1>
                <Badge variant="primary" className="mt-3 inline-block capitalize">
                  {user?.role}
                </Badge>
                {user?.course && (
                  <p className="text-slate-600 dark:text-slate-400 mt-3">{user.course}</p>
                )}
              </div>
              <div className="mt-6 space-y-3">
                <button className="w-full px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium transition-colors flex items-center justify-center gap-2">
                  <Edit2 size={18} />
                  Edit Profile
                </button>
                <button className="w-full px-4 py-2 bg-slate-200 dark:bg-slate-700 hover:bg-slate-300 dark:hover:bg-slate-600 text-slate-900 dark:text-white rounded-lg font-medium transition-colors">
                  Share Profile
                </button>
              </div>
            </Card>
          </motion.div>

          <div className="md:col-span-2 space-y-6">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
            >
              <Card>
                <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-4">
                  Profile Information
                </h2>
                {!isEditing ? (
                  <div className="space-y-4">
                    <div className="flex items-start gap-4">
                      <Mail className="w-5 h-5 text-slate-600 dark:text-slate-400 mt-1" />
                      <div>
                        <p className="text-sm text-slate-600 dark:text-slate-400">Email</p>
                        <p className="text-slate-900 dark:text-white font-medium">{user?.email}</p>
                      </div>
                    </div>
                    {user?.department && (
                      <div className="flex items-start gap-4">
                        <MapPin className="w-5 h-5 text-slate-600 dark:text-slate-400 mt-1" />
                        <div>
                          <p className="text-sm text-slate-600 dark:text-slate-400">Department</p>
                          <p className="text-slate-900 dark:text-white font-medium">{user.department}</p>
                        </div>
                      </div>
                    )}
                    {user?.year && user.role === 'student' && (
                      <div className="flex items-start gap-4">
                        <BookOpen className="w-5 h-5 text-slate-600 dark:text-slate-400 mt-1" />
                        <div>
                          <p className="text-sm text-slate-600 dark:text-slate-400">Year of Study</p>
                          <p className="text-slate-900 dark:text-white font-medium">Year {user.year}</p>
                        </div>
                      </div>
                    )}
                    {user?.bio && (
                      <div className="flex items-start gap-4">
                        <FileText className="w-5 h-5 text-slate-600 dark:text-slate-400 mt-1" />
                        <div>
                          <p className="text-sm text-slate-600 dark:text-slate-400">Bio</p>
                          <p className="text-slate-900 dark:text-white font-medium">{user.bio}</p>
                        </div>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="space-y-4">
                    <Input
                      label="Full Name"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    />
                    <Input
                      label="Bio"
                      placeholder="Tell us about yourself"
                      value={formData.bio}
                      onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
                    />
                    <div className="flex gap-2">
                      <Button size="sm" onClick={() => setIsEditing(false)}>
                        Save Changes
                      </Button>
                      <Button size="sm" variant="outline" onClick={() => setIsEditing(false)}>
                        Cancel
                      </Button>
                    </div>
                  </div>
                )}
              </Card>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
            >
              <Card>
                <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-4">
                  Activity Stats
                </h2>
                <div className="grid grid-cols-3 gap-4">
                  {stats.map((stat, index) => {
                    const Icon = stat.icon;
                    return (
                      <div key={index} className="text-center p-3 bg-slate-50 dark:bg-slate-700/50 rounded-lg">
                        <Icon className="w-6 h-6 text-blue-600 dark:text-blue-400 mx-auto mb-2" />
                        <p className="text-2xl font-bold text-slate-900 dark:text-white">
                          {stat.value}
                        </p>
                        <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
                          {stat.label}
                        </p>
                      </div>
                    );
                  })}
                </div>
              </Card>
            </motion.div>
          </div>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          <Card>
            <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-6">
              <Trophy className="w-5 h-5 inline mr-2" />
              Achievements & Badges
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {achievements.map((achievement, index) => (
                <div
                  key={index}
                  className="p-4 bg-gradient-to-br from-yellow-50 to-orange-50 dark:from-yellow-900/20 dark:to-orange-900/20 rounded-lg border border-yellow-200 dark:border-yellow-800"
                >
                  <Trophy className="w-8 h-8 text-yellow-600 dark:text-yellow-400 mb-2" />
                  <h3 className="font-semibold text-slate-900 dark:text-white">
                    {achievement.name}
                  </h3>
                  <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
                    {achievement.description}
                  </p>
                </div>
              ))}
            </div>
          </Card>
        </motion.div>
      </div>
    </div>
  );
};
