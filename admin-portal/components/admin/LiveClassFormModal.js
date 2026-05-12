'use client';

import React, { useState, useEffect } from 'react';
import { X, Save, Calendar, Clock, Link, BookOpen, User, Video, Info } from 'lucide-react';
import { API_URL } from '../../lib/apiConfig';

const LiveClassFormModal = ({ isOpen, onClose, onSave, classToEdit, courses = [] }) => {
    const initialFormState = {
        title: '',
        courseId: '',
        instructor: '',
        scheduledAt: '',
        duration: 60,
        meetingLink: '',
        meetingType: 'external',
        roomName: '',
        description: '',
        status: 'Scheduled',
        thumbnail: ''
    };

    const [formData, setFormData] = useState(initialFormState);
    const [loading, setLoading] = useState(false);
    const [instructors, setInstructors] = useState([]);

    useEffect(() => {
        if (isOpen) {
            const fetchInstructors = async () => {
                try {
                    const token = localStorage.getItem('token');
                    const res = await fetch(`${API_URL}/api/instructors`, {
                        headers: { 'Authorization': `Bearer ${token}` }
                    });
                    if (res.ok) {
                        const data = await res.json();
                        setInstructors(data);
                    }
                } catch (error) {
                    console.error("Error fetching instructors:", error);
                }
            };
            fetchInstructors();

            if (classToEdit) {
                // Formatting date for datetime-local input
                const date = new Date(classToEdit.scheduledAt);
                const offset = date.getTimezoneOffset() * 60000;
                const localISOTime = new Date(date - offset).toISOString().slice(0, 16);

                setFormData({
                    title: classToEdit.title || '',
                    courseId: classToEdit.courseId || '',
                    instructor: classToEdit.instructor || '',
                    scheduledAt: localISOTime,
                    duration: classToEdit.duration || 60,
                    meetingLink: classToEdit.meetingLink || '',
                    meetingType: classToEdit.meetingType || 'external',
                    roomName: classToEdit.roomName || '',
                    description: classToEdit.description || '',
                    status: classToEdit.status || 'Scheduled',
                    thumbnail: classToEdit.thumbnail || ''
                });
            } else {
                setFormData(initialFormState);
            }
        }
    }, [isOpen, classToEdit]);

    if (!isOpen) return null;

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: value
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            const url = classToEdit
                ? `${API_URL}/api/live-classes/${classToEdit._id}`
                : `${API_URL}/api/live-classes`;

            const method = classToEdit ? 'PUT' : 'POST';
            const token = localStorage.getItem('token');

            const response = await fetch(url, {
                method: method,
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify(formData)
            });

            if (response.ok) {
                const savedClass = await response.json();
                onSave(savedClass);
                onClose();
            } else {
                const errorData = await response.json();
                alert(`Error: ${errorData.message || 'Failed to save session'}`);
            }
        } catch (error) {
            console.error('Error saving live class:', error);
            alert(`Network error: ${error.message}`);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="fixed inset-0 z-[110] flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-black/80 backdrop-blur-sm" onClick={onClose}></div>
            <div className="relative bg-[#0a0f1a] border border-white/10 rounded-2xl w-full max-w-xl max-h-[90vh] overflow-y-auto shadow-2xl">
                <div className="sticky top-0 bg-[#0a0f1a] border-b border-white/10 p-6 flex justify-between items-center z-10">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-[#A3D861]/20 flex items-center justify-center text-[#A3D861]">
                            <Video size={20} />
                        </div>
                        <h2 className="text-xl font-bold text-white">
                            {classToEdit ? 'Edit Live Session' : 'Schedule New Session'}
                        </h2>
                    </div>
                    <button onClick={onClose} className="text-gray-400 hover:text-white transition-colors">
                        <X size={24} />
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="p-6 space-y-5">
                    <div className="space-y-4">
                        {/* Title */}
                        <div>
                            <label className="block text-sm font-semibold text-gray-400 mb-1.5 flex items-center gap-2">
                                <Info size={14} /> Session Title
                            </label>
                            <input
                                type="text"
                                name="title"
                                value={formData.title}
                                onChange={handleChange}
                                className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-[#A3D861] transition-all"
                                placeholder="e.g. Q&A Session - Advanced React"
                                required
                            />
                        </div>

                        {/* Course & Instructor Selection */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm font-semibold text-gray-400 mb-1.5 flex items-center gap-2">
                                    <BookOpen size={14} /> Linked Course
                                </label>
                                <select
                                    name="courseId"
                                    value={formData.courseId}
                                    onChange={handleChange}
                                    className="w-full bg-[#050a14] border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-[#A3D861]"
                                >
                                    <option value="">Select Course (Optional)</option>
                                    {courses.map(course => (
                                        <option key={course._id || course.id} value={course._id || course.id}>
                                            {course.title}
                                        </option>
                                    ))}
                                </select>
                            </div>
                            <div>
                                <label className="block text-sm font-semibold text-gray-400 mb-1.5 flex items-center gap-2">
                                    <User size={14} /> Instructor
                                </label>
                                <select
                                    name="instructor"
                                    value={formData.instructor}
                                    onChange={handleChange}
                                    className="w-full bg-[#050a14] border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-[#A3D861]"
                                    required
                                >
                                    <option value="">Select Instructor</option>
                                    {instructors.map(inst => (
                                        <option key={inst._id || inst.id} value={inst.name}>
                                            {inst.name}
                                        </option>
                                    ))}
                                </select>
                            </div>
                        </div>

                        {/* Date/Time and Duration */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm font-semibold text-gray-400 mb-1.5 flex items-center gap-2">
                                    <Calendar size={14} /> Date & Time
                                </label>
                                <input
                                    type="datetime-local"
                                    name="scheduledAt"
                                    value={formData.scheduledAt}
                                    onChange={handleChange}
                                    className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-[#A3D861]"
                                    required
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-semibold text-gray-400 mb-1.5 flex items-center gap-2">
                                    <Clock size={14} /> Duration (Minutes)
                                </label>
                                <input
                                    type="number"
                                    name="duration"
                                    value={formData.duration}
                                    onChange={handleChange}
                                    className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-[#A3D861]"
                                    placeholder="60"
                                    min="1"
                                    required
                                />
                            </div>
                        </div>

                        {/* Meeting Type */}
                        <div className="grid grid-cols-2 gap-4">
                            <button
                                type="button"
                                onClick={() => setFormData(prev => ({ ...prev, meetingType: 'external' }))}
                                className={`py-3 rounded-xl border font-bold transition-all ${formData.meetingType === 'external' ? 'bg-[#0395B2]/20 border-[#0395B2] text-[#0395B2]' : 'bg-white/5 border-white/10 text-gray-400'}`}
                            >
                                External Link
                            </button>
                            <button
                                type="button"
                                onClick={() => setFormData(prev => ({ ...prev, meetingType: 'internal' }))}
                                className={`py-3 rounded-xl border font-bold transition-all ${formData.meetingType === 'internal' ? 'bg-[#A3D861]/20 border-[#A3D861] text-[#A3D861]' : 'bg-white/5 border-white/10 text-gray-400'}`}
                            >
                                Jitsi Internal Call
                            </button>
                        </div>

                        {/* Meeting Link / Room Info */}
                        <div>
                            <label className="block text-sm font-semibold text-gray-400 mb-1.5 flex items-center gap-2">
                                <Link size={14} /> {formData.meetingType === 'internal' ? 'Jitsi Room Name' : 'Meeting Link'}
                            </label>
                            {formData.meetingType === 'internal' ? (
                                <div className="w-full bg-[#A3D861]/10 border border-[#A3D861]/30 rounded-xl px-4 py-3 text-[#A3D861] font-mono text-sm">
                                    {formData.roomName || 'Auto-generated on save'}
                                </div>
                            ) : (
                                <input
                                    type="url"
                                    name="meetingLink"
                                    value={formData.meetingLink}
                                    onChange={handleChange}
                                    className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-[#A3D861]"
                                    placeholder="https://zoom.us/j/..."
                                    required={formData.meetingType === 'external'}
                                />
                            )}
                            <p className="text-[10px] text-gray-500 mt-1">
                                {formData.meetingType === 'internal' 
                                    ? 'Students will join directly inside the dashboard.' 
                                    : 'Students will be redirected to this link in a new tab.'}
                            </p>
                        </div>

                        {/* Status */}
                        <div>
                            <label className="block text-sm font-semibold text-gray-400 mb-1.5 flex items-center gap-2">
                                <Activity size={14} /> Initial Status
                            </label>
                            <select
                                name="status"
                                value={formData.status}
                                onChange={handleChange}
                                className="w-full bg-[#050a14] border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-[#A3D861]"
                            >
                                <option value="Scheduled">Scheduled</option>
                                <option value="Live">Live</option>
                                <option value="Completed">Completed</option>
                                <option value="Cancelled">Cancelled</option>
                            </select>
                        </div>

                        {/* Description */}
                        <div>
                            <label className="block text-sm font-semibold text-gray-400 mb-1.5">Description (Optional)</label>
                            <textarea
                                name="description"
                                value={formData.description}
                                onChange={handleChange}
                                rows={3}
                                className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-[#A3D861]"
                                placeholder="What will be covered in this session?"
                            />
                        </div>
                    </div>

                    <div className="flex gap-4 pt-4">
                        <button
                            type="button"
                            onClick={onClose}
                            className="flex-1 py-3 bg-white/5 border border-white/10 text-white font-bold rounded-xl hover:bg-white/10 transition-all"
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            disabled={loading}
                            className="flex-1 py-3 bg-gradient-to-r from-[#0395B2] to-[#A3D861] text-black font-black rounded-xl hover:scale-[1.02] active:scale-95 transition-all flex items-center justify-center gap-2"
                        >
                            {loading ? (
                                <div className="w-5 h-5 border-2 border-black/30 border-t-black rounded-full animate-spin"></div>
                            ) : (
                                <>
                                    <Save size={18} />
                                    {classToEdit ? 'Update Session' : 'Save Session'}
                                </>
                            )}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

// Internal icon for consistency since lucide-react might not have all named identically
const Activity = ({ size, className }) => (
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
        <polyline points="22 12 18 12 15 21 9 3 6 12 2 12"></polyline>
    </svg>
);

export default LiveClassFormModal;
