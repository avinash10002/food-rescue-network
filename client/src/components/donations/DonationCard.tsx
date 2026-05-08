"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ChevronRight, MapPin, Package, Truck } from "lucide-react";
import CountdownTimer from "@/components/ui/CountdownTimer";
import StatusBadge from "@/components/ui/StatusBadge";
import type { Donation } from "@/types/donations";

const fadeUp = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0 },
};

function formatFoodType(foodType: Donation["foodType"]) {
  return foodType
    .split("-")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

interface DonationCardProps {
  donation: Donation;
}

export default function DonationCard({ donation }: DonationCardProps) {
  const urgency =
    donation.urgencyScore >= 70
      ? "critical"
      : donation.urgencyScore >= 40
        ? "high"
        : "low";

  return (
    <motion.div
      variants={fadeUp}
      className={`card p-4 rounded-xl border-l-4 ${
        urgency === "critical"
          ? "urgency-critical"
          : urgency === "high"
            ? "urgency-high"
            : "urgency-low"
      }`}
    >
      <div className="flex gap-3">
        {donation.images?.[0] ? (
          <img
            src={donation.images[0]}
            alt={donation.title}
            className="w-16 h-16 rounded-xl object-cover flex-shrink-0"
          />
        ) : (
          <div
            className="w-16 h-16 rounded-xl flex items-center justify-center flex-shrink-0"
            style={{ background: "rgba(34,197,94,0.1)" }}
          >
            <Package size={24} className="text-green-400" />
          </div>
        )}

        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2 mb-1">
            <h3 className="font-semibold truncate">{donation.title}</h3>
            <StatusBadge status={donation.status} />
          </div>

          <p className="text-sm text-white/50 mb-2">
            {donation.quantity} {donation.quantityUnit} · {formatFoodType(donation.foodType)}
          </p>

          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-white/40">
            <span className="flex items-center gap-1">
              <MapPin size={12} />
              {donation.pickupLocation.city || donation.pickupLocation.address}
            </span>
            <span>
              Posted {new Date(donation.createdAt).toLocaleDateString()}
            </span>
          </div>

          {donation.status === "available" && (
            <div className="mt-2">
              <CountdownTimer expiresAt={donation.expiresAt} compact />
            </div>
          )}
        </div>
      </div>

      <div className="flex flex-wrap gap-2 mt-3">
        <Link
          href={`/donations/${donation._id}`}
          className="text-xs glass px-3 py-1.5 rounded-lg hover:bg-white/10 transition-colors flex items-center gap-1"
        >
          View <ChevronRight size={12} />
        </Link>
        {donation.delivery && (
          <Link
            href={`/track/${donation._id}`}
            className="text-xs text-green-400 glass px-3 py-1.5 rounded-lg hover:bg-green-500/10 transition-colors flex items-center gap-1"
          >
            Track <Truck size={12} />
          </Link>
        )}
      </div>
    </motion.div>
  );
}
