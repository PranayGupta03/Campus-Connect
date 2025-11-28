import { useState } from 'react';
import { Card, Badge, Input, Button, Avatar } from '../components/common';
import { mockDataService } from '../services/mockData';
import { MessageSquare, Plus, Search } from 'lucide-react';
import { format, parseISO } from 'date-fns';
import { motion } from 'framer-motion';

export const Discussions = () => {
  const [activeCategory, setActiveCategory] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedDiscussion, setSelectedDiscussion] = useState<string | null>(null);

  const discussions = mockDataService.getDiscussions();
  const categories = ['all', 'general', 'academic', 'events', 'resources'];

  const filtered = discussions.filter(d => {
    const matchCategory = activeCategory === 'all' || d.category === activeCategory;
    const matchSearch = d.title.toLowerCase().includes(searchTerm.toLowerCase());
    return matchCategory && matchSearch;
  });

  const selected = selectedDiscussion ? discussions.find(d => d.id === selectedDiscussion) : null;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-950 dark:to-slate-900 pt-20 pb-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-slate-900 dark:text-white mb-2">Discussions</h1>
          <p className="text-slate-600 dark:text-slate-400">Engage with your campus community</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-4">
            <div className="flex gap-4 mb-6">
              <Input
                placeholder="Search discussions..."
                icon={<Search size={18} />}
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
              <Button>
                <Plus size={20} />
                New Discussion
              </Button>
            </div>

            <div className="flex gap-2 mb-6 overflow-x-auto pb-2">
              {categories.map(cat => (
                <button
                  key={cat}
                  onClick={() => setActiveCategory(cat)}
                  className={`px-4 py-2 rounded-full whitespace-nowrap font-medium transition-all ${
                    activeCategory === cat
                      ? 'bg-blue-600 text-white'
                      : 'bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-300 dark:hover:bg-slate-600'
                  }`}
                >
                  {cat.charAt(0).toUpperCase() + cat.slice(1)}
                </button>
              ))}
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
                        <Avatar src={discussion.authorAvatar} name={discussion.authorName} size="md" />
                        <div className="flex-1 min-w-0">
                          <div className="flex items-start justify-between gap-4 mb-2">
                            <h3 className="text-lg font-semibold text-slate-900 dark:text-white truncate">
                              {discussion.title}
                            </h3>
                            <Badge variant="info" size="sm">
                              {discussion.category}
                            </Badge>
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
                            <span className="flex items-center gap-1">
                              <MessageSquare size={16} />
                              {discussion.replies} replies
                            </span>
                            <span>👍 {discussion.likes} likes</span>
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

          {selected && (
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
            >
              <Card>
                <button
                  onClick={() => setSelectedDiscussion(null)}
                  className="text-blue-600 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300 text-sm font-medium mb-4"
                >
                  ← Back
                </button>
                <div className="space-y-4">
                  <div>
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
                  <p className="text-slate-600 dark:text-slate-400 text-sm leading-relaxed">
                    {selected.content}
                  </p>
                  <div className="flex gap-4 text-sm text-slate-600 dark:text-slate-400 pt-4 border-t border-slate-200 dark:border-slate-700">
                    <button className="hover:text-blue-600 dark:hover:text-blue-400 font-medium">
                      👍 {selected.likes} likes
                    </button>
                    <button className="hover:text-blue-600 dark:hover:text-blue-400 font-medium">
                      💬 {selected.replies} replies
                    </button>
                  </div>
                  {selected.comments && (
                    <div className="mt-6 space-y-3 max-h-96 overflow-y-auto">
                      {selected.comments.map(comment => (
                        <div key={comment.id} className="p-3 bg-slate-50 dark:bg-slate-700/50 rounded-lg">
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
                      ))}
                    </div>
                  )}
                  <div className="mt-4 pt-4 border-t border-slate-200 dark:border-slate-700">
                    <Input placeholder="Write a reply..." />
                    <Button size="sm" className="mt-2 w-full">
                      Post Reply
                    </Button>
                  </div>
                </div>
              </Card>
            </motion.div>
          )}
        </div>
      </div>
    </div>
  );
};
