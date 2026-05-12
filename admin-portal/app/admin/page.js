'use client';

import React, { useState, useEffect } from 'react';
import AdminSidebar from '../../components/admin/AdminSidebar';
import StatsCard from '../../components/admin/StatsCard';
import UserTable from '../../components/admin/UserTable';
import AddCourseModal from '../../components/admin/AddCourseModal';
import EditUserModal from '../../components/admin/EditUserModal';
import CouponManager from '../../components/admin/CouponManager';

import CertificateManager from '../../components/admin/CertificateManager';
import LiveClassManager from '../../components/admin/LiveClassManager';
import { Users, BookOpen, Activity, MessageSquare, Plus, Settings, GraduationCap, Pencil, Download, FileText, User, Menu, X as CloseIcon, Trash2, Save, Star, Video, Github } from 'lucide-react';
import { API_URL } from '../../lib/apiConfig';
import { supabase } from '../../lib/supabase';
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
// Recharts unused after removing dashboards

export default function AdminPage() {

    const [activeTab, setActiveTab] = useState('dashboard');
    const [isSidebarOpen, setIsSidebarOpen] = useState(false);
    const [users, setUsers] = useState([]);
    const [courses, setCourses] = useState([]);
    const [loading, setLoading] = useState(true);
    const [isAddCourseModalOpen, setIsAddCourseModalOpen] = useState(false);
    const [courseToEdit, setCourseToEdit] = useState(null);

    // User Edit State
    const [isEditUserModalOpen, setIsEditUserModalOpen] = useState(false);
    const [userToEdit, setUserToEdit] = useState(null);

    // Business Hub State
    const [leads, setLeads] = useState([]);
    const [businessEnrollments, setBusinessEnrollments] = useState([]);

    // Lead Edit Modal State
    const [isEditLeadModalOpen, setIsEditLeadModalOpen] = useState(false);
    const [leadToEdit, setLeadToEdit] = useState(null);
    const [editLeadForm, setEditLeadForm] = useState({ full_name: '', email: '', company: '', size: '', goal: '', message: '', mobile_number: '', status: 'New' });

    // Team Sub Edit Modal State
    const [isEditTeamSubModalOpen, setIsEditTeamSubModalOpen] = useState(false);
    const [teamSubToEdit, setTeamSubToEdit] = useState(null); // { sub, idx }
    const [editTeamSubForm, setEditTeamSubForm] = useState({ name: '', email: '', phone: '', seatCount: 1, amountPaid: 0 });

    // Announcement State
    const [announcement, setAnnouncement] = useState('');
    // Hero Image State
    const [heroImage, setHeroImage] = useState('');

    // Task State
    const [tasks, setTasks] = useState([]);
    const [isAddTaskModalOpen, setIsAddTaskModalOpen] = useState(false);
    const [taskForm, setTaskForm] = useState({ title: '', description: '', assignedTo: '', dueDate: '', courseId: '' });

    // Instructor State
    const [instructors, setInstructors] = useState([]);
    const [isAddInstructorModalOpen, setIsAddInstructorModalOpen] = useState(false);
    const [instructorForm, setInstructorForm] = useState({ name: '', email: '', bio: '', expertise: '', image: '' });

    useEffect(() => {
        const fetchData = async () => {
            try {
                const token = localStorage.getItem('token');
                const headers = { 'Authorization': `Bearer ${token}` };

                const [usersRes, coursesRes, settingsRes, instructorsRes, heroRes, leadsRes, businessEnrollmentsRes] = await Promise.all([
                    fetch(`${API_URL}/api/users`, { headers }),
                    fetch(`${API_URL}/api/courses`, { headers }),
                    fetch(`${API_URL}/api/settings/announcement`, { headers }),
                    fetch(`${API_URL}/api/instructors`, { headers }),
                    fetch(`${API_URL}/api/settings/hero-image`, { headers }),
                    fetch(`${API_URL}/api/leads`, { headers }),
                    fetch(`${API_URL}/api/admin/business-enrollments`, { headers })
                ]);

                if (usersRes.ok) {
                    const data = await usersRes.json();
                    setUsers(Array.isArray(data) ? data : []);
                }
                if (coursesRes.ok) {
                    const data = await coursesRes.json();
                    setCourses(Array.isArray(data) ? data : []);
                }
                if (settingsRes.ok) {
                    const settingsData = await settingsRes.json();
                    setAnnouncement(settingsData.message || '');
                }
                if (instructorsRes.ok) {
                    const data = await instructorsRes.json();
                    setInstructors(Array.isArray(data) ? data : []);
                }
                if (heroRes.ok) {
                    const heroData = await heroRes.json();
                    setHeroImage(heroData.url || '');
                }
                if (leadsRes.ok) {
                    const data = await leadsRes.json();
                    setLeads(Array.isArray(data) ? data : []);
                }
                if (businessEnrollmentsRes.ok) {
                    const data = await businessEnrollmentsRes.json();
                    setBusinessEnrollments(Array.isArray(data) ? data : []);
                }

                // Fetch Tasks
                const tasksRes = await fetch(`${API_URL}/api/tasks/admin`, { headers });
                if (tasksRes.ok) {
                    const data = await tasksRes.json();
                    setTasks(Array.isArray(data) ? data : []);
                }

            } catch (error) {
                console.error("Failed to fetch admin data:", error);
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, []);

    const updateLeadStatus = async (id, status) => {
        try {
            const token = localStorage.getItem('token');
            const res = await fetch(`${API_URL}/api/leads/${id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
                body: JSON.stringify({ status })
            });
            if (res.ok) {
                const updatedLead = await res.json();
                setLeads(prev => prev.map(l => l.id === id ? updatedLead : l));
            }
        } catch (error) {
            console.error("Failed to update lead status:", error);
        }
    };

    const openEditLead = (lead) => {
        setLeadToEdit(lead);
        setEditLeadForm({
            full_name: lead.full_name || lead.name || '',
            email: lead.email || '',
            company: lead.company || lead.organization || '',
            size: lead.size || '',
            goal: lead.goal || '',
            message: lead.message || '',
            mobile_number: lead.mobile_number || lead.mobile || '',
            status: lead.status || 'New'
        });
        setIsEditLeadModalOpen(true);
    };

    const saveEditLead = async () => {
        if (!leadToEdit) return;
        try {
            const token = localStorage.getItem('token');
            const res = await fetch(`${API_URL}/api/leads/${leadToEdit.id}/edit`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
                body: JSON.stringify(editLeadForm)
            });
            if (res.ok) {
                const updated = await res.json();
                setLeads(prev => prev.map(l => l.id === leadToEdit.id ? updated : l));
                setIsEditLeadModalOpen(false);
                setLeadToEdit(null);
            } else {
                alert('Failed to save lead. Please try again.');
            }
        } catch (err) {
            console.error('Error saving lead:', err);
        }
    };

    const deleteLead = async (id) => {
        if (!window.confirm('Are you sure you want to delete this lead? This action cannot be undone.')) return;
        try {
            const token = localStorage.getItem('token');
            const res = await fetch(`${API_URL}/api/leads/${id}`, {
                method: 'DELETE',
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (res.ok) {
                setLeads(prev => prev.filter(l => l.id !== id));
            } else {
                alert('Failed to delete lead.');
            }
        } catch (err) {
            console.error('Error deleting lead:', err);
        }
    };

    const deleteTeamSub = async (userId, enrollmentIdx) => {
        if (!window.confirm('Are you sure you want to remove this team subscription? This cannot be undone.')) return;
        try {
            const token = localStorage.getItem('token');
            const res = await fetch(`${API_URL}/api/admin/team-subscriptions/${userId}/${enrollmentIdx}`, {
                method: 'DELETE',
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (res.ok) {
                // Re-fetch business enrollments
                const refreshRes = await fetch(`${API_URL}/api/admin/business-enrollments`, { headers: { 'Authorization': `Bearer ${token}` } });
                if (refreshRes.ok) {
                    const data = await refreshRes.json();
                    setBusinessEnrollments(Array.isArray(data) ? data : []);
                }
            } else {
                alert('Failed to delete team subscription.');
            }
        } catch (err) {
            console.error('Error deleting team sub:', err);
        }
    };

    const openEditTeamSub = (sub, idx) => {
        setTeamSubToEdit({ sub, idx });
        setEditTeamSubForm({
            name: sub.contactDetails?.name || sub.userName || '',
            email: sub.contactDetails?.email || sub.userEmail || '',
            phone: sub.contactDetails?.phone || '',
            seatCount: sub.seatCount || 1,
            amountPaid: sub.amountPaid || 0
        });
        setIsEditTeamSubModalOpen(true);
    };

    const saveEditTeamSub = async () => {
        if (!teamSubToEdit) return;
        const { sub, idx } = teamSubToEdit;
        try {
            const token = localStorage.getItem('token');
            const res = await fetch(`${API_URL}/api/admin/team-subscriptions/${sub.userId}/${idx}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
                body: JSON.stringify(editTeamSubForm)
            });
            if (res.ok) {
                // Re-fetch to get fresh data
                const refreshRes = await fetch(`${API_URL}/api/admin/business-enrollments`, { headers: { 'Authorization': `Bearer ${token}` } });
                if (refreshRes.ok) {
                    const data = await refreshRes.json();
                    setBusinessEnrollments(Array.isArray(data) ? data : []);
                }
                setIsEditTeamSubModalOpen(false);
                setTeamSubToEdit(null);
            } else {
                alert('Failed to update team subscription.');
            }
        } catch (err) {
            console.error('Error saving team sub:', err);
        }
    };


    const handleBroadcast = async () => {
        try {
            const token = localStorage.getItem('token');
            const res = await fetch(`${API_URL}/api/settings/announcement`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({ message: announcement })
            });

            if (res.ok) {
                alert('Announcement updated successfully!');
            } else {
                alert('Failed to update announcement.');
            }
        } catch (error) {
            console.error("Error broadcasting announcement:", error);
            alert('Error updating announcement.');
        }
    };

    const handleHeroImageUpload = async (e) => {
        const file = e.target.files[0];
        if (!file) return;

        // Optimistic UI or Loading state could be added here
        const originalText = e.target.nextElementSibling?.innerText;
        if (e.target.nextElementSibling) e.target.nextElementSibling.innerText = "Uploading...";

        const formData = new FormData();
        formData.append('file', file);

        try {
            const token = localStorage.getItem('token');
            // 1. Upload File to Supabase
            const fileName = `${Date.now()}-${file.name.replace(/\s+/g, '_')}`;
            const { data: uploadData, error: uploadError } = await supabase.storage
                .from('course-assets')
                .upload(fileName, file);

            if (uploadError) throw uploadError;

            const { data: { publicUrl: imageUrl } } = supabase.storage
                .from('course-assets')
                .getPublicUrl(fileName);

            if (imageUrl) {
                // 2. Update Setting
                const settingRes = await fetch(`${API_URL}/api/settings/hero-image`, {
                    method: 'PUT',
                    headers: {
                        'Content-Type': 'application/json',
                        'Authorization': `Bearer ${token}`
                    },
                    body: JSON.stringify({ url: imageUrl })
                });

                if (settingRes.ok) {
                    setHeroImage(imageUrl);
                    alert('Hero background updated successfully!');
                } else {
                    alert('Failed to save hero image setting.');
                }
            } else {
                alert('Image upload failed.');
            }
        } catch (error) {
            console.error("Error uploading hero image:", error);
            alert('Error updating hero image.');
        }

        if (e.target.nextElementSibling && originalText) e.target.nextElementSibling.innerText = originalText;
    };

    const handleCourseAdded = (savedCourse) => {
        if (courseToEdit) {
            setCourses(prev => prev.map(c => c._id === savedCourse._id ? savedCourse : c));
        } else {
            setCourses(prev => [...prev, savedCourse]);
        }
    };

    const handleEditClick = (course) => {
        setCourseToEdit(course);
        setIsAddCourseModalOpen(true);
    };

    const handleCloseModal = () => {
        setIsAddCourseModalOpen(false);
        setCourseToEdit(null);
    };

    // User Edit Handlers
    const handleEditUserClick = (user) => {
        setUserToEdit(user);
        setIsEditUserModalOpen(true);
    };

    const handleUserUpdated = (updatedUser) => {
        setUsers(prev => prev.map(u => u._id === updatedUser._id ? updatedUser : u));
        setUserToEdit(null);
        setIsEditUserModalOpen(false);
    };

    const handleCloseUserModal = () => {
        setIsEditUserModalOpen(false);
        setUserToEdit(null);
    };

    // Instructor Handlers
    const [instructorToEdit, setInstructorToEdit] = useState(null);
    const [uploadingImage, setUploadingImage] = useState(false);

    const handleFileUpload = async (file) => {
        try {
            const fileName = `${Date.now()}-${file.name.replace(/\s+/g, '_')}`;
            const { data, error } = await supabase.storage
                .from('course-assets')
                .upload(fileName, file);

            if (error) throw error;

            const { data: { publicUrl } } = supabase.storage
                .from('course-assets')
                .getPublicUrl(fileName);

            return publicUrl;
        } catch (error) {
            console.error('Supabase upload error:', error);
            return null;
        }
    };

    const handleAddInstructor = async (e) => {
        e.preventDefault();
        try {
            const url = instructorToEdit
                ? `${API_URL}/api/instructors/${instructorToEdit._id}`
                : `${API_URL}/api/instructors`;

            const method = instructorToEdit ? 'PUT' : 'POST';

            const token = localStorage.getItem('token');
            const res = await fetch(url, {
                method: method,
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify(instructorForm)
            });

            if (res.ok) {
                const savedInstructor = await res.json();
                if (instructorToEdit) {
                    setInstructors(prev => prev.map(i => i._id === savedInstructor._id ? savedInstructor : i));
                    alert('Instructor updated successfully!');
                } else {
                    setInstructors(prev => [savedInstructor, ...prev]);
                    alert('Instructor added successfully!');
                }
                setIsAddInstructorModalOpen(false);
                setInstructorForm({ name: '', email: '', bio: '', expertise: '', image: '' });
                setInstructorToEdit(null);
            } else {
                alert('Failed to save instructor');
            }
        } catch (error) {
            console.error("Error saving instructor:", error);
        }
    };

    const handleEditInstructorClick = (instructor) => {
        setInstructorToEdit(instructor);
        setInstructorForm({
            name: instructor.name,
            email: instructor.email,
            bio: instructor.bio,
            expertise: instructor.expertise,
            image: instructor.image || ''
        });
        setIsAddInstructorModalOpen(true);
    };

    const handleDeleteInstructor = async (id) => {
        if (!window.confirm('Are you sure you want to delete this instructor?')) return;
        try {
            const token = localStorage.getItem('token');
            const res = await fetch(`${API_URL}/api/instructors/${id}`, {
                method: 'DELETE',
                headers: { 'Authorization': `Bearer ${token}` }
            });

            if (res.ok) {
                setInstructors(prev => prev.filter(i => i._id !== id));
            } else {
                alert('Failed to delete instructor');
            }
        } catch (error) {
            console.error("Error deleting instructor:", error);
        }
    };

    // --- TASK HANDLERS ---
    const handleAddTask = async (e) => {
        e.preventDefault();
        try {
            const token = localStorage.getItem('token');
            const res = await fetch(`${API_URL}/api/tasks`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify(taskForm)
            });

            if (res.ok) {
                const newTask = await res.json();
                setTasks(prev => [newTask, ...prev]);
                setIsAddTaskModalOpen(false);
                setTaskForm({ title: '', description: '', assignedTo: '', dueDate: '', courseId: '' });
                alert('Task assigned successfully!');
            } else {
                alert('Failed to assign task');
            }
        } catch (error) {
            console.error("Error adding task:", error);
        }
    };

    const handleDeleteTask = async (id) => {
        if (!window.confirm('Are you sure you want to delete this task?')) return;
        try {
            const token = localStorage.getItem('token');
            const res = await fetch(`${API_URL}/api/tasks/${id}`, {
                method: 'DELETE',
                headers: { 'Authorization': `Bearer ${token}` }
            });

            if (res.ok) {
                setTasks(prev => prev.filter(t => t._id !== id));
            } else {
                alert('Failed to delete task');
            }
        } catch (error) {
            console.error("Error deleting task:", error);
        }
    };

    const handleGradeTask = async (id, status, feedback) => {
        try {
            const token = localStorage.getItem('token');
            const res = await fetch(`${API_URL}/api/tasks/${id}/grade`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({ status, feedback })
            });

            if (res.ok) {
                const updatedTask = await res.json();
                setTasks(prev => prev.map(t => t._id === id ? updatedTask : t));
                alert('Task graded successfully!');
            } else {
                alert('Failed to grade task');
            }
        } catch (error) {
            console.error("Error grading task:", error);
        }
    };

    // --- REPORT UTILITIES ---
    const exportCSV = (data, filename) => {
        if (!data || data.length === 0) {
            alert("No data available to export.");
            return;
        }

        // Get headers from first object keys
        const headers = Object.keys(data[0]).join(",") + "\n";

        // Map data to rows
        const csvRows = data.map(row => {
            return Object.values(row).map(value => {
                // Escape commas and wrap in quotes if necessary
                const strValue = String(value || "");
                if (strValue.includes(",") || strValue.includes("\"") || strValue.includes("\n")) {
                    return `"${strValue.replace(/"/g, '""')}"`;
                }
                return strValue;
            }).join(",");
        }).join("\n");

        const csvContent = headers + csvRows;
        const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
        const url = window.URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.setAttribute("href", url);
        link.setAttribute("download", filename);
        link.style.visibility = "hidden";
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    const exportPDF = (data, filename, title) => {
        if (!data || data.length === 0) {
            alert("No data available to export.");
            return;
        }

        const doc = new jsPDF();
        
        // Add Title
        doc.setFontSize(18);
        doc.text(title, 14, 22);
        doc.setFontSize(11);
        doc.setTextColor(100);
        
        // Add Timestamp
        const timestamp = new Date().toLocaleString();
        doc.text(`Generated on: ${timestamp}`, 14, 30);

        // Prepare table data
        const headers = [Object.keys(data[0]).map(h => h.charAt(0).toUpperCase() + h.slice(1))];
        const body = data.map(obj => Object.values(obj));

        autoTable(doc, {
            startY: 35,
            head: headers,
            body: body,
            theme: 'grid',
            headStyles: { fillColor: [3, 149, 178], textColor: 255, fontStyle: 'bold' },
            alternateRowStyles: { fillColor: [245, 245, 245] },
            margin: { top: 35 },
        });

        doc.save(filename);
    };

    const renderTasks = () => (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <h2 className="text-2xl font-black text-white">Task Management</h2>
                <button
                    onClick={() => setIsAddTaskModalOpen(true)}
                    className="flex items-center gap-2 px-6 py-3 bg-[#A3D861] text-black font-bold rounded-xl hover:scale-105 transition-all shadow-[0_0_20px_rgba(163,216,97,0.3)]"
                >
                    <Plus size={18} /> Assign New Task
                </button>
            </div>

            <div className="bg-[#0a0f1a] border border-white/10 rounded-2xl overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left text-gray-400">
                        <thead className="bg-white/5 text-white uppercase text-xs">
                            <tr>
                                <th className="px-6 py-4">Task Details</th>
                                <th className="px-6 py-4">Assigned To</th>
                                <th className="px-6 py-4">Due Date</th>
                                <th className="px-6 py-4">Status</th>
                                <th className="px-6 py-4 text-center">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-white/10">
                            {tasks.map((task) => {
                                const assignedUser = users.find(u => u.id === task.assignedTo || u._id === task.assignedTo);
                                return (
                                    <tr key={task._id} className="hover:bg-white/5 transition-colors">
                                        <td className="px-6 py-4">
                                            <div className="font-bold text-white">{task.title}</div>
                                            <div className="text-xs text-gray-500 line-clamp-1">{task.description}</div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <div className="text-white font-medium">{assignedUser ? assignedUser.fullName : 'Unknown Student'}</div>
                                            <div className="text-xs text-gray-500">{assignedUser ? assignedUser.email : task.assignedTo}</div>
                                        </td>
                                        <td className="px-6 py-4 text-sm">
                                            {new Date(task.dueDate).toLocaleDateString()}
                                        </td>
                                        <td className="px-6 py-4">
                                            <span className={`px-2 py-1 rounded text-[10px] font-bold uppercase tracking-widest ${
                                                task.status === 'Pending' ? 'bg-yellow-500/10 text-yellow-500' :
                                                task.status === 'Submitted' ? 'bg-blue-500/10 text-blue-500' :
                                                task.status === 'Completed' ? 'bg-[#A3D861]/10 text-[#A3D861]' : 'bg-red-500/10 text-red-500'
                                            }`}>
                                                {task.status}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4">
                                            <div className="flex items-center justify-center gap-2">
                                                {task.submissionUrl && (
                                                    <a
                                                        href={task.submissionUrl}
                                                        target="_blank"
                                                        rel="noopener noreferrer"
                                                        className="p-2 rounded-lg bg-blue-500/10 text-blue-400 hover:bg-blue-500/30 transition-all"
                                                        title="View File Submission"
                                                    >
                                                        <Download size={14} />
                                                    </a>
                                                )}
                                                {task.githubLink && (
                                                    <a
                                                        href={task.githubLink}
                                                        target="_blank"
                                                        rel="noopener noreferrer"
                                                        className="p-2 rounded-lg bg-[#A3D861]/10 text-[#A3D861] hover:bg-[#A3D861]/30 transition-all"
                                                        title="View GitHub Repository"
                                                    >
                                                        <Github size={14} />
                                                    </a>
                                                )}
                                                {task.status === 'Submitted' && (
                                                    <button
                                                        onClick={() => {
                                                            const feedback = prompt('Enter feedback:');
                                                            if (feedback === null) return;
                                                            const status = confirm('Approve this task?') ? 'Completed' : 'Rejected';
                                                            handleGradeTask(task._id, status, feedback);
                                                        }}
                                                        className="p-2 rounded-lg bg-[#A3D861]/10 text-[#A3D861] hover:bg-[#A3D861]/30 transition-all"
                                                        title="Grade Task"
                                                    >
                                                        <Star size={14} />
                                                    </button>
                                                )}
                                                <button
                                                    onClick={() => handleDeleteTask(task._id)}
                                                    className="p-2 rounded-lg bg-red-500/10 text-red-400 hover:bg-red-500/30 transition-all"
                                                    title="Delete Task"
                                                >
                                                    <Trash2 size={14} />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                );
                            })}
                            {tasks.length === 0 && (
                                <tr>
                                    <td colSpan="5" className="px-6 py-10 text-center text-gray-500 italic">No tasks assigned yet.</td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Add Task Modal */}
            {isAddTaskModalOpen && (
                <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[100] flex items-center justify-center p-4">
                    <div className="bg-[#0a0f1a] border border-white/10 rounded-3xl p-8 w-full max-w-md animate-in zoom-in duration-300">
                        <div className="flex justify-between items-center mb-6">
                            <h3 className="text-xl font-bold text-white">Assign Task</h3>
                            <button onClick={() => setIsAddTaskModalOpen(false)} className="text-gray-500 hover:text-white"><CloseIcon size={24} /></button>
                        </div>
                        <form onSubmit={handleAddTask} className="space-y-4">
                            <div>
                                <label className="block text-xs font-bold text-gray-500 uppercase mb-2">Title</label>
                                <input
                                    type="text"
                                    required
                                    className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white focus:border-[#A3D861] outline-none transition-all"
                                    placeholder="Task title"
                                    value={taskForm.title}
                                    onChange={(e) => setTaskForm({ ...taskForm, title: e.target.value })}
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-gray-500 uppercase mb-2">Description</label>
                                <textarea
                                    required
                                    className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white focus:border-[#A3D861] outline-none transition-all h-32"
                                    placeholder="Task instructions..."
                                    value={taskForm.description}
                                    onChange={(e) => setTaskForm({ ...taskForm, description: e.target.value })}
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-gray-500 uppercase mb-2">Assign To (Student)</label>
                                <select
                                    required
                                    className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white focus:border-[#A3D861] outline-none transition-all"
                                    value={taskForm.assignedTo}
                                    onChange={(e) => setTaskForm({ ...taskForm, assignedTo: e.target.value })}
                                >
                                    <option value="">Select Student</option>
                                    {users.filter(u => u.role !== 'admin').map(u => (
                                        <option key={u.id} value={u.id}>{u.fullName} ({u.email})</option>
                                    ))}
                                </select>
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-gray-500 uppercase mb-2">Due Date</label>
                                <input
                                    type="date"
                                    required
                                    className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white focus:border-[#A3D861] outline-none transition-all"
                                    value={taskForm.dueDate}
                                    onChange={(e) => setTaskForm({ ...taskForm, dueDate: e.target.value })}
                                />
                            </div>
                            <button
                                type="submit"
                                className="w-full py-4 bg-[#A3D861] text-black font-bold rounded-xl hover:scale-[1.02] active:scale-95 transition-all shadow-[0_10px_30px_rgba(163,216,97,0.2)] mt-4"
                            >
                                Assign Task
                            </button>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );

    const renderContent = () => {
        if (loading) {
            return (
                <div className="flex items-center justify-center h-full">
                    <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-[#A3D861]"></div>
                </div>
            );
        }

        switch (activeTab) {
            case 'dashboard':
                // ... (dashboard content remains same)
                return (
                    <div className="space-y-6">
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                            <StatsCard title="Total Users" value={users.length} icon={Users} color="blue" />
                            <StatsCard title="Total Courses" value={courses.length} icon={BookOpen} color="green" />
                            <StatsCard title="Business Leads" value={leads.length} icon={Activity} color="purple" />
                        </div>



                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                            <div className="bg-[#0a0f1a] border border-white/10 rounded-2xl p-6">
                                <h3 className="text-lg font-bold text-white mb-4">Recent Registrations</h3>
                                <div className="space-y-4">
                                    {users.slice(0, 5).map(user => (
                                        <div key={user._id} className="flex items-center justify-between p-3 bg-white/5 rounded-xl">
                                            <div className="flex items-center gap-3">
                                                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-[#0395B2] to-[#A3D861] flex items-center justify-center text-xs font-bold text-black">
                                                    {user.fullName.substring(0, 2).toUpperCase()}
                                                </div>
                                                <div>
                                                    <p className="text-white text-sm font-medium">{user.fullName}</p>
                                                    <p className="text-gray-500 text-xs">{user.email}</p>
                                                </div>
                                            </div>
                                            <span className="text-xs text-gray-400">{new Date(user.registeredAt).toLocaleDateString()}</span>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            <div className="bg-[#0a0f1a] border border-white/10 rounded-2xl p-6">
                                <h3 className="text-lg font-bold text-white mb-4">Latest Business Leads</h3>
                                <div className="space-y-4">
                                    {leads.slice(0, 3).map(lead => (
                                        <div key={lead.id} className="flex items-center justify-between p-3 bg-white/5 rounded-xl border border-white/5 hover:border-[#0395B2]/30 transition-colors cursor-pointer" onClick={() => setActiveTab('business')}>
                                            <div className="flex items-center gap-3">
                                                <div className="w-8 h-8 rounded-full bg-[#0395B2]/20 flex items-center justify-center text-xs font-bold text-[#0395B2]">
                                                    {lead.company ? lead.company.substring(0, 1).toUpperCase() : lead.organization?.substring(0,1).toUpperCase() || 'L'}
                                                </div>
                                                <div>
                                                    <p className="text-white text-sm font-medium">{lead.company || lead.organization || 'General Inquiry'}</p>
                                                    <p className="text-gray-500 text-xs">{lead.full_name}</p>
                                                </div>
                                            </div>
                                            <span className="text-[10px] bg-[#0395B2]/10 text-[#0395B2] px-2 py-0.5 rounded uppercase font-bold">{lead.status}</span>
                                        </div>
                                    ))}
                                    {leads.length === 0 && <p className="text-center text-gray-500 text-sm py-4 italic">No recent leads.</p>}
                                </div>
                            </div>
                        </div>
                    </div>
                );
            case 'live-classes':
                return <LiveClassManager courses={courses} />;
            case 'tasks':
                return renderTasks();
            case 'business':
                return (
                    <div className="space-y-10">
                    <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                        <h2 className="text-2xl md:text-3xl font-black text-white">Business Hub</h2>
                        <div className="flex gap-4 w-full sm:w-auto">
                            <StatsCard title="Total Leads" value={leads.length} icon={Users} color="blue" />
                            <StatsCard title="Org Subs" value={businessEnrollments.length} icon={BookOpen} color="green" />
                        </div>
                    </div>

                        {/* Enterprise Leads Section */}
                        <div className="space-y-4">
                            <h3 className="text-xl font-bold text-[#0395B2] flex items-center gap-2">
                                <Users size={20} /> Enterprise Inquiries
                            </h3>
                            <div className="bg-[#0a0f1a] border border-white/10 rounded-2xl overflow-x-auto">
                                <table className="w-full text-left text-gray-400">
                                    <thead className="bg-white/5 text-white uppercase text-xs">
                                        <tr>
                                            <th className="px-6 py-4">Company</th>
                                            <th className="px-6 py-4">Contact</th>
                                            <th className="px-6 py-4">Goal</th>
                                            <th className="px-6 py-4">Status</th>
                                            <th className="px-6 py-4">Date</th>
                                            <th className="px-6 py-4 text-center">Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-white/10">
                                        {leads.filter(l => l.source !== 'Contact Page').map(lead => (
                                            <tr key={lead.id} className="hover:bg-white/5 transition-colors">
                                                <td className="px-6 py-4 font-bold text-white">{lead.company || lead.organization || 'General'} <span className="text-gray-500 font-normal text-xs">({lead.size || 'N/A'})</span></td>
                                                <td className="px-6 py-4">
                                                    <div className="font-bold text-white">{lead.full_name || lead.name}</div>
                                                    <div className="text-xs">{lead.email}</div>
                                                    {(lead.mobile_number || lead.mobile) && <div className="text-[10px] text-[#0395B2] font-mono mt-0.5">{lead.mobile_number || lead.mobile}</div>}
                                                </td>
                                                <td className="px-6 py-4 text-sm max-w-xs truncate">{lead.goal || lead.message}</td>
                                                <td className="px-6 py-4">
                                                    <select 
                                                        value={lead.status} 
                                                        onChange={(e) => updateLeadStatus(lead.id, e.target.value)}
                                                        className={`bg-black/40 border border-white/10 rounded px-2 py-1 text-[10px] font-bold uppercase tracking-widest outline-none focus:border-[#0395B2] ${
                                                            lead.status === 'New' ? 'text-[#0395B2]' : 
                                                            lead.status === 'Contacted' ? 'text-yellow-500' : 'text-[#A3D861]'
                                                        }`}
                                                    >
                                                        <option value="New">New</option>
                                                        <option value="Contacted">Contacted</option>
                                                        <option value="Closed">Closed</option>
                                                        <option value="Rejected">Rejected</option>
                                                    </select>
                                                </td>
                                                <td className="px-6 py-4 text-xs">{new Date(lead.created_at).toLocaleDateString()}</td>
                                                <td className="px-6 py-4">
                                                    <div className="flex items-center justify-center gap-2">
                                                        <button
                                                            onClick={() => openEditLead(lead)}
                                                            title="Edit Lead"
                                                            className="p-2 rounded-lg bg-[#0395B2]/10 text-[#0395B2] hover:bg-[#0395B2]/30 transition-all"
                                                        >
                                                            <Pencil size={14} />
                                                        </button>
                                                        <button
                                                            onClick={() => deleteLead(lead.id)}
                                                            title="Delete Lead"
                                                            className="p-2 rounded-lg bg-red-500/10 text-red-400 hover:bg-red-500/30 transition-all"
                                                        >
                                                            <Trash2 size={14} />
                                                        </button>
                                                    </div>
                                                </td>
                                            </tr>
                                        ))}
                                        {leads.filter(l => l.source !== 'Contact Page').length === 0 && (
                                            <tr><td colSpan="6" className="px-6 py-10 text-center text-gray-500 italic">No enterprise leads yet.</td></tr>
                                        )}
                                    </tbody>
                                </table>
                            </div>
                        </div>

                        {/* General Inquiries Section */}
                        <div className="space-y-4">
                            <h3 className="text-xl font-bold text-yellow-500 flex items-center gap-2">
                                <MessageSquare size={20} /> General Inquiries (Contact Us)
                            </h3>
                            <div className="bg-[#0a0f1a] border border-white/10 rounded-2xl overflow-x-auto">
                                <table className="w-full text-left text-gray-400">
                                    <thead className="bg-white/5 text-white uppercase text-xs">
                                        <tr>
                                            <th className="px-6 py-4">Organization</th>
                                            <th className="px-6 py-4">Contact</th>
                                            <th className="px-6 py-4">Message</th>
                                            <th className="px-6 py-4">Status</th>
                                            <th className="px-6 py-4">Date</th>
                                            <th className="px-6 py-4 text-center">Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-white/10">
                                        {leads.filter(l => l.source === 'Contact Page').map(lead => (
                                            <tr key={lead.id} className="hover:bg-white/5 transition-colors">
                                                <td className="px-6 py-4 font-bold text-white">{lead.company || lead.organization || 'General Inquiry'}</td>
                                                <td className="px-6 py-4">
                                                    <div className="font-bold text-white">{lead.full_name || lead.name}</div>
                                                    <div className="text-xs">{lead.email}</div>
                                                </td>
                                                <td className="px-6 py-4 text-sm max-w-xs">{lead.message}</td>
                                                <td className="px-6 py-4">
                                                    <select 
                                                        value={lead.status} 
                                                        onChange={(e) => updateLeadStatus(lead.id, e.target.value)}
                                                        className={`bg-black/40 border border-white/10 rounded px-2 py-1 text-[10px] font-bold uppercase tracking-widest outline-none focus:border-yellow-500 ${
                                                            lead.status === 'New' ? 'text-yellow-500' : 
                                                            lead.status === 'Contacted' ? 'text-blue-400' : 'text-[#A3D861]'
                                                        }`}
                                                    >
                                                        <option value="New">New</option>
                                                        <option value="Contacted">Contacted</option>
                                                        <option value="Closed">Closed</option>
                                                        <option value="Rejected">Rejected</option>
                                                    </select>
                                                </td>
                                                <td className="px-6 py-4 text-xs">{new Date(lead.created_at).toLocaleDateString()}</td>
                                                <td className="px-6 py-4">
                                                    <div className="flex items-center justify-center gap-2">
                                                        <button
                                                            onClick={() => openEditLead(lead)}
                                                            title="Edit Inquiry"
                                                            className="p-2 rounded-lg bg-yellow-500/10 text-yellow-500 hover:bg-yellow-500/30 transition-all"
                                                        >
                                                            <Pencil size={14} />
                                                        </button>
                                                        <button
                                                            onClick={() => deleteLead(lead.id)}
                                                            title="Delete Inquiry"
                                                            className="p-2 rounded-lg bg-red-500/10 text-red-400 hover:bg-red-500/30 transition-all"
                                                        >
                                                            <Trash2 size={14} />
                                                        </button>
                                                    </div>
                                                </td>
                                            </tr>
                                        ))}
                                        {leads.filter(l => l.source === 'Contact Page').length === 0 && (
                                            <tr><td colSpan="6" className="px-6 py-10 text-center text-gray-500 italic">No general inquiries yet.</td></tr>
                                        )}
                                    </tbody>
                                </table>
                            </div>
                        </div>

                        {/* Team Subscriptions Section */}
                        <div className="space-y-4">
                            <h3 className="text-xl font-bold text-[#A3D861] flex items-center gap-2">
                                <BookOpen size={20} /> Team Subscriptions
                            </h3>
                            <div className="bg-[#0a0f1a] border border-white/10 rounded-2xl overflow-x-auto">
                                <table className="w-full text-left text-gray-400">
                                    <thead className="bg-white/5 text-white uppercase text-xs">
                                        <tr>
                                            <th className="px-6 py-4">Organization Admin</th>
                                            <th className="px-6 py-4">Seats</th>
                                            <th className="px-6 py-4">Amount</th>
                                            <th className="px-6 py-4">Enrolled At</th>
                                            <th className="px-6 py-4 text-center">Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-white/10">
                                        {businessEnrollments.map((sub, idx) => (
                                            <tr key={idx} className="hover:bg-white/5 transition-colors">
                                                <td className="px-6 py-4">
                                                    <div className="font-bold text-white uppercase tracking-tighter text-[10px] text-[#A3D861] mb-1">Subscriber</div>
                                                    {sub.contactDetails ? (
                                                        <>
                                                            <div className="font-bold text-white">{sub.contactDetails.name}</div>
                                                            <div className="text-xs text-gray-400">{sub.contactDetails.email}</div>
                                                            <div className="text-xs text-gray-500 mt-0.5">{sub.contactDetails.phone}</div>
                                                        </>
                                                    ) : (
                                                        <>
                                                            <div className="font-bold text-white">{sub.userName}</div>
                                                            <div className="text-xs">{sub.userEmail}</div>
                                                        </>
                                                    )}
                                                </td>
                                                <td className="px-6 py-4">
                                                    <div className="bg-white/5 inline-flex items-center gap-2 px-3 py-1 rounded-full border border-white/10">
                                                        <span className="font-mono text-[#A3D861] font-black">{sub.seatCount || 'N/A'}</span>
                                                        <span className="text-[10px] uppercase font-bold text-gray-500">Seats</span>
                                                    </div>
                                                </td>
                                                <td className="px-6 py-4 font-bold text-white text-lg">₹{sub.amountPaid?.toLocaleString()}</td>
                                                <td className="px-6 py-4 text-xs font-mono text-gray-500">{new Date(sub.enrolledAt).toLocaleDateString()}</td>
                                                <td className="px-6 py-4">
                                                    <div className="flex items-center justify-center gap-2">
                                                        <button
                                                            onClick={() => openEditTeamSub(sub, idx)}
                                                            title="Edit Subscription"
                                                            className="p-2 rounded-lg bg-[#A3D861]/10 text-[#A3D861] hover:bg-[#A3D861]/30 transition-all"
                                                        >
                                                            <Pencil size={14} />
                                                        </button>
                                                        <button
                                                            onClick={() => deleteTeamSub(sub.userId, idx)}
                                                            title="Remove Subscription"
                                                            className="p-2 rounded-lg bg-red-500/10 text-red-400 hover:bg-red-500/30 transition-all"
                                                        >
                                                            <Trash2 size={14} />
                                                        </button>
                                                    </div>
                                                </td>
                                            </tr>
                                        ))}
                                        {businessEnrollments.length === 0 && (
                                            <tr><td colSpan="5" className="px-6 py-10 text-center text-gray-500 italic">No organizational subscriptions yet.</td></tr>
                                        )}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </div>
                );
            case 'users':
                return <UserTable users={users} onEditUser={handleEditUserClick} onDeleteUser={(id) => setUsers(prev => prev.filter(u => u._id !== id))} />;
            case 'instructors':
                return (
                    <div className="space-y-6">
                        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                            <h2 className="text-2xl font-bold text-white">Instructor Management</h2>
                            <button
                                onClick={() => {
                                    setInstructorToEdit(null);
                                    setInstructorForm({ name: '', email: '', bio: '', expertise: '', image: '' });
                                    setIsAddInstructorModalOpen(true);
                                }}
                                className="flex items-center gap-2 bg-[#A3D861] text-black px-4 py-2 rounded-xl font-bold hover:bg-[#A3D861]/90 transition-colors w-full sm:w-auto justify-center"
                            >
                                <Plus size={18} /> Add Instructor
                            </button>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                            {instructors.map(instructor => (
                                <div key={instructor._id} className="bg-[#0a0f1a] border border-white/10 rounded-2xl p-6 flex flex-col items-center text-center hover:border-[#A3D861]/50 transition-all group relative">
                                    <div className="absolute top-4 right-4 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                        <button
                                            onClick={() => handleEditInstructorClick(instructor)}
                                            className="text-gray-500 hover:text-[#A3D861] transition-colors"
                                            title="Edit Instructor"
                                        >
                                            <Pencil size={16} />
                                        </button>
                                        <button
                                            onClick={() => handleDeleteInstructor(instructor._id)}
                                            className="text-gray-500 hover:text-red-500 transition-colors"
                                            title="Delete Instructor"
                                        >
                                            <div className="w-4 h-4">
                                                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg>
                                            </div>
                                        </button>
                                    </div>
                                    <div className="w-24 h-24 rounded-full bg-gradient-to-br from-[#0395B2] to-[#A3D861] p-1 mb-4">
                                        <img
                                            src={instructor.image || `https://ui-avatars.com/api/?name=${instructor.name}&background=random`}
                                            alt={instructor.name}
                                            className="w-full h-full rounded-full object-cover border-4 border-[#0a0f1a]"
                                        />
                                    </div>
                                    <h3 className="text-xl font-bold text-white mb-1">{instructor.name}</h3>
                                    <p className="text-[#A3D861] text-sm font-bold mb-2">{instructor.expertise}</p>
                                    <p className="text-gray-400 text-sm mb-4 line-clamp-3">{instructor.bio}</p>
                                    <div className="mt-auto w-full pt-4 border-t border-white/10 flex justify-between text-xs text-gray-500">
                                        <span>{instructor.email}</span>
                                        <span>Joined {new Date(instructor.joinedAt).toLocaleDateString()}</span>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                );
            case 'students':
                return (
                    <div className="space-y-6">
                        <h2 className="text-2xl font-bold text-white">Student Activity</h2>
                        <div className="bg-[#0a0f1a] border border-white/10 rounded-2xl overflow-x-auto">
                            <table className="w-full text-left text-gray-400">
                                <thead className="bg-white/5 text-white uppercase text-xs">
                                    <tr>
                                        <th className="px-6 py-4">Student</th>
                                        <th className="px-6 py-4">Last Login</th>
                                        <th className="px-6 py-4">Status</th>
                                        <th className="px-6 py-4">Enrolled Courses</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-white/10">
                                    {users.map(user => (
                                        <tr key={user._id} className="hover:bg-white/5 transition-colors">
                                            <td className="px-6 py-4 flex items-center gap-3">
                                                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-[#0395B2] to-[#A3D861] flex items-center justify-center text-xs font-bold text-black">
                                                    {user.fullName.substring(0, 2).toUpperCase()}
                                                </div>
                                                <div>
                                                    <p className="text-white font-medium">{user.fullName}</p>
                                                    <p className="text-xs">{user.email}</p>
                                                </div>
                                            </td>
                                            <td className="px-6 py-4">
                                                {user.lastLogin ? new Date(user.lastLogin).toLocaleString() : 'Never'}
                                            </td>
                                            <td className="px-6 py-4">
                                                <span className={`px-2 py-1 rounded text-xs font-bold ${user.lastLogin && (new Date() - new Date(user.lastLogin)) < (24 * 60 * 60 * 1000) ? 'bg-green-500/20 text-green-400' : 'bg-gray-500/20 text-gray-400'}`}>
                                                    {user.lastLogin && (new Date() - new Date(user.lastLogin)) < (24 * 60 * 60 * 1000) ? 'Active' : 'Inactive'}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4">
                                                {user.enrolledCourses?.length || 0}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                );
            case 'certificates':
                return <CertificateManager />;
            case 'reports':
                // Calculate stats
                // Flatten all enrollments to get transactions
                const transactions = users.flatMap(user =>
                    user.enrolledCourses.map(enrollment => ({
                        id: `${user._id}-${enrollment.course?._id || Math.random()}`,
                        user: user.fullName,
                        email: user.email,
                        course: enrollment.course ? enrollment.course.title : 'Unknown Course',
                        amount: enrollment.amountPaid || 0,
                        date: new Date(enrollment.enrolledAt).toLocaleDateString()
                    }))
                ).sort((a, b) => new Date(b.date) - new Date(a.date));

                const totalRevenue = transactions.reduce((sum, t) => sum + t.amount, 0);
                const avgOrderValue = transactions.length > 0 ? (totalRevenue / transactions.length).toFixed(2) : 0;

                return (
                    <div className="space-y-6">
                        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                            <h2 className="text-2xl font-bold text-white">Financial Reports</h2>
                            <div className="flex gap-3 w-full sm:w-auto">
                                <button 
                                    onClick={() => exportCSV(transactions, `transactions_report_${new Date().toISOString().split('T')[0]}.csv`)} 
                                    className="flex-1 sm:flex-none flex items-center justify-center gap-2 bg-[#0a0f1a] border border-white/10 text-white px-4 py-2 rounded-lg hover:bg-white/5 transition-colors"
                                >
                                    <FileText size={16} /> Export CSV
                                </button>
                                <button 
                                    onClick={() => exportPDF(transactions, `transactions_report_${new Date().toISOString().split('T')[0]}.pdf`, 'Financial Transactions Report')} 
                                    className="flex-1 sm:flex-none flex items-center justify-center gap-2 bg-[#A3D861] text-black px-4 py-2 rounded-lg hover:bg-[#A3D861]/90 font-bold transition-colors"
                                >
                                    <Download size={16} /> Export PDF
                                </button>
                            </div>
                        </div>

                        {/* Top Metrics */}
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                            <div className="bg-[#0a0f1a] border border-white/10 rounded-2xl p-6">
                                <p className="text-gray-400 text-sm mb-1">Total Revenue</p>
                                <h3 className="text-3xl font-black text-white">₹{totalRevenue.toLocaleString()}</h3>
                            </div>
                            <div className="bg-[#0a0f1a] border border-white/10 rounded-2xl p-6">
                                <p className="text-gray-400 text-sm mb-1">Total Transactions</p>
                                <h3 className="text-3xl font-black text-white">{transactions.length}</h3>
                            </div>
                            <div className="bg-[#0a0f1a] border border-white/10 rounded-2xl p-6">
                                <p className="text-gray-400 text-sm mb-1">Avg. Order Value</p>
                                <h3 className="text-3xl font-black text-white">₹{avgOrderValue}</h3>
                            </div>
                        </div>

                        {/* Transactions Table */}
                        <div className="bg-[#0a0f1a] border border-white/10 rounded-2xl overflow-x-auto">
                            <div className="p-6 border-b border-white/10">
                                <h3 className="text-lg font-bold text-white">Recent Transactions</h3>
                            </div>
                            <table className="w-full text-left text-gray-400">
                                <thead className="bg-white/5 text-white uppercase text-xs">
                                    <tr>
                                        <th className="px-6 py-4">Date</th>
                                        <th className="px-6 py-4">Student</th>
                                        <th className="px-6 py-4">Course</th>
                                        <th className="px-6 py-4 text-right">Amount</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-white/10">
                                    {transactions.map((t) => (
                                        <tr key={t.id} className="hover:bg-white/5 transition-colors">
                                            <td className="px-6 py-4">{t.date}</td>
                                            <td className="px-6 py-4">
                                                <div className="font-bold text-white">{t.user}</div>
                                                <div className="text-xs">{t.email}</div>
                                            </td>
                                            <td className="px-6 py-4">{t.course}</td>
                                            <td className="px-6 py-4 text-right font-mono text-white">
                                                ₹{t.amount.toFixed(2)}
                                            </td>
                                        </tr>
                                    ))}
                                    {transactions.length === 0 && (
                                        <tr>
                                            <td colSpan="4" className="px-6 py-8 text-center text-gray-500">
                                                No transactions found.
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>
                );
            case 'coupons':
                return <CouponManager />;
            case 'courses':
                const COURSE_CATEGORIES = [
                    { title: "Full Stack Development", keywords: ["Python Full Stack", "Java Full Stack", "MERN Full Stack"] },
                    { title: "Data & Analysis", keywords: ["Data Analyst", "Business Analyst", "Digital Marketing"] },
                    { title: "Design And Branding", keywords: ["Data Science", "UI/UX Design Masterclass", "Product Design"] },
                    { title: "Cloud And Digital", keywords: ["AI & ML Engineer", "Cybersecurity Essentials", "AWS DevOps"] }
                ];

                const sections = [];
                const usedCourseIds = new Set();
                const publishedCourses = courses.filter(c => !c.planType || c.planType === 'Individual' || c.planType === 'Both'); 

                // 1. Map Categories
                COURSE_CATEGORIES.forEach(category => {
                    const categoryCourses = publishedCourses.filter(c => {
                        // Priority 1: Explicit Category check
                        if (c.category && c.category === category.title) {
                            return true;
                        }
                        // Priority 2: Keyword Fallback
                        if ((!c.category || c.category === 'Other') && category.keywords) {
                            return category.keywords.some(k => c.title.toLowerCase().includes(k.toLowerCase()));
                        }
                        return false;
                    });

                    if (categoryCourses.length > 0) {
                        categoryCourses.forEach(c => usedCourseIds.add(c._id));
                        // Remove duplicates
                        const uniqueCourses = Array.from(new Set(categoryCourses.map(c => c._id)))
                            .map(id => categoryCourses.find(c => c._id === id));
                        sections.push({ title: category.title, courses: uniqueCourses });
                    }
                });

                // 2. Catch-all for others
                const otherCourses = publishedCourses.filter(c => !usedCourseIds.has(c._id));
                if (otherCourses.length > 0) {
                    sections.push({ title: "Uncategorized / Other", courses: otherCourses });
                }

                return (
                    <div className="space-y-8">
                        <div className="flex justify-between items-center">
                            <h2 className="text-2xl font-bold text-white">Course Management</h2>
                            <button
                                onClick={() => {
                                    setCourseToEdit(null);
                                    setIsAddCourseModalOpen(true);
                                }}
                                className="flex items-center gap-2 bg-[#A3D861] text-black px-4 py-2 rounded-xl font-bold hover:bg-[#A3D861]/90 transition-colors"
                            >
                                <Plus size={18} /> Add Course
                            </button>
                        </div>

                        {sections.map((section, idx) => (
                            <div key={idx} className="space-y-4">
                                <h3 className="text-xl font-bold text-[#A3D861] border-b border-white/10 pb-2">
                                    {section.title}
                                </h3>
                                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                                    {section.courses.map(course => (
                                        <div key={course._id} className="bg-[#0a0f1a] border border-white/10 rounded-2xl overflow-hidden hover:border-[#A3D861]/50 transition-colors group relative">
                                            <div className="absolute top-4 right-4 z-10 opacity-0 group-hover:opacity-100 transition-opacity">
                                                <button
                                                    onClick={(e) => {
                                                        e.stopPropagation();
                                                        handleEditClick(course);
                                                    }}
                                                    className="p-2 bg-[#0a0f1a] border border-white/10 rounded-lg text-gray-400 hover:text-white hover:border-[#A3D861] transition-all shadow-lg"
                                                    title="Edit Course"
                                                >
                                                    <div className="w-4 h-4">
                                                        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                                            <path d="M17 3a2.828 2.828 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5L17 3z"></path>
                                                        </svg>
                                                    </div>
                                                </button>
                                            </div>
                                            <div className="p-6">
                                                <div className="flex justify-between items-start mb-4">
                                                    <div className="bg-[#0395B2]/10 text-[#0395B2] px-2 py-1 rounded text-xs font-bold uppercase tracking-wider">
                                                        {course.level}
                                                    </div>
                                                    <div className="flex gap-2">
                                                        <span className={`px-2 py-1 rounded text-xs font-bold uppercase tracking-wider ${course.status === 'Published' ? 'bg-green-500/10 text-green-400' : 'bg-yellow-500/10 text-yellow-500'}`}>
                                                            {course.status || 'Draft'}
                                                        </span>
                                                        <div className="text-white font-bold">₹{course.price}</div>
                                                    </div>
                                                </div>
                                                <h3 className="text-white font-bold text-lg mb-2 line-clamp-2 group-hover:text-[#A3D861] transition-colors">
                                                    {course.title}
                                                </h3>
                                                <p className="text-gray-400 text-sm line-clamp-2 mb-4">
                                                    {course.subtitle}
                                                </p>
                                                <div className="border-t border-white/10 pt-4 flex justify-between items-center text-xs text-gray-500">
                                                    <span>{course.students?.toLocaleString()} students</span>
                                                    <span>{course.rating} </span>
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        ))}
                    </div>
                );
            case 'team-courses':
                const teamCoursesSorted = courses.filter(c => c.planType === 'Team' || c.planType === 'Both');
                
                return (
                    <div className="space-y-8">
                        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                            <h2 className="text-2xl font-bold text-white">Team Plan Course Management</h2>
                            <button
                                onClick={() => {
                                    setCourseToEdit(null);
                                    setIsAddCourseModalOpen(true);
                                }}
                                className="flex items-center gap-2 bg-[#A3D861] text-black px-4 py-2 rounded-xl font-bold hover:bg-[#A3D861]/90 transition-all shadow-[0_0_20px_rgba(163,216,97,0.3)] w-full sm:w-auto justify-center"
                            >
                                <Plus size={18} /> Add Team Course
                            </button>
                        </div>

                        {teamCoursesSorted.length === 0 ? (
                            <div className="bg-[#0a0f1a] border border-white/10 rounded-2xl p-12 text-center">
                                <BookOpen size={48} className="mx-auto text-gray-600 mb-4" />
                                <h3 className="text-xl font-bold text-white mb-2">No Team Courses Found</h3>
                                <p className="text-gray-400 max-w-sm mx-auto">
                                    You haven't added any courses to the Team Plan yet. Courses added here will be available for organizational subscriptions.
                                </p>
                            </div>
                        ) : (
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                                {teamCoursesSorted.map(course => (
                                    <div key={course._id} className="bg-[#0a0f1a] border border-white/10 rounded-2xl overflow-hidden hover:border-[#A3D861]/50 transition-colors group relative flex flex-col">
                                        <div className="absolute top-4 right-4 z-10 opacity-0 group-hover:opacity-100 transition-opacity">
                                            <button
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    handleEditClick(course);
                                                }}
                                                className="p-2 bg-[#0a0f1a] border border-white/10 rounded-lg text-gray-400 hover:text-white hover:border-[#A3D861] transition-all shadow-lg"
                                                title="Edit Course"
                                            >
                                                <Pencil size={16} />
                                            </button>
                                        </div>
                                        {course.thumbnail && (
                                            <div className="h-40 overflow-hidden">
                                                <img src={course.thumbnail} alt={course.title} className="w-full h-full object-cover transition-transform group-hover:scale-105" />
                                            </div>
                                        )}
                                        <div className="p-6 flex-1 flex flex-col">
                                            <div className="flex justify-between items-start mb-4">
                                                <div className="bg-[#A3D861]/10 text-[#A3D861] px-2 py-1 rounded text-[10px] font-black uppercase tracking-widest">
                                                    Team Solution
                                                </div>
                                                <div className="flex gap-2">
                                                    <span className={`px-2 py-1 rounded text-[10px] font-black uppercase tracking-widest ${course.status === 'Published' ? 'bg-green-500/10 text-green-400' : 'bg-yellow-500/10 text-yellow-500'}`}>
                                                        {course.status || 'Draft'}
                                                    </span>
                                                    <div className="text-white font-black">₹{course.price}</div>
                                                </div>
                                            </div>
                                            <h3 className="text-white font-bold text-lg mb-2 line-clamp-2 group-hover:text-[#A3D861] transition-colors leading-tight">
                                                {course.title}
                                            </h3>
                                            <p className="text-gray-400 text-sm line-clamp-2 mb-4 flex-1">
                                                {course.subtitle}
                                            </p>
                                            <div className="border-t border-white/10 pt-4 flex justify-between items-center text-[10px] text-gray-500 font-bold uppercase tracking-widest">
                                                <span>{course.students?.toLocaleString() || 0} Learners</span>
                                                <div className="flex items-center gap-1">
                                                    <Star size={10} className="text-yellow-500 fill-yellow-500" />
                                                    <span>{course.rating || 4.5}</span>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                );
            case 'settings':
                return (
                    <div className="space-y-6">
                        <h2 className="text-2xl font-bold text-white">Platform Settings</h2>

                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

                            {/* System Preferences */}
                            <div className="bg-[#0a0f1a] border border-white/10 rounded-2xl p-6">
                                <h3 className="text-xl font-bold text-white mb-6 border-b border-white/10 pb-4 flex items-center gap-2">
                                    <Settings size={20} className="text-[#A3D861]" /> System Preferences
                                </h3>

                                <div className="space-y-6">
                                    <div className="flex items-center justify-between">
                                        <div>
                                            <h4 className="text-white font-medium">Maintenance Mode</h4>
                                            <p className="text-gray-400 text-sm">Disable access for all non-admin users</p>
                                        </div>
                                        <label className="relative inline-flex items-center cursor-pointer">
                                            <input type="checkbox" className="sr-only peer" />
                                            <div className="w-11 h-6 bg-gray-700 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[#A3D861]"></div>
                                        </label>
                                    </div>

                                    <div className="flex items-center justify-between">
                                        <div>
                                            <h4 className="text-white font-medium">User Registration</h4>
                                            <p className="text-gray-400 text-sm">Allow new users to create accounts</p>
                                        </div>
                                        <label className="relative inline-flex items-center cursor-pointer">
                                            <input type="checkbox" className="sr-only peer" defaultChecked />
                                            <div className="w-11 h-6 bg-gray-700 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[#0395B2]"></div>
                                        </label>
                                    </div>

                                    <div className="flex items-center justify-between">
                                        <div>
                                            <h4 className="text-white font-medium">Email Notifications</h4>
                                            <p className="text-gray-400 text-sm">Send automated emails for course enrollment</p>
                                        </div>
                                        <label className="relative inline-flex items-center cursor-pointer">
                                            <input type="checkbox" className="sr-only peer" defaultChecked />
                                            <div className="w-11 h-6 bg-gray-700 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[#0395B2]"></div>
                                        </label>
                                    </div>
                                </div>
                            </div>

                            {/* Data Management */}
                            <div className="bg-[#0a0f1a] border border-white/10 rounded-2xl p-6">
                                <h3 className="text-xl font-bold text-white mb-6 border-b border-white/10 pb-4 flex items-center gap-2">
                                    <Activity size={20} className="text-[#0395B2]" /> Data Management
                                </h3>

                                <div className="space-y-4">
                                    <div className="bg-white/5 rounded-xl p-4 flex items-center justify-between">
                                        <div className="flex items-center gap-3">
                                            <div className="bg-blue-500/20 p-2 rounded-lg text-blue-400">
                                                <Users size={20} />
                                            </div>
                                            <div>
                                                <h4 className="text-white font-medium">Export Users</h4>
                                                <p className="text-gray-400 text-xs">Download CSV of all registered users</p>
                                            </div>
                                        </div>
                                        <button
                                            onClick={() => {
                                                const headers = ['ID,Name,Email,Join Date,Enrolled Courses\n'];
                                                const csvRows = users.map(user =>
                                                    `${user._id},"${user.fullName}","${user.email}",${user.registeredAt},"${user.enrolledCourses?.length || 0}"`
                                                );
                                                const csvData = headers.concat(csvRows).join('\n');
                                                const blob = new Blob([csvData], { type: 'text/csv' });
                                                const url = window.URL.createObjectURL(blob);
                                                const a = document.createElement('a');
                                                a.setAttribute('hidden', '');
                                                a.setAttribute('href', url);
                                                a.setAttribute('download', 'users_export.csv');
                                                document.body.appendChild(a);
                                                a.click();
                                                document.body.removeChild(a);
                                            }}
                                            className="px-3 py-1.5 bg-blue-500/10 text-blue-400 border border-blue-500/50 rounded-lg text-sm hover:bg-blue-500/20 transition-colors"
                                        >
                                            Download
                                        </button>
                                    </div>

                                    <div className="bg-white/5 rounded-xl p-4 flex items-center justify-between">
                                        <div className="flex items-center gap-3">
                                            <div className="bg-green-500/20 p-2 rounded-lg text-green-400">
                                                <BookOpen size={20} />
                                            </div>
                                            <div>
                                                <h4 className="text-white font-medium">Course Report</h4>
                                                <p className="text-gray-400 text-xs">Performance and enrollment stats</p>
                                            </div>
                                        </div>
                                        <button 
                                            onClick={() => {
                                                const reportData = courses.map(c => ({
                                                    Title: c.title,
                                                    Category: c.category || 'N/A',
                                                    Status: c.status || 'Draft',
                                                    Price: c.price,
                                                    Students: c.students || 0,
                                                    Rating: c.rating || 0
                                                }));
                                                exportCSV(reportData, `course_enrollment_report_${new Date().toISOString().split('T')[0]}.csv`);
                                            }}
                                            className="px-3 py-1.5 bg-green-500/10 text-green-400 border border-green-500/50 rounded-lg text-sm hover:bg-green-500/20 transition-colors"
                                        >
                                            Download
                                        </button>
                                    </div>

                                    <div className="bg-white/5 rounded-xl p-4 flex items-center justify-between">
                                        <div className="flex items-center gap-3">
                                            <div className="bg-red-500/20 p-2 rounded-lg text-red-400 flex items-center justify-center h-9 w-9">
                                                <span className="font-bold text-lg">₹</span>
                                            </div>
                                            <div>
                                                <h4 className="text-white font-medium">Revenue Report</h4>
                                                <p className="text-gray-400 text-xs">Monthly financial breakdown</p>
                                            </div>
                                        </div>
                                        <button 
                                            onClick={() => {
                                                // Summarize revenue by course
                                                const revenueByCourse = {};
                                                users.forEach(u => {
                                                    u.enrolledCourses?.forEach(e => {
                                                        const courseName = e.course?.title || 'Unknown';
                                                        revenueByCourse[courseName] = (revenueByCourse[courseName] || 0) + (e.amountPaid || 0);
                                                    });
                                                });
                                                const reportData = Object.keys(revenueByCourse).map(name => ({
                                                    Course: name,
                                                    TotalRevenue: revenueByCourse[name]
                                                }));
                                                exportCSV(reportData, `revenue_summary_report_${new Date().toISOString().split('T')[0]}.csv`);
                                            }}
                                            className="px-3 py-1.5 bg-red-500/10 text-red-400 border border-red-500/50 rounded-lg text-sm hover:bg-red-500/20 transition-colors"
                                        >
                                            Download
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Admin Announcements */}
                        <div className="bg-[#0a0f1a] border border-white/10 rounded-2xl p-4 md:p-6">
                            <h3 className="text-xl font-bold text-white mb-4 border-b border-white/10 pb-4">System Announcement</h3>
                            <div className="flex flex-col sm:flex-row gap-4">
                                <input
                                    type="text"
                                    value={announcement}
                                    onChange={(e) => setAnnouncement(e.target.value)}
                                    placeholder="Type an alert message for all users..."
                                    className="flex-1 bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-[#A3D861]"
                                />
                                <button
                                    onClick={handleBroadcast}
                                    className="px-6 py-3 bg-[#0395B2] text-white font-bold rounded-xl hover:bg-[#0395B2]/90 transition-colors"
                                >
                                    Broadcast
                                </button>
                            </div>
                        </div>

                        {/* Hero Section Background */}
                        <div className="bg-[#0a0f1a] border border-white/10 rounded-xl p-6 mb-8 hover:border-[#A3D861]/30 transition-all">
                            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                                <div>
                                    <h2 className="text-xl font-bold text-white mb-2">Hero Section Background</h2>
                                    <p className="text-gray-400 text-sm">Update the background image for the main "Unlock Your Potential" section.</p>
                                </div>

                                <div className="flex items-center gap-4">
                                    <div className="relative w-32 h-20 bg-black/50 rounded-lg overflow-hidden border border-white/10">
                                        {heroImage ? (
                                            <img src={heroImage} alt="Hero" className="w-full h-full object-cover" />
                                        ) : (
                                            <div className="flex items-center justify-center h-full text-gray-600 text-xs text-center p-2">No Image Set</div>
                                        )}
                                    </div>
                                    <div>
                                        <input
                                            type="file"
                                            id="heroUpload"
                                            accept="image/*"
                                            className="hidden"
                                            onChange={handleHeroImageUpload}
                                        />
                                        <label
                                            htmlFor="heroUpload"
                                            className="inline-flex items-center gap-2 bg-[#A3D861] text-black px-4 py-2 rounded-lg font-bold hover:bg-[#A3D861]/90 transition-colors cursor-pointer"
                                        >
                                            <Plus size={18} /> Upload Image
                                        </label>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                );
            default:
                return <div className="text-white">Select a tab</div>;
        }
    };

    return (
        <div className="min-h-screen bg-[#02040a] font-sans selection:bg-[#A3D861] selection:text-black">
            <AdminSidebar activeTab={activeTab} setActiveTab={setActiveTab} isOpen={isSidebarOpen} setIsOpen={setIsSidebarOpen} />
            
            <main className={`lg:ml-64 p-4 md:p-8 transition-all duration-300`}>
                {/* Top Bar / Mobile Header */}
                <header className="flex justify-between items-center mb-6 md:mb-8 sticky top-0 z-40 bg-[#02040a]/80 backdrop-blur-md py-4 border-b border-white/5 lg:border-none lg:bg-transparent lg:py-0 lg:static">
                    <div className="flex items-center gap-4">
                        <button 
                            onClick={() => setIsSidebarOpen(true)}
                            className="lg:hidden text-white p-2 bg-white/5 border border-white/10 rounded-lg"
                        >
                            <Menu size={20} />
                        </button>
                        <div>
                            <h1 className="text-xl md:text-2xl font-bold text-white mb-1">Welcome back, Admin</h1>
                            <p className="hidden md:block text-gray-400 text-sm">Here's what's happening today.</p>
                        </div>
                    </div>
                    <div className="flex items-center gap-4">
                        <div className="w-10 h-10 rounded-full bg-white/5 border border-white/10 flex items-center justify-center text-white font-bold">
                            AD
                        </div>
                    </div>
                </header>

                {renderContent()}

                <AddCourseModal
                    isOpen={isAddCourseModalOpen}
                    onClose={handleCloseModal}
                    onCourseAdded={handleCourseAdded}
                    courseToEdit={courseToEdit}
                    courses={courses}
                />

                <EditUserModal
                    isOpen={isEditUserModalOpen}
                    onClose={handleCloseUserModal}
                    userToEdit={userToEdit}
                    onUserUpdated={handleUserUpdated}
                />

                {/* Add Instructor Modal - Inline for simplicity */}
                {isAddInstructorModalOpen && (
                    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                        <div className="bg-[#0a0f1a] border border-white/10 w-full max-w-lg rounded-2xl p-8 max-h-[90vh] overflow-y-auto">
                            <h2 className="text-2xl font-bold text-white mb-6">
                                {instructorToEdit ? 'Edit Instructor' : 'Add New Instructor'}
                            </h2>
                            <form onSubmit={handleAddInstructor} className="space-y-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-400 mb-1">Name</label>
                                    <input
                                        type="text"
                                        required
                                        value={instructorForm.name}
                                        onChange={(e) => setInstructorForm({ ...instructorForm, name: e.target.value })}
                                        className="w-full bg-[#050a14] border border-white/10 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-[#A3D861]"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-400 mb-1">Email</label>
                                    <input
                                        type="email"
                                        required
                                        value={instructorForm.email}
                                        onChange={(e) => setInstructorForm({ ...instructorForm, email: e.target.value })}
                                        className="w-full bg-[#050a14] border border-white/10 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-[#A3D861]"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-400 mb-1">Expertise</label>
                                    <input
                                        type="text"
                                        placeholder="e.g. Web Development"
                                        value={instructorForm.expertise}
                                        onChange={(e) => setInstructorForm({ ...instructorForm, expertise: e.target.value })}
                                        className="w-full bg-[#050a14] border border-white/10 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-[#A3D861]"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-400 mb-1">Bio</label>
                                    <textarea
                                        rows="3"
                                        value={instructorForm.bio}
                                        onChange={(e) => setInstructorForm({ ...instructorForm, bio: e.target.value })}
                                        className="w-full bg-[#050a14] border border-white/10 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-[#A3D861]"
                                    ></textarea>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-400 mb-1">Profile Image</label>
                                    <div className="flex items-center gap-4">
                                        <div className="w-16 h-16 rounded-full bg-white/5 overflow-hidden flex-shrink-0 border border-white/10">
                                            {instructorForm.image ? (
                                                <img src={instructorForm.image} alt="Preview" className="w-full h-full object-cover" />
                                            ) : (
                                                <div className="w-full h-full flex items-center justify-center text-gray-500">
                                                    <User size={24} />
                                                </div>
                                            )}
                                        </div>
                                        <div className="flex-1">
                                            {uploadingImage ? (
                                                <div className="text-[#A3D861] text-sm animate-pulse">Uploading...</div>
                                            ) : (
                                                <label className="flex items-center gap-2 bg-white/5 border border-white/10 rounded-lg px-4 py-2 text-sm text-gray-300 hover:bg-white/10 cursor-pointer transition-colors w-fit">
                                                    <Download size={16} /> {/* Using Download icon as Upload for consistency with existing imports */}
                                                    <span>Upload Photo</span>
                                                    <input
                                                        type="file"
                                                        accept="image/*"
                                                        className="hidden"
                                                        onChange={async (e) => {
                                                            const file = e.target.files[0];
                                                            if (!file) return;

                                                            setUploadingImage(true);
                                                            const url = await handleFileUpload(file);
                                                            setUploadingImage(false);

                                                            if (url) {
                                                                setInstructorForm(prev => ({ ...prev, image: url }));
                                                            } else {
                                                                alert('Image upload failed');
                                                            }
                                                        }}
                                                    />
                                                </label>
                                            )}
                                            <p className="text-gray-500 text-xs mt-1">Recommended: Square image, max 2MB</p>
                                        </div>
                                    </div>
                                </div>
                                <div className="flex justify-end gap-3 mt-6">
                                    <button
                                        type="button"
                                        onClick={() => setIsAddInstructorModalOpen(false)}
                                        className="px-6 py-3 rounded-xl font-bold bg-white/5 text-white border border-white/10 hover:bg-white/10"
                                    >
                                        Cancel
                                    </button>
                                    <button
                                        type="submit"
                                        className="px-6 py-3 rounded-xl font-bold bg-[#A3D861] text-black hover:bg-[#A3D861]/90"
                                    >
                                        {instructorToEdit ? 'Update Instructor' : 'Add Instructor'}
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                )}

                {/* Edit Lead Modal */}
                {isEditLeadModalOpen && leadToEdit && (
                    <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                        <div className="bg-[#0a0f1a] border border-white/10 rounded-3xl p-8 w-full max-w-2xl shadow-2xl">
                            <div className="flex items-center justify-between mb-6">
                                <div>
                                    <h2 className="text-2xl font-black text-white">Edit Lead</h2>
                                    <p className="text-gray-400 text-sm mt-1">Update enterprise inquiry details</p>
                                </div>
                                <button
                                    onClick={() => { setIsEditLeadModalOpen(false); setLeadToEdit(null); }}
                                    className="p-2 rounded-xl bg-white/5 text-gray-400 hover:text-white hover:bg-white/10 transition-all"
                                >
                                    <CloseIcon size={20} />
                                </button>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <div className="space-y-1.5">
                                    <label className="text-xs font-bold text-gray-500 uppercase tracking-widest">Full Name</label>
                                    <input
                                        type="text"
                                        value={editLeadForm.full_name}
                                        onChange={(e) => setEditLeadForm({ ...editLeadForm, full_name: e.target.value })}
                                        className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-[#0395B2] transition-colors"
                                    />
                                </div>
                                <div className="space-y-1.5">
                                    <label className="text-xs font-bold text-gray-500 uppercase tracking-widest">Email</label>
                                    <input
                                        type="email"
                                        value={editLeadForm.email}
                                        onChange={(e) => setEditLeadForm({ ...editLeadForm, email: e.target.value })}
                                        className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-[#0395B2] transition-colors"
                                    />
                                </div>
                                <div className="space-y-1.5">
                                    <label className="text-xs font-bold text-gray-500 uppercase tracking-widest">Company</label>
                                    <input
                                        type="text"
                                        value={editLeadForm.company}
                                        onChange={(e) => setEditLeadForm({ ...editLeadForm, company: e.target.value })}
                                        className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-[#0395B2] transition-colors"
                                    />
                                </div>
                                <div className="space-y-1.5">
                                    <label className="text-xs font-bold text-gray-500 uppercase tracking-widest">Mobile Number</label>
                                    <input
                                        type="tel"
                                        value={editLeadForm.mobile_number}
                                        onChange={(e) => setEditLeadForm({ ...editLeadForm, mobile_number: e.target.value })}
                                        className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-[#0395B2] transition-colors"
                                    />
                                </div>
                                <div className="space-y-1.5">
                                    <label className="text-xs font-bold text-gray-500 uppercase tracking-widest">Company Size</label>
                                    <select
                                        value={editLeadForm.size}
                                        onChange={(e) => setEditLeadForm({ ...editLeadForm, size: e.target.value })}
                                        className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-[#0395B2] transition-colors appearance-none"
                                    >
                                        <option value="">Select size</option>
                                        <option value="50-200">50–200 employees</option>
                                        <option value="200-1000">200–1000 employees</option>
                                        <option value="1000-5000">1000–5000 employees</option>
                                        <option value="5000+">5000+ employees</option>
                                    </select>
                                </div>
                                <div className="space-y-1.5">
                                    <label className="text-xs font-bold text-gray-500 uppercase tracking-widest">Status</label>
                                    <select
                                        value={editLeadForm.status}
                                        onChange={(e) => setEditLeadForm({ ...editLeadForm, status: e.target.value })}
                                        className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-[#0395B2] transition-colors appearance-none"
                                    >
                                        <option value="New">New</option>
                                        <option value="Contacted">Contacted</option>
                                        <option value="Closed">Closed</option>
                                        <option value="Rejected">Rejected</option>
                                    </select>
                                </div>
                                <div className="sm:col-span-2 space-y-1.5">
                                    <label className="text-xs font-bold text-gray-500 uppercase tracking-widest">Primary Goal</label>
                                    <input
                                        type="text"
                                        value={editLeadForm.goal}
                                        onChange={(e) => setEditLeadForm({ ...editLeadForm, goal: e.target.value })}
                                        className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-[#0395B2] transition-colors"
                                    />
                                </div>
                                <div className="sm:col-span-2 space-y-1.5">
                                    <label className="text-xs font-bold text-gray-500 uppercase tracking-widest">Message / Requirements</label>
                                    <textarea
                                        rows={3}
                                        value={editLeadForm.message}
                                        onChange={(e) => setEditLeadForm({ ...editLeadForm, message: e.target.value })}
                                        className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-[#0395B2] transition-colors resize-none"
                                    />
                                </div>
                            </div>

                            <div className="flex gap-3 mt-6 justify-end">
                                <button
                                    onClick={() => { setIsEditLeadModalOpen(false); setLeadToEdit(null); }}
                                    className="px-6 py-3 rounded-xl font-bold bg-white/5 text-gray-300 hover:bg-white/10 transition-all border border-white/10"
                                >
                                    Cancel
                                </button>
                                <button
                                    onClick={saveEditLead}
                                    className="px-6 py-3 rounded-xl font-bold bg-[#0395B2] text-white hover:bg-[#0395B2]/90 transition-all flex items-center gap-2 shadow-[0_8px_24px_rgba(3,149,178,0.3)]"
                                >
                                    <Save size={16} /> Save Changes
                                </button>
                            </div>
                        </div>
                    </div>
                )}

                {/* Edit Team Subscription Modal */}
                {isEditTeamSubModalOpen && teamSubToEdit && (
                    <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                        <div className="bg-[#0a0f1a] border border-white/10 rounded-3xl p-8 w-full max-w-lg shadow-2xl">
                            <div className="flex items-center justify-between mb-6">
                                <div>
                                    <h2 className="text-2xl font-black text-white">Edit Team Subscription</h2>
                                    <p className="text-gray-400 text-sm mt-1">Update subscriber details and plan info</p>
                                </div>
                                <button
                                    onClick={() => { setIsEditTeamSubModalOpen(false); setTeamSubToEdit(null); }}
                                    className="p-2 rounded-xl bg-white/5 text-gray-400 hover:text-white hover:bg-white/10 transition-all"
                                >
                                    <CloseIcon size={20} />
                                </button>
                            </div>

                            <div className="space-y-4">
                                <div className="pb-3 mb-1 border-b border-white/5">
                                    <p className="text-[10px] font-black uppercase tracking-[0.2em] text-[#A3D861]">Contact Information</p>
                                </div>

                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                    <div className="space-y-1.5">
                                        <label className="text-xs font-bold text-gray-500 uppercase tracking-widest">Contact Name</label>
                                        <input
                                            type="text"
                                            value={editTeamSubForm.name}
                                            onChange={(e) => setEditTeamSubForm({ ...editTeamSubForm, name: e.target.value })}
                                            className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-[#A3D861] transition-colors"
                                        />
                                    </div>
                                    <div className="space-y-1.5">
                                        <label className="text-xs font-bold text-gray-500 uppercase tracking-widest">Email</label>
                                        <input
                                            type="email"
                                            value={editTeamSubForm.email}
                                            onChange={(e) => setEditTeamSubForm({ ...editTeamSubForm, email: e.target.value })}
                                            className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-[#A3D861] transition-colors"
                                        />
                                    </div>
                                </div>

                                <div className="space-y-1.5">
                                    <label className="text-xs font-bold text-gray-500 uppercase tracking-widest">Phone Number</label>
                                    <input
                                        type="tel"
                                        value={editTeamSubForm.phone}
                                        onChange={(e) => setEditTeamSubForm({ ...editTeamSubForm, phone: e.target.value })}
                                        className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-[#A3D861] transition-colors"
                                    />
                                </div>

                                <div className="pb-3 mb-1 border-b border-white/5 pt-2">
                                    <p className="text-[10px] font-black uppercase tracking-[0.2em] text-[#A3D861]">Plan Details</p>
                                </div>

                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                    <div className="space-y-1.5">
                                        <label className="text-xs font-bold text-gray-500 uppercase tracking-widest">Seat Count</label>
                                        <input
                                            type="number"
                                            min="1"
                                            value={editTeamSubForm.seatCount}
                                            onChange={(e) => setEditTeamSubForm({ ...editTeamSubForm, seatCount: e.target.value })}
                                            className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-[#A3D861] transition-colors"
                                        />
                                    </div>
                                    <div className="space-y-1.5">
                                        <label className="text-xs font-bold text-gray-500 uppercase tracking-widest">Amount Paid (₹)</label>
                                        <input
                                            type="number"
                                            min="0"
                                            value={editTeamSubForm.amountPaid}
                                            onChange={(e) => setEditTeamSubForm({ ...editTeamSubForm, amountPaid: e.target.value })}
                                            className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-[#A3D861] transition-colors"
                                        />
                                    </div>
                                </div>
                            </div>

                            <div className="flex gap-3 mt-8 justify-end">
                                <button
                                    onClick={() => { setIsEditTeamSubModalOpen(false); setTeamSubToEdit(null); }}
                                    className="px-6 py-3 rounded-xl font-bold bg-white/5 text-gray-300 hover:bg-white/10 transition-all border border-white/10"
                                >
                                    Cancel
                                </button>
                                <button
                                    onClick={saveEditTeamSub}
                                    className="px-6 py-3 rounded-xl font-bold bg-[#A3D861] text-black hover:bg-[#A3D861]/90 transition-all flex items-center gap-2 shadow-[0_8px_24px_rgba(163,216,97,0.25)]"
                                >
                                    <Save size={16} /> Save Changes
                                </button>
                            </div>
                        </div>
                    </div>
                )}
            </main>
        </div>
    );
}
