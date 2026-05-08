"use client";
import { motion } from "framer-motion";

const STATUS_CONFIG = {
  available: { label: "Available", class: "badge-available", dot: "#22c55e" },
  pending: { label: "Awaiting Volunteer", class: "badge-reserved", dot: "#f59e0b" },
  reserved: { label: "Reserved", class: "badge-reserved", dot: "#f97316" },
  accepted: { label: "Accepted", class: "badge-reserved", dot: "#14b8a6" },
  en_route_pickup: { label: "Heading To Pickup", class: "badge-picked_up", dot: "#3b82f6" },
  picked_up: { label: "Picked Up", class: "badge-picked_up", dot: "#3b82f6" },
  en_route_delivery: { label: "Heading To NGO", class: "badge-picked_up", dot: "#6366f1" },
  delivered: { label: "Delivered", class: "badge-delivered", dot: "#8b5cf6" },
  failed: { label: "Needs Attention", class: "badge-expired", dot: "#ef4444" },
  expired: { label: "Expired", class: "badge-expired", dot: "#ef4444" },
  cancelled: { label: "Cancelled", class: "badge-expired", dot: "#6b7280" },
};

interface StatusBadgeProps {
  status: string;
  pulse?: boolean;
}

export default function StatusBadge({ status, pulse }: StatusBadgeProps) {
  const config = STATUS_CONFIG[status as keyof typeof STATUS_CONFIG] || STATUS_CONFIG.available;
  return (
    <motion.span
      initial={{ scale: 0.8, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold ${config.class}`}
    >
      <span
        className={`w-1.5 h-1.5 rounded-full flex-shrink-0 ${pulse ? "animate-pulse" : ""}`}
        style={{ background: config.dot }}
      />
      {config.label}
    </motion.span>
  );
}
