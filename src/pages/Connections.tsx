import { useState } from 'react';
import { Card, Badge, Input, Button, Avatar } from '../components/common';
import { mockDataService } from '../services/mockData';
import { Users, Plus, Search, MessageCircle } from 'lucide-react';
import { motion } from 'framer-motion';

export const Connections = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedConnection, setSelectedConnection] = useState<string | null>(null);

  const allUsers = mockDataService.getAllUsers().filter(u => u.role === 'student');
  const connections = mockDataService.getConnections('student1');

  const filtered = allUsers.filter(u =>
    u.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    u.course?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const recommended = filtered.filter(u =>
    !connections.find(c => c.connectedUserId === u.id)
  );

  const selectedUser = allUsers.find(u => u.id === selectedConnection);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-950 dark:to-slate-900 pt-20 pb-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-slate-900 dark:text-white mb-2">Connections</h1>
          <p className="text-slate-600 dark:text-slate-400">Build your network and meet peers</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-4">
            <Input
              placeholder="Search by name, course, or department..."
              icon={<Search size={18} />}
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />

            <div>
              <h2 className="text-lg font-bold text-slate-900 dark:text-white mb-4">
                My Connections ({connections.length})
              </h2>
              {connections.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {connections.map((conn, index) => (
                    <motion.div
                      key={conn.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.05 }}
                    >
                      <Card hover onClick={() => setSelectedConnection(conn.connectedUserId)}>
                        <div className="flex items-start gap-4">
                          <Avatar src={conn.connectedUserAvatar} name={conn.connectedUserName} size="lg" />
                          <div className="flex-1 min-w-0">
                            <h3 className="font-semibold text-slate-900 dark:text-white truncate">
                              {conn.connectedUserName}
                            </h3>
                            <p className="text-sm text-slate-600 dark:text-slate-400">{conn.course}</p>
                            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                              Year {conn.year}
                            </p>
                            <div className="flex gap-2 mt-3">
                              <Button size="sm" variant="primary" className="flex-1">
                                Message
                              </Button>
                              <Button size="sm" variant="outline">
                                Profile
                              </Button>
                            </div>
                          </div>
                        </div>
                      </Card>
                    </motion.div>
                  ))}
                </div>
              ) : (
                <Card>
                  <div className="text-center py-12">
                    <Users size={48} className="mx-auto text-slate-300 dark:text-slate-600 mb-4" />
                    <p className="text-slate-600 dark:text-slate-400">No connections yet. Find peers below!</p>
                  </div>
                </Card>
              )}
            </div>

            <div>
              <h2 className="text-lg font-bold text-slate-900 dark:text-white mb-4">
                Recommended Peers ({recommended.length})
              </h2>
              {recommended.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {recommended.slice(0, 4).map((user, index) => (
                    <motion.div
                      key={user.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.05 }}
                    >
                      <Card hover onClick={() => setSelectedConnection(user.id)}>
                        <div className="flex items-start gap-4">
                          <Avatar src={user.avatar} name={user.name} size="lg" />
                          <div className="flex-1 min-w-0">
                            <h3 className="font-semibold text-slate-900 dark:text-white truncate">
                              {user.name}
                            </h3>
                            <p className="text-sm text-slate-600 dark:text-slate-400">{user.course}</p>
                            {user.bio && (
                              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 line-clamp-1">
                                {user.bio}
                              </p>
                            )}
                            <Button size="sm" className="w-full mt-3 flex items-center justify-center gap-1">
                              <Plus size={16} />
                              Connect
                            </Button>
                          </div>
                        </div>
                      </Card>
                    </motion.div>
                  ))}
                </div>
              ) : (
                <Card>
                  <div className="text-center py-12">
                    <Users size={48} className="mx-auto text-slate-300 dark:text-slate-600 mb-4" />
                    <p className="text-slate-600 dark:text-slate-400">
                      All peers connected! Keep exploring or search for more.
                    </p>
                  </div>
                </Card>
              )}
            </div>
          </div>

          {selectedUser && (
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
            >
              <Card>
                <button
                  onClick={() => setSelectedConnection(null)}
                  className="text-blue-600 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300 text-sm font-medium mb-4"
                >
                  ← Back
                </button>
                <div className="text-center">
                  <Avatar src={selectedUser.avatar} name={selectedUser.name} size="xl" className="mx-auto mb-4" />
                  <h2 className="text-xl font-bold text-slate-900 dark:text-white">{selectedUser.name}</h2>
                  <p className="text-sm text-slate-600 dark:text-slate-400 mt-1 capitalize">
                    {selectedUser.role}
                  </p>
                  {selectedUser.course && (
                    <p className="text-sm text-slate-600 dark:text-slate-400">
                      {selectedUser.course}
                    </p>
                  )}
                  {selectedUser.year && (
                    <Badge variant="primary" size="md" className="mt-3 inline-block">
                      Year {selectedUser.year}
                    </Badge>
                  )}
                  {selectedUser.bio && (
                    <p className="text-sm text-slate-600 dark:text-slate-400 mt-4 p-3 bg-slate-50 dark:bg-slate-700/50 rounded-lg">
                      {selectedUser.bio}
                    </p>
                  )}
                </div>
                <div className="mt-6 space-y-2">
                  <Button fullWidth>
                    <MessageCircle size={18} />
                    Send Message
                  </Button>
                  <Button fullWidth variant="secondary">
                    View Full Profile
                  </Button>
                </div>
              </Card>
            </motion.div>
          )}
        </div>
      </div>
    </div>
  );
};
