import { useState } from 'react'
import { useAudioAnalyzer } from './hooks/useAudioAnalyzer'
import AudioVisualizer from './components/AudioVisualizer'
import AvatarCenter from './components/AvatarCenter'
import AudioController from './components/AudioController'

function App() {
  const { start, stop, isScanning, analyser } = useAudioAnalyzer();

  return (
    <div className="relative w-full h-full bg-black overflow-hidden font-sans select-none">
      {/* Background Gradient Spot */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-cyan-900/10 rounded-full blur-[120px] pointer-events-none" />

      {/* Visualizer Canvas (Background Layer) */}
      <AudioVisualizer analyser={analyser} isScanning={isScanning} />

      {/* Center Avatar (Middle Layer) */}
      <AvatarCenter isScanning={isScanning} />

      {/* UI Overlay (Top Layer) */}
      <AudioController
        isScanning={isScanning}
        onStart={start}
        onStop={stop}
      />
    </div>
  )
}

export default App
