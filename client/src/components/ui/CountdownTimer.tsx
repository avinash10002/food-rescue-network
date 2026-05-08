"use client";
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Clock } from "lucide-react";

interface CountdownTimerProps {
  expiresAt: string;
  compact?: boolean;
}

export default function CountdownTimer({ expiresAt, compact }: CountdownTimerProps) {
  const [timeLeft, setTimeLeft] = useState({ h: 0, m: 0, s: 0, total: 0 });

  useEffect(() => {
    const calc = () => {
      const diff = Math.max(0, new Date(expiresAt).getTime() - Date.now());
      const h = Math.floor(diff / 3600000);
      const m = Math.floor((diff % 3600000) / 60000);
      const s = Math.floor((diff % 60000) / 1000);
      setTimeLeft({ h, m, s, total: diff });
    };
    calc();
    const t = setInterval(calc, 1000);
    return () => clearInterval(t);
  }, [expiresAt]);

  const pct = Math.min(100, (timeLeft.total / (6 * 3600000)) * 100);
  const color = timeLeft.h >= 3 ? "#22c55e" : timeLeft.h >= 1 ? "#eab308" : "#ef4444";

  if (compact) {
    return (
      <div className="flex items-center gap-1.5">
        <Clock size={12} style={{ color }} />
        <span className="text-xs font-mono font-semibold" style={{ color }}>
          {timeLeft.total <= 0
            ? "Expired"
            : `${timeLeft.h}h ${timeLeft.m}m ${timeLeft.s}s`}
        </span>
      </div>
    );
  }

  const r = 40;
  const circ = 2 * Math.PI * r;
  const stroke = circ - (pct / 100) * circ;

  return (
    <div className="flex flex-col items-center gap-2">
      <div className="relative w-24 h-24">
        <svg className="w-full h-full -rotate-90" viewBox="0 0 96 96">
          <circle cx="48" cy="48" r={r} stroke="rgba(255,255,255,0.08)" strokeWidth="8" fill="none" />
          <motion.circle
            cx="48" cy="48" r={r}
            stroke={color}
            strokeWidth="8"
            fill="none"
            strokeLinecap="round"
            strokeDasharray={circ}
            strokeDashoffset={stroke}
            transition={{ duration: 1 }}
            style={{ filter: `drop-shadow(0 0 8px ${color})` }}
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-xs font-mono font-bold" style={{ color }}>
            {timeLeft.total <= 0 ? "⚠" : `${timeLeft.h}:${String(timeLeft.m).padStart(2, "0")}`}
          </span>
          <span className="text-[10px] text-white/40">left</span>
        </div>
      </div>
      {timeLeft.h < 1 && timeLeft.total > 0 && (
        <motion.div animate={{ scale: [1, 1.05, 1] }} transition={{ repeat: Infinity, duration: 0.8 }}
          className="text-xs font-bold text-red-400">⚠ URGENT</motion.div>
      )}
    </div>
  );
}
