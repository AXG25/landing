"use client";

import { useState, useEffect, useRef } from "react";
import { Play, Pause, SkipForward, SkipBack, Volume2, VolumeX, Music } from "lucide-react";

const PLAYLIST = [
  { id: 1, title: "Acelerada", src: "/sounds/song1.mp3" },
  { id: 2, title: "Xonada", src: "/sounds/song2.mp3" },
  { id: 3, title: "Alquimia", src: "/sounds/song3.mp3" },
];

export function MusicPlayer() {
  const [isOpen, setIsOpen] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentSongIndex, setCurrentSongIndex] = useState(0);
  const [volume, setVolume] = useState(0.02);
  const [isMuted, setIsMuted] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Inicializar el audio
    audioRef.current = new Audio(PLAYLIST[0].src);
    audioRef.current.volume = volume;
    audioRef.current.loop = false;

    const playPromise = audioRef.current.play();
    if (playPromise !== undefined) {
      playPromise
        .then(() => {
          setIsPlaying(true);
        })
        .catch((error) => {
          console.log("Autoplay bloqueado. Esperando interacción del usuario.");
          const forcePlay = () => {
            if (audioRef.current && audioRef.current.paused) {
              audioRef.current.play()
                .then(() => setIsPlaying(true))
                .catch(console.error);
            }
            document.removeEventListener('click', forcePlay);
            document.removeEventListener('scroll', forcePlay);
            document.removeEventListener('touchstart', forcePlay);
            document.removeEventListener('keydown', forcePlay);
          };

          document.addEventListener('click', forcePlay);
          document.addEventListener('scroll', forcePlay);
          document.addEventListener('touchstart', forcePlay);
          document.addEventListener('keydown', forcePlay);

          setIsPlaying(false);
        });
    }

    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current.src = "";
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []); // Solo al montar

  useEffect(() => {
    const handleEnded = () => {
      handleNext();
    };

    if (audioRef.current) {
      audioRef.current.addEventListener("ended", handleEnded);
    }

    return () => {
      if (audioRef.current) {
        audioRef.current.removeEventListener("ended", handleEnded);
      }
    };
  }, [currentSongIndex]);

  // Cambiar de canción cuando cambia el índice
  useEffect(() => {
    if (audioRef.current) {
      // Evitar recargar la misma canción si estamos en el montaje inicial y ya se configuró
      if (audioRef.current.src.endsWith(PLAYLIST[currentSongIndex].src)) return;

      const wasPlaying = isPlaying;
      audioRef.current.src = PLAYLIST[currentSongIndex].src;
      audioRef.current.load();
      if (wasPlaying) {
        audioRef.current.play().catch(console.error);
      }
    }
  }, [currentSongIndex, isPlaying]);

  // Actualizar volumen
  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = isMuted ? 0 : volume;
    }
  }, [volume, isMuted]);

  // Cerrar al hacer clic afuera
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    if (isOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isOpen]);

  const togglePlay = () => {
    if (!audioRef.current) return;

    if (isPlaying) {
      audioRef.current.pause();
    } else {
      audioRef.current.play().catch(console.error);
    }
    setIsPlaying(!isPlaying);
  };

  const handleNext = () => {
    setCurrentSongIndex((prev) => (prev + 1) % PLAYLIST.length);
  };

  const handlePrev = () => {
    setCurrentSongIndex((prev) => (prev - 1 + PLAYLIST.length) % PLAYLIST.length);
  };

  const toggleMute = () => {
    setIsMuted(!isMuted);
  };

  const handleVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newVolume = parseFloat(e.target.value);
    setVolume(newVolume);
    if (isMuted && newVolume > 0) setIsMuted(false);
  };

  return (
    <div ref={containerRef} className="fixed bottom-6 left-6 z-50 flex flex-col items-start gap-3">
      {isOpen && (
        <div className="bg-[#13131a] border border-[#2a2a35] p-4 rounded-xl shadow-2xl w-64 animate-in fade-in slide-in-from-bottom-4 duration-300">
          <div className="text-xs text-purple-400 font-medium mb-1 tracking-wider uppercase">Reproduciendo ahora</div>
          <div className="text-white font-medium mb-4 truncate text-sm">
            {PLAYLIST[currentSongIndex].title}
          </div>

          <div className="flex items-center justify-between mb-4">
            <button onClick={handlePrev} className="text-gray-400 hover:text-white transition-colors">
              <SkipBack size={20} />
            </button>
            <button
              onClick={togglePlay}
              className="bg-purple-600 hover:bg-purple-500 text-white rounded-full p-3 transition-colors shadow-lg shadow-purple-900/50"
            >
              {isPlaying ? <Pause size={20} fill="currentColor" /> : <Play size={20} fill="currentColor" className="ml-0.5" />}
            </button>
            <button onClick={handleNext} className="text-gray-400 hover:text-white transition-colors">
              <SkipForward size={20} />
            </button>
          </div>

          <div className="flex items-center gap-2">
            <button onClick={toggleMute} className="text-gray-400 hover:text-white transition-colors">
              {isMuted || volume === 0 ? <VolumeX size={16} /> : <Volume2 size={16} />}
            </button>
            <input
              type="range"
              min="0"
              max="1"
              step="0.01"
              value={isMuted ? 0 : volume}
              onChange={handleVolumeChange}
              className="w-full h-1.5 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-purple-500"
            />
          </div>
        </div>
      )}

      <button
        onClick={() => setIsOpen(!isOpen)}
        className="bg-[#1a1a24] border border-[#2a2a35] hover:border-purple-500/50 text-white rounded-full p-4 shadow-xl transition-all duration-300 hover:scale-105 group relative"
      >
        <Music size={24} className={isPlaying ? "animate-pulse text-purple-400" : "text-gray-400"} />
        {isPlaying && (
          <span className="absolute top-0 right-0 w-3 h-3 bg-purple-500 rounded-full animate-ping" />
        )}
      </button>
    </div>
  );
}
