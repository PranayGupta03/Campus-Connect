import { useState, useEffect } from 'react';
import { Card, Badge, Input, Button, Avatar } from '../components/common';
import { userService } from '../services/userService';
import { useAuth } from '../contexts/AuthContext';
import { Users, Search, MessageCircle, Check, X, UserPlus } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { User, Connection } from '../types';

export const Connections = () => {
  const { user: currentUser } = useAuth();
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedConnection, setSelectedConnection] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'my_connections' | 'pending' | 'explore'>('my_connections');

  const [users, setUsers] = useState<User[]>([]);
  const [connections, setConnections] = useState<Connection[]>([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState<string | null>(null);

  useEffect(() => {
    fetchData();
  }, [currentUser]);

  const fetchData = async () => {
    if (!currentUser) return;
    try {
      setLoading(true);
      const [fetchedUsers, fetchedConnections] = await Promise.all([
        userService.getAllUsers(),
        userService.getUserConnections(currentUser.id)
      ]);
      // Filter out current user from users list
      setUsers(fetchedUsers.filter(u => u.id !== currentUser.id));
      setConnections(fetchedConnections);
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSendRequest = async (targetUser: User) => {
    if (!currentUser) return;
    try {
      setActionLoading(targetUser.id);
      await userService.sendConnectionRequest(
        currentUser.id,
        targetUser.id,
        targetUser.name,
        targetUser.role,
        targetUser.avatar
      );
      await fetchData(); // Refresh data
    } catch (error) {
      console.error('Error sending request:', error);
    } finally {
      setActionLoading(null);
    }
  };

  const handleAcceptRequest = async (connectionId: string) => {
    try {
      setActionLoading(connectionId);
      await userService.acceptConnectionRequest(connectionId);
      await fetchData();
    } catch (error) {
      console.error('Error accepting request:', error);
    } finally {
      setActionLoading(null);
    }
  };

  const handleRejectRequest = async (connectionId: string) => {
    try {
      setActionLoading(connectionId);
      await userService.removeConnection(connectionId);
      await fetchData();
    } catch (error) {
      console.error('Error rejecting request:', error);
    } finally {
      setActionLoading(null);
    }
  };

  // Filter logic
  const myConnections = connections.filter(c => c.status === 'connected');
  const pendingRequests = connections.filter(c => c.status === 'pending' && c.connectedUserId === currentUser?.id);

  const availableUsers = users.filter(u =>
    !connections.some(c =>
      (c.userId === u.id || c.connectedUserId === u.id)
    )
  );

  const filteredUsers = availableUsers.filter(u =>
    (u.name?.toLowerCase() || '').includes(searchTerm.toLowerCase()) ||
    (u.course?.toLowerCase() || '').includes(searchTerm.toLowerCase())
  );

  const filteredConnections = myConnections.filter(c => {
    const otherUserName = c.userId === currentUser?.id ? c.connectedUserName : (c as any).requesterName;
    return (otherUserName?.toLowerCase() || '').includes(searchTerm.toLowerCase());
  });

  const selectedUser = users.find(u => u.id === selectedConnection);

  if (loading) {
    return (
      <div className="min-h-screen pt-20 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-950 dark:to-slate-900 pt-20 pb-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-slate-900 dark:text-white mb-2">Connections</h1>
          <p className="text-slate-600 dark:text-slate-400">Build your network and meet peers</p>
        </div>

        {/* Tabs */}
        <div className="flex space-x-4 mb-6 border-b border-slate-200 dark:border-slate-700 overflow-x-auto pb-1">
          <button
            onClick={() => setActiveTab('my_connections')}
            className={`pb-2 px-4 text-sm font-medium transition-colors relative ${activeTab === 'my_connections'
              ? 'text-blue-600 dark:text-blue-400'
              : 'text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200'
              }`}
          >
            My Connections ({myConnections.length})
            {activeTab === 'my_connections' && (
              <motion.div layoutId="activeTab" className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-600 dark:bg-blue-400" />
            )}
          </button>
          <button
            onClick={() => setActiveTab('pending')}
            className={`pb-2 px-4 text-sm font-medium transition-colors relative ${activeTab === 'pending'
              ? 'text-blue-600 dark:text-blue-400'
              : 'text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200'
              }`}
          >
            Pending Requests ({pendingRequests.length})
            {activeTab === 'pending' && (
              <motion.div layoutId="activeTab" className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-600 dark:bg-blue-400" />
            )}
          </button>
          <button
            onClick={() => setActiveTab('explore')}
            className={`pb-2 px-4 text-sm font-medium transition-colors relative ${activeTab === 'explore'
              ? 'text-blue-600 dark:text-blue-400'
              : 'text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200'
              }`}
          >
            Explore Peers
            {activeTab === 'explore' && (
              <motion.div layoutId="activeTab" className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-600 dark:bg-blue-400" />
            )}
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-4">
            <Input
              placeholder="Search by name, course, or department..."
              icon={<Search size={18} />}
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />

            <AnimatePresence mode="wait">
              {activeTab === 'my_connections' && (
                <motion.div
                  key="my_connections"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                >
                  {filteredConnections.length > 0 ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {filteredConnections.map((conn) => {
                        const isMeRequester = conn.userId === currentUser?.id;
                        const otherUserName = isMeRequester ? conn.connectedUserName : (conn as any).requesterName;
                        const otherUserAvatar = isMeRequester ? conn.connectedUserAvatar : (conn as any).requesterAvatar;
                        const otherUserRole = isMeRequester ? conn.connectedUserRole : (conn as any).requesterRole;

                        return (
                          <Card key={conn.id} hover onClick={() => setSelectedConnection(isMeRequester ? conn.connectedUserId : conn.userId)}>
                            <div className="flex items-start gap-4">
                              <Avatar src={otherUserAvatar} name={otherUserName} size="lg" />
                              <div className="flex-1 min-w-0">
                                <h3 className="font-semibold text-slate-900 dark:text-white truncate">
                                  {otherUserName}
                                </h3>
                                <p className="text-sm text-slate-600 dark:text-slate-400 capitalize">{otherUserRole}</p>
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
                        );
                      })}
                    </div>
                  ) : (
                    <Card>
                      <div className="text-center py-12">
                        <Users size={48} className="mx-auto text-slate-300 dark:text-slate-600 mb-4" />
                        <p className="text-slate-600 dark:text-slate-400">No connections yet. Go to Explore to find peers!</p>
                      </div>
                    </Card>
                  )}
                </motion.div>
              )}

              {activeTab === 'pending' && (
                <motion.div
                  key="pending"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                >
                  {pendingRequests.length > 0 ? (
                    <div className="space-y-4">
                      {pendingRequests.map((req) => (
                        <Card key={req.id}>
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-4">
                              <Avatar src={(req as any).requesterAvatar} name={(req as any).requesterName} size="md" />
                              <div>
                                <h3 className="font-semibold text-slate-900 dark:text-white">{(req as any).requesterName}</h3>
                                <p className="text-sm text-slate-600 dark:text-slate-400">wants to connect</p>
                              </div>
                            </div>
                            <div className="flex gap-2">
                              <Button
                                size="sm"
                                variant="primary"
                                onClick={() => handleAcceptRequest(req.id)}
                                disabled={actionLoading === req.id}
                              >
                                <Check size={16} className="mr-1" /> Accept
                              </Button>
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => handleRejectRequest(req.id)}
                                disabled={actionLoading === req.id}
                              >
                                <X size={16} className="mr-1" /> Reject
                              </Button>
                            </div>
                          </div>
                        </Card>
                      ))}
                    </div>
                  ) : (
                    <Card>
                      <div className="text-center py-12">
                        <p className="text-slate-600 dark:text-slate-400">No pending requests.</p>
                      </div>
                    </Card>
                  )}
                </motion.div>
              )}

              {activeTab === 'explore' && (
                <motion.div
                  key="explore"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                >
                  {filteredUsers.length > 0 ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {filteredUsers.map((user) => (
                        <Card key={user.id} hover>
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
                              <Button
                                size="sm"
                                className="w-full mt-3 flex items-center justify-center gap-1"
                                onClick={() => handleSendRequest(user)}
                                disabled={actionLoading === user.id}
                              >
                                {actionLoading === user.id ? (
                                  <span className="animate-spin">...</span>
                                ) : (
                                  <>
                                    <UserPlus size={16} />
                                    Connect
                                  </>
                                )}
                              </Button>
                            </div>
                          </div>
                        </Card>
                      ))}
                    </div>
                  ) : (
                    <Card>
                      <div className="text-center py-12">
                        <Users size={48} className="mx-auto text-slate-300 dark:text-slate-600 mb-4" />
                        <p className="text-slate-600 dark:text-slate-400">
                          No new peers found.
                        </p>
                      </div>
                    </Card>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Right Sidebar - Selected User Profile or Info */}
          <div className="hidden lg:block">
            <Card className="sticky top-24">
              <div className="text-center py-8">
                <div className="bg-blue-50 dark:bg-blue-900/20 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Users className="text-blue-600 dark:text-blue-400" size={32} />
                </div>
                <h3 className="font-bold text-slate-900 dark:text-white mb-2">Grow Your Network</h3>
                <p className="text-sm text-slate-600 dark:text-slate-400">
                  Connect with students and faculty from your department and others.
                  Expand your academic circle!
                </p>
              </div>
            </Card>
          </div>

          {selectedUser && (
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              className="lg:hidden fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4"
              onClick={() => setSelectedConnection(null)}
            >
              <div onClick={e => e.stopPropagation()} className="w-full max-w-md">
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
              </div>
            </motion.div>
          )}
        </div>
      </div>
    </div>
  );
};
