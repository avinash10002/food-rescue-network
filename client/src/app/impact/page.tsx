"use client";

import { useEffect, useMemo, useState } from "react";
import { Award, Heart, Leaf, Package, Star } from "lucide-react";
import axios from "@/lib/axios";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { useAuthStore } from "@/store/authStore";
import type { Donation, DonationsResponse } from "@/types/donations";

export default function ImpactPage() {
  const { user } = useAuthStore();
  const [donations, setDonations] = useState<Donation[]>([]);

  useEffect(() => {
    let active = true;

    axios.get<DonationsResponse>("/donations/my/list").then(({ data }) => {
      if (active) {
        setDonations(data.donations || []);
      }
    });

    return () => {
      active = false;
    };
  }, []);

  const metrics = useMemo(() => {
    const delivered = donations.filter((donation) => donation.status === "delivered").length;
    const active = donations.filter((donation) => donation.status === "available").length;
    const reserved = donations.filter((donation) => donation.status === "reserved").length;
    const estimatedMeals = donations.reduce((sum, donation) => sum + Math.max(1, Math.round(donation.quantity)), 0);

    return [
      { label: "Impact Score", value: user?.impactScore || 0, accent: "text-blue-400", icon: Star },
      { label: "Total Donations", value: user?.totalDonations || donations.length, accent: "text-green-400", icon: Package },
      { label: "Delivered", value: delivered, accent: "text-orange-400", icon: Heart },
      { label: "Estimated Meals", value: estimatedMeals, accent: "text-purple-300", icon: Leaf },
      { label: "Active", value: active, accent: "text-emerald-300", icon: Leaf },
      { label: "Reserved", value: reserved, accent: "text-yellow-300", icon: Award },
    ];
  }, [donations, user]);

  return (
    <DashboardLayout>
      <div className="max-w-6xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold font-outfit gradient-text mb-1">Your Impact</h1>
          <p className="text-white/50">A simple view of the value your donations are creating over time.</p>
        </div>

        <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-4 mb-6">
          {metrics.map((metric) => (
            <div key={metric.label} className="glass-strong rounded-3xl p-6">
              <div className="flex items-center justify-between mb-4">
                <div className={`w-11 h-11 rounded-2xl bg-white/5 flex items-center justify-center ${metric.accent}`}>
                  <metric.icon size={20} />
                </div>
                <div className="text-xs text-white/35 uppercase tracking-wider">{metric.label}</div>
              </div>
              <div className={`text-4xl font-bold font-outfit ${metric.accent}`}>{metric.value}</div>
            </div>
          ))}
        </div>

        <div className="glass-strong rounded-3xl p-6">
          <h2 className="font-bold font-outfit text-xl mb-4">Recent donation outcomes</h2>
          {donations.length === 0 ? (
            <p className="text-white/55">Once you start posting donations, your outcomes will appear here.</p>
          ) : (
            <div className="space-y-3">
              {donations.slice(0, 6).map((donation) => (
                <div key={donation._id} className="glass rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <div className="font-medium">{donation.title}</div>
                    <div className="text-sm text-white/45">
                      {donation.quantity} {donation.quantityUnit} · {new Date(donation.createdAt).toLocaleDateString()}
                    </div>
                  </div>
                  <div className="text-sm text-white/60 capitalize">
                    {donation.status.replace("_", " ")}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}
