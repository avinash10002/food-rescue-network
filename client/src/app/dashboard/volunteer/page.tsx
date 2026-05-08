"use client";

import { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import Link from "next/link";
import {
  ChevronRight,
  MapPin,
  Package,
  Truck,
  UserRound,
} from "lucide-react";
import toast from "react-hot-toast";

import axios from "@/lib/axios";
import DashboardLayout from "@/components/layout/DashboardLayout";
import VolunteerDeliveryCard from "@/components/deliveries/VolunteerDeliveryCard";
import DonationCard from "@/components/donations/DonationCard";
import { useAuthStore } from "@/store/authStore";
import type { Donation, DonationsResponse } from "@/types/donations";

const stagger = { hidden: {}, visible: { transition: { staggerChildren: 0.1 } } };
const fadeUp = { hidden: { opacity: 0, y: 20 }, visible: { opacity: 1, y: 0 } };

function StatCard({
  label,
  value,
  sub,
  color,
  icon: Icon,
}: {
  label: string;
  value: number;
  sub: string;
  color: string;
  icon: typeof Package;
}) {
  return (
    <motion.div variants={fadeUp} className="glass-strong p-6 rounded-2xl relative overflow-hidden">
      <div
        className="absolute top-0 right-0 w-18 h-18 rounded-full blur-xl opacity-10"
        style={{ background: color, transform: "translate(35%, -35%)" }}
      />
      <div
        className="w-11 h-11 rounded-2xl mb-4 flex items-center justify-center"
        style={{ background: `${color}22` }}
      >
        <Icon size={20} style={{ color }} />
      </div>
      <div className="text-3xl font-bold font-outfit mb-1">{value}</div>
      <div className="text-white/60 text-sm">{label}</div>
      <div className="text-xs mt-1" style={{ color }}>
        {sub}
      </div>
    </motion.div>
  );
}

export default function VolunteerDashboardPage() {
  const { user, updateUser } = useAuthStore();
  const [assignedPickups, setAssignedPickups] = useState<Donation[]>([]);
  const [availablePickups, setAvailablePickups] = useState<Donation[]>([]);
  const [loadingAssigned, setLoadingAssigned] = useState(true);
  const [loadingAvailable, setLoadingAvailable] = useState(true);
  const [availabilitySaving, setAvailabilitySaving] = useState(false);

  useEffect(() => {
    let active = true;

    axios
      .get<DonationsResponse>("/donations/my/list")
      .then(({ data }) => {
        if (active) {
          setAssignedPickups(data.donations || []);
        }
      })
      .finally(() => {
        if (active) {
          setLoadingAssigned(false);
        }
      });

    axios
      .get<DonationsResponse>("/donations", {
        params: {
          status: "available",
          limit: 6,
          sort: "urgency",
        },
      })
      .then(({ data }) => {
        if (active) {
          setAvailablePickups(data.donations || []);
        }
      })
      .finally(() => {
        if (active) {
          setLoadingAvailable(false);
        }
      });

    return () => {
      active = false;
    };
  }, []);

  const handleAvailabilityToggle = async () => {
    const nextAvailability = !user?.availability;
    setAvailabilitySaving(true);

    try {
      await axios.put("/users/availability", { available: nextAvailability });
      updateUser({ availability: nextAvailability });
      toast.success(
        nextAvailability
          ? "You are now available for nearby deliveries."
          : "You are now hidden from nearby delivery matching."
      );
    } catch (error: any) {
      toast.error(error?.response?.data?.error || "Unable to update availability.");
    } finally {
      setAvailabilitySaving(false);
    }
  };

  const handleDonationUpdated = (updatedDonation: Donation) => {
    setAssignedPickups((current) =>
      current.map((donation) =>
        donation._id === updatedDonation._id ? updatedDonation : donation
      )
    );
  };

  const stats = useMemo(() => {
    const pending = assignedPickups.filter(
      (item) =>
        item.delivery &&
        typeof item.delivery !== "string" &&
        item.delivery.status === "pending"
    ).length;
    const active = assignedPickups.filter((item) =>
      item.delivery &&
      typeof item.delivery !== "string" &&
      ["accepted", "en_route_pickup", "picked_up", "en_route_delivery"].includes(
        item.delivery.status
      )
    ).length;
    const delivered = assignedPickups.filter((item) => item.status === "delivered").length;
    const estimatedMeals = assignedPickups.reduce(
      (sum, item) => sum + Math.max(1, Math.round(item.quantity)),
      0
    );

    return { pending, active, delivered, estimatedMeals };
  }, [assignedPickups]);

  return (
    <DashboardLayout>
      <div className="max-w-6xl mx-auto">
        <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-3 mb-1">
                <UserRound size={24} className="text-blue-400" />
                <h1 className="text-3xl font-bold font-outfit gradient-text">
                  Volunteer Dashboard
                </h1>
              </div>
              <p className="text-white/50 ml-9">
                {user?.name
                  ? `${user.name.split(" ")[0]}, manage assigned delivery requests and live routes from here.`
                  : "Manage assigned delivery requests and live routes from here."}
              </p>
            </div>

            <button
              type="button"
              onClick={handleAvailabilityToggle}
              disabled={availabilitySaving}
              className={user?.availability ? "btn-primary" : "btn-secondary"}
            >
              {availabilitySaving
                ? "Saving..."
                : user?.availability
                  ? "Available For Nearby Jobs"
                  : "Go Available"}
            </button>
          </div>
        </motion.div>

        <motion.div initial="hidden" animate="visible" variants={stagger} className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <StatCard label="Awaiting Acceptance" value={stats.pending} sub="Nearest jobs waiting on you" icon={Truck} color="#f59e0b" />
          <StatCard label="Active Route" value={stats.active} sub="Accepted or in transit" icon={MapPin} color="#3b82f6" />
          <StatCard label="Delivered" value={stats.delivered} sub="Completed handoffs" icon={Package} color="#8b5cf6" />
          <StatCard label="Estimated Meals" value={stats.estimatedMeals} sub="Impact from assigned work" icon={Package} color="#22c55e" />
        </motion.div>

        <div className="grid lg:grid-cols-2 gap-6">
          <section className="glass-strong rounded-3xl p-6">
            <div className="flex items-center justify-between mb-5">
              <h2 className="font-bold text-lg font-outfit flex items-center gap-2">
                <Truck size={18} className="text-blue-400" /> Assigned Delivery Requests
              </h2>
              <Link href="/deliveries/my" className="text-sm text-green-400 hover:text-green-300 flex items-center gap-1">
                View all <ChevronRight size={14} />
              </Link>
            </div>

            {loadingAssigned ? (
              <div className="space-y-3">
                {[...Array(3)].map((_, index) => (
                  <div key={index} className="skeleton h-48 rounded-2xl" />
                ))}
              </div>
            ) : assignedPickups.length === 0 ? (
              <div className="text-center py-12">
                <p className="text-white/55 mb-4">
                  You do not have any assigned delivery requests yet.
                </p>
                <p className="text-sm text-white/40">
                  Turn availability on so the system can choose you for nearby NGO deliveries.
                </p>
              </div>
            ) : (
              <motion.div initial="hidden" animate="visible" variants={stagger} className="space-y-4">
                {assignedPickups.map((donation) => (
                  <VolunteerDeliveryCard
                    key={donation._id}
                    donation={donation}
                    onUpdated={handleDonationUpdated}
                  />
                ))}
              </motion.div>
            )}
          </section>

          <section className="glass-strong rounded-3xl p-6">
            <div className="flex items-center justify-between mb-5">
              <h2 className="font-bold text-lg font-outfit flex items-center gap-2">
                <Package size={18} className="text-green-400" /> Open Pickups Nearby
              </h2>
              <Link href="/pickups" className="text-sm text-green-400 hover:text-green-300 flex items-center gap-1">
                Browse all <ChevronRight size={14} />
              </Link>
            </div>

            {loadingAvailable ? (
              <div className="space-y-3">
                {[...Array(3)].map((_, index) => (
                  <div key={index} className="skeleton h-28 rounded-2xl" />
                ))}
              </div>
            ) : availablePickups.length === 0 ? (
              <div className="text-center py-12 text-white/55">
                No open pickups are available right now.
              </div>
            ) : (
              <motion.div initial="hidden" animate="visible" variants={stagger} className="space-y-3">
                {availablePickups.map((donation) => (
                  <DonationCard key={donation._id} donation={donation} />
                ))}
              </motion.div>
            )}
          </section>
        </div>
      </div>
    </DashboardLayout>
  );
}
