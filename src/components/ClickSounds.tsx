"use client";

import { useEffect, useRef } from "react";

export function ClickSounds() {
  const leftClickAudioRef = useRef<HTMLAudioElement | null>(null);
  const rightClickAudioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    // Inicializamos los audios asegurándonos de que solo suceda en el cliente
    leftClickAudioRef.current = new Audio("/sounds/left-click.mp3");
    rightClickAudioRef.current = new Audio("/sounds/right-click.mp3");

    // Ajustamos el volumen a 0.02
    leftClickAudioRef.current.volume = 0.02;
    rightClickAudioRef.current.volume = 0.02;

    // Pre-cargar los audios
    leftClickAudioRef.current.load();
    rightClickAudioRef.current.load();

    const playLeftClickSound = () => {
      if (leftClickAudioRef.current) {
        // Reiniciamos el audio a 0 por si el usuario hace clics muy rápidos
        leftClickAudioRef.current.currentTime = 0;
        leftClickAudioRef.current.play().catch(e => {
          // Capturamos el error silenciosamente
        });
      }
    };

    const playRightClickSound = () => {
      if (rightClickAudioRef.current) {
        rightClickAudioRef.current.currentTime = 0;
        rightClickAudioRef.current.play().catch(e => {
          // Capturamos el error silenciosamente
        });
      }
    };

    const handleMouseDown = (e: MouseEvent) => {
      if (e.button === 0) {
        // Clic izquierdo
        playLeftClickSound();
      } else if (e.button === 2) {
        // Clic derecho
        playRightClickSound();
      }
    };

    window.addEventListener("mousedown", handleMouseDown);

    return () => {
      window.removeEventListener("mousedown", handleMouseDown);
    };
  }, []);

  return null;
}
