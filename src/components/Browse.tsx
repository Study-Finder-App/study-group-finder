import React, { useState, useEffect } from 'react';
import type { User, Group } from '../types';
import { Search, Users, Plus, ArrowRight, User as UserIcon } from 'lucide-react';
import { motion } from 'framer-motion';
import api from '../api';

interface BrowseProps {
  onSelectGroup: (id: string) => void;
}

export interface UserAccount {
  username: string;
  email?: string;
  
}

export interface UserProfile {
  id: number;
  user: UserAccount;
  avatar_url: string;
  bio: string;
  major: number;
  courses: number[];
}

export const Browse: React.FC<BrowseProps> = ({ onSelectGroup }) => {
  const [allMajors, setAllMajors] = useState<any[]>([]);
  const [allCourses, setAllCourses] = useState<any[]>([]);
  const [tab, setTab] = useState<'groups' | 'users'>('groups');
  const [search, setSearch] = useState('');
  const [groups, setGroups] = useState<Group[]>([]);
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreate, setShowCreate] = useState(false);
  const [newGroupName, setNewGroupName] = useState('');
  const [newGroupDesc, setNewGroupDesc] = useState('');

  const fetchData = async () => {
    setLoading(true);
    try {
      // 1. Fetch the reference lists (only if they are empty)
      if (allMajors.length === 0) {
        const [majorsRes, coursesRes] = await Promise.all([
          api.get('/users/majors/'),
          api.get('/users/courses/')
        ]);
        setAllMajors(majorsRes.data);
        setAllCourses(coursesRes.data);
      }

      // 2. Fetch the main list
      if (tab === 'groups') {
        const res = await api.get('/studygroups/studygroup_list/'); 
        setGroups(Array.isArray(res.data) ? res.data : res.data.results);
      } else {
        const res = await api.get('/users/search_profile/');
        setUsers(Array.isArray(res.data) ? res.data : res.data.results);
      }
    } catch (err) {
      console.error("Error fetching data:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [tab]);

  const handleCreateGroup = async (e: React.FormEvent) => {
    e.preventDefault();
    const user = JSON.parse(localStorage.getItem('user') || '{}');
    try {
      // Switch from fetch to your axios 'api' instance
      const res = await api.post('/studygroups/studygroup_list/', {
        title: newGroupName,
        description: newGroupDesc,
      });

      if (res.status === 201 || res.status === 200) {
        // Axios puts the response body in .data
        setGroups([...groups, res.data]); 
        setShowCreate(false);
        setNewGroupName('');
        setNewGroupDesc('');
      }
    } catch (err) {
      console.error("Create group failed:", err);
    }
  };

  const filteredGroups = groups.filter(g => 
    g.title.toLowerCase().includes(search.toLowerCase()) || 
    g.description.toLowerCase().includes(search.toLowerCase())
  );

  const filteredUsers = users.filter(u => {
    const searchTerm = search.toLowerCase();
    
    // Search by Username
    const nameMatch = u.user.username.toLowerCase().includes(searchTerm);

    // Search by Major Name
    const majorName = allMajors.find(m => m.id === u.major)?.major_name || "";
    const majorMatch = majorName.toLowerCase().includes(searchTerm);

    // Search by Course Titles
    const courseMatch = u.courses?.some(id => {
      const course = allCourses.find(c => c.id === id);
      return course?.course_title.toLowerCase().includes(searchTerm);
    });

    return nameMatch || majorMatch || courseMatch;
  });

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-4xl font-bold text-stone-900 tracking-tight">Explore</h1>
          <p className="text-stone-500 mt-1">Discover study groups and fellow students</p>
        </div>
        <div className="flex bg-white p-1 rounded-xl border border-stone-200 shadow-sm">
          <button 
            onClick={() => setTab('groups')}
            className={`px-6 py-2 rounded-lg text-sm font-bold transition-all ${tab === 'groups' ? 'bg-stone-900 text-white shadow-lg shadow-stone-900/20' : 'text-stone-500 hover:text-stone-900'}`}
          >
            Groups
          </button>
          <button 
            onClick={() => setTab('users')}
            className={`px-6 py-2 rounded-lg text-sm font-bold transition-all ${tab === 'users' ? 'bg-stone-900 text-white shadow-lg shadow-stone-900/20' : 'text-stone-500 hover:text-stone-900'}`}
          >
            Students
          </button>
        </div>
      </div>

      <div className="flex flex-col md:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-stone-400" />
          <input
            type="text"
            placeholder={tab === 'groups' ? "Search by group name or description..." : "Search by name, major, or course..."}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-12 pr-4 py-4 rounded-2xl border border-stone-200 focus:outline-none focus:ring-2 focus:ring-stone-900/5 focus:border-stone-900 transition-all bg-white shadow-sm"
          />
        </div>
        {tab === 'groups' && (
          <button 
            onClick={() => setShowCreate(true)}
            className="bg-stone-900 text-white px-8 py-4 rounded-2xl font-bold hover:bg-stone-800 transition-all shadow-lg shadow-stone-900/20 flex items-center justify-center gap-2"
          >
            <Plus className="w-5 h-5" />
            Create Group
          </button>
        )}
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3, 4, 5, 6].map(i => (
            <div key={i} className="h-48 bg-white rounded-2xl border border-stone-100 animate-pulse" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {tab === 'groups' ? (
            filteredGroups.map(group => (
              <motion.div 
                key={group.study_group_id}
                whileHover={{ y: -4 }}
                className="bg-white p-6 rounded-2xl border border-stone-200 shadow-sm hover:shadow-xl hover:shadow-stone-200/50 transition-all group cursor-pointer"
                onClick={() => onSelectGroup(group.study_group_id)}
              >
                <div className="w-12 h-12 bg-stone-100 rounded-xl flex items-center justify-center mb-4 group-hover:bg-stone-900 group-hover:text-white transition-colors">
                  <Users className="w-6 h-6" />
                </div>
                <h3 className="text-xl font-bold mb-2">{group.title}</h3>
                <p className="text-stone-500 text-sm line-clamp-2 mb-6">{group.description}</p>
                <div className="flex items-center justify-between pt-4 border-t border-stone-50">
                  <span className="text-xs font-bold text-stone-400 uppercase tracking-wider">Study Group</span>
                  <ArrowRight className="w-4 h-4 text-stone-300 group-hover:text-stone-900 group-hover:translate-x-1 transition-all" />
                </div>
              </motion.div>
            ))
          ) : (
            filteredUsers.map(user => (
              <motion.div 
                key={user.user.username}
                whileHover={{ y: -4 }}
                className="bg-white p-6 rounded-2xl border border-stone-200 shadow-sm hover:shadow-xl hover:shadow-stone-200/50 transition-all"
              >
                <div className="flex items-center gap-4 mb-4">
                  <div className="w-14 h-14 rounded-2xl bg-stone-100 flex items-center justify-center overflow-hidden border border-stone-200">
                    {user.avatar_url ? (
                      <img src={user.avatar_url} alt={user.user.username} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                    ) : (
                      <UserIcon className="w-6 h-6 text-stone-400" />
                    )}
                  </div>
                  <div>
                    <h3 className="font-bold text-lg">{user.user.username}</h3>
                    <p className="text-stone-500 text-sm">{allMajors.find(m => m.id === user.major)?.major_name || 'No major set'}</p>
                  </div>
                </div>
                <div className="space-y-3">
                  <div className="flex flex-wrap gap-2">
                    {user.courses?.map((courseId) => {
                      const course = allCourses.find(c => c.id === courseId);
                      return (
                        <span key={courseId} className="px-2 py-1 bg-stone-50 text-stone-600 text-xs font-bold rounded-md border border-stone-100">
                          {course?.course_title}
                        </span>
                      );
                    })}
                  </div>
                </div>
              </motion.div>
            ))
          )}
        </div>
      )}

      {showCreate && (
        <div className="fixed inset-0 bg-stone-900/40 backdrop-blur-sm z-[100] flex items-center justify-center p-4">
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white rounded-3xl shadow-2xl w-full max-w-lg overflow-hidden"
          >
            <div className="p-8">
              <h2 className="text-2xl font-bold mb-6">Create New Study Group</h2>
              <form onSubmit={handleCreateGroup} className="space-y-6">
                <div>
                  <label className="block text-xs font-bold text-stone-400 uppercase tracking-wider mb-1 ml-1">Group Name</label>
                  <input
                    type="text"
                    value={newGroupName}
                    onChange={(e) => setNewGroupName(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl border border-stone-200 focus:outline-none focus:ring-2 focus:ring-stone-900/5 focus:border-stone-900 transition-all bg-stone-50/50"
                    placeholder="Advanced Algorithms Fall 2026"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-stone-400 uppercase tracking-wider mb-1 ml-1">Description</label>
                  <textarea
                    value={newGroupDesc}
                    onChange={(e) => setNewGroupDesc(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl border border-stone-200 focus:outline-none focus:ring-2 focus:ring-stone-900/5 focus:border-stone-900 transition-all bg-stone-50/50 min-h-[120px]"
                    placeholder="A group for students in CS401 to collaborate on homework and exam prep."
                    required
                  />
                </div>
                <div className="flex gap-4 pt-4">
                  <button
                    type="button"
                    onClick={() => setShowCreate(false)}
                    className="flex-1 px-6 py-3 border border-stone-200 text-stone-600 rounded-xl font-bold hover:bg-stone-50 transition-all"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="flex-1 px-6 py-3 bg-stone-900 text-white rounded-xl font-bold hover:bg-stone-800 transition-all shadow-lg shadow-stone-900/20"
                  >
                    Create Group
                  </button>
                </div>
              </form>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
};
