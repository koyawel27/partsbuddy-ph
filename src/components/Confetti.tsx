import { useEffect } from "react";
import confetti from "canvas-confetti";

export function Confetti() {
  useEffect(() => {
    const end = Date.now() + 1500;
    // Canvas needs literal colours: the Meron petrol, aqua and coral from src/styles.css.
    const colors = ["#0E5266", "#7CC7CF", "#FF8A5B"];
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
