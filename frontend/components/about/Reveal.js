"use client";

import { useEffect, useRef, useState } from "react";
import styles from "@/components/about/About.module.css";

/**
 * Tracks whether an element has entered the viewport. `isReady` turns true only after the client
 * mounts, so without JavaScript the content stays visible. Fires once, then disconnects.
 */
function useReveal() {
  const ref = useRef(null);
  const [isReady, setIsReady] = useState(false);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    setIsReady(true);
    const element = ref.current;
    if (!element || typeof IntersectionObserver === "undefined") {
      setIsVisible(true);
      return undefined;
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.12 }
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  return { ref, isReady, isVisible };
}

/**
 * Fades and lifts its children in once, when they scroll into view.
 * `delay` (ms) staggers siblings.
 */
export default function Reveal({ children, delay = 0, className = "" }) {
  const { ref, isReady, isVisible } = useReveal();
  return (
    <div
      ref={ref}
      className={`${styles.reveal} ${className}`}
      data-ready={isReady}
      data-visible={isVisible}
      style={{ transitionDelay: `${delay}ms` }}
    >
      {children}
    </div>
  );
}
