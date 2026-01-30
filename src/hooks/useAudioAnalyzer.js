import { useState, useRef, useEffect } from 'react';

export const useAudioAnalyzer = () => {
    const [isScanning, setIsScanning] = useState(false);
    const [analyser, setAnalyser] = useState(null);
    const audioContextRef = useRef(null);
    const sourceRef = useRef(null);

    const start = async () => {
        try {
            if (audioContextRef.current) {
                if (audioContextRef.current.state === 'suspended') {
                    await audioContextRef.current.resume();
                }
                setIsScanning(true);
                return;
            }

            const stream = await navigator.mediaDevices.getUserMedia({ audio: true });

            const AudioContext = window.AudioContext || window.webkitAudioContext;
            const audioContext = new AudioContext();
            audioContextRef.current = audioContext;

            const newAnalyser = audioContext.createAnalyser();
            newAnalyser.fftSize = 256; // Defines resolution (128 frequency bins)
            newAnalyser.smoothingTimeConstant = 0.8;
            setAnalyser(newAnalyser);

            const source = audioContext.createMediaStreamSource(stream);
            source.connect(newAnalyser);
            sourceRef.current = source;

            setIsScanning(true);
        } catch (error) {
            console.error('Error accessing microphone:', error);
            alert('Microphone access is required for the visualizer.');
            setIsScanning(false);
        }
    };

    const stop = () => {
        if (audioContextRef.current) {
            audioContextRef.current.suspend();
        }
        setIsScanning(false);
    };

    // Cleanup on unmount
    useEffect(() => {
        return () => {
            if (sourceRef.current) {
                sourceRef.current.disconnect();
            }
            if (audioContextRef.current) {
                audioContextRef.current.close();
            }
        };
    }, []);

    return {
        start,
        stop,
        isScanning,
        analyser
    };
};
