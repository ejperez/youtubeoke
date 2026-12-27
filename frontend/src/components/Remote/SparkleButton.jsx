import { useState, useEffect } from "react";
import { cn } from "../../util/util";

const COLORS = ["#FFD700", "#FF6B6B", "#4ECDC4", "#A78BFA", "#F472B6"];

export default function SparkleButton({
  children = null,
  onClickChildren = null,
  onClick,
}) {
  const [sparkles, setSparkles] = useState([]);
  const [isClicked, setIsClicked] = useState(false);

  useEffect(() => {
    if (isClicked) {
      setTimeout(() => {
        setIsClicked(false);
      }, 1000);
    }
  }, [isClicked, setIsClicked]);

  const handleClick = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const clickX = e.clientX - rect.left;
    const clickY = e.clientY - rect.top;

    // Generate 12 randomized particles per click
    const newSparkles = Array.from({ length: 12 }).map((_, i) => {
      const angle = (Math.PI * 2 * i) / 12 + (Math.random() - 0.5) * 0.5;
      const distance = 35 + Math.random() * 45; // Travel radius in px

      return {
        id: `${Date.now()}-${Math.random()}`,
        x: clickX,
        y: clickY,
        tx: `${Math.cos(angle) * distance}px`,
        ty: `${Math.sin(angle) * distance}px`,
        size: 10 + Math.random() * 8,
        color: COLORS[Math.floor(Math.random() * COLORS.length)],
      };
    });

    setSparkles((prev) => [...prev, ...newSparkles]);
    setIsClicked(true);

    // Remove particles after animation finishes (600ms)
    setTimeout(() => {
      const idsToRemove = new Set(newSparkles.map((s) => s.id));
      setSparkles((prev) => prev.filter((s) => !idsToRemove.has(s.id)));
    }, 600);

    if (onClick) onClick(e);
  };

  return (
    <button
      onClick={handleClick}
      className={cn(
        "relative flex items-center justify-center size-12 border border-white rounded-lg transform-all text-white duration-100 ease-in-out",
        {
          "bg-white text-black": isClicked,
        },
      )}
    >
      {isClicked && onClickChildren ? onClickChildren : children}

      {/* Sparkle Overlay (no overflow-hidden so sparks burst outside button edges) */}
      <span className="absolute inset-0 pointer-events-none">
        {sparkles.map((sparkle) => (
          <svg
            key={sparkle.id}
            viewBox="0 0 24 24"
            fill={sparkle.color}
            style={{
              left: sparkle.x,
              top: sparkle.y,
              width: sparkle.size,
              height: sparkle.size,
              "--tx": sparkle.tx,
              "--ty": sparkle.ty,
            }}
            className="absolute animate-sparkle"
          >
            {/* 4-point star SVG path */}
            <path d="M12 0L14.59 9.41L24 12L14.59 14.59L12 24L9.41 14.59L0 12L9.41 9.41L12 0Z" />
          </svg>
        ))}
      </span>
    </button>
  );
}
