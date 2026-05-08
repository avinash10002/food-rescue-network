"use client";

import { useEffect, useState } from "react";
import { Mail, MapPin, Phone, UserCircle2 } from "lucide-react";
import axios from "@/lib/axios";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { useAuthStore } from "@/store/authStore";

interface ProfileUser {
  _id: string;
  name: string;
  email: string;
  role: string;
  phone?: string;
  bio?: string;
  orgName?: string;
  vehicleType?: string;
  impactScore?: number;
  totalDonations?: number;
  totalDeliveries?: number;
  badges?: Array<{ name: string; icon: string; earnedAt?: string }>;
  location?: {
    address?: string;
    city?: string;
    state?: string;
  };
}

interface ProfileResponse {
  success: boolean;
  user: ProfileUser;
}

export default function ProfilePage() {
  const { user } = useAuthStore();
  const [profile, setProfile] = useState<ProfileUser | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user?._id) {
      return;
    }

    let active = true;

    axios
      .get<ProfileResponse>(`/users/${user._id}/profile`)
      .then(({ data }) => {
        if (active) {
          setProfile(data.user);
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
  }, [user?._id]);

  return (
    <DashboardLayout>
      <div className="max-w-5xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold font-outfit gradient-text mb-1">Profile</h1>
          <p className="text-white/50">Your identity, contact details, and impact summary.</p>
        </div>

        {loading ? (
          <div className="space-y-4">
            <div className="skeleton h-40 rounded-3xl" />
            <div className="skeleton h-56 rounded-3xl" />
          </div>
        ) : !profile ? (
          <div className="glass-strong rounded-3xl p-8 text-center text-white/55">
            Profile data could not be loaded.
          </div>
        ) : (
          <div className="grid lg:grid-cols-[0.9fr_1.1fr] gap-6">
            <section className="glass-strong rounded-3xl p-6">
              <div className="w-18 h-18 rounded-3xl gradient-brand flex items-center justify-center mb-4">
                <UserCircle2 size={36} className="text-white" />
              </div>
              <h2 className="text-2xl font-bold font-outfit mb-1">{profile.name}</h2>
              <p className="text-white/45 capitalize mb-5">{profile.role}</p>

              <div className="space-y-3 text-sm">
                <div className="flex items-center gap-3 text-white/60">
                  <Mail size={14} /> {profile.email}
                </div>
                {profile.phone ? (
                  <div className="flex items-center gap-3 text-white/60">
                    <Phone size={14} /> {profile.phone}
                  </div>
                ) : null}
                {profile.location?.address || profile.location?.city || profile.location?.state ? (
                  <div className="flex items-start gap-3 text-white/60">
                    <MapPin size={14} className="mt-0.5" />
                    <span>
                      {[profile.location.address, profile.location.city, profile.location.state]
                        .filter(Boolean)
                        .join(", ")}
                    </span>
                  </div>
                ) : null}
              </div>
            </section>

            <section className="glass-strong rounded-3xl p-6">
              <div className="grid md:grid-cols-3 gap-4 mb-6">
                <div className="glass rounded-2xl p-4">
                  <div className="text-sm text-white/45 mb-1">Impact Score</div>
                  <div className="text-3xl font-bold font-outfit text-blue-400">{profile.impactScore || 0}</div>
                </div>
                <div className="glass rounded-2xl p-4">
                  <div className="text-sm text-white/45 mb-1">Donations</div>
                  <div className="text-3xl font-bold font-outfit text-green-400">{profile.totalDonations || 0}</div>
                </div>
                <div className="glass rounded-2xl p-4">
                  <div className="text-sm text-white/45 mb-1">Deliveries</div>
                  <div className="text-3xl font-bold font-outfit text-orange-400">{profile.totalDeliveries || 0}</div>
                </div>
              </div>

              <div className="space-y-4">
                {profile.orgName ? (
                  <div className="glass rounded-2xl p-4">
                    <div className="text-sm text-white/45 mb-1">Organization</div>
                    <div className="font-medium">{profile.orgName}</div>
                  </div>
                ) : null}

                {profile.vehicleType ? (
                  <div className="glass rounded-2xl p-4">
                    <div className="text-sm text-white/45 mb-1">Vehicle</div>
                    <div className="font-medium capitalize">{profile.vehicleType}</div>
                  </div>
                ) : null}

                {profile.bio ? (
                  <div className="glass rounded-2xl p-4">
                    <div className="text-sm text-white/45 mb-1">Bio</div>
                    <p className="text-white/60">{profile.bio}</p>
                  </div>
                ) : null}

                <div className="glass rounded-2xl p-4">
                  <div className="text-sm text-white/45 mb-2">Badges</div>
                  {profile.badges && profile.badges.length > 0 ? (
                    <div className="flex flex-wrap gap-2">
                      {profile.badges.map((badge) => (
                        <span key={badge.name} className="px-3 py-2 rounded-xl bg-white/5 text-sm">
                          {badge.icon} {badge.name}
                        </span>
                      ))}
                    </div>
                  ) : (
                    <p className="text-white/55">No badges earned yet.</p>
                  )}
                </div>
              </div>
            </section>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
