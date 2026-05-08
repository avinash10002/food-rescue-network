"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Filter, Search } from "lucide-react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import DonationCard from "@/components/donations/DonationCard";
import axios from "@/lib/axios";
import type { Donation, DonationsResponse, FoodType } from "@/types/donations";

interface BrowseResponse extends DonationsResponse {
  total: number;
  page: number;
  pages: number;
}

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

export default function BrowseDonationsPage() {
  const [donations, setDonations] = useState<Donation[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [foodType, setFoodType] = useState<"all" | FoodType>("all");
  const [sort, setSort] = useState("urgency");

  useEffect(() => {
    let active = true;
    setLoading(true);

    axios
      .get<BrowseResponse>("/donations", {
        params: {
          status: "available",
          search: search || undefined,
          foodType: foodType === "all" ? undefined : foodType,
          sort,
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
  }, [foodType, search, sort]);

  return (
    <DashboardLayout>
      <div className="max-w-6xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold font-outfit gradient-text mb-1">Browse Available Food</h1>
          <p className="text-white/50">Explore nearby donations and see what is still available.</p>
        </div>

        <div className="glass-strong rounded-3xl p-5 mb-6 grid lg:grid-cols-[1.4fr_0.8fr_0.8fr] gap-4">
          <label className="relative">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-white/40" />
            <input
              className="input-field pl-9"
              placeholder="Search by title or details"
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

          <select className="input-field" value={sort} onChange={(event) => setSort(event.target.value)}>
            <option value="urgency">Sort by urgency</option>
            <option value="newest">Sort by newest</option>
            <option value="expiry">Sort by expiry</option>
            <option value="quantity">Sort by quantity</option>
          </select>
        </div>

        {loading ? (
          <div className="grid md:grid-cols-2 gap-4">
            {[...Array(4)].map((_, index) => (
              <div key={index} className="skeleton h-40 rounded-2xl" />
            ))}
          </div>
        ) : donations.length === 0 ? (
          <div className="glass-strong rounded-3xl p-8 text-center text-white/55">
            No matching donations were found with the current filters.
          </div>
        ) : (
          <motion.div initial="hidden" animate="visible" className="grid md:grid-cols-2 gap-4">
            {donations.map((donation) => (
              <DonationCard key={donation._id} donation={donation} />
            ))}
          </motion.div>
        )}
      </div>
    </DashboardLayout>
  );
}
