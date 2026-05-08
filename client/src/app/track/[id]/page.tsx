"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { Clock3, MapPin, Phone, Truck } from "lucide-react";
import axios from "@/lib/axios";
import DashboardLayout from "@/components/layout/DashboardLayout";
import StatusBadge from "@/components/ui/StatusBadge";
import type { DeliveryInfo, Donation, TrackResponse } from "@/types/donations";

function formatLabel(value: string) {
  return value
    .split("_")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

function formatDate(value?: string) {
  return value ? new Date(value).toLocaleString() : "Not available";
}

export default function TrackingPage() {
  const params = useParams<{ id: string }>();
  const [donation, setDonation] = useState<Donation | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    axios
      .get<TrackResponse>(`/track/${params.id}`)
      .then(({ data }) => {
        if (active) {
          setDonation(data.donation);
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
  }, [params.id]);

  const delivery = useMemo<DeliveryInfo | null>(() => {
    if (!donation?.delivery || typeof donation.delivery === "string") {
      return null;
    }

    return donation.delivery;
  }, [donation]);

  return (
    <DashboardLayout>
      <div className="max-w-5xl mx-auto">
        <div className="mb-8">
          <Link href={donation ? `/donations/${donation._id}` : "/donations/my"} className="text-sm text-white/45 hover:text-white/70">
            Back to donation
          </Link>
        </div>

        {loading ? (
          <div className="space-y-4">
            <div className="skeleton h-32 rounded-3xl" />
            <div className="skeleton h-56 rounded-3xl" />
          </div>
        ) : !donation ? (
          <div className="glass-strong rounded-3xl p-8 text-center text-white/55">
            Tracking information is not available for this donation.
          </div>
        ) : (
          <div className="space-y-6">
            <section className="glass-strong rounded-3xl p-6">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h1 className="text-3xl font-bold font-outfit mb-2">{donation.title}</h1>
                  <p className="text-white/50">
                    Donation status: <span className="text-white">{formatLabel(donation.status)}</span>
                  </p>
                </div>
                <StatusBadge status={donation.status} pulse />
              </div>
            </section>

            {!delivery ? (
              <section className="glass-strong rounded-3xl p-8 text-center">
                <div className="w-14 h-14 rounded-2xl mx-auto mb-4 bg-white/5 flex items-center justify-center">
                  <Truck size={26} className="text-white/50" />
                </div>
                <h2 className="text-2xl font-bold font-outfit mb-2">No delivery is assigned yet</h2>
                <p className="text-white/55">
                  Tracking will appear here once an NGO or volunteer has accepted this donation.
                </p>
              </section>
            ) : (
              <div className="grid lg:grid-cols-[0.85fr_1.15fr] gap-6">
                <aside className="space-y-6">
                  <section className="glass-strong rounded-3xl p-6">
                    <h2 className="font-bold font-outfit text-xl mb-4">Delivery Snapshot</h2>
                    <div className="space-y-4 text-sm">
                      <div className="glass rounded-2xl p-4">
                        <div className="text-white/45 mb-1">Delivery status</div>
                        <div className="font-medium">{formatLabel(delivery.status)}</div>
                      </div>

                      <div className="glass rounded-2xl p-4">
                        <div className="text-white/45 mb-1">Estimated arrival</div>
                        <div className="font-medium flex items-center gap-2">
                          <Clock3 size={14} className="text-orange-400" />
                          {formatDate(delivery.estimatedArrival)}
                        </div>
                      </div>

                      <div className="glass rounded-2xl p-4">
                        <div className="text-white/45 mb-1">Distance</div>
                        <div className="font-medium">{delivery.distance ? `${delivery.distance} km` : "Unknown"}</div>
                      </div>
                    </div>
                  </section>

                  {donation.assignedNGO ? (
                    <section className="glass-strong rounded-3xl p-6">
                      <h2 className="font-bold font-outfit text-xl mb-4">Receiving NGO</h2>
                      <div className="space-y-2 text-sm">
                        <div className="font-medium">{donation.assignedNGO.orgName || donation.assignedNGO.name}</div>
                        {donation.assignedNGO.phone ? (
                          <div className="flex items-center gap-2 text-white/60">
                            <Phone size={14} /> {donation.assignedNGO.phone}
                          </div>
                        ) : null}
                      </div>
                    </section>
                  ) : null}

                  {donation.assignedVolunteer ? (
                    <section className="glass-strong rounded-3xl p-6">
                      <h2 className="font-bold font-outfit text-xl mb-4">Volunteer</h2>
                      <div className="space-y-2 text-sm">
                        <div className="font-medium">{donation.assignedVolunteer.name}</div>
                        {donation.assignedVolunteer.vehicleType ? (
                          <div className="text-white/60">{donation.assignedVolunteer.vehicleType}</div>
                        ) : null}
                        {donation.assignedVolunteer.phone ? (
                          <div className="flex items-center gap-2 text-white/60">
                            <Phone size={14} /> {donation.assignedVolunteer.phone}
                          </div>
                        ) : null}
                      </div>
                    </section>
                  ) : null}
                </aside>

                <section className="glass-strong rounded-3xl p-6">
                  <h2 className="font-bold font-outfit text-xl mb-5">Timeline</h2>
                  {delivery.timeline && delivery.timeline.length > 0 ? (
                    <div className="space-y-5">
                      {delivery.timeline.map((entry, index) => (
                        <div key={`${entry.status}-${entry.timestamp}-${index}`} className="flex gap-4">
                          <div className="flex flex-col items-center">
                            <div className="w-3 h-3 rounded-full bg-green-400 mt-1" />
                            {index < delivery.timeline!.length - 1 ? (
                              <div className="w-px flex-1 bg-white/10 mt-2" />
                            ) : null}
                          </div>
                          <div className="pb-2">
                            <div className="font-medium">{formatLabel(entry.status)}</div>
                            <div className="text-sm text-white/45 mt-1">{formatDate(entry.timestamp)}</div>
                            {entry.note ? <p className="text-sm text-white/60 mt-2">{entry.note}</p> : null}
                            {entry.location?.lat !== undefined && entry.location?.lng !== undefined ? (
                              <div className="text-xs text-white/40 mt-2 flex items-center gap-1">
                                <MapPin size={12} />
                                {entry.location.lat}, {entry.location.lng}
                              </div>
                            ) : null}
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-white/55">No timeline updates have been recorded yet.</p>
                  )}
                </section>
              </div>
            )}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
