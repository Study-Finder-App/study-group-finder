import { useState, useEffect } from 'react';
import type { User} from './types';
import { Auth } from './components/Auth';
import { Profile } from './components/Profile';
import { Browse } from './components/Browse';
import { GroupDetail } from './components/GroupDetail';
import { Layout } from './components/Layout';
import { motion, AnimatePresence } from "framer-motion";

export default function App() {
  const [user, setUser] = useState<User | null>(() => {
    const saved = localStorage.getItem('user');
    return saved ? JSON.parse(saved) : null;
  });
  const [view, setView] = useState<'home' | 'profile' | 'browse' | 'group'>('home');
  const [selectedGroupId, setSelectedGroupId] = useState<string | null>(null);

  useEffect(() => {
    if (user) {
      localStorage.setItem('user', JSON.stringify(user));
    } else {
      localStorage.removeItem('user');
    }
  }, [user]);

  if (!user) {
    return <Auth onLogin={setUser} />;
  }

  const renderView = () => {
    switch (view) {
      case 'home':
        return (
          <div className="space-y-8">
            <div className="bg-stone-900 text-white p-12 rounded-3xl shadow-xl">
              <h1 className="text-5xl font-bold tracking-tight mb-4">Find your study tribe.</h1>
              <p className="text-stone-400 text-xl max-w-2xl">
                Connect with classmates, form study groups, and collaborate in real-time. 
                The smarter way to learn together.
              </p>
              <div className="mt-8 flex gap-4">
                <button 
                  onClick={() => setView('browse')}
                  className="bg-white text-stone-900 px-8 py-3 rounded-full font-semibold hover:bg-stone-100 transition-colors"
                >
                  Browse Groups
                </button>
                <button 
                  onClick={() => setView('profile')}
                  className="bg-stone-800 text-white border border-stone-700 px-8 py-3 rounded-full font-semibold hover:bg-stone-700 transition-colors"
                >
                  My Profile
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="bg-white p-8 rounded-2xl border border-stone-200 shadow-sm">
                <div className="w-12 h-12 bg-emerald-100 text-emerald-600 rounded-xl flex items-center justify-center mb-6">
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" /></svg>
                </div>
                <h3 className="text-xl font-bold mb-2">Study Groups</h3>
                <p className="text-stone-500">Join existing groups or create your own for any course or major.</p>
              </div>
              <div className="bg-white p-8 rounded-2xl border border-stone-200 shadow-sm">
                <div className="w-12 h-12 bg-blue-100 text-blue-600 rounded-xl flex items-center justify-center mb-6">
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" /></svg>
                </div>
                <h3 className="text-xl font-bold mb-2">Real-time Chat</h3>
                <p className="text-stone-500">Discuss topics, share resources, and stay connected with your group members.</p>
              </div>
              <div className="bg-white p-8 rounded-2xl border border-stone-200 shadow-sm">
                <div className="w-12 h-12 bg-purple-100 text-purple-600 rounded-xl flex items-center justify-center mb-6">
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" /></svg>
                </div>
                <h3 className="text-xl font-bold mb-2">Whiteboard</h3>
                <p className="text-stone-500">Collaborate visually on complex problems with our interactive whiteboard.</p>
              </div>
            </div>
          </div>
        );
      case 'profile':
        return <Profile user={user} onUpdate={setUser} />;
      case 'browse':
        return <Browse onSelectGroup={(id) => { setSelectedGroupId(id); setView('group'); }} />;
      case 'group':
        return selectedGroupId ? <GroupDetail groupId={selectedGroupId} user={user} onBack={() => setView('browse')} /> : null;
    }
  };

  return (
    <Layout 
      user={user} 
      onLogout={() => {
        setUser(null);
        localStorage.removeItem('token');
        localStorage.removeItem('user');
      }} setView={setView} currentView={view}>
      <AnimatePresence mode="wait">
        <motion.div
          key={view + (selectedGroupId || '')}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          transition={{ duration: 0.2 }}
          className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8"
        >
          {renderView()}
        </motion.div>
      </AnimatePresence>
    </Layout>
  );
}
