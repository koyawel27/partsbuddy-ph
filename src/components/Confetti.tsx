import { useEffect } from "react";
import confetti from "canvas-confetti";

export function Confetti() {
  useEffect(() => {
    const end = Date.now() + 1500;
    // Canvas needs literal colours: Primary Black, muted zinc and the warm rule neutral from the
    // Partrove palette (src/styles.css). Signal Yellow stays reserved for the logo tile, app icon
    // and active map marker, and no stock colour is used.
    const colors = ["#1E1F22", "#5B5F66", "#D6D4CD"];
    (function frame() {
      confetti({
        particleCount: 4,
        angle: 60,
        spread: 55,
        origin: { x: 0 },
        colors,
        disableForReducedMotion: true,
      });
      confetti({
        particleCount: 4,
        angle: 120,
        spread: 55,
        origin: { x: 1 },
        colors,
        disableForReducedMotion: true,
      });
      if (Date.now() < end) requestAnimationFrame(frame);
    })();
    return () => {
      confetti.reset();
    };
  }, []);
  return null;
}
