"use client";

import { useEffect, useState } from "react";
import axios from "@/lib/axios";
import DashboardLayout from "@/components/layout/DashboardLayout";
import DonationCard from "@/components/donations/DonationCard";
import type { Donation, DonationsResponse } from "@/types/donations";

export default function DeliveriesPage() {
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

  return (
    <DashboardLayout>
      <div className="max-w-6xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold font-outfit gradient-text mb-1">Deliveries</h1>
          <p className="text-white/50">Track the donations currently in your delivery pipeline.</p>
        </div>

        {loading ? (
          <div className="space-y-4">
            {[...Array(4)].map((_, index) => (
              <div key={index} className="skeleton h-28 rounded-2xl" />
            ))}
          </div>
        ) : donations.length === 0 ? (
          <div className="glass-strong rounded-3xl p-8 text-center text-white/55">
            No deliveries are assigned to your account yet.
          </div>
        ) : (
          <div className="space-y-4">
            {donations.map((donation) => (
              <DonationCard key={donation._id} donation={donation} />
            ))}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
