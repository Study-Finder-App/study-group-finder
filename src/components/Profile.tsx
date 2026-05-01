import React, { useEffect, useState } from 'react';
import type { User } from '../types';
import { Save, User as UserIcon, GraduationCap, Info } from 'lucide-react';
import api from '../api';

interface ProfileProps {
  user: User;
  onUpdate: (user: User) => void;
}

interface Major {
  id: number;
  major_name: string;
}

export interface Course {
  id: number;
  course_num: string;
  course_title: string;
}

export const Profile: React.FC<ProfileProps> = ({ user, onUpdate }) => {
  const [formData, setFormData] = useState<Partial<User>>({
    major: user.major || undefined,
    courses: user.courses || [],
    bio: user.bio || '',
    avatar_url: user.avatar_url || '',
  });
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [majorSearchQuery, setMajorSearchQuery] = useState('');
  const [isMajorDropdownOpen, setIsMajorDropdownOpen] = useState(false);

  const [allMajors, setAllMajors] = useState<Major[]>([]);

  useEffect(() => {
    const getOptions = async () => {
      const res = await api.get('/users/majors/');
      setAllMajors(res.data);
    };
    getOptions();
  }, []);

  const [allCourses, setAllCourses] = useState<Course[]>([]);

  useEffect(() => {
    api.get('/users/courses/') 
      .then(res => setAllCourses(res.data))
      .catch(err => console.error("Course fetch failed:", err));
  }, []);

  const selectedCourseIds = Array.isArray(formData.courses) ? formData.courses : [];
  
  // Sort courses alphabetically by title
  const sortedCourses = [...allCourses].sort((a, b) => 
    a.course_title.localeCompare(b.course_title)
  );
  
  const filteredCourses = searchQuery 
    ? sortedCourses.filter((course) =>
        course.course_title.toLowerCase().includes(searchQuery.toLowerCase())
      )
    : sortedCourses;

  // Sort majors alphabetically by name
  const sortedMajors = [...allMajors].sort((a, b) => 
    a.major_name.localeCompare(b.major_name)
  );
  
  const filteredMajors = majorSearchQuery 
    ? sortedMajors.filter((major) =>
        major.major_name.toLowerCase().includes(majorSearchQuery.toLowerCase())
      )
    : sortedMajors;

  const selectedMajor = allMajors.find((m) => m.id === formData.major);

  const toggleCourse = (courseId: number) => {
    if (selectedCourseIds.includes(courseId)) {
      setFormData({ ...formData, courses: selectedCourseIds.filter((id) => id !== courseId) });
    } else {
      setFormData({ ...formData, courses: [...selectedCourseIds, courseId] });
    }
  };

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      if (!target.closest('.course-dropdown')) {
        setIsDropdownOpen(false);
      }
      if (!target.closest('.major-dropdown')) {
        setIsMajorDropdownOpen(false);
      }
    };
    document.addEventListener('click', handleClickOutside);
    return () => document.removeEventListener('click', handleClickOutside);
  }, []);

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const res = await api.get('/users/my_profile/');
        
        // Update the local form fields
        const profileData = {
          major: res.data.major || undefined,
          courses: res.data.courses || [],
          bio: res.data.bio || '',
          avatar_url: res.data.avatar_url || '',
          major_name: res.data.major_name // Ensure this is included if your backend sends it
        };
        
        setFormData(profileData);

        // FIX: Tell the parent component about this fresh data
        onUpdate({
          ...user,
          ...profileData
        });
        
      } catch (err) {
        console.error("Couldn't refresh profile data");
      }
    };
    fetchProfile();
  }, []); // Note: Adding [user.id] here is safer if the user changes

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMessage('');

    try {
      const res = await api.put('/users/edit_profile/', formData);
      if (res.status === 200 || res.status === 201) {
        
        // 1. Extract the new data from the response
        const newProfileData = res.data.user || res.data;
        
        // 2. Merge the existing user prop with the new profile data
        const mergedUser = {
          ...user,           // Keeps id, username, etc.
          ...newProfileData  // Overwrites with new bio, courses, major, etc.
        };

        // 3. Send the fully merged object back to the parent component
        onUpdate(mergedUser); 
        
        setMessage('Profile updated successfully!');
      }
    } catch (err: any) {
      console.error(err);
      setMessage(err.response?.data?.detail || 'Failed to update profile');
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
            <p className="text-stone-500 font-medium">{user.major_name || 'Set your major below'}</p>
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
                  <div className="relative major-dropdown">
                    <input
                      type="text"
                      value={majorSearchQuery}
                      onChange={(e) => {
                        setMajorSearchQuery(e.target.value);
                        setIsMajorDropdownOpen(true);
                      }}
                      onFocus={() => setIsMajorDropdownOpen(true)}
                      placeholder="Search for a major..."
                      className="w-full px-4 py-3 rounded-xl border border-stone-200 focus:outline-none focus:ring-2 focus:ring-stone-900/5 focus:border-stone-900 transition-all bg-stone-50/50"
                    />
                    {isMajorDropdownOpen && (
                      <div className="absolute z-10 w-full mt-1 bg-white border border-stone-200 rounded-xl shadow-lg max-h-48 overflow-y-auto">
                        {filteredMajors.length > 0 ? (
                          filteredMajors.map((major) => (
                            <button
                              key={major.id}
                              type="button"
                              onClick={() => {
                                setFormData({ ...formData, major: major.id });
                                setMajorSearchQuery('');
                                setIsMajorDropdownOpen(false);
                              }}
                              className={`w-full px-4 py-2 text-left text-sm hover:bg-stone-50 flex items-center justify-between ${
                                formData.major === major.id ? 'bg-stone-100 text-stone-900' : 'text-stone-600'
                              }`}
                            >
                              <span>{major.major_name}</span>
                              {formData.major === major.id && (
                                <span className="text-stone-900">✓</span>
                              )}
                            </button>
                          ))
                        ) : (
                          <div className="px-4 py-2 text-sm text-stone-400">No majors found</div>
                        )}
                      </div>
                    )}
                  </div>
                  {formData.major && selectedMajor && (
                    <div className="flex flex-wrap gap-2 mt-3">
                      <span className="inline-flex items-center gap-1 px-3 py-1 bg-stone-900 text-white text-xs font-medium rounded-lg">
                        {selectedMajor.major_name}
                        <button
                          type="button"
                          onClick={() => setFormData({ ...formData, major: null })}
                          className="hover:text-stone-300"
                        >
                          ×
                        </button>
                      </span>
                    </div>
                  )}
                </div>
                <div>
                  <label className="block text-xs font-bold text-stone-400 mb-1 ml-1">Courses</label>
                  <div className="relative course-dropdown">
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      onFocus={() => setIsDropdownOpen(true)}
                      placeholder="Search for courses..."
                      className="w-full px-4 py-3 rounded-xl border border-stone-200 focus:outline-none focus:ring-2 focus:ring-stone-900/5 focus:border-stone-900 transition-all bg-stone-50/50"
                    />
                    {isDropdownOpen && (
                      <div className="absolute z-10 w-full mt-1 bg-white border border-stone-200 rounded-xl shadow-lg max-h-48 overflow-y-auto">
                        {filteredCourses.length > 0 ? (
                          filteredCourses.map((course) => (
                            <button
                              key={course.id}
                              type="button"
                              onClick={() => toggleCourse(course.id)}
                              className={`w-full px-4 py-2 text-left text-sm hover:bg-stone-50 flex items-center justify-between ${
                                selectedCourseIds.includes(course.id) ? 'bg-stone-100 text-stone-900' : 'text-stone-600'
                              }`}
                            >
                              <span>{course.course_title}</span>
                              {selectedCourseIds.includes(course.id) && (
                                <span className="text-stone-900">✓</span>
                              )}
                            </button>
                          ))
                        ) : (
                          <div className="px-4 py-2 text-sm text-stone-400">No courses found</div>
                        )}
                      </div>
                    )}
                  </div>
                  {selectedCourseIds.length > 0 && (
                    <div className="flex flex-wrap gap-2 mt-3">
                      {selectedCourseIds.map((id) => {
                        const course = allCourses.find((c) => c.id === id);
                        return course ? (
                          <span
                            key={id}
                            className="inline-flex items-center gap-1 px-3 py-1 bg-stone-900 text-white text-xs font-medium rounded-lg"
                          >
                            {course.course_title}
                            <button
                              type="button"
                              onClick={() => toggleCourse(id)}
                              className="hover:text-stone-300"
                            >
                              ×
                            </button>
                          </span>
                        ) : null;
                      })}
                    </div>
                  )}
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
