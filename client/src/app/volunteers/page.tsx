"use client";

import { useEffect, useState } from "react";
import {
  Users,
  Bike,
  Car,
  Truck,
  PersonStanding,
  CircleDot,
  Circle,
  RefreshCw,
  Phone,
} from "lucide-react";
import axios from "@/lib/axios";
import DashboardLayout from "@/components/layout/DashboardLayout";

interface Volunteer {
  _id: string;
  name: string;
  avatar?: string;
  phone?: string;
  vehicleType?: "bike" | "car" | "van" | "walk" | "";
  availability: boolean;
  impactScore: number;
  totalDeliveries: number;
  location?: { address?: string; city?: string };
}

const VEHICLE_ICONS: Record<string, React.ElementType> = {
  bike: Bike,
  car: Car,
  van: Truck,
  walk: PersonStanding,
};

const VEHICLE_LABELS: Record<string, string> = {
  bike: "Bike",
  car: "Car",
  van: "Van",
  walk: "On foot",
};

export default function VolunteersPage() {
  const [volunteers, setVolunteers] = useState<Volunteer[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<"all" | "available" | "busy">("all");
  const [refreshing, setRefreshing] = useState(false);

  const fetchVolunteers = async (showSpinner = false) => {
    if (showSpinner) setRefreshing(true);
    try {
      const params = filter !== "all" ? `?available=${filter === "available"}` : "";
      const { data } = await axios.get(`/users/volunteers${params}`);
      setVolunteers(data.volunteers || []);
    } catch {
      // silently fail — show stale data
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    setLoading(true);
    fetchVolunteers();
    // Auto-refresh every 30 seconds
    const timer = setInterval(() => fetchVolunteers(), 30000);
    return () => clearInterval(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filter]);

  const available = volunteers.filter((v) => v.availability);
  const busy = volunteers.filter((v) => !v.availability);
  const displayed = filter === "all" ? volunteers : filter === "available" ? available : busy;

  return (
    <DashboardLayout>
      <div className="max-w-5xl mx-auto">
        {/* Header */}
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold font-outfit gradient-text mb-1">
              Volunteers
            </h1>
            <p className="text-white/50">
              All registered delivery volunteers and their current status.
            </p>
          </div>

          <button
            onClick={() => fetchVolunteers(true)}
            disabled={refreshing}
            className="btn-secondary flex items-center gap-2"
          >
            <RefreshCw size={15} className={refreshing ? "animate-spin" : ""} />
            Refresh
          </button>
        </div>

        {/* Summary chips */}
        <div className="flex items-center gap-3 mb-6 flex-wrap">
          <div className="glass px-4 py-2 rounded-full flex items-center gap-2 text-sm">
            <CircleDot size={14} className="text-green-400" />
            <span className="text-green-400 font-semibold">{available.length}</span>
            <span className="text-white/50">Available</span>
          </div>
          <div className="glass px-4 py-2 rounded-full flex items-center gap-2 text-sm">
            <Circle size={14} className="text-white/40" />
            <span className="font-semibold">{busy.length}</span>
            <span className="text-white/50">Busy / offline</span>
          </div>
        </div>

        {/* Filter tabs */}
        <div className="flex gap-2 mb-6">
          {(["all", "available", "busy"] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => setFilter(tab)}
              className={`px-4 py-2 rounded-xl text-sm font-medium transition-colors capitalize ${
                filter === tab
                  ? "gradient-brand text-white"
                  : "glass text-white/60 hover:text-white"
              }`}
            >
              {tab === "all" ? `All (${volunteers.length})` : tab === "available" ? `Available (${available.length})` : `Busy (${busy.length})`}
            </button>
          ))}
        </div>

        {/* List */}
        {loading ? (
          <div className="space-y-4">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="skeleton h-24 rounded-2xl" />
            ))}
          </div>
        ) : displayed.length === 0 ? (
          <div className="glass-strong rounded-3xl p-12 text-center">
            <Users size={48} className="text-white/20 mx-auto mb-4" />
            <p className="text-white/55 text-lg font-outfit">
              {filter === "available"
                ? "No volunteers are currently available."
                : filter === "busy"
                ? "No volunteers are currently busy."
                : "No volunteers registered yet."}
            </p>
            {filter === "available" && (
              <p className="text-white/35 text-sm mt-2">
                Volunteers must log in and toggle their availability to appear here.
              </p>
            )}
          </div>
        ) : (
          <div className="space-y-3">
            {displayed.map((volunteer) => {
              const VehicleIcon =
                volunteer.vehicleType && VEHICLE_ICONS[volunteer.vehicleType]
                  ? VEHICLE_ICONS[volunteer.vehicleType]
                  : Users;

              return (
                <div
                  key={volunteer._id}
                  className="glass-strong rounded-2xl p-5 flex items-center gap-4"
                >
                  {/* Avatar */}
                  <div className="w-12 h-12 rounded-2xl gradient-brand flex items-center justify-center text-white font-bold text-lg flex-shrink-0">
                    {volunteer.name[0].toUpperCase()}
                  </div>

                  {/* Info */}
                  <div className="flex-1 min-w-0">
                    <div className="font-semibold flex items-center gap-2">
                      {volunteer.name}
                      {/* Online/busy badge */}
                      <span
                        className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                          volunteer.availability
                            ? "bg-green-500/20 text-green-400"
                            : "bg-white/10 text-white/40"
                        }`}
                      >
                        {volunteer.availability ? "● Available" : "○ Busy / offline"}
                      </span>
                    </div>
                    <div className="text-sm text-white/50 mt-1 flex flex-wrap items-center gap-3">
                      {volunteer.vehicleType && (
                        <span className="flex items-center gap-1">
                          <VehicleIcon size={13} />
                          {VEHICLE_LABELS[volunteer.vehicleType] || volunteer.vehicleType}
                        </span>
                      )}
                      {volunteer.location?.city && (
                        <span>{volunteer.location.city}</span>
                      )}
                      <span className="text-purple-400">
                        {volunteer.totalDeliveries || 0} deliveries
                      </span>
                      <span className="text-yellow-400/80">
                        ⭐ {volunteer.impactScore || 0} pts
                      </span>
                    </div>
                  </div>

                  {/* Contact */}
                  {volunteer.phone && (
                    <a
                      href={`tel:${volunteer.phone}`}
                      className="flex-shrink-0 glass p-2 rounded-xl hover:bg-white/10 transition-colors text-white/50 hover:text-white"
                      title={`Call ${volunteer.name}`}
                    >
                      <Phone size={16} />
                    </a>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
