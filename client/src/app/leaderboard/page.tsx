"use client";

import { useEffect, useState } from "react";
import { Trophy, Medal, Star } from "lucide-react";
import axios from "@/lib/axios";
import DashboardLayout from "@/components/layout/DashboardLayout";

interface LeaderboardUser {
  _id: string;
  name: string;
  avatar?: string;
  impactScore?: number;
  totalDonations?: number;
  totalDeliveries?: number;
  mealsServed?: number;
  badges?: Array<{ name: string; icon: string; earnedAt?: string }>;
}

interface LeaderboardResponse {
  success: boolean;
  users: LeaderboardUser[];
}

const roleOptions = [
  { value: "donor", label: "Donors" },
  { value: "ngo", label: "NGOs" },
  { value: "volunteer", label: "Volunteers" },
] as const;

export default function LeaderboardPage() {
  const [role, setRole] = useState<(typeof roleOptions)[number]["value"]>("donor");
  const [users, setUsers] = useState<LeaderboardUser[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    setLoading(true);

    axios
      .get<LeaderboardResponse>("/users/leaderboard", {
        params: { role, limit: 15 },
      })
      .then(({ data }) => {
        if (active) {
          setUsers(data.users || []);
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
  }, [role]);

  return (
    <DashboardLayout>
      <div className="max-w-5xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold font-outfit gradient-text mb-1">Leaderboard</h1>
          <p className="text-white/50">See the most active people and organizations across the network.</p>
        </div>

        <div className="flex flex-wrap gap-3 mb-6">
          {roleOptions.map((option) => (
            <button
              key={option.value}
              onClick={() => setRole(option.value)}
              className={`px-4 py-2 rounded-full text-sm transition-colors ${
                role === option.value
                  ? "bg-green-500/15 text-green-400 border border-green-500/25"
                  : "glass text-white/60 hover:text-white"
              }`}
            >
              {option.label}
            </button>
          ))}
        </div>

        <div className="glass-strong rounded-3xl p-6">
          {loading ? (
            <div className="space-y-3">
              {[...Array(5)].map((_, index) => (
                <div key={index} className="skeleton h-16 rounded-2xl" />
              ))}
            </div>
          ) : users.length === 0 ? (
            <p className="text-white/55">No leaderboard entries are available for this role yet.</p>
          ) : (
            <div className="space-y-3">
              {users.map((user, index) => (
                <div key={user._id} className="glass rounded-2xl p-4 flex flex-wrap items-center justify-between gap-4">
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 rounded-2xl gradient-brand flex items-center justify-center text-white font-bold">
                      {index === 0 ? <Trophy size={18} /> : index === 1 ? <Medal size={18} /> : index === 2 ? <Star size={18} /> : index + 1}
                    </div>
                    <div>
                      <div className="font-semibold">{user.name}</div>
                      <div className="text-sm text-white/45">
                        {user.totalDonations || 0} donations · {user.totalDeliveries || 0} deliveries
                      </div>
                    </div>
                  </div>

                  <div className="text-right">
                    <div className="text-2xl font-bold font-outfit text-green-400">{user.impactScore || 0}</div>
                    <div className="text-xs text-white/40 uppercase tracking-wide">Impact Score</div>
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
