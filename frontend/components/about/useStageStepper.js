"use client";

import { useEffect, useState } from "react";

/**
 * Auto-playing stepper state. Advances every `intervalMs` and loops; clicking a step jumps to it
 * and pauses. Does not auto-play when the user prefers reduced motion.
 * @param {number} count Number of steps.
 * @param {number} intervalMs Time between steps.
 */
export function useStageStepper(count, intervalMs = 3200) {
  const [index, setIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setIsPlaying(false);
    }
  }, []);

  useEffect(() => {
    if (!isPlaying) return undefined;
    const timer = setInterval(() => setIndex((current) => (current + 1) % count), intervalMs);
    return () => clearInterval(timer);
  }, [isPlaying, count, intervalMs]);

  const handleSelect = (next) => {
    setIndex(next);
    setIsPlaying(false);
  };
  const handleToggle = () => setIsPlaying((current) => !current);

  return { index, isPlaying, handleSelect, handleToggle };
}
