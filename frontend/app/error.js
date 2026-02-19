'use client';

import { useEffect } from 'react';

export default function Error({ error, reset }) {
    useEffect(() => {
        console.error('Global Error caught:', error);
    }, [error]);

    return (
        <div className="min-h-screen bg-[#02040a] flex flex-col items-center justify-center p-4 text-white">
            <h2 className="text-2xl font-bold text-red-500 mb-4">Something went wrong!</h2>
            <div className="bg-red-500/10 border border-red-500/20 p-4 rounded-xl max-w-lg w-full mb-6 overflow-auto">
                <p className="font-mono text-sm text-red-300">{error.message || 'Unknown error occurred'}</p>
                {error.digest && <p className="text-xs text-gray-500 mt-2">Digest: {error.digest}</p>}
            </div>
            <button
                onClick={() => reset()}
                className="px-6 py-3 bg-[#A3D861] text-black font-bold rounded-xl hover:bg-[#A3D861]/90 transition-colors"
            >
                Try again
            </button>
        </div>
    );
}
