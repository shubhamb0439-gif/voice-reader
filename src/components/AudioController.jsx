import React from 'react';

const AudioController = ({ isScanning, onStart, onStop }) => {
    if (isScanning) {
        return (
            <div className="absolute bottom-10 left-0 w-full flex flex-col items-center justify-center z-20 pointer-events-auto space-y-4">
                <div className="flex items-center space-x-2">
                    <span className="w-2 h-2 bg-red-500 rounded-full animate-pulse shadow-[0_0_10px_red]"></span>
                    <span className="text-xs text-white/50 tracking-widest uppercase">Microphone Active</span>
                </div>
                <button
                    onClick={onStop}
                    className="px-6 py-2 bg-transparent border border-white/20 text-white/50 rounded-full text-sm uppercase tracking-widest hover:bg-white/10 hover:text-white transition-all backdrop-blur-sm"
                >
                    Stop Visualizer
                </button>
            </div>
        );
    }

    return (
        <div className="absolute inset-0 flex flex-col items-center justify-center z-20 bg-black/60 backdrop-blur-sm pointer-events-auto">
            <div className="text-center space-y-6 animate-pulse">
                <h1 className="text-4xl md:text-6xl font-thin text-white tracking-[0.2em] uppercase">
                    Adio
                </h1>
                <p className="text-cyan-400/80 text-sm tracking-widest font-light">
                    Circular Audio Experience
                </p>

                <button
                    onClick={onStart}
                    className="mt-12 px-12 py-4 bg-cyan-900/30 border border-cyan-500/50 text-cyan-100 rounded-full text-lg uppercase tracking-widest hover:bg-cyan-500/20 hover:scale-105 hover:shadow-[0_0_30px_rgba(0,255,255,0.3)] transition-all duration-300"
                >
                    Initialize
                </button>

                <p className="text-white/30 text-xs pt-8">
                    Microphone access required
                </p>
            </div>
        </div>
    );
};

export default AudioController;
