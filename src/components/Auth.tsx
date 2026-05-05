import React, { useState } from 'react';
import type { User } from '../types';
import { motion } from 'framer-motion';
import api from '../api';

interface AuthProps {
  onLogin: (user: User) => void;
}

export const Auth: React.FC<AuthProps> = ({ onLogin }) => {
  const [isLogin, setIsLogin] = useState(true);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    const endpoint = isLogin ? '/users/login/' : '/users/register/'; 

    try {
      const res = await api.post(endpoint, { username, password });
      const { token, user } = res.data;
      localStorage.setItem('token', token);
      onLogin(user);

    } catch (err: any) {
      const responseData = err.response?.data;

      if (responseData?.error) {
        setError(responseData.error);
      } else if (responseData && typeof responseData === 'object') {
        const firstErrorKey = Object.keys(responseData)[0];
        const firstErrorValue = responseData[firstErrorKey];
        
        const errorMessage = Array.isArray(firstErrorValue) ? firstErrorValue[0] : firstErrorValue;
        
        setError(`${firstErrorKey}: ${errorMessage}`);
      } else {
        setError(isLogin ? 'Login failed. Check your credentials.' : 'Registration failed. Please try a different username.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-stone-50 flex items-center justify-center p-4">
      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="max-w-md w-full bg-white rounded-3xl shadow-2xl shadow-stone-200/50 border border-stone-100 overflow-hidden"
      >
        <div className="p-8 sm:p-12">
          <div className="flex justify-center mb-8">
            <div className="w-16 h-16 bg-stone-900 rounded-2xl flex items-center justify-center shadow-lg shadow-stone-900/20">
              <span className="text-white font-bold text-3xl">S</span>
            </div>
          </div>
          
          <h2 className="text-3xl font-bold text-center mb-2">
            {isLogin ? 'Welcome back' : 'Create account'}
          </h2>
          <p className="text-stone-500 text-center mb-8">
            {isLogin ? 'Enter your details to sign in' : 'Join the community of students'}
          </p>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-stone-400 mb-1 ml-1">Username</label>
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="w-full px-4 py-3 rounded-xl border border-stone-200 focus:outline-none focus:ring-2 focus:ring-stone-900/5 focus:border-stone-900 transition-all bg-stone-50/50"
                placeholder="johndoe"
                required
              />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-stone-400 mb-1 ml-1">Password</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-4 py-3 rounded-xl border border-stone-200 focus:outline-none focus:ring-2 focus:ring-stone-900/5 focus:border-stone-900 transition-all bg-stone-50/50"
                placeholder="••••••••"
                required
              />
            </div>

            {error && (
              <div className="p-3 rounded-lg bg-red-50 text-red-600 text-sm font-medium border border-red-100">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-4 bg-stone-900 text-white rounded-xl font-bold hover:bg-stone-800 transition-all shadow-lg shadow-stone-900/20 disabled:opacity-50 disabled:cursor-not-allowed mt-4"
            >
              {loading ? 'Processing...' : isLogin ? 'Sign In' : 'Sign Up'}
            </button>
          </form>

          <div className="mt-8 pt-8 border-t border-stone-100 text-center">
            <button
              onClick={() => setIsLogin(!isLogin)}
              className="text-stone-500 hover:text-stone-900 font-medium transition-colors"
            >
              {isLogin ? "Don't have an account? Sign up" : "Already have an account? Sign in"}
            </button>
          </div>
        </div>
      </motion.div>
    </div>
  );
};
