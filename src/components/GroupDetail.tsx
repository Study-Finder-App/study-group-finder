import React, { useState, useEffect, useRef } from 'react';
import type { User, Group, Message, WhiteboardShape } from '../types';
import {Whiteboard} from './Whiteboard';
import { ArrowLeft, Send, Users, MessageSquare, Layout as LayoutIcon, Bell } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import api from "../api";

interface GroupDetailProps {
  groupId: string;
  user: User;
  onBack: () => void;
}

export const GroupDetail: React.FC<GroupDetailProps> = ({ groupId, user, onBack }) => {
  const [group, setGroup] = useState<Group | null>(null);
  const [members, setMembers] = useState<User[]>([]);
  const [messages, setMessages] = useState<Message[]>([]);
  const [shapes, setShapes] = useState<WhiteboardShape[]>([]);
  const [activeTab, setActiveTab] = useState<'chat' | 'whiteboard'>('chat');
  const [newMessage, setNewMessage] = useState('');
  const [isMember, setIsMember] = useState(false);
  const [loading, setLoading] = useState(true);
  const [notification, setNotification] = useState<string | null>(null);
  
  const ws = useRef<WebSocket | null>(null);
  const chatEndRef = useRef<HTMLDivElement>(null);

  const fetchData = async () => {
    try {
      setLoading(true);
      const groupRes = await api.get(`/studygroups/studygroup_list/${groupId}/`);
      setGroup(groupRes.data);
      
      // Check multiple common keys to find the member list
      const memberList =  
        groupRes.data.members || 
        [];
      
      setMembers(memberList);
      
      const msgRes = await api.get(`/messages/studygroup_list/messages/${groupId}/`);
      
      // Fix: Your current code has a small logic error here
      // You check msgRes.data but then always set msgRes.data.results
      const messageData = Array.isArray(msgRes.data) 
        ? msgRes.data 
        : (msgRes.data.results || []);

      setMessages(messageData); // Use the variable we just checked!

      // Check membership using IDs
      setIsMember(memberList.some((m: User) => m.id === user.id));

    } catch (err) {
      console.error("Failed to load group data:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();

    // Point this to your Django Channels route (e.g., /ws/chat/groupId/)
    const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    // Use the backend host (usually localhost:8000 in dev)
    const socket = new WebSocket(`${protocol}//localhost:8000/ws/chat/${groupId}/`);
    ws.current = socket;

    socket.onopen = () => {
      // Send the join event with the UUID
      socket.send(JSON.stringify({ 
        type: 'join', 
        userId: user.id, 
        groupId: groupId 
      }));
    };

    socket.onmessage = (event) => {
      const data = JSON.parse(event.data);
      if (data.type === 'chat') {
        setMessages((prev) => [...prev, data.message]);
        if (data.message.userId !== user.id) {
          showNotification(`New message from ${data.message.username}`);
        }
      } else if (data.type === 'whiteboard') {
        setShapes(data.shapes);
      }
    };

    return () => {
      socket.close();
    };
  }, [groupId]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, activeTab]);

  const showNotification = (msg: string) => {
    setNotification(msg);
    setTimeout(() => setNotification(null), 3000);
  };

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMessage.trim() || !ws.current) return;

    ws.current.send(JSON.stringify({
      type: 'chat',
      groupId,
      userId: user.id,
      content: newMessage
    }));
    setNewMessage('');
  };

  const handleShapesChange = (newShapes: WhiteboardShape[]) => {
    setShapes(newShapes);
    if (ws.current) {
      ws.current.send(JSON.stringify({
        type: 'whiteboard',
        groupId,
        shapes: newShapes
      }));
    }
  };

  const handleJoin = async () => {
    try {
      // Points to your @action(detail=True, methods=['post']) join endpoint
      const res = await api.post(`/studygroups/studygroup_list/${groupId}/join/`);
      
      if (res.status === 200 || res.status === 201) {
        setIsMember(true);
        // Refresh everything to get the updated member list from the server
        fetchData(); 
        showNotification("Joined group successfully!");
      }
    } catch (err) {
      console.error("Error joining group:", err);
      showNotification("Could not join group. Please try again.");
    }
  };

  if (loading) return <div className="p-8 text-center text-stone-500">Loading group...</div>;
  if (!group) return <div className="p-8 text-center text-stone-500">Group not found</div>;

  return (
    <div className="flex flex-col h-[calc(100vh-160px)]">
      <AnimatePresence>
        {notification && (
          <motion.div 
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="fixed top-20 right-8 z-[100] bg-stone-900 text-white px-6 py-3 rounded-2xl shadow-2xl flex items-center gap-3 border border-stone-700"
          >
            <Bell className="w-4 h-4 text-emerald-400" />
            <span className="text-sm font-bold">{notification}</span>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-4">
          <button 
            onClick={onBack}
            className="p-2 hover:bg-white rounded-xl transition-colors border border-transparent hover:border-stone-200"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <h1 className="text-3xl font-bold text-stone-900 tracking-tight">{group.title}</h1>
            <p className="text-stone-500 text-sm">{members.length} members • {group.description}</p>
          </div>
        </div>
        {!isMember && (
          <button 
            onClick={handleJoin}
            className="bg-stone-900 text-white px-8 py-3 rounded-xl font-bold hover:bg-stone-800 transition-all shadow-lg shadow-stone-900/20"
          >
            Join Group
          </button>
        )}
      </div>

      <div className="flex-1 flex gap-6 overflow-hidden">
        <div className="flex-1 flex flex-col bg-white rounded-3xl shadow-xl shadow-stone-200/50 border border-stone-100 overflow-hidden">
          <div className="flex p-2 bg-stone-50 border-b border-stone-100">
            <button 
              onClick={() => setActiveTab('chat')}
              className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-xl text-sm font-bold transition-all ${activeTab === 'chat' ? 'bg-white text-stone-900 shadow-sm' : 'text-stone-400 hover:text-stone-600'}`}
            >
              <MessageSquare className="w-4 h-4" />
              Chat
            </button>
            <button 
              onClick={() => setActiveTab('whiteboard')}
              className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-xl text-sm font-bold transition-all ${activeTab === 'whiteboard' ? 'bg-white text-stone-900 shadow-sm' : 'text-stone-400 hover:text-stone-600'}`}
            >
              <LayoutIcon className="w-4 h-4" />
              Whiteboard
            </button>
          </div>

          <div className="flex-1 overflow-hidden relative">
            {activeTab === 'chat' ? (
              <div className="flex flex-col h-full">
                <div className="flex-1 overflow-y-auto p-6 space-y-6">
                  {messages.map((msg: any) => (
                    /* 1. Use message_id for the key. 2. Compare msg.sender to user.username for alignment */
                    <div key={msg.message_id} className={`flex flex-col ${msg.sender === user.username ? 'items-end' : 'items-start'}`}>
                      
                      <div className="flex items-center gap-2 mb-1 px-1">
                        {/* 3. Use msg.sender instead of msg.username */}
                        <span className="text-[10px] font-bold text-stone-400 uppercase tracking-widest">{msg.sender}</span>
                        
                        {/* 4. Use msg.time_created instead of msg.timestamp */}
                        <span className="text-[10px] text-stone-300">
                          {new Date(msg.time_created).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </span>
                      </div>

                      {/* 5. Compare msg.sender to user.username for the bubble styling */}
                      <div className={`max-w-[80%] px-4 py-3 rounded-2xl text-sm font-medium ${msg.sender === user.username ? 'bg-stone-900 text-white rounded-tr-none' : 'bg-stone-100 text-stone-800 rounded-tl-none'}`}>
                        {msg.content}
                      </div>

                    </div>
                  ))}
                  <div ref={chatEndRef} />
                </div>
                {isMember ? (
                  <form onSubmit={handleSendMessage} className="p-4 bg-stone-50 border-t border-stone-100 flex gap-3">
                    <input
                      type="text"
                      value={newMessage}
                      onChange={(e) => setNewMessage(e.target.value)}
                      placeholder="Type a message..."
                      className="flex-1 px-4 py-3 rounded-xl border border-stone-200 focus:outline-none focus:ring-2 focus:ring-stone-900/5 focus:border-stone-900 transition-all bg-white"
                    />
                    <button 
                      type="submit"
                      className="p-3 bg-stone-900 text-white rounded-xl hover:bg-stone-800 transition-all shadow-lg shadow-stone-900/20"
                    >
                      <Send className="w-5 h-5" />
                    </button>
                  </form>
                ) : (
                  <div className="p-4 bg-stone-50 border-t border-stone-100 text-center text-stone-400 text-sm font-medium">
                    Join the group to participate in the chat
                  </div>
                )}
              </div>
            ) : (
              <div className="h-full p-4">
                {isMember ? (
                  <Whiteboard shapes={shapes} onShapesChange={handleShapesChange} />
                ) : (
                  <div className="h-full flex items-center justify-center text-stone-400 font-medium bg-stone-50 rounded-2xl border-2 border-dashed border-stone-200">
                    Join the group to collaborate on the whiteboard
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        <div className="w-72 hidden lg:flex flex-col gap-6">
          <div className="bg-white p-6 rounded-3xl shadow-xl shadow-stone-200/50 border border-stone-100">
            <div className="flex items-center gap-2 mb-6 text-stone-900 font-bold text-sm uppercase tracking-wider">
              <Users className="w-4 h-4" />
              Members ({members.length})
            </div>
            <div className="space-y-4">
              {members.map((member: any) => {
                // 1. Identify the data from our new Serializer format
                const isObject = typeof member === 'object' && member !== null;
                const username = isObject && member.username ? member.username : `User ${isObject ? member.id : member}`;
                const initial = username[0] ? username[0].toUpperCase() : '?';
                const memberId = isObject ? member.id : member;
                const avatarUrl = isObject ? member.avatar_url : null;

                return (
                  <div key={memberId} className="flex items-center gap-3 group">
                    {/* AVATAR SECTION - Restored from previous fix */}
                    <div className="w-10 h-10 rounded-xl bg-stone-100 flex items-center justify-center overflow-hidden border border-stone-200 group-hover:border-stone-400 transition-colors">
                      {avatarUrl ? (
                        <img 
                          src={avatarUrl} 
                          alt={username} 
                          className="w-full h-full object-cover" 
                          referrerPolicy="no-referrer" 
                        />
                      ) : (
                        <span className="text-stone-400 font-bold text-sm">{initial}</span>
                      )}
                    </div>

                    {/* TEXT SECTION */}
                    <div>
                      <p className="text-sm font-bold text-stone-900">{username}</p>
                      <p className="text-[10px] text-stone-400 font-bold uppercase tracking-wider">
                        {/* ADMIN LABEL FIX: Compare username to the owner string */}
                        {username === group.owner ? (
                          <span className="text-rose-600 font-black">Admin</span>
                        ) : (
                          <span className="text-emerald-600 font-black">Member</span>
                        )}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
