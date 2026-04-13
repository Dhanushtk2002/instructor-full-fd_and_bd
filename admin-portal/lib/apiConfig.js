const isLocal = typeof window !== 'undefined' && (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1');

export const API_URL = process.env.NEXT_PUBLIC_API_URL || 
    (isLocal ? 'http://localhost:5001' : 'https://student-dashboard-backend-1-xqzv.onrender.com');
