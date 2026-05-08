"use client";

import { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import Link from "next/link";
import { Building2, ChevronRight, Heart, Package, Truck, Users } from "lucide-react";
import axios from "@/lib/axios";
import DashboardLayout from "@/components/layout/DashboardLayout";
import DonationCard from "@/components/donations/DonationCard";
import { useAuthStore } from "@/store/authStore";
import type { Donation, DonationsResponse } from "@/types/donations";

const stagger = { hidden: {}, visible: { transition: { staggerChildren: 0.1 } } };
const fadeUp = { hidden: { opacity: 0, y: 20 }, visible: { opacity: 1, y: 0 } };

function StatCard({
  label,
  value,
  sub,
  icon: Icon,
  color,
}: {
  label: string;
  value: number;
  sub: string;
  icon: typeof Building2;
  color: string;
}) {
  return (
    <motion.div variants={fadeUp} className="glass-strong p-6 rounded-2xl relative overflow-hidden">
      <div
        className="absolute top-0 right-0 w-18 h-18 rounded-full blur-xl opacity-10"
        style={{ background: color, transform: "translate(35%, -35%)" }}
      />
      <div className="w-11 h-11 rounded-2xl mb-4 flex items-center justify-center" style={{ background: `${color}22` }}>
        <Icon size={20} style={{ color }} />
      </div>
      <div className="text-3xl font-bold font-outfit mb-1">{value}</div>
      <div className="text-white/60 text-sm">{label}</div>
      <div className="text-xs mt-1" style={{ color }}>{sub}</div>
    </motion.div>
  );
}

export default function NgoDashboardPage() {
  const { user } = useAuthStore();
  const [assignedDonations, setAssignedDonations] = useState<Donation[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    axios
      .get<DonationsResponse>("/donations/my/list")
      .then(({ data }) => {
        if (active) {
          setAssignedDonations(data.donations || []);
        }
      })
      .finally(() => {
        if (active) {
          setLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, []);

  const stats = useMemo(() => {
    const active = assignedDonations.filter((item) =>
      ["reserved", "picked_up"].includes(item.status)
    ).length;
    const delivered = assignedDonations.filter((item) => item.status === "delivered").length;
    const meals = assignedDonations.reduce((sum, item) => sum + Math.max(1, Math.round(item.quantity)), 0);
    const volunteers = new Set(
      assignedDonations
        .map((item) => item.assignedVolunteer?._id)
        .filter((value): value is string => Boolean(value))
    ).size;

    return { active, delivered, meals, volunteers };
  }, [assignedDonations]);

  return (
    <DashboardLayout>
      <div className="max-w-6xl mx-auto">
        <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-3 mb-1">
                <Building2 size={24} className="text-orange-400" />
                <h1 className="text-3xl font-bold font-outfit gradient-text">
                  {user?.orgName || user?.name || "NGO"} Dashboard
                </h1>
              </div>
              <p className="text-white/50 ml-9">Manage accepted food, deliveries, and volunteer coordination.</p>
            </div>

            <Link href="/donations" className="btn-primary">
              Browse available food
            </Link>
          </div>
        </motion.div>

        <motion.div initial="hidden" animate="visible" variants={stagger} className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <StatCard label="Assigned Donations" value={assignedDonations.length} sub="Accepted into your pipeline" icon={Package} color="#22c55e" />
          <StatCard label="Active Deliveries" value={stats.active} sub="Reserved or in transit" icon={Truck} color="#3b82f6" />
          <StatCard label="Delivered" value={stats.delivered} sub="Completed handoffs" icon={Heart} color="#f97316" />
          <StatCard label="Volunteers Involved" value={stats.volunteers} sub="Unique assigned volunteers" icon={Users} color="#8b5cf6" />
        </motion.div>

        <div className="grid lg:grid-cols-[1.2fr_0.8fr] gap-6">
          <section className="glass-strong rounded-3xl p-6">
            <div className="flex items-center justify-between mb-5">
              <h2 className="font-bold text-lg font-outfit flex items-center gap-2">
                <Package size={18} className="text-green-400" /> Accepted Donations
              </h2>
              <Link href="/deliveries" className="text-sm text-green-400 hover:text-green-300 flex items-center gap-1">
                View all <ChevronRight size={14} />
              </Link>
            </div>

            {loading ? (
              <div className="space-y-3">
                {[...Array(3)].map((_, index) => (
                  <div key={index} className="skeleton h-28 rounded-2xl" />
                ))}
              </div>
            ) : assignedDonations.length === 0 ? (
              <div className="text-center py-12">
                <p className="text-white/55 mb-4">No donations have been assigned to your NGO yet.</p>
                <Link href="/donations" className="btn-secondary inline-flex">
                  Explore available food
                </Link>
              </div>
            ) : (
              <motion.div initial="hidden" animate="visible" variants={stagger} className="space-y-3">
                {assignedDonations.slice(0, 6).map((donation) => (
                  <DonationCard key={donation._id} donation={donation} />
                ))}
              </motion.div>
            )}
          </section>

          <section className="glass-strong rounded-3xl p-6">
            <h2 className="font-bold text-lg font-outfit mb-5 flex items-center gap-2">
              <Users size={18} className="text-blue-400" /> Coordination Snapshot
            </h2>

            <div className="space-y-4">
              <div className="glass rounded-2xl p-4">
                <div className="text-sm text-white/45 mb-1">Estimated meals in pipeline</div>
                <div className="text-3xl font-bold font-outfit text-orange-400">{stats.meals}</div>
              </div>

              <div className="glass rounded-2xl p-4">
                <div className="text-sm text-white/45 mb-2">Current statuses</div>
                <div className="space-y-2 text-sm text-white/60">
                  <div className="flex items-center justify-between">
                    <span>Available to process</span>
                    <span>{assignedDonations.filter((item) => item.status === "reserved").length}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span>Picked up</span>
                    <span>{assignedDonations.filter((item) => item.status === "picked_up").length}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span>Delivered</span>
                    <span>{stats.delivered}</span>
                  </div>
                </div>
              </div>

              <div className="glass rounded-2xl p-4">
                <div className="text-sm text-white/45 mb-2">Quick Links</div>
                <div className="flex flex-col gap-2">
                  <Link href="/volunteers" className="text-sm text-green-400 hover:text-green-300">
                    Open volunteer coordination
                  </Link>
                  <Link href="/map" className="text-sm text-green-400 hover:text-green-300">
                    View pickup locations
                  </Link>
                </div>
              </div>
            </div>
          </section>
        </div>
      </div>
    </DashboardLayout>
  );
}
