import React, { useState } from 'react';
import type { User } from '../types';
import { Save, User as UserIcon, GraduationCap, Info } from 'lucide-react';

interface ProfileProps {
  user: User;
  onUpdate: (user: User) => void;
}

export const Profile: React.FC<ProfileProps> = ({ user, onUpdate }) => {
  const [formData, setFormData] = useState<Partial<User>>({
    major: user.major || '',
    courses: user.courses || '',
    bio: user.bio || '',
    avatar_url: user.avatar_url || '',
  });
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMessage('');

    try {
      const res = await fetch(`/api/users/${user.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });
      const data = await res.json();
      if (res.ok) {
        onUpdate(data.user);
        setMessage('Profile updated successfully!');
      }
    } catch (err) {
      setMessage('Failed to update profile');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto">
      <div className="bg-white rounded-3xl shadow-xl shadow-stone-200/50 border border-stone-100 overflow-hidden">
        <div className="bg-stone-900 h-32 relative">
          <div className="absolute -bottom-12 left-8">
            <div className="w-24 h-24 rounded-2xl bg-white p-1 shadow-lg">
              <div className="w-full h-full rounded-xl bg-stone-100 flex items-center justify-center overflow-hidden border border-stone-200">
                {formData.avatar_url ? (
                  <img src={formData.avatar_url} alt={user.username} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                ) : (
                  <UserIcon className="w-10 h-10 text-stone-400" />
                )}
              </div>
            </div>
          </div>
        </div>

        <div className="pt-16 px-8 pb-12">
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-stone-900">{user.username}</h1>
            <p className="text-stone-500 font-medium">{user.major || 'Set your major below'}</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-8">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="space-y-4">
                <div className="flex items-center gap-2 text-stone-900 font-bold text-sm uppercase tracking-wider">
                  <GraduationCap className="w-4 h-4" />
                  Academic Info
                </div>
                <div>
                  <label className="block text-xs font-bold text-stone-400 mb-1 ml-1">Major</label>
                  <input
                    type="text"
                    value={formData.major}
                    onChange={(e) => setFormData({ ...formData, major: e.target.value })}
                    className="w-full px-4 py-3 rounded-xl border border-stone-200 focus:outline-none focus:ring-2 focus:ring-stone-900/5 focus:border-stone-900 transition-all bg-stone-50/50"
                    placeholder="Computer Science"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-stone-400 mb-1 ml-1">Courses (comma separated)</label>
                  <input
                    type="text"
                    value={formData.courses}
                    onChange={(e) => setFormData({ ...formData, courses: e.target.value })}
                    className="w-full px-4 py-3 rounded-xl border border-stone-200 focus:outline-none focus:ring-2 focus:ring-stone-900/5 focus:border-stone-900 transition-all bg-stone-50/50"
                    placeholder="CS101, MATH202"
                  />
                </div>
              </div>

              <div className="space-y-4">
                <div className="flex items-center gap-2 text-stone-900 font-bold text-sm uppercase tracking-wider">
                  <Info className="w-4 h-4" />
                  Personal Info
                </div>
                <div>
                  <label className="block text-xs font-bold text-stone-400 mb-1 ml-1">Avatar URL</label>
                  <input
                    type="text"
                    value={formData.avatar_url}
                    onChange={(e) => setFormData({ ...formData, avatar_url: e.target.value })}
                    className="w-full px-4 py-3 rounded-xl border border-stone-200 focus:outline-none focus:ring-2 focus:ring-stone-900/5 focus:border-stone-900 transition-all bg-stone-50/50"
                    placeholder="https://example.com/avatar.jpg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-stone-400 mb-1 ml-1">Bio</label>
                  <textarea
                    value={formData.bio}
                    onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
                    className="w-full px-4 py-3 rounded-xl border border-stone-200 focus:outline-none focus:ring-2 focus:ring-stone-900/5 focus:border-stone-900 transition-all bg-stone-50/50 min-h-[100px]"
                    placeholder="Tell us about yourself..."
                  />
                </div>
              </div>
            </div>

            {message && (
              <div className={`p-4 rounded-xl text-sm font-bold border ${message.includes('success') ? 'bg-emerald-50 text-emerald-600 border-emerald-100' : 'bg-red-50 text-red-600 border-red-100'}`}>
                {message}
              </div>
            )}

            <div className="flex justify-end pt-4 border-t border-stone-100">
              <button
                type="submit"
                disabled={loading}
                className="flex items-center gap-2 px-8 py-3 bg-stone-900 text-white rounded-xl font-bold hover:bg-stone-800 transition-all shadow-lg shadow-stone-900/20 disabled:opacity-50"
              >
                <Save className="w-4 h-4" />
                {loading ? 'Saving...' : 'Save Changes'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};
