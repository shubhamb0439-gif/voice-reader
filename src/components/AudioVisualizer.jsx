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

            // "Spectrum" Bar settings
            ctx.shadowBlur = 10;
            ctx.lineCap = 'round'; // rounded tips for bars

            // Use fewer rings or just one main spectrum with layers?
            // Let's do 2 mirrored layers for complexity
            const layers = [
                { color: '#00ffaa', scale: 1.2, width: 4, alpha: 0.9 },   // Neon Green
                { color: '#00ccff', scale: 0.8, width: 3, alpha: 0.6 },   // Cyan
            ];

            layers.forEach((layer, layerIndex) => {
                ctx.strokeStyle = layer.color;
                ctx.lineWidth = layer.width;
                ctx.shadowColor = layer.color;
                ctx.globalAlpha = layer.alpha;

                // We want discrete bars around the circle.
                // bufferLength is 128.
                for (let i = 0; i < bufferLength; i++) {
                    const index = i;

                    // Angle distributed around 360 degrees
                    // Add slow rotation
                    const angle = (i / bufferLength) * Math.PI * 2 + rotationRef.current * (layerIndex === 0 ? 1 : -1);

                    const val = dataArray[index];

                    // Boost logic
                    const boostedVal = Math.pow(val / 255, 1.8) * 200;

                    // Start from avatar edge
                    const rStart = baseRadius + 10;
                    const rEnd = rStart + (boostedVal * layer.scale * (WIDTH > 600 ? 1.5 : 1.0));

                    // Don't draw if too small
                    if (boostedVal < 5) continue;

                    const xStart = centerX + Math.cos(angle) * rStart;
                    const yStart = centerY + Math.sin(angle) * rStart;

                    const xEnd = centerX + Math.cos(angle) * rEnd;
                    const yEnd = centerY + Math.sin(angle) * rEnd;

                    ctx.beginPath();
                    ctx.moveTo(xStart, yStart);
                    ctx.lineTo(xEnd, yEnd);
                    ctx.stroke();
                }
            });

            // Restore alpha
            ctx.globalAlpha = 1.0;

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
