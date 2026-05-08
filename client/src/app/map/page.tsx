"use client";

import { useEffect, useState } from "react";
import { MapPin } from "lucide-react";
import axios from "@/lib/axios";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { useAuthStore } from "@/store/authStore";
import type { Donation, DonationsResponse } from "@/types/donations";

export default function MapPage() {
  const { user } = useAuthStore();
  const [donations, setDonations] = useState<Donation[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    const request =
      user?.role === "volunteer"
        ? axios.get<DonationsResponse>("/donations", {
            params: { status: "available", limit: 12, sort: "urgency" },
          })
        : axios.get<DonationsResponse>("/donations/my/list");

    request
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
  }, [user?.role]);

  return (
    <DashboardLayout>
      <div className="max-w-6xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold font-outfit gradient-text mb-1">Live Map</h1>
          <p className="text-white/50">Route coordinates and pickup locations available for this role.</p>
        </div>

        <div className="glass-strong rounded-3xl p-6 mb-6">
          <div className="text-sm text-white/55">
            The interactive map view is not wired yet, but the location feed below now gives NGO and volunteer users access to route and pickup coordinates instead of a 404.
          </div>
        </div>

        {loading ? (
          <div className="space-y-4">
            {[...Array(4)].map((_, index) => (
              <div key={index} className="skeleton h-24 rounded-2xl" />
            ))}
          </div>
        ) : donations.length === 0 ? (
          <div className="glass-strong rounded-3xl p-8 text-center text-white/55">
            No route or pickup locations are available right now.
          </div>
        ) : (
          <div className="space-y-4">
            {donations.map((donation) => (
              <div key={donation._id} className="glass-strong rounded-2xl p-5">
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 rounded-2xl bg-green-500/10 flex items-center justify-center">
                    <MapPin size={18} className="text-green-400" />
                  </div>
                  <div>
                    <div className="font-semibold">{donation.title}</div>
                    <div className="text-sm text-white/55 mt-1">{donation.pickupLocation.address}</div>
                    <div className="text-xs text-white/40 mt-2">
                      Coordinates: {donation.pickupLocation.coordinates?.[1] ?? "?"}, {donation.pickupLocation.coordinates?.[0] ?? "?"}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
