"use client";

import { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import Link from "next/link";
import { ChevronLeft, Plus } from "lucide-react";
import toast from "react-hot-toast";
import axios from "@/lib/axios";
import DashboardLayout from "@/components/layout/DashboardLayout";
import DonationCard from "@/components/donations/DonationCard";
import type { Donation, DonationsResponse } from "@/types/donations";

const statCardClass = "glass-strong rounded-2xl p-5";

export default function MyDonationsPage() {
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
      .catch(() => {
        toast.error("Unable to load your donations right now.");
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

  const summary = useMemo(() => {
    const available = donations.filter((item) => item.status === "available").length;
    const delivered = donations.filter((item) => item.status === "delivered").length;
    const rescuedMeals = donations.reduce((total, item) => total + Math.max(1, Math.round(item.quantity)), 0);

    return {
      total: donations.length,
      available,
      delivered,
      rescuedMeals,
    };
  }, [donations]);

  return (
    <DashboardLayout>
      <div className="max-w-6xl mx-auto">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
          <div>
            <Link href="/dashboard/donor" className="text-sm text-white/45 hover:text-white/70 flex items-center gap-1 mb-3">
              <ChevronLeft size={14} /> Back to dashboard
            </Link>
            <h1 className="text-3xl font-bold font-outfit gradient-text mb-1">My Donations</h1>
            <p className="text-white/50">Track every donation you have posted in one place.</p>
          </div>

          <Link href="/donate" className="btn-primary">
            <Plus size={18} /> Post another donation
          </Link>
        </div>

        <div className="grid md:grid-cols-4 gap-4 mb-6">
          <div className={statCardClass}>
            <div className="text-sm text-white/50 mb-1">Total posted</div>
            <div className="text-3xl font-bold font-outfit">{summary.total}</div>
          </div>
          <div className={statCardClass}>
            <div className="text-sm text-white/50 mb-1">Currently available</div>
            <div className="text-3xl font-bold font-outfit text-green-400">{summary.available}</div>
          </div>
          <div className={statCardClass}>
            <div className="text-sm text-white/50 mb-1">Delivered</div>
            <div className="text-3xl font-bold font-outfit text-blue-400">{summary.delivered}</div>
          </div>
          <div className={statCardClass}>
            <div className="text-sm text-white/50 mb-1">Estimated meals</div>
            <div className="text-3xl font-bold font-outfit text-orange-400">{summary.rescuedMeals}</div>
          </div>
        </div>

        {loading ? (
          <div className="space-y-4">
            {[...Array(4)].map((_, index) => (
              <div key={index} className="skeleton h-28 rounded-2xl" />
            ))}
          </div>
        ) : donations.length === 0 ? (
          <div className="glass-strong rounded-3xl p-8 text-center">
            <p className="text-white/55 mb-5">You have not posted any donations yet.</p>
            <Link href="/donate" className="btn-primary inline-flex">
              <Plus size={16} /> Create your first donation
            </Link>
          </div>
        ) : (
          <motion.div initial="hidden" animate="visible" className="space-y-4">
            {donations.map((donation) => (
              <DonationCard key={donation._id} donation={donation} />
            ))}
          </motion.div>
        )}
      </div>
    </DashboardLayout>
  );
}
