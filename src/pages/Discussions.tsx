import { useState, useEffect } from 'react';
import { Card, Badge, Input, Button, Avatar, TextArea } from '../components/common';
import { mockDataService } from '../services/mockData';
import { MessageSquare, Plus, Search, ChevronDown, ChevronUp, X } from 'lucide-react';
import { format, parseISO } from 'date-fns';
import { motion } from 'framer-motion';
import { UserRole, Discussion } from '../types';

export const Discussions = () => {
  const [activeCategory, setActiveCategory] = useState('all');
  const [activeBranch, setActiveBranch] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedDiscussion, setSelectedDiscussion] = useState<string | null>(null);
  const [showBranchDropdown, setShowBranchDropdown] = useState(false);
  const [showNewDiscussionModal, setShowNewDiscussionModal] = useState(false);
  const [newDiscussion, setNewDiscussion] = useState({
    title: '',
    content: '',
    category: 'general',
    branch: 'all'
  });
  const [commentText, setCommentText] = useState('');
  const [discussions, setDiscussions] = useState(mockDataService.getDiscussions());
  const [userVotes, setUserVotes] = useState<Record<string, 'up' | 'down' | null>>({});

  const categories = ['all', 'general', 'academic', 'events', 'resources'];
  const branches = ['all', '23CSE', '23EEE', '24CSE', '24EEE'];

  // Auto-open first discussion on page load
  useEffect(() => {
    if (discussions.length > 0 && !selectedDiscussion) {
      setSelectedDiscussion(discussions[0].id);
    }
  }, [discussions, selectedDiscussion]);

  const filtered = discussions.filter(d => {
    const matchCategory = activeCategory === 'all' || d.category === activeCategory;
    const matchBranch = activeBranch === 'all' || d.branch === activeBranch;
    const matchSearch = d.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      d.content.toLowerCase().includes(searchTerm.toLowerCase());
    return matchCategory && matchBranch && matchSearch;
  });

  const selected = selectedDiscussion ? discussions.find(d => d.id === selectedDiscussion) : null;

  const handleVote = (discussionId: string, type: 'upvote' | 'downvote') => {
    const currentVote = userVotes[discussionId];

    // If user is trying to vote the same way again, remove the vote
    if ((type === 'upvote' && currentVote === 'up') || (type === 'downvote' && currentVote === 'down')) {
      setDiscussions(prev => prev.map(discussion => {
        if (discussion.id === discussionId) {
          return {
            ...discussion,
            upvotes: type === 'upvote' ? discussion.upvotes - 1 : discussion.upvotes,
            downvotes: type === 'downvote' ? discussion.downvotes - 1 : discussion.downvotes
          };
        }
        return discussion;
      }));
      setUserVotes(prev => ({ ...prev, [discussionId]: null }));
      return;
    }

    // If user is changing their vote
    setDiscussions(prev => prev.map(discussion => {
      if (discussion.id === discussionId) {
        const updates: any = {};

        if (currentVote === 'up' && type === 'downvote') {
          // Changing from upvote to downvote
          updates.upvotes = discussion.upvotes - 1;
          updates.downvotes = discussion.downvotes + 1;
        } else if (currentVote === 'down' && type === 'upvote') {
          // Changing from downvote to upvote
          updates.upvotes = discussion.upvotes + 1;
          updates.downvotes = discussion.downvotes - 1;
        } else {
          // New vote
          updates.upvotes = type === 'upvote' ? discussion.upvotes + 1 : discussion.upvotes;
          updates.downvotes = type === 'downvote' ? discussion.downvotes + 1 : discussion.downvotes;
        }

        return { ...discussion, ...updates };
      }
      return discussion;
    }));

    setUserVotes(prev => ({ ...prev, [discussionId]: type === 'upvote' ? 'up' : 'down' }));
  };

  const handleCommentVote = (discussionId: string, commentId: string, type: 'upvote' | 'downvote') => {
    const voteKey = `${discussionId}-${commentId}`;
    const currentVote = userVotes[voteKey];

    // If user is trying to vote the same way again, remove the vote
    if ((type === 'upvote' && currentVote === 'up') || (type === 'downvote' && currentVote === 'down')) {
      setDiscussions(prev => prev.map(discussion => {
        if (discussion.id === discussionId && discussion.comments) {
          return {
            ...discussion,
            comments: discussion.comments.map(comment => {
              if (comment.id === commentId) {
                return {
                  ...comment,
                  upvotes: type === 'upvote' ? comment.upvotes - 1 : comment.upvotes,
                  downvotes: type === 'downvote' ? comment.downvotes - 1 : comment.downvotes
                };
              }
              return comment;
            })
          };
        }
        return discussion;
      }));
      setUserVotes(prev => ({ ...prev, [voteKey]: null }));
      return;
    }

    // If user is changing their vote
    setDiscussions(prev => prev.map(discussion => {
      if (discussion.id === discussionId && discussion.comments) {
        return {
          ...discussion,
          comments: discussion.comments.map(comment => {
            if (comment.id === commentId) {
              const updates: any = {};

              if (currentVote === 'up' && type === 'downvote') {
                updates.upvotes = comment.upvotes - 1;
                updates.downvotes = comment.downvotes + 1;
              } else if (currentVote === 'down' && type === 'upvote') {
                updates.upvotes = comment.upvotes + 1;
                updates.downvotes = comment.downvotes - 1;
              } else {
                updates.upvotes = type === 'upvote' ? comment.upvotes + 1 : comment.upvotes;
                updates.downvotes = type === 'downvote' ? comment.downvotes + 1 : comment.downvotes;
              }

              return { ...comment, ...updates };
            }
            return comment;
          })
        };
      }
      return discussion;
    }));

    setUserVotes(prev => ({ ...prev, [voteKey]: type === 'upvote' ? 'up' : 'down' }));
  };

  const handleAddComment = (discussionId: string) => {
    if (!commentText.trim()) return;

    const newComment = {
      id: `comment-${Date.now()}`,
      content: commentText,
      authorId: 'current-user',
      authorName: 'You',
      authorRole: 'student' as UserRole,
      authorAvatar: 'https://i.pravatar.cc/150?img=8',
      upvotes: 0,
      downvotes: 0,
      likes: 0,
      createdAt: new Date().toISOString()
    };

    setDiscussions(prev => prev.map(discussion => {
      if (discussion.id === discussionId) {
        const updatedComments = discussion.comments ? [...discussion.comments, newComment] : [newComment];
        return {
          ...discussion,
          replies: updatedComments.length,
          comments: updatedComments
        };
      }
      return discussion;
    }));

    setCommentText('');
  };

  const handleCreateDiscussion = () => {
    if (!newDiscussion.title.trim() || !newDiscussion.content.trim()) return;

    const discussion = {
      id: `disc-${Date.now()}`,
      title: newDiscussion.title,
      content: newDiscussion.content,
      category: newDiscussion.category as Discussion['category'],
      branch: newDiscussion.branch === 'all' ? undefined : newDiscussion.branch,
      authorId: 'current-user',
      authorName: 'You',
      authorRole: 'student' as UserRole,
      authorAvatar: 'https://i.pravatar.cc/150?img=8',
      replies: 0,
      upvotes: 0,
      downvotes: 0,
      likes: 0,
      views: 0,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      comments: []
    };

    setDiscussions(prev => [discussion, ...prev]);
    setNewDiscussion({
      title: '',
      content: '',
      category: 'general',
      branch: 'all'
    });
    setShowNewDiscussionModal(false);
  };

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as HTMLElement;
      if (!target.closest('.branch-dropdown')) {
        setShowBranchDropdown(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-950 dark:to-slate-900 pt-20 pb-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-slate-900 dark:text-white mb-2">Discussions</h1>
          <p className="text-slate-600 dark:text-slate-400">Engage with your campus community</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-4">
            <div className="flex flex-col sm:flex-row gap-4 mb-6">
              <Input
                placeholder="Search discussions..."
                icon={<Search size={18} />}
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
              <Button onClick={() => setShowNewDiscussionModal(true)} className="whitespace-nowrap">
                <Plus size={20} className="mr-2" />
                New Discussion
              </Button>
            </div>

            <div className="flex gap-2 mb-6 overflow-x-auto pb-2">
              {categories.map(cat => (
                <button
                  key={cat}
                  onClick={() => setActiveCategory(cat)}
                  className={`px-4 py-2 rounded-full whitespace-nowrap font-medium transition-all ${activeCategory === cat
                    ? 'bg-blue-600 text-white'
                    : 'bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-300 dark:hover:bg-slate-600'
                    }`}
                >
                  {cat.charAt(0).toUpperCase() + cat.slice(1)}
                </button>
              ))}

              {/* Branch Dropdown */}
              <div className="relative branch-dropdown">
                <button
                  onClick={() => setShowBranchDropdown(!showBranchDropdown)}
                  className={`px-4 py-2 rounded-full whitespace-nowrap font-medium transition-all flex items-center gap-1 ${activeBranch !== 'all'
                    ? 'bg-green-600 text-white'
                    : 'bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-300 dark:hover:bg-slate-600'
                    }`}
                >
                  {activeBranch === 'all' ? 'All Branches' : activeBranch}
                  <ChevronDown size={16} />
                </button>

                {showBranchDropdown && (
                  <div className="absolute top-full left-0 mt-2 w-48 bg-white dark:bg-slate-800 rounded-lg shadow-xl border border-slate-200 dark:border-slate-700 z-50 max-h-60 overflow-y-auto">
                    {branches.map(branch => (
                      <button
                        key={branch}
                        onClick={() => {
                          setActiveBranch(branch);
                          setShowBranchDropdown(false);
                        }}
                        className={`w-full text-left px-4 py-2 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors ${activeBranch === branch
                          ? 'bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400'
                          : 'text-slate-700 dark:text-slate-300'
                          } ${branch === 'all' ? 'rounded-t-lg' : ''
                          } ${branch === branches[branches.length - 1] ? 'rounded-b-lg' : 'border-b border-slate-200 dark:border-slate-600'
                          }`}
                      >
                        {branch === 'all' ? 'All Branches' : branch}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <div className="space-y-4">
              {filtered.length > 0 ? (
                filtered.map((discussion, index) => (
                  <motion.div
                    key={discussion.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.05 }}
                  >
                    <Card
                      hover
                      onClick={() => setSelectedDiscussion(discussion.id)}
                      className="cursor-pointer"
                    >
                      <div className="flex gap-4">
                        {/* Voting Section */}
                        <div className="flex flex-col items-center gap-1">
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              handleVote(discussion.id, 'upvote');
                            }}
                            className={`p-1 rounded transition-colors ${userVotes[discussion.id] === 'up'
                              ? 'bg-green-100 dark:bg-green-900/30 text-green-600'
                              : 'hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-500 hover:text-green-600'
                              }`}
                          >
                            <ChevronUp size={20} />
                          </button>
                          <span className="text-sm font-bold text-slate-700 dark:text-slate-300">
                            {discussion.upvotes - discussion.downvotes}
                          </span>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              handleVote(discussion.id, 'downvote');
                            }}
                            className={`p-1 rounded transition-colors ${userVotes[discussion.id] === 'down'
                              ? 'bg-red-100 dark:bg-red-900/30 text-red-600'
                              : 'hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-500 hover:text-red-600'
                              }`}
                          >
                            <ChevronDown size={20} />
                          </button>
                        </div>

                        <div className="flex-1 min-w-0">
                          <div className="flex items-start justify-between gap-4 mb-2">
                            <h3 className="text-lg font-semibold text-slate-900 dark:text-white truncate">
                              {discussion.title}
                            </h3>
                            <div className="flex gap-2">
                              {discussion.branch && (
                                <Badge variant="success" size="sm">
                                  {discussion.branch}
                                </Badge>
                              )}
                              <Badge variant="info" size="sm">
                                {discussion.category}
                              </Badge>
                            </div>
                          </div>
                          <div className="flex items-center gap-2 mb-3">
                            <span className="text-sm font-medium text-slate-700 dark:text-slate-300">
                              {discussion.authorName}
                            </span>
                            <Badge variant="default" size="sm">
                              {discussion.authorRole}
                            </Badge>
                            <span className="text-xs text-slate-500 dark:text-slate-400">
                              {format(parseISO(discussion.createdAt), 'MMM dd, yyyy')}
                            </span>
                          </div>
                          <p className="text-slate-600 dark:text-slate-400 line-clamp-2">
                            {discussion.content}
                          </p>
                          <div className="flex gap-6 mt-3 text-sm text-slate-600 dark:text-slate-400">
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                setSelectedDiscussion(discussion.id);
                              }}
                              className="flex items-center gap-1 hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
                            >
                              <MessageSquare size={16} />
                              {discussion.replies} comments
                            </button>
                            <span>👁 {discussion.views} views</span>
                          </div>
                        </div>
                      </div>
                    </Card>
                  </motion.div>
                ))
              ) : (
                <Card>
                  <div className="text-center py-12">
                    <MessageSquare size={48} className="mx-auto text-slate-300 dark:text-slate-600 mb-4" />
                    <p className="text-slate-600 dark:text-slate-400">No discussions found</p>
                  </div>
                </Card>
              )}
            </div>
          </div>

          {/* Discussion Detail Sidebar */}
          <div className="space-y-6">
            {selected && (
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
              >
                <Card>
                  <div className="space-y-4">
                    <div className="flex gap-4">
                      <div className="flex flex-col items-center gap-1">
                        <button
                          onClick={() => handleVote(selected.id, 'upvote')}
                          className={`p-1 rounded transition-colors ${userVotes[selected.id] === 'up'
                            ? 'bg-green-100 dark:bg-green-900/30 text-green-600'
                            : 'hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-500 hover:text-green-600'
                            }`}
                        >
                          <ChevronUp size={20} />
                        </button>
                        <span className="text-sm font-bold text-slate-700 dark:text-slate-300">
                          {selected.upvotes - selected.downvotes}
                        </span>
                        <button
                          onClick={() => handleVote(selected.id, 'downvote')}
                          className={`p-1 rounded transition-colors ${userVotes[selected.id] === 'down'
                            ? 'bg-red-100 dark:bg-red-900/30 text-red-600'
                            : 'hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-500 hover:text-red-600'
                            }`}
                        >
                          <ChevronDown size={20} />
                        </button>
                      </div>
                      <div className="flex-1">
                        <h2 className="text-xl font-bold text-slate-900 dark:text-white">{selected.title}</h2>
                        <div className="flex items-center gap-2 mt-2">
                          <Avatar src={selected.authorAvatar} name={selected.authorName} size="sm" />
                          <div>
                            <p className="text-sm font-medium text-slate-700 dark:text-slate-300">
                              {selected.authorName}
                            </p>
                            <p className="text-xs text-slate-500 dark:text-slate-400">
                              {format(parseISO(selected.createdAt), 'MMM dd, yyyy')}
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>
                    <p className="text-slate-600 dark:text-slate-400 text-sm leading-relaxed">
                      {selected.content}
                    </p>
                    <div className="flex gap-4 text-sm text-slate-600 dark:text-slate-400 pt-4 border-t border-slate-200 dark:border-slate-700">
                      <span className="font-medium">💬 {selected.replies} comments</span>
                      <span>👁 {selected.views} views</span>
                    </div>

                    {/* Comments Section */}
                    <div className="mt-6 space-y-4">
                      <h3 className="font-semibold text-slate-900 dark:text-white">Comments ({selected.comments?.length || 0})</h3>
                      <div className="space-y-4 max-h-96 overflow-y-auto">
                        {selected.comments && selected.comments.map(comment => (
                          <div key={comment.id} className="p-4 bg-slate-50 dark:bg-slate-700/50 rounded-lg">
                            <div className="flex gap-3">
                              <div className="flex flex-col items-center gap-1">
                                <button
                                  onClick={() => handleCommentVote(selected.id, comment.id, 'upvote')}
                                  className={`p-1 rounded transition-colors ${userVotes[`${selected.id}-${comment.id}`] === 'up'
                                    ? 'bg-green-100 dark:bg-green-900/30 text-green-600'
                                    : 'hover:bg-slate-200 dark:hover:bg-slate-600 text-slate-500 hover:text-green-600'
                                    }`}
                                >
                                  <ChevronUp size={16} />
                                </button>
                                <span className="text-xs font-bold text-slate-700 dark:text-slate-300">
                                  {comment.upvotes - comment.downvotes}
                                </span>
                                <button
                                  onClick={() => handleCommentVote(selected.id, comment.id, 'downvote')}
                                  className={`p-1 rounded transition-colors ${userVotes[`${selected.id}-${comment.id}`] === 'down'
                                    ? 'bg-red-100 dark:bg-red-900/30 text-red-600'
                                    : 'hover:bg-slate-200 dark:hover:bg-slate-600 text-slate-500 hover:text-red-600'
                                    }`}
                                >
                                  <ChevronDown size={16} />
                                </button>
                              </div>
                              <div className="flex-1">
                                <div className="flex items-center gap-2 mb-2">
                                  <Avatar src={comment.authorAvatar} name={comment.authorName} size="xs" />
                                  <div>
                                    <p className="text-sm font-medium text-slate-700 dark:text-slate-300">
                                      {comment.authorName}
                                    </p>
                                    <p className="text-xs text-slate-500 dark:text-slate-400">
                                      {format(parseISO(comment.createdAt), 'MMM dd, HH:mm')}
                                    </p>
                                  </div>
                                </div>
                                <p className="text-sm text-slate-600 dark:text-slate-400">{comment.content}</p>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Add Comment Section */}
                    <div className="mt-4 pt-4 border-t border-slate-200 dark:border-slate-700">
                      <h4 className="text-sm font-medium text-slate-700 dark:text-slate-300 mb-3">Add a Comment</h4>
                      <TextArea
                        placeholder="Write your comment here..."
                        value={commentText}
                        onChange={(e) => setCommentText(e.target.value)}
                        rows={3}
                      />
                      <Button
                        size="sm"
                        className="mt-3 w-full"
                        onClick={() => handleAddComment(selected.id)}
                        disabled={!commentText.trim()}
                      >
                        <MessageSquare size={16} className="mr-2" />
                        Post Comment
                      </Button>
                    </div>
                  </div>
                </Card>
              </motion.div>
            )}
          </div>
        </div>
      </div>

      {/* New Discussion Modal */}
      {showNewDiscussionModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white dark:bg-slate-800 rounded-lg shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto"
          >
            <div className="p-6">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold text-slate-900 dark:text-white">Create New Discussion</h2>
                <button
                  onClick={() => setShowNewDiscussionModal(false)}
                  className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-300"
                >
                  <X size={24} />
                </button>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                    Title
                  </label>
                  <Input
                    placeholder="Enter discussion title"
                    value={newDiscussion.title}
                    onChange={(e) => setNewDiscussion(prev => ({ ...prev, title: e.target.value }))}
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                    Content
                  </label>
                  <TextArea
                    placeholder="Write your discussion content..."
                    value={newDiscussion.content}
                    onChange={(e) => setNewDiscussion(prev => ({ ...prev, content: e.target.value }))}
                    rows={6}
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                      Category
                    </label>
                    <select
                      value={newDiscussion.category}
                      onChange={(e) => setNewDiscussion(prev => ({ ...prev, category: e.target.value }))}
                      className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 text-slate-900 dark:text-white"
                    >
                      <option value="general">General</option>
                      <option value="academic">Academic</option>
                      <option value="events">Events</option>
                      <option value="resources">Resources</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                      Branch
                    </label>
                    <select
                      value={newDiscussion.branch}
                      onChange={(e) => setNewDiscussion(prev => ({ ...prev, branch: e.target.value }))}
                      className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 text-slate-900 dark:text-white"
                    >
                      <option value="all">All Branches</option>
                      <option value="23CSE">23CSE</option>
                      <option value="23EEE">23EEE</option>
                      <option value="24CSE">24CSE</option>
                      <option value="24EEE">24EEE</option>
                    </select>
                  </div>
                </div>

                <div className="flex gap-3 pt-4">
                  <Button
                    onClick={handleCreateDiscussion}
                    className="flex-1"
                    disabled={!newDiscussion.title.trim() || !newDiscussion.content.trim()}
                  >
                    <Plus size={16} className="mr-2" />
                    Create Discussion
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() => setShowNewDiscussionModal(false)}
                  >
                    Cancel
                  </Button>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
};