"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { Building2, ChevronRight, Loader2, MapPin, Phone, Truck } from "lucide-react";
import { useState } from "react";
import toast from "react-hot-toast";

import axios from "@/lib/axios";
import StatusBadge from "@/components/ui/StatusBadge";
import type { Donation, DonationResponse, DeliveryInfo } from "@/types/donations";

interface VolunteerDeliveryCardProps {
  donation: Donation;
  onUpdated?: (donation: Donation) => void;
}

const STATUS_ACTIONS: Partial<
  Record<
    DeliveryInfo["status"],
    { label: string; nextStatus: DeliveryInfo["status"]; successMessage: string }
  >
> = {
  pending: {
    label: "Accept Delivery",
    nextStatus: "accepted",
    successMessage: "Delivery accepted.",
  },
  accepted: {
    label: "Start Pickup",
    nextStatus: "en_route_pickup",
    successMessage: "Route to pickup started.",
  },
  en_route_pickup: {
    label: "Mark Picked Up",
    nextStatus: "picked_up",
    successMessage: "Pickup marked as complete.",
  },
  picked_up: {
    label: "Start NGO Delivery",
    nextStatus: "en_route_delivery",
    successMessage: "Route to NGO started.",
  },
  en_route_delivery: {
    label: "Mark Delivered",
    nextStatus: "delivered",
    successMessage: "Delivery marked as completed.",
  },
};

export default function VolunteerDeliveryCard({
  donation,
  onUpdated,
}: VolunteerDeliveryCardProps) {
  const [loading, setLoading] = useState(false);

  const delivery =
    donation.delivery && typeof donation.delivery !== "string" ? donation.delivery : null;
  const action = delivery ? STATUS_ACTIONS[delivery.status] : undefined;

  const refreshDonation = async () => {
    const { data } = await axios.get<DonationResponse>(`/donations/${donation._id}`);
    onUpdated?.(data.donation);
  };

  const handleStatusChange = async () => {
    if (!delivery || !action) {
      return;
    }

    setLoading(true);
    try {
      await axios.put(`/deliveries/${delivery._id}/status`, {
        status: action.nextStatus,
      });
      toast.success(action.successMessage);
      await refreshDonation();
    } catch (error: any) {
      toast.error(error?.response?.data?.error || "Unable to update delivery.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      className="glass-strong rounded-3xl p-5 border border-white/8"
    >
      <div className="flex flex-wrap items-start justify-between gap-3 mb-4">
        <div>
          <h3 className="text-xl font-semibold font-outfit">{donation.title}</h3>
          <p className="text-sm text-white/55 mt-1">
            {donation.quantity} {donation.quantityUnit} ready for delivery
          </p>
        </div>
        <StatusBadge status={delivery?.status || donation.status} pulse={delivery?.status === "pending"} />
      </div>

      <div className="grid md:grid-cols-2 gap-4 text-sm">
        <div className="glass rounded-2xl p-4">
          <div className="text-white/45 mb-2 flex items-center gap-2">
            <MapPin size={14} className="text-green-400" /> Pickup Point
          </div>
          <div className="font-medium">{donation.pickupLocation.address}</div>
          <div className="text-white/55 mt-1">
            {[donation.pickupLocation.city, donation.pickupLocation.state]
              .filter(Boolean)
              .join(", ")}
          </div>
          {donation.contactPhone ? (
            <div className="flex items-center gap-2 text-white/55 mt-3">
              <Phone size={14} /> {donation.contactPhone}
            </div>
          ) : null}
        </div>

        <div className="glass rounded-2xl p-4">
          <div className="text-white/45 mb-2 flex items-center gap-2">
            <Building2 size={14} className="text-orange-400" /> Assigned NGO
          </div>
          <div className="font-medium">
            {donation.assignedNGO?.orgName || donation.assignedNGO?.name || "Awaiting NGO"}
          </div>
          <div className="text-white/55 mt-1">
            {delivery?.distance ? `${delivery.distance} km from pickup` : "Nearest volunteer route"}
          </div>
        </div>
      </div>

      <div className="flex flex-wrap gap-3 mt-5">
        <Link
          href={`/track/${donation._id}`}
          className="text-sm glass px-4 py-2 rounded-xl hover:bg-white/10 transition-colors inline-flex items-center gap-2"
        >
          Track Delivery <ChevronRight size={15} />
        </Link>

        {action ? (
          <button
            type="button"
            onClick={handleStatusChange}
            disabled={loading}
            className="btn-primary"
          >
            {loading ? (
              <>
                <Loader2 size={16} className="animate-spin" /> Updating...
              </>
            ) : (
              <>
                <Truck size={16} /> {action.label}
              </>
            )}
          </button>
        ) : null}
      </div>
    </motion.div>
  );
}
