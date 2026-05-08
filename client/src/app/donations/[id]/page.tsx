"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { Clock3, MapPin, Phone, Truck } from "lucide-react";
import toast from "react-hot-toast";

import axios from "@/lib/axios";
import DashboardLayout from "@/components/layout/DashboardLayout";
import CountdownTimer from "@/components/ui/CountdownTimer";
import StatusBadge from "@/components/ui/StatusBadge";
import { useAuthStore } from "@/store/authStore";
import type { Donation, DonationResponse } from "@/types/donations";

function formatDate(value: string) {
  return new Date(value).toLocaleString();
}

function formatFoodType(value: Donation["foodType"]) {
  return value
    .split("-")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

export default function DonationDetailPage() {
  const params = useParams<{ id: string }>();
  const { user } = useAuthStore();
  const [donation, setDonation] = useState<Donation | null>(null);
  const [loading, setLoading] = useState(true);
  const [reserving, setReserving] = useState(false);

  useEffect(() => {
    let active = true;

    axios
      .get<DonationResponse>(`/donations/${params.id}`)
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

  const handleReserveForNgo = async () => {
    if (!donation) {
      return;
    }

    setReserving(true);
    try {
      const { data } = await axios.post("/match/assign", { donationId: donation._id });
      setDonation(data.donation);
      toast.success("Donation reserved for your NGO. The nearest volunteer has been notified.");
    } catch (error: any) {
      toast.error(error?.response?.data?.error || "Unable to reserve this donation.");
    } finally {
      setReserving(false);
    }
  };

  return (
    <DashboardLayout>
      <div className="max-w-6xl mx-auto">
        <div className="mb-8">
          <Link href="/donations" className="text-sm text-white/45 hover:text-white/70">
            Back to donations
          </Link>
        </div>

        {loading ? (
          <div className="space-y-4">
            <div className="skeleton h-56 rounded-3xl" />
            <div className="skeleton h-32 rounded-3xl" />
          </div>
        ) : !donation ? (
          <div className="glass-strong rounded-3xl p-8 text-center text-white/55">
            Donation not found.
          </div>
        ) : (
          <div className="grid lg:grid-cols-[1.2fr_0.8fr] gap-6">
            <section className="glass-strong rounded-3xl p-6">
              <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                <div>
                  <h1 className="text-3xl font-bold font-outfit mb-2">{donation.title}</h1>
                  <div className="flex flex-wrap items-center gap-3 text-sm text-white/45">
                    <span>{formatFoodType(donation.foodType)}</span>
                    <span>
                      {donation.quantity} {donation.quantityUnit}
                    </span>
                    <span>{donation.views || 0} views</span>
                  </div>
                </div>
                <StatusBadge status={donation.delivery && typeof donation.delivery !== "string" ? donation.delivery.status : donation.status} pulse={donation.status === "available"} />
              </div>

              {donation.images?.length ? (
                <div className="grid md:grid-cols-2 gap-4 mb-6">
                  {donation.images.map((image, index) => (
                    <img
                      key={`${image}-${index}`}
                      src={image}
                      alt={donation.title}
                      className="w-full h-56 rounded-2xl object-cover"
                    />
                  ))}
                </div>
              ) : null}

              {donation.description ? (
                <div className="mb-6">
                  <h2 className="font-semibold mb-2">Description</h2>
                  <p className="text-white/60 leading-relaxed">{donation.description}</p>
                </div>
              ) : null}

              <div className="grid md:grid-cols-2 gap-4">
                <div className="glass rounded-2xl p-4">
                  <h3 className="font-semibold mb-2 flex items-center gap-2">
                    <Clock3 size={16} className="text-orange-400" /> Timing
                  </h3>
                  <div className="space-y-2 text-sm text-white/60">
                    <p>Cooked: {formatDate(donation.cookedAt)}</p>
                    <p>Expires: {formatDate(donation.expiresAt)}</p>
                  </div>
                </div>

                <div className="glass rounded-2xl p-4">
                  <h3 className="font-semibold mb-2 flex items-center gap-2">
                    <MapPin size={16} className="text-blue-400" /> Pickup
                  </h3>
                  <div className="space-y-2 text-sm text-white/60">
                    <p>{donation.pickupLocation.address}</p>
                    <p>
                      {[donation.pickupLocation.city, donation.pickupLocation.state]
                        .filter(Boolean)
                        .join(", ")}
                    </p>
                    {donation.pickupLocation.landmark ? (
                      <p>Landmark: {donation.pickupLocation.landmark}</p>
                    ) : null}
                  </div>
                </div>
              </div>
            </section>

            <aside className="space-y-6">
              <section className="glass-strong rounded-3xl p-6">
                <h2 className="font-bold font-outfit text-xl mb-4">Status and Contacts</h2>

                {donation.status === "available" ? (
                  <div className="mb-5">
                    <CountdownTimer expiresAt={donation.expiresAt} />
                  </div>
                ) : null}

                <div className="space-y-4 text-sm">
                  <div className="glass rounded-2xl p-4">
                    <div className="text-white/45 mb-1">Contact Person</div>
                    <div className="font-medium">{donation.contactName || "Not provided"}</div>
                    {donation.contactPhone ? (
                      <div className="flex items-center gap-2 text-white/60 mt-2">
                        <Phone size={14} /> {donation.contactPhone}
                      </div>
                    ) : null}
                  </div>

                  {donation.assignedNGO ? (
                    <div className="glass rounded-2xl p-4">
                      <div className="text-white/45 mb-1">Assigned NGO</div>
                      <div className="font-medium">
                        {donation.assignedNGO.orgName || donation.assignedNGO.name}
                      </div>
                    </div>
                  ) : null}

                  {donation.assignedVolunteer ? (
                    <div className="glass rounded-2xl p-4">
                      <div className="text-white/45 mb-1">Assigned Volunteer</div>
                      <div className="font-medium">{donation.assignedVolunteer.name}</div>
                      {donation.assignedVolunteer.phone ? (
                        <div className="flex items-center gap-2 text-white/60 mt-2">
                          <Phone size={14} /> {donation.assignedVolunteer.phone}
                        </div>
                      ) : null}
                    </div>
                  ) : null}

                  {donation.specialInstructions ? (
                    <div className="glass rounded-2xl p-4">
                      <div className="text-white/45 mb-1">Instructions</div>
                      <p className="text-white/60">{donation.specialInstructions}</p>
                    </div>
                  ) : null}
                </div>

                {user?.role === "ngo" && donation.status === "available" ? (
                  <button
                    type="button"
                    onClick={handleReserveForNgo}
                    disabled={reserving}
                    className="btn-primary w-full justify-center mt-5"
                  >
                    {reserving ? "Assigning nearest volunteer..." : "Reserve For My NGO"}
                  </button>
                ) : null}

                {donation.delivery ? (
                  <Link href={`/track/${donation._id}`} className="btn-secondary w-full justify-center mt-3">
                    <Truck size={16} /> Open tracking
                  </Link>
                ) : null}
              </section>
            </aside>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
