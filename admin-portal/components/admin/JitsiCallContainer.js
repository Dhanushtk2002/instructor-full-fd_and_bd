'use client';

import React from 'react';
import dynamic from 'next/dynamic';
import { X, Maximize2, Minimize2, Settings, Users, PhoneOff } from 'lucide-react';

// Use dynamic import for Jitsi to avoid SSR issues
const JitsiMeeting = dynamic(
    () => import('@jitsi/react-sdk').then((mod) => mod.JitsiMeeting),
    { ssr: false }
);

const JitsiCallContainer = ({ roomName, user, title, onClose }) => {
    if (!roomName) return null;

    return (
        <div className="fixed inset-0 z-[200] bg-black flex flex-col animate-in fade-in duration-500">
            {/* Header / Top Bar */}
            <div className="bg-[#0a0f1a] border-b border-white/10 p-4 flex justify-between items-center z-10">
                <div className="flex items-center gap-4">
                    <div className="w-10 h-10 rounded-xl bg-[#A3D861]/20 flex items-center justify-center text-[#A3D861]">
                        <div className="w-2 h-2 rounded-full bg-[#A3D861] animate-pulse"></div>
                    </div>
                    <div>
                        <h2 className="text-white font-bold leading-none">{title}</h2>
                        <p className="text-gray-500 text-xs mt-1">Live Classroom Hub — Hosting Mode</p>
                    </div>
                </div>
                
                <div className="flex items-center gap-3">
                    <button 
                        onClick={onClose}
                        className="bg-red-500/10 text-red-500 hover:bg-red-500 hover:text-white px-4 py-2 rounded-xl text-sm font-bold flex items-center gap-2 transition-all"
                    >
                        <PhoneOff size={16} /> End Session
                    </button>
                    <button 
                        onClick={onClose}
                        className="p-2 text-gray-400 hover:text-white transition-colors"
                    >
                        <X size={24} />
                    </button>
                </div>
            </div>

            {/* Jitsi View */}
            <div className="flex-1 relative bg-gray-900 overflow-hidden">
                <JitsiMeeting
                    domain="meet.jit.si"
                    roomName={roomName}
                    configOverwrite={{
                        startWithAudioMuted: false,
                        disableModeratorIndicator: false,
                        startScreenSharing: true,
                        enableEmailInStats: false,
                        prejoinPageEnabled: false // Skip Jitsi prejoin for admin
                    }}
                    interfaceConfigOverwrite={{
                        DISABLE_JOIN_LEAVE_NOTIFICATIONS: false,
                        SHOW_JITSI_WATERMARK: false,
                    }}
                    userInfo={{
                        displayName: user || 'Instructor',
                    }}
                    onApiReady={(externalApi) => {
                        // We could add event listeners here if needed
                        console.log('Jitsi Meet API is ready for Admin');
                    }}
                    getIFrameRef={(iframeRef) => {
                        iframeRef.style.height = '100%';
                        iframeRef.style.width = '100%';
                    }}
                />
            </div>

            {/* Status Footer */}
            <div className="bg-[#0a0f1a] border-t border-white/10 px-6 py-3 flex justify-between items-center text-[10px] font-bold text-gray-500 uppercase tracking-widest">
                <div className="flex items-center gap-4">
                    <span className="flex items-center gap-1"><Users size={12} /> Secure Classroom Instance</span>
                    <span className="flex items-center gap-1 border-l border-white/10 pl-4"><Settings size={12} /> HD WebRTC Streaming</span>
                </div>
                <div className="text-[#A3D861]">
                    Connected to Nim Academy Mesh
                </div>
            </div>
        </div>
    );
};

export default JitsiCallContainer;
