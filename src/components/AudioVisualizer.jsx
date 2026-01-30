import React, { useRef, useEffect } from 'react';

const AudioVisualizer = ({ analyser, isScanning }) => {
    const canvasRef = useRef(null);
    const animationRef = useRef(null);
    const rotationRef = useRef(0);

    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;

        const ctx = canvas.getContext('2d');

        const resizeCanvas = () => {
            canvas.width = window.innerWidth;
            canvas.height = window.innerHeight;
        };
        window.addEventListener('resize', resizeCanvas);
        resizeCanvas();

        // Data array for frequency analysis
        // fftSize is 256, so bufferLength is 128.
        const bufferLength = analyser ? analyser.frequencyBinCount : 128;
        const dataArray = new Uint8Array(bufferLength);

        const renderFrame = () => {
            if (!ctx) return;

            const WIDTH = canvas.width;
            const HEIGHT = canvas.height;
            const centerX = WIDTH / 2;
            const centerY = HEIGHT / 2;

            // Clear canvas with fade effect or full clear
            ctx.clearRect(0, 0, WIDTH, HEIGHT);

            // Get audio data if scanning
            if (analyser && isScanning) {
                analyser.getByteFrequencyData(dataArray);
            } else {
                // IDLE state: small jitter or flat
                for (let i = 0; i < bufferLength; i++) {
                    dataArray[i] = 5; // minimal presence
                }
            }

            // Base radius calculation (responsive)
            const maxRadius = Math.min(WIDTH, HEIGHT) / 2;
            const baseRadius = maxRadius * 0.35; // Avatar sits inside this

            // Calculate simple average for "pulse"
            let average = 0;
            for (let i = 0; i < bufferLength; i++) {
                average += dataArray[i];
            }
            average = average / bufferLength;

            // Update rotation
            rotationRef.current += 0.002 + (average * 0.0001); // Spin faster with louder audio

            if (isScanning && Math.random() < 0.01) {
                console.log('Avg Volume:', average, 'Data[0-5]:', dataArray.slice(0, 5));
            }

            // Setup styles
            ctx.lineJoin = 'round';
            ctx.globalCompositeOperation = 'screen'; // Additive blending for glow

            // We will draw 3 concentric wave rings
            const rings = [
                { color: 'rgba(0, 255, 255, 0.8)', offset: 0, scale: 0.8 },   // Cyan
                { color: 'rgba(0, 150, 255, 0.6)', offset: 20, scale: 1.2 },  // Blue
                { color: 'rgba(255, 200, 0, 0.5)', offset: 40, scale: 0.6 }   // Gold
            ];

            rings.forEach((ring, ringIndex) => {
                ctx.beginPath();

                ctx.strokeStyle = ring.color;
                ctx.lineWidth = 4;
                ctx.shadowBlur = 15;
                ctx.shadowColor = ring.color;

                // Draw polar waveform
                for (let i = 0; i <= bufferLength; i++) {
                    // Wrap around logic
                    const index = i % bufferLength;

                    // Map index to angle (0 to 2PI)
                    // Add rotation
                    const angle = (i / bufferLength) * Math.PI * 2 + rotationRef.current * (ringIndex % 2 === 0 ? 1 : -1);

                    // Boost sensitivity for speech (low volume)
                    const val = dataArray[index];

                    // Exponentiate to make quiet sounds larger, loud sounds compressed?
                    // actually power > 1 expands contrast. power < 1 boosts quiet.
                    // Let's settle on a linear boost with threshold subtraction if needed.
                    // Simple boost:
                    const boostedVal = Math.pow(val / 255, 1.2) * 255;

                    // Distortion formula
                    // Sensitivity multipier: 2.0 -> 3.0
                    const offset = ring.offset + (boostedVal * ring.scale * (WIDTH > 600 ? 2.5 : 1.5));
                    const r = baseRadius + offset;

                    const x = centerX + Math.cos(angle) * r;
                    const y = centerY + Math.sin(angle) * r;

                    if (i === 0) {
                        ctx.moveTo(x, y);
                    } else {
                        ctx.lineTo(x, y);
                    }
                }

                ctx.closePath();
                ctx.stroke();
            });

            // Pulse the avatar border (optional visual aid)
            // Done outside via Avatar component or here?
            // Let's keep canvas for waves only.

            animationRef.current = requestAnimationFrame(renderFrame);
        };

        renderFrame();

        return () => {
            window.removeEventListener('resize', resizeCanvas);
            if (animationRef.current) {
                cancelAnimationFrame(animationRef.current);
            }
        };
    }, [analyser, isScanning]);

    return (
        <canvas
            ref={canvasRef}
            className="absolute top-0 left-0 w-full h-full pointer-events-none z-0"
        />
    );
};

export default AudioVisualizer;
