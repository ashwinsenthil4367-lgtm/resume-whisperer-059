import { useEffect, useState } from "react";

interface ScoreCircleProps {
  score: number;
  size?: number;
}

export const ScoreCircle = ({ score, size = 200 }: ScoreCircleProps) => {
  const stroke = 14;
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const [displayScore, setDisplayScore] = useState(0);

  useEffect(() => {
    const duration = 1400;
    const start = performance.now();
    let raf = 0;
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / duration);
      // ease-out cubic
      const eased = 1 - Math.pow(1 - t, 3);
      setDisplayScore(Math.round(eased * score));
      if (t < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [score]);

  const offset = circumference - (displayScore / 100) * circumference;

  const tone =
    score >= 75
      ? "hsl(var(--success))"
      : score >= 50
        ? "hsl(var(--warning))"
        : "hsl(var(--destructive))";

  const label =
    score >= 75 ? "Excellent Match" : score >= 50 ? "Good Match" : "Low Match";

  return (
    <div
      className="relative inline-flex items-center justify-center"
      style={{ width: size, height: size }}
    >
      {/* soft glow halo */}
      <div
        className="absolute inset-2 rounded-full blur-2xl opacity-40"
        style={{ background: "var(--gradient-primary)" }}
      />
      <svg width={size} height={size} className="-rotate-90 relative">
        <defs>
          <linearGradient id="scoreGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="hsl(var(--primary))" />
            <stop offset="50%" stopColor="hsl(var(--primary-glow))" />
            <stop offset="100%" stopColor="hsl(var(--accent))" />
          </linearGradient>
        </defs>
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke="hsl(var(--muted))"
          strokeWidth={stroke}
          fill="none"
          opacity={0.5}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke={score >= 75 ? "url(#scoreGrad)" : tone}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          fill="none"
          style={{ filter: "drop-shadow(0 0 8px hsl(var(--primary) / 0.35))" }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-6xl font-extrabold font-display bg-gradient-hero bg-clip-text text-transparent tabular-nums">
          {displayScore}
        </span>
        <span className="text-[11px] uppercase tracking-[0.18em] text-muted-foreground mt-1 font-semibold">
          ATS Score
        </span>
        <span className="text-xs text-muted-foreground/80 mt-0.5">{label}</span>
      </div>
    </div>
  );
};
