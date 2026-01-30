import React from 'react';

const AvatarCenter = ({ isScanning }) => {
    return (
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 z-10 pointer-events-none">
            <div
                className={`relative w-48 h-48 md:w-64 md:h-64 rounded-full overflow-hidden border-4 border-cyan-500/30 transition-all duration-700 ${isScanning ? 'shadow-[0_0_50px_rgba(0,255,255,0.4)] scale-105' : 'shadow-none scale-100'
                    }`}
            >
                <img
                    src="/avatar.png"
                    alt="Avatar"
                    className="w-full h-full object-cover"
                />
                {/* Shine/reflection overlay */}
                <div className="absolute inset-0 bg-gradient-to-tr from-transparent via-white/10 to-transparent opacity-50"></div>
            </div>
        </div>
    );
};

export default AvatarCenter;
