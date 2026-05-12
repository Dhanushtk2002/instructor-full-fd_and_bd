'use client';

import React from 'react';
import Link from 'next/link';
import { LayoutDashboard, Users, BookOpen, Settings, LogOut, GraduationCap, Activity, Award, FileText, Ticket, Video } from 'lucide-react';

import { useRouter } from 'next/navigation';

const AdminSidebar = ({ activeTab, setActiveTab, isOpen, setIsOpen }) => {
    const router = useRouter();

    const handleLogout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('adminToken'); // Just in case they use both
        router.push('/');
    };
    const menuItems = [
        { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
        { id: 'users', label: 'Users', icon: Users },
        { id: 'instructors', label: 'Instructors', icon: GraduationCap },
        { id: 'students', label: 'Student Activity', icon: Activity },
        { id: 'certificates', label: 'Certificates', icon: Award },
        { id: 'reports', label: 'Reports', icon: FileText },
        { id: 'courses', label: 'Courses', icon: BookOpen },
        { id: 'team-courses', label: 'Team Plan Courses', icon: BookOpen },
        { id: 'live-classes', label: 'Live Classes', icon: Video },
        { id: 'tasks', label: 'Tasks', icon: FileText },
        { id: 'coupons', label: 'Coupons', icon: Ticket },
        { id: 'business', label: 'Business Hub', icon: Activity },
        { id: 'settings', label: 'Settings', icon: Settings },
    ];

    return (
        <>
            {/* Mobile Backdrop */}
            {isOpen && (
                <div
                    className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[45] lg:hidden"
                    onClick={() => setIsOpen(false)}
                ></div>
            )}

            <div className={`w-64 bg-[#0a0f1a] border-r border-white/10 flex flex-col h-screen fixed left-0 top-0 z-50 transition-transform duration-300 transform 
                ${isOpen ? 'translate-x-0' : '-translate-x-full'} lg:translate-x-0`}>
                <div className="p-6 border-b border-white/10 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <div className="w-8 h-8 bg-gradient-to-br from-[#0395B2] to-[#A3D861] rounded-lg"></div>
                        <span className="text-xl font-bold text-white">Admin Panel</span>
                    </div>
                </div>

                <nav className="flex-1 p-4 space-y-2 overflow-y-auto custom-scrollbar">
                    {menuItems.map((item) => {
                        const Icon = item.icon;
                        const isActive = activeTab === item.id;
                        return (
                            <button
                                key={item.id}
                                onClick={() => {
                                    setActiveTab(item.id);
                                    if (window.innerWidth < 1024) setIsOpen(false);
                                }}
                                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${isActive
                                    ? 'bg-[#A3D861] text-black font-bold shadow-[0_0_20px_rgba(163,216,97,0.3)]'
                                    : 'text-gray-400 hover:bg-white/5 hover:text-white'
                                    }`}
                            >
                                <Icon size={20} />
                                <span>{item.label}</span>
                            </button>
                        );
                    })}
                </nav>

                <div className="p-4 border-t border-white/10 mt-auto">
                    <button
                        onClick={handleLogout}
                        className="w-full flex items-center gap-3 px-4 py-3 text-red-500 hover:bg-red-500/10 rounded-xl transition-all font-black group active:scale-95"
                    >
                        <div className="p-2 rounded-lg bg-red-500/10 group-hover:bg-red-500/20 transition-colors">
                            <LogOut size={18} />
                        </div>
                        <span className="tracking-wide">Logout</span>
                    </button>
                </div>
            </div>
        </>
    );
};

export default AdminSidebar;
