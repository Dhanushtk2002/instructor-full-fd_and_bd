'use client';

import React, { useState, useEffect } from 'react';
import { Video, Calendar, Clock, Link, Trash2, Pencil, Search, Plus, ExternalLink, Users, AlertCircle } from 'lucide-react';
import { API_URL } from '../../lib/apiConfig';
import LiveClassFormModal from './LiveClassFormModal';
import JitsiCallContainer from './JitsiCallContainer';
import { Phone } from 'lucide-react';

const LiveClassManager = ({ courses = [] }) => {
    const [liveClasses, setLiveClasses] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [activeFilter, setActiveFilter] = useState('Upcoming'); // Upcoming, Live, Past
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [classToEdit, setClassToEdit] = useState(null);
    const [activeCall, setActiveCall] = useState(null);

    const fetchLiveClasses = async () => {
        setLoading(true);
        try {
            const token = localStorage.getItem('token');
            const res = await fetch(`${API_URL}/api/live-classes`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (res.ok) {
                const data = await res.json();
                setLiveClasses(data);
            }
        } catch (error) {
            console.error("Error fetching live classes:", error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchLiveClasses();
    }, []);

    const handleDelete = async (id) => {
        if (!window.confirm('Are you sure you want to delete this session?')) return;
        try {
            const token = localStorage.getItem('token');
            const res = await fetch(`${API_URL}/api/live-classes/${id}`, {
                method: 'DELETE',
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (res.ok) {
                setLiveClasses(prev => prev.filter(c => c._id !== id));
            }
        } catch (error) {
            console.error("Error deleting session:", error);
        }
    };

    const filteredClasses = liveClasses.filter(c => {
        const matchesSearch = c.title.toLowerCase().includes(searchTerm.toLowerCase()) || 
                             c.instructor.toLowerCase().includes(searchTerm.toLowerCase());
        
        if (activeFilter === 'Upcoming') return matchesSearch && c.status === 'Scheduled';
        if (activeFilter === 'Live') return matchesSearch && c.status === 'Live';
        if (activeFilter === 'Past') return matchesSearch && (c.status === 'Completed' || c.status === 'Cancelled');
        return matchesSearch;
    });

    const getStatusColor = (status) => {
        switch (status) {
            case 'Live': return 'text-[#A3D861] bg-[#A3D861]/10 border-[#A3D861]/20';
            case 'Scheduled': return 'text-blue-400 bg-blue-400/10 border-blue-400/20';
            case 'Completed': return 'text-gray-400 bg-white/5 border-white/10';
            case 'Cancelled': return 'text-red-400 bg-red-400/10 border-red-400/20';
            default: return 'text-gray-500';
        }
    };

    const formatDateTime = (dateStr) => {
        const date = new Date(dateStr);
        return {
            date: date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
            time: date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })
        };
    };

    return (
        <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-700">
            {/* Header Actions */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div className="flex bg-[#0a0f1a] p-1 rounded-xl border border-white/10">
                    {['Upcoming', 'Live', 'Past'].map((filter) => (
                        <button
                            key={filter}
                            onClick={() => setActiveFilter(filter)}
                            className={`px-6 py-2 rounded-lg text-sm font-bold transition-all ${
                                activeFilter === filter 
                                ? 'bg-gradient-to-r from-[#0395B2] to-[#A3D861] text-black shadow-lg' 
                                : 'text-gray-500 hover:text-white'
                            }`}
                        >
                            {filter}
                        </button>
                    ))}
                </div>

                <div className="flex gap-4 w-full md:w-auto">
                    <div className="relative flex-1 md:w-64">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" size={18} />
                        <input
                            type="text"
                            placeholder="Search sessions..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="w-full bg-[#0a0f1a] border border-white/10 rounded-xl pl-10 pr-4 py-2.5 text-white focus:outline-none focus:border-[#0395B2] transition-all"
                        />
                    </div>
                    <button
                        onClick={() => { setClassToEdit(null); setIsModalOpen(true); }}
                        className="bg-[#A3D861] text-black font-black px-6 py-2.5 rounded-xl hover:scale-105 active:scale-95 transition-all flex items-center gap-2 shadow-[0_0_20px_rgba(163,216,97,0.2)]"
                    >
                        <Plus size={18} /> Schedule
                    </button>
                </div>
            </div>

            {/* Monitoring Stats */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="bg-[#0a0f1a] border border-white/10 rounded-2xl p-4 flex items-center gap-4">
                    <div className="w-12 h-12 rounded-xl bg-blue-400/10 flex items-center justify-center text-blue-400">
                        <Calendar size={24} />
                    </div>
                    <div>
                        <p className="text-xs font-bold text-gray-500 uppercase tracking-tighter">Upcoming</p>
                        <p className="text-2xl font-black text-white">{liveClasses.filter(c => c.status === 'Scheduled').length}</p>
                    </div>
                </div>
                <div className="bg-[#0a0f1a] border border-[#A3D861]/20 rounded-2xl p-4 flex items-center gap-4 relative overflow-hidden">
                    <div className="absolute top-0 right-0 p-2">
                        <div className="w-2 h-2 rounded-full bg-[#A3D861] animate-ping"></div>
                    </div>
                    <div className="w-12 h-12 rounded-xl bg-[#A3D861]/10 flex items-center justify-center text-[#A3D861]">
                        <div className="relative">
                            <Video size={24} />
                        </div>
                    </div>
                    <div>
                        <p className="text-xs font-bold text-[#A3D861] uppercase tracking-tighter">Currently Live</p>
                        <p className="text-2xl font-black text-white">{liveClasses.filter(c => c.status === 'Live').length}</p>
                    </div>
                </div>
                <div className="bg-[#0a0f1a] border border-white/10 rounded-2xl p-4 flex items-center gap-4">
                    <div className="w-12 h-12 rounded-xl bg-purple-400/10 flex items-center justify-center text-purple-400">
                        <Users size={24} />
                    </div>
                    <div>
                        <p className="text-xs font-bold text-gray-500 uppercase tracking-tighter">Total Students</p>
                        <p className="text-2xl font-black text-white">
                            {liveClasses.reduce((acc, curr) => acc + (curr.attendance?.length || 0), 0)}
                        </p>
                    </div>
                </div>
            </div>

            {/* Table Area */}
            <div className="bg-[#0a0f1a] border border-white/10 rounded-2xl overflow-hidden shadow-2xl">
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="bg-white/5 text-gray-400 text-[10px] font-black uppercase tracking-widest border-b border-white/5">
                                <th className="px-6 py-4">Session Info</th>
                                <th className="px-6 py-4">Time & Duration</th>
                                <th className="px-6 py-4">Instructor</th>
                                <th className="px-6 py-4">Status</th>
                                <th className="px-6 py-4 text-center">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-white/5">
                            {filteredClasses.length > 0 ? filteredClasses.map((c) => {
                                const dt = formatDateTime(c.scheduledAt);
                                return (
                                    <tr key={c._id} className="hover:bg-white/[0.02] transition-colors group">
                                        <td className="px-6 py-4">
                                            <div className="flex items-center gap-3">
                                                <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${c.status === 'Live' ? 'bg-[#A3D861]/20 text-[#A3D861]' : 'bg-white/5 text-gray-500'}`}>
                                                    <Video size={16} />
                                                </div>
                                                <div>
                                                    <p className="text-white font-bold text-sm line-clamp-1">{c.title}</p>
                                                    <p className="text-gray-500 text-[10px] font-medium flex items-center gap-1">
                                                        <BookOpen size={10} /> {courses.find(course => (course._id || course.id) === c.courseId)?.title || 'General Session'}
                                                    </p>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <div className="flex flex-col">
                                                <span className="text-white text-xs font-bold">{dt.date}</span>
                                                <span className="text-gray-500 text-[10px] flex items-center gap-1">
                                                    <Clock size={10} /> {dt.time} ({c.duration}m)
                                                </span>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <div className="flex items-center gap-2">
                                                <div className="w-6 h-6 rounded-full bg-gradient-to-br from-[#0395B2] to-[#A3D861] flex items-center justify-center text-[10px] font-black text-black">
                                                    {c.instructor.charAt(0).toUpperCase()}
                                                </div>
                                                <span className="text-gray-300 text-xs font-semibold">{c.instructor}</span>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase border ${getStatusColor(c.status)}`}>
                                                {c.status}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4">
                                            <div className="flex items-center justify-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                                {c.meetingType === 'internal' ? (
                                                    <button
                                                        onClick={() => setActiveCall(c)}
                                                        title="Launch Jitsi Call"
                                                        className="p-2 rounded-lg bg-[#A3D861]/10 text-[#A3D861] hover:bg-[#A3D861]/20 transition-all border border-[#A3D861]/10"
                                                    >
                                                        <Phone size={14} />
                                                    </button>
                                                ) : (
                                                    <a 
                                                        href={c.meetingLink} 
                                                        target="_blank" 
                                                        rel="noopener noreferrer"
                                                        title="Join Link"
                                                        className="p-2 rounded-lg bg-white/5 text-gray-400 hover:text-white hover:bg-white/10 transition-all border border-white/5"
                                                    >
                                                        <ExternalLink size={14} />
                                                    </a>
                                                )}
                                                <button
                                                    onClick={() => { setClassToEdit(c); setIsModalOpen(true); }}
                                                    title="Edit Session"
                                                    className="p-2 rounded-lg bg-[#0395B2]/10 text-[#0395B2] hover:bg-[#0395B2]/20 transition-all border border-[#0395B2]/10"
                                                >
                                                    <Pencil size={14} />
                                                </button>
                                                <button
                                                    onClick={() => handleDelete(c._id)}
                                                    title="Delete Session"
                                                    className="p-2 rounded-lg bg-red-500/10 text-red-400 hover:bg-red-500/20 transition-all border border-red-500/10"
                                                >
                                                    <Trash2 size={14} />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                );
                            }) : (
                                <tr>
                                    <td colSpan="5" className="px-6 py-20 text-center">
                                        <div className="flex flex-col items-center gap-3 opacity-30">
                                            <AlertCircle size={40} />
                                            <p className="text-sm font-bold">No sessions found in {activeFilter}</p>
                                        </div>
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Form Modal */}
            <LiveClassFormModal 
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                onSave={(saved) => {
                    if (classToEdit) {
                        setLiveClasses(prev => prev.map(c => c._id === saved._id ? saved : c));
                    } else {
                        setLiveClasses(prev => [...prev, saved]);
                    }
                }}
                classToEdit={classToEdit}
                courses={courses}
            />

            {/* Live Call Overlay */}
            {activeCall && (
                <JitsiCallContainer 
                    roomName={activeCall.roomName}
                    title={activeCall.title}
                    user="Admin Instructor"
                    onClose={() => setActiveCall(null)}
                />
            )}
        </div>
    );
};

// Internal icon for consistency
const BookOpen = ({ size, className }) => (
    <svg 
        width={size} 
        height={size} 
        viewBox="0 0 24 24" 
        fill="none" 
        stroke="currentColor" 
        strokeWidth="2" 
        strokeLinecap="round" 
        strokeLinejoin="round" 
        className={className}
    >
        <path d="M2 3h6a4 4 0 0 1 4 4v14a4 4 0 0 0-4-4H2z"></path>
        <path d="M22 3h-6a4 4 0 0 0-4 4v14a4 4 0 0 1 4-4h6z"></path>
    </svg>
);

export default LiveClassManager;
