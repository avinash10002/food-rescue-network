"use client";

import { motion } from "framer-motion";
import { useEffect, useState } from "react";
import Link from "next/link";
import type { LucideIcon } from "lucide-react";
import { Award, ChevronRight, Heart, Leaf, Package, Plus, Star, TrendingUp } from "lucide-react";
import axios from "@/lib/axios";
import DashboardLayout from "@/components/layout/DashboardLayout";
import DonationCard from "@/components/donations/DonationCard";
import { useAuthStore } from "@/store/authStore";
import type { Donation, DonationsResponse } from "@/types/donations";

const stagger = { hidden: {}, visible: { transition: { staggerChildren: 0.1 } } };
const fadeUp = { hidden: { opacity: 0, y: 20 }, visible: { opacity: 1, y: 0 } };

interface StatCardProps {
  icon: LucideIcon;
  label: string;
  value: number;
  color: string;
  sub?: string;
}

function StatCard({ icon: Icon, label, value, color, sub }: StatCardProps) {
  return (
    <motion.div variants={fadeUp} className="glass-strong p-6 rounded-2xl relative overflow-hidden group">
      <div
        className="absolute top-0 right-0 w-20 h-20 rounded-full blur-xl opacity-10 group-hover:opacity-20 transition-opacity"
        style={{ background: color, transform: "translate(30%, -30%)" }}
      />
      <div className="flex items-start justify-between mb-4">
        <div className="p-3 rounded-xl" style={{ background: `${color}22` }}>
          <Icon size={20} style={{ color }} />
        </div>
        <TrendingUp size={14} className="text-green-400 opacity-60" />
      </div>
      <div className="text-3xl font-bold font-outfit mb-1">{value}</div>
      <div className="text-white/60 text-sm">{label}</div>
      {sub ? <div className="text-xs text-green-400 mt-1">{sub}</div> : null}
    </motion.div>
  );
}

export default function DonorDashboard() {
  const { user } = useAuthStore();
  const [donations, setDonations] = useState<Donation[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    axios
      .get<DonationsResponse>("/donations/my/list")
      .then(({ data }) => {
        if (active) {
          setDonations(data.donations || []);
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

  const stats = [
    {
      icon: Package,
      label: "Total Donations",
      value: user?.totalDonations || donations.length,
      color: "#22c55e",
      sub: `${donations.filter((item) => item.status === "available").length} active`,
    },
    {
      icon: Heart,
      label: "Meals Served",
      value: (user?.totalDonations || donations.length) * 12,
      color: "#f97316",
      sub: "Estimated from donations",
    },
    {
      icon: Star,
      label: "Impact Score",
      value: user?.impactScore || 0,
      color: "#3b82f6",
      sub: "Keep going",
    },
    {
      icon: Award,
      label: "Badges Earned",
      value: user?.badges?.length || 0,
      color: "#8b5cf6",
      sub: "Milestones unlocked",
    },
  ];

  return (
    <DashboardLayout>
      <div className="max-w-6xl mx-auto">
        <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
          <div className="flex items-center justify-between gap-4">
            <div>
              <h1 className="text-3xl font-bold font-outfit gradient-text mb-1">
                Good day, {user?.name?.split(" ")[0] || "Donor"}
              </h1>
              <p className="text-white/50">Your food rescue impact at a glance</p>
            </div>
            <Link href="/donate" className="btn-primary">
              <Plus size={18} /> Post Donation
            </Link>
          </div>
        </motion.div>

        <motion.div initial="hidden" animate="visible" variants={stagger} className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          {stats.map((stat) => (
            <StatCard key={stat.label} {...stat} />
          ))}
        </motion.div>

        {user?.badges && user.badges.length > 0 ? (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="glass-strong p-5 rounded-2xl mb-8">
            <h3 className="font-semibold mb-3 flex items-center gap-2">
              <Award size={18} className="text-yellow-400" /> Your Badges
            </h3>
            <div className="flex gap-3 flex-wrap">
              {user.badges.map((badge) => (
                <motion.div key={badge.name} whileHover={{ scale: 1.1 }} className="glass px-3 py-2 rounded-xl flex items-center gap-2 text-sm">
                  <span>{badge.icon}</span>
                  <span className="font-medium">{badge.name}</span>
                </motion.div>
              ))}
            </div>
          </motion.div>
        ) : null}

        <div className="glass-strong p-6 rounded-2xl">
          <div className="flex items-center justify-between mb-5">
            <h2 className="font-bold text-lg font-outfit flex items-center gap-2">
              <Leaf size={18} className="text-green-400" /> My Donations
            </h2>
            <Link href="/donations/my" className="text-sm text-green-400 hover:text-green-300 flex items-center gap-1">
              View all <ChevronRight size={14} />
            </Link>
          </div>

          {loading ? (
            <div className="space-y-3">
              {[...Array(3)].map((_, index) => (
                <div key={index} className="skeleton h-24 rounded-xl" />
              ))}
            </div>
          ) : donations.length === 0 ? (
            <div className="text-center py-12">
              <div className="w-14 h-14 rounded-2xl mx-auto mb-4 gradient-brand flex items-center justify-center">
                <Package size={28} className="text-white" />
              </div>
              <p className="text-white/50 mb-4">No donations yet. Start rescuing food.</p>
              <Link href="/donate" className="btn-primary inline-flex">
                <Plus size={16} /> Post Your First Donation
              </Link>
            </div>
          ) : (
            <motion.div initial="hidden" animate="visible" variants={stagger} className="space-y-3">
              {donations.slice(0, 6).map((donation) => (
                <DonationCard key={donation._id} donation={donation} />
              ))}
            </motion.div>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}
