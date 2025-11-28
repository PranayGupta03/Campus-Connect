import { useState } from 'react';
import { Card, Button, Input, Badge } from '../components/common';
import { useTheme } from '../contexts/ThemeContext';
import { useLanguage } from '../contexts/LanguageContext';
import { Lock, Bell, Shield, Palette, Globe, Trash2, LogOut, Moon, Sun } from 'lucide-react';
import { motion } from 'framer-motion';

export const Settings = () => {
  const { isDark, toggleTheme } = useTheme();
  const { language, setLanguage } = useLanguage();
  const [activeTab, setActiveTab] = useState('account');
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  const tabs = [
    { id: 'account', label: 'Account', icon: Lock },
    { id: 'notifications', label: 'Notifications', icon: Bell },
    { id: 'privacy', label: 'Privacy', icon: Shield },
    { id: 'appearance', label: 'Appearance', icon: Palette },
    { id: 'language', label: 'Language', icon: Globe }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-950 dark:to-slate-900 pt-20 pb-8">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-slate-900 dark:text-white mb-2">Settings</h1>
          <p className="text-slate-600 dark:text-slate-400">Manage your preferences and account</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <div className="md:col-span-1">
            <div className="flex flex-col gap-2">
              {tabs.map(tab => {
                const Icon = tab.icon;
                return (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`flex items-center gap-3 px-4 py-3 rounded-lg font-medium transition-all text-left ${
                      activeTab === tab.id
                        ? 'bg-blue-600 text-white shadow-md'
                        : 'text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                    }`}
                  >
                    <Icon size={20} />
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="md:col-span-3">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 10 }}
              transition={{ duration: 0.2 }}
            >
              {activeTab === 'account' && (
                <Card>
                  <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-6">Account Settings</h2>
                  <div className="space-y-6">
                    <div>
                      <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-4">
                        Change Password
                      </h3>
                      <div className="space-y-4">
                        <Input label="Current Password" type="password" />
                        <Input label="New Password" type="password" />
                        <Input label="Confirm New Password" type="password" />
                        <Button>Update Password</Button>
                      </div>
                    </div>

                    <div className="border-t border-slate-200 dark:border-slate-700 pt-6">
                      <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-4">
                        Email Preferences
                      </h3>
                      <div className="space-y-3">
                        <div className="flex items-center justify-between">
                          <label className="text-slate-700 dark:text-slate-300">Current Email</label>
                          <p className="text-slate-600 dark:text-slate-400">alex@campus.edu</p>
                        </div>
                        <Button variant="secondary" size="sm">
                          Change Email
                        </Button>
                      </div>
                    </div>

                    <div className="border-t border-slate-200 dark:border-slate-700 pt-6">
                      <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-4">
                        Danger Zone
                      </h3>
                      {!showDeleteConfirm ? (
                        <Button variant="danger">
                          <Trash2 size={18} />
                          Delete Account
                        </Button>
                      ) : (
                        <div className="p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg">
                          <p className="text-red-900 dark:text-red-100 mb-4">
                            Are you sure? This action cannot be undone.
                          </p>
                          <div className="flex gap-2">
                            <Button variant="danger" size="sm">
                              Delete Permanently
                            </Button>
                            <Button
                              variant="secondary"
                              size="sm"
                              onClick={() => setShowDeleteConfirm(false)}
                            >
                              Cancel
                            </Button>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </Card>
              )}

              {activeTab === 'notifications' && (
                <Card>
                  <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-6">
                    Notification Preferences
                  </h2>
                  <div className="space-y-4">
                    {[
                      { label: 'Event Notifications', desc: 'Get notified about new events' },
                      { label: 'Discussion Replies', desc: 'Notify me when someone replies' },
                      { label: 'Booking Approvals', desc: 'Alerts about booking status' },
                      { label: 'Connection Requests', desc: 'New connection requests' },
                      { label: 'Announcements', desc: 'Faculty announcements' },
                      { label: 'Messages', desc: 'New direct messages' }
                    ].map((notif, index) => (
                      <div key={index} className="flex items-center justify-between p-4 bg-slate-50 dark:bg-slate-700/50 rounded-lg">
                        <div>
                          <p className="font-medium text-slate-900 dark:text-white">{notif.label}</p>
                          <p className="text-sm text-slate-600 dark:text-slate-400">{notif.desc}</p>
                        </div>
                        <label className="relative inline-flex items-center cursor-pointer">
                          <input type="checkbox" defaultChecked className="sr-only peer" />
                          <div className="w-11 h-6 bg-slate-300 peer-focus:outline-none peer-focus:ring-2 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                        </label>
                      </div>
                    ))}
                  </div>
                </Card>
              )}

              {activeTab === 'privacy' && (
                <Card>
                  <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-6">Privacy Settings</h2>
                  <div className="space-y-4">
                    {[
                      { label: 'Profile Visibility', value: 'public', options: ['Public', 'Friends Only', 'Private'] },
                      { label: 'Show Activity Status', value: 'on', options: ['On', 'Off'] },
                      { label: 'Search Visibility', value: 'yes', options: ['Yes', 'No'] }
                    ].map((setting, index) => (
                      <div key={index} className="p-4 bg-slate-50 dark:bg-slate-700/50 rounded-lg">
                        <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                          {setting.label}
                        </label>
                        <select className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-900 dark:text-white rounded-lg">
                          {setting.options.map(opt => (
                            <option key={opt} value={opt.toLowerCase()}>
                              {opt}
                            </option>
                          ))}
                        </select>
                      </div>
                    ))}
                  </div>
                </Card>
              )}

              {activeTab === 'appearance' && (
                <Card>
                  <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-6">Appearance</h2>
                  <div className="space-y-6">
                    <div className="p-4 bg-slate-50 dark:bg-slate-700/50 rounded-lg">
                      <div className="flex items-center justify-between mb-2">
                        <label className="font-medium text-slate-900 dark:text-white flex items-center gap-2">
                          {isDark ? <Moon size={20} /> : <Sun size={20} />}
                          Dark Mode
                        </label>
                        <button
                          onClick={toggleTheme}
                          className={`relative inline-flex items-center h-6 w-11 rounded-full transition-colors ${
                            isDark ? 'bg-blue-600' : 'bg-slate-300'
                          }`}
                        >
                          <span
                            className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                              isDark ? 'translate-x-6' : 'translate-x-1'
                            }`}
                          />
                        </button>
                      </div>
                      <p className="text-sm text-slate-600 dark:text-slate-400">
                        {isDark ? 'Dark mode enabled' : 'Light mode enabled'}
                      </p>
                    </div>

                    <div className="p-4 bg-slate-50 dark:bg-slate-700/50 rounded-lg">
                      <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                        Text Size
                      </label>
                      <div className="flex gap-2">
                        {['Small', 'Medium', 'Large'].map(size => (
                          <button
                            key={size}
                            className={`px-4 py-2 rounded-lg font-medium transition-all ${
                              size === 'Medium'
                                ? 'bg-blue-600 text-white'
                                : 'bg-slate-200 dark:bg-slate-600 text-slate-900 dark:text-white hover:bg-slate-300 dark:hover:bg-slate-500'
                            }`}
                          >
                            {size}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                </Card>
              )}

              {activeTab === 'language' && (
                <Card>
                  <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-6">Language Settings</h2>
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-3">
                        Chatbot Language
                      </label>
                      <div className="space-y-2">
                        {[
                          { code: 'en', name: 'English', flag: '🇺🇸' },
                          { code: 'hi', name: 'Hindi', flag: '🇮🇳' }
                        ].map(lang => (
                          <label key={lang.code} className="flex items-center gap-3 p-3 border border-slate-300 dark:border-slate-600 rounded-lg cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-700/50 transition-colors">
                            <input
                              type="radio"
                              name="language"
                              value={lang.code}
                              checked={language === lang.code}
                              onChange={(e) => setLanguage(e.target.value as 'en' | 'hi')}
                              className="w-4 h-4"
                            />
                            <span className="text-2xl">{lang.flag}</span>
                            <span className="text-slate-900 dark:text-white font-medium">{lang.name}</span>
                            {language === lang.code && (
                              <Badge variant="success" size="sm" className="ml-auto">
                                Selected
                              </Badge>
                            )}
                          </label>
                        ))}
                      </div>
                    </div>

                    <div className="p-4 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg mt-4">
                      <p className="text-sm text-blue-900 dark:text-blue-100">
                        💡 Language preference affects the chatbot interface and voice responses. You can switch anytime.
                      </p>
                    </div>
                  </div>
                </Card>
              )}
            </motion.div>
          </div>
        </div>
      </div>
    </div>
  );
};
