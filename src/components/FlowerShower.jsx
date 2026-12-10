// src/components/FlowerShower.jsx
import { useEffect, useMemo, useState } from "react";

const FLOWERS = ["🌸", "🌺", "🌼", "🪷", "💮"];

/**
 * Celebratory flower-petal shower that plays once on page load/refresh.
 */
export default function FlowerShower() {
  const [visible, setVisible] = useState(true);

  const petals = useMemo(
    () =>
      Array.from({ length: 26 }, (_, i) => ({
        id: i,
        emoji: FLOWERS[i % FLOWERS.length],
        left: `${(i * 3.9 + (i % 3) * 1.7) % 98}%`,
        delay: `${(i % 7) * 0.22}s`,
        duration: `${3.6 + (i % 5) * 0.45}s`,
        sway: `${(i % 2 === 0 ? 1 : -1) * (18 + (i % 4) * 10)}px`,
        size: 18 + (i % 4) * 4,
      })),
    []
  );

  useEffect(() => {
    const timer = setTimeout(() => setVisible(false), 6200);
    return () => clearTimeout(timer);
  }, []);

  if (!visible) return null;

  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 z-[60] pointer-events-none overflow-hidden"
    >
      {petals.map((p) => (
        <span
          key={p.id}
          className="absolute -top-10 animate-flower-fall select-none drop-shadow-sm"
          style={{
            left: p.left,
            fontSize: `${p.size}px`,
            animationDelay: p.delay,
            "--fall-duration": p.duration,
            "--sway": p.sway,
          }}
        >
          {p.emoji}
        </span>
      ))}
    </div>
  );
}
