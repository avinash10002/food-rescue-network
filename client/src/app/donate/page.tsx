"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Clock3, MapPin, Package, Upload } from "lucide-react";
import toast from "react-hot-toast";
import axios from "@/lib/axios";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { useAuthStore } from "@/store/authStore";
import type { DonationResponse, FoodType, QuantityUnit } from "@/types/donations";

const foodTypes: Array<{ value: FoodType; label: string }> = [
  { value: "veg", label: "Vegetarian" },
  { value: "non-veg", label: "Non-Vegetarian" },
  { value: "both", label: "Mixed" },
  { value: "packaged", label: "Packaged" },
  { value: "beverages", label: "Beverages" },
  { value: "desserts", label: "Desserts" },
  { value: "raw-ingredients", label: "Raw Ingredients" },
];

const quantityUnits: QuantityUnit[] = ["servings", "kg", "litres", "boxes", "packets"];

interface DonationFormState {
  title: string;
  description: string;
  foodType: FoodType;
  quantity: string;
  quantityUnit: QuantityUnit;
  cookedAt: string;
  expiresAt: string;
  pickupAddress: string;
  city: string;
  state: string;
  landmark: string;
  lat: string;
  lng: string;
  contactName: string;
  contactPhone: string;
  specialInstructions: string;
}

const initialFormState: DonationFormState = {
  title: "",
  description: "",
  foodType: "veg",
  quantity: "",
  quantityUnit: "servings",
  cookedAt: "",
  expiresAt: "",
  pickupAddress: "",
  city: "",
  state: "",
  landmark: "",
  lat: "",
  lng: "",
  contactName: "",
  contactPhone: "",
  specialInstructions: "",
};

export default function DonatePage() {
  const router = useRouter();
  const { user } = useAuthStore();
  const [form, setForm] = useState<DonationFormState>(initialFormState);
  const [images, setImages] = useState<File[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!user) {
      return;
    }

    setForm((current) => ({
      ...current,
      contactName: current.contactName || user.name || "",
      contactPhone: current.contactPhone || user.phone || "",
    }));
  }, [user]);

  const updateField = <K extends keyof DonationFormState>(key: K, value: DonationFormState[K]) => {
    setForm((current) => ({ ...current, [key]: value }));
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!user || !["donor", "admin"].includes(user.role)) {
      toast.error("Only donors can create a donation.");
      return;
    }

    if (new Date(form.expiresAt).getTime() <= new Date(form.cookedAt).getTime()) {
      toast.error("Expiry time must be after the cooked time.");
      return;
    }

    setLoading(true);

    try {
      const payload = new FormData();

      (Object.entries(form) as Array<[keyof DonationFormState, string]>).forEach(([key, value]) => {
        if (value.trim()) {
          payload.append(key, value);
        }
      });

      images.forEach((file) => payload.append("images", file));

      const { data } = await axios.post<DonationResponse>("/donations", payload, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });

      toast.success("Donation created successfully.");
      router.push(`/donations/${data.donation._id}`);
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Unable to create donation.";
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  if (user && !["donor", "admin"].includes(user.role)) {
    return (
      <DashboardLayout>
        <div className="max-w-3xl mx-auto glass-strong rounded-3xl p-8 text-center">
          <h1 className="text-3xl font-bold font-outfit mb-3">This page is for donors</h1>
          <p className="text-white/50 mb-6">
            Your current role does not have permission to create donations.
          </p>
          <Link href="/dashboard/donor" className="btn-secondary">
            Back to dashboard
          </Link>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="max-w-5xl mx-auto">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-bold font-outfit gradient-text mb-1">Post a Donation</h1>
            <p className="text-white/50">
              Share food details so nearby NGOs and volunteers can respond quickly.
            </p>
          </div>
          <Link href="/donations/my" className="btn-secondary">
            View my donations
          </Link>
        </div>

        <form onSubmit={handleSubmit} className="grid lg:grid-cols-[1.3fr_0.7fr] gap-6">
          <div className="space-y-6">
            <section className="glass-strong rounded-3xl p-6">
              <h2 className="font-bold font-outfit text-xl mb-4 flex items-center gap-2">
                <Package size={18} className="text-green-400" /> Food Details
              </h2>

              <div className="grid md:grid-cols-2 gap-4">
                <label className="md:col-span-2">
                  <span className="text-sm text-white/60 block mb-2">Title</span>
                  <input
                    className="input-field"
                    value={form.title}
                    onChange={(event) => updateField("title", event.target.value)}
                    placeholder="Example: Fresh lunch trays from event"
                    required
                  />
                </label>

                <label className="md:col-span-2">
                  <span className="text-sm text-white/60 block mb-2">Description</span>
                  <textarea
                    className="input-field min-h-28 resize-y"
                    value={form.description}
                    onChange={(event) => updateField("description", event.target.value)}
                    placeholder="What food is available, packing details, allergens, and handling notes"
                  />
                </label>

                <label>
                  <span className="text-sm text-white/60 block mb-2">Food Type</span>
                  <select
                    className="input-field"
                    value={form.foodType}
                    onChange={(event) => updateField("foodType", event.target.value as FoodType)}
                  >
                    {foodTypes.map((option) => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                </label>

                <div className="grid grid-cols-[1fr_auto] gap-3">
                  <label>
                    <span className="text-sm text-white/60 block mb-2">Quantity</span>
                    <input
                      type="number"
                      min="1"
                      step="0.1"
                      className="input-field"
                      value={form.quantity}
                      onChange={(event) => updateField("quantity", event.target.value)}
                      required
                    />
                  </label>

                  <label>
                    <span className="text-sm text-white/60 block mb-2">Unit</span>
                    <select
                      className="input-field"
                      value={form.quantityUnit}
                      onChange={(event) => updateField("quantityUnit", event.target.value as QuantityUnit)}
                    >
                      {quantityUnits.map((unit) => (
                        <option key={unit} value={unit}>
                          {unit}
                        </option>
                      ))}
                    </select>
                  </label>
                </div>

                <label className="md:col-span-2">
                  <span className="text-sm text-white/60 block mb-2">Upload Images</span>
                  <label className="glass rounded-2xl p-4 flex items-center justify-between gap-4 cursor-pointer hover:bg-white/8 transition-colors">
                    <div className="flex items-center gap-3">
                      <div className="w-11 h-11 rounded-2xl bg-green-500/10 flex items-center justify-center">
                        <Upload size={18} className="text-green-400" />
                      </div>
                      <div>
                        <div className="font-medium">Attach up to 5 images</div>
                        <div className="text-sm text-white/40">
                          {images.length === 0 ? "No images selected" : `${images.length} file(s) selected`}
                        </div>
                      </div>
                    </div>
                    <input
                      type="file"
                      accept="image/*"
                      multiple
                      className="hidden"
                      onChange={(event) => setImages(Array.from(event.target.files || []).slice(0, 5))}
                    />
                    <span className="btn-secondary">Choose files</span>
                  </label>
                </label>
              </div>
            </section>

            <section className="glass-strong rounded-3xl p-6">
              <h2 className="font-bold font-outfit text-xl mb-4 flex items-center gap-2">
                <Clock3 size={18} className="text-orange-400" /> Timing
              </h2>

              <div className="grid md:grid-cols-2 gap-4">
                <label>
                  <span className="text-sm text-white/60 block mb-2">Cooked At</span>
                  <input
                    type="datetime-local"
                    className="input-field"
                    value={form.cookedAt}
                    onChange={(event) => updateField("cookedAt", event.target.value)}
                    required
                  />
                </label>

                <label>
                  <span className="text-sm text-white/60 block mb-2">Expires At</span>
                  <input
                    type="datetime-local"
                    className="input-field"
                    value={form.expiresAt}
                    onChange={(event) => updateField("expiresAt", event.target.value)}
                    required
                  />
                </label>
              </div>
            </section>

            <section className="glass-strong rounded-3xl p-6">
              <h2 className="font-bold font-outfit text-xl mb-4 flex items-center gap-2">
                <MapPin size={18} className="text-blue-400" /> Pickup and Contact
              </h2>

              <div className="grid md:grid-cols-2 gap-4">
                <label className="md:col-span-2">
                  <span className="text-sm text-white/60 block mb-2">Pickup Address</span>
                  <input
                    className="input-field"
                    value={form.pickupAddress}
                    onChange={(event) => updateField("pickupAddress", event.target.value)}
                    placeholder="Street address"
                    required
                  />
                </label>

                <label>
                  <span className="text-sm text-white/60 block mb-2">City</span>
                  <input
                    className="input-field"
                    value={form.city}
                    onChange={(event) => updateField("city", event.target.value)}
                    required
                  />
                </label>

                <label>
                  <span className="text-sm text-white/60 block mb-2">State</span>
                  <input
                    className="input-field"
                    value={form.state}
                    onChange={(event) => updateField("state", event.target.value)}
                    required
                  />
                </label>

                <label className="md:col-span-2">
                  <span className="text-sm text-white/60 block mb-2">Landmark</span>
                  <input
                    className="input-field"
                    value={form.landmark}
                    onChange={(event) => updateField("landmark", event.target.value)}
                    placeholder="Optional nearby landmark"
                  />
                </label>

                <label>
                  <span className="text-sm text-white/60 block mb-2">Latitude</span>
                  <input
                    type="number"
                    step="any"
                    className="input-field"
                    value={form.lat}
                    onChange={(event) => updateField("lat", event.target.value)}
                    placeholder="12.9716"
                    required
                  />
                </label>

                <label>
                  <span className="text-sm text-white/60 block mb-2">Longitude</span>
                  <input
                    type="number"
                    step="any"
                    className="input-field"
                    value={form.lng}
                    onChange={(event) => updateField("lng", event.target.value)}
                    placeholder="77.5946"
                    required
                  />
                </label>

                <label>
                  <span className="text-sm text-white/60 block mb-2">Contact Name</span>
                  <input
                    className="input-field"
                    value={form.contactName}
                    onChange={(event) => updateField("contactName", event.target.value)}
                    required
                  />
                </label>

                <label>
                  <span className="text-sm text-white/60 block mb-2">Contact Phone</span>
                  <input
                    className="input-field"
                    value={form.contactPhone}
                    onChange={(event) => updateField("contactPhone", event.target.value)}
                    required
                  />
                </label>

                <label className="md:col-span-2">
                  <span className="text-sm text-white/60 block mb-2">Special Instructions</span>
                  <textarea
                    className="input-field min-h-24 resize-y"
                    value={form.specialInstructions}
                    onChange={(event) => updateField("specialInstructions", event.target.value)}
                    placeholder="Building access, preferred pickup contact, parking details, or handling instructions"
                  />
                </label>
              </div>
            </section>
          </div>

          <div className="space-y-6">
            <section className="glass-strong rounded-3xl p-6">
              <h2 className="font-bold font-outfit text-xl mb-4">Before you publish</h2>
              <div className="space-y-3 text-sm text-white/55">
                <p>Check that the expiry time is realistic and that the pickup contact is reachable.</p>
                <p>Latitude and longitude are required so nearby NGOs can be matched accurately.</p>
                <p>Use special instructions for gate access, parking, or packaging notes.</p>
              </div>
            </section>

            <motion.button
              type="submit"
              whileHover={{ scale: 1.01 }}
              whileTap={{ scale: 0.99 }}
              disabled={loading}
              className="btn-primary w-full justify-center py-4"
            >
              {loading ? "Publishing donation..." : <>Publish Donation <ArrowRight size={18} /></>}
            </motion.button>

            <Link href="/dashboard/donor" className="btn-secondary w-full justify-center">
              Back to dashboard
            </Link>
          </div>
        </form>
      </div>
    </DashboardLayout>
  );
}
