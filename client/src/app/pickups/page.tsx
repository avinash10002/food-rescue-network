"use client";

import { useEffect, useState } from "react";
import { Filter, Search } from "lucide-react";
import axios from "@/lib/axios";
import DashboardLayout from "@/components/layout/DashboardLayout";
import DonationCard from "@/components/donations/DonationCard";
import type { Donation, DonationsResponse, FoodType } from "@/types/donations";

const foodTypeOptions: Array<{ value: "all" | FoodType; label: string }> = [
  { value: "all", label: "All Types" },
  { value: "veg", label: "Vegetarian" },
  { value: "non-veg", label: "Non-Vegetarian" },
  { value: "both", label: "Mixed" },
  { value: "packaged", label: "Packaged" },
  { value: "beverages", label: "Beverages" },
  { value: "desserts", label: "Desserts" },
  { value: "raw-ingredients", label: "Raw Ingredients" },
];

export default function PickupsPage() {
  const [donations, setDonations] = useState<Donation[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [foodType, setFoodType] = useState<"all" | FoodType>("all");

  useEffect(() => {
    let active = true;
    setLoading(true);

    axios
      .get<DonationsResponse>("/donations", {
        params: {
          status: "available",
          search: search || undefined,
          foodType: foodType === "all" ? undefined : foodType,
          sort: "urgency",
          limit: 24,
        },
      })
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
  }, [foodType, search]);

  return (
    <DashboardLayout>
      <div className="max-w-6xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold font-outfit gradient-text mb-1">Available Pickups</h1>
          <p className="text-white/50">Open donations that volunteers can help move quickly.</p>
        </div>

        <div className="glass-strong rounded-3xl p-5 mb-6 grid lg:grid-cols-[1.4fr_0.9fr] gap-4">
          <label className="relative">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-white/40" />
            <input
              className="input-field pl-9"
              placeholder="Search pickups"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </label>

          <label className="relative">
            <Filter size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-white/40" />
            <select
              className="input-field pl-9"
              value={foodType}
              onChange={(event) => setFoodType(event.target.value as "all" | FoodType)}
            >
              {foodTypeOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </label>
        </div>

        {loading ? (
          <div className="grid md:grid-cols-2 gap-4">
            {[...Array(4)].map((_, index) => (
              <div key={index} className="skeleton h-40 rounded-2xl" />
            ))}
          </div>
        ) : donations.length === 0 ? (
          <div className="glass-strong rounded-3xl p-8 text-center text-white/55">
            No open pickups match the current filters.
          </div>
        ) : (
          <div className="grid md:grid-cols-2 gap-4">
            {donations.map((donation) => (
              <DonationCard key={donation._id} donation={donation} />
            ))}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
