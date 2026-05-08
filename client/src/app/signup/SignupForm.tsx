"use client";

import { motion } from "framer-motion";
import {
  ArrowRight,
  Building2,
  Eye,
  EyeOff,
  Leaf,
  Lock,
  Mail,
  Phone,
  Truck,
  User,
} from "lucide-react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import toast from "react-hot-toast";

import axios from "@/lib/axios";
import { useAuthStore } from "@/store/authStore";

const ROLES = [
  {
    id: "donor",
    label: "Food Donor",
    desc: "Restaurant, hotel, or event organizer",
    Icon: Leaf,
    iconClassName: "text-green-400",
  },
  {
    id: "ngo",
    label: "NGO",
    desc: "Non-profit organization receiving food",
    Icon: Building2,
    iconClassName: "text-orange-400",
  },
  {
    id: "volunteer",
    label: "Volunteer",
    desc: "Help deliver food to those in need",
    Icon: Truck,
    iconClassName: "text-blue-400",
  },
];

const DASHBOARD_PATHS: Record<string, string> = {
  donor: "/dashboard/donor",
  ngo: "/dashboard/ngo",
  volunteer: "/dashboard/volunteer",
};

export default function SignupForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { setAuth } = useAuthStore();
  const initialRole = searchParams.get("role") || "";
  const [step, setStep] = useState(initialRole ? 2 : 1);
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    phone: "",
    orgName: "",
    role: initialRole,
  });

  const update = (key: string, value: string) => {
    setForm((previous) => ({ ...previous, [key]: value }));
  };

  const handleRoleSelect = (roleId: string) => {
    update("role", roleId);
    setStep(2);
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!form.role) {
      toast.error("Please select a role");
      return;
    }

    setLoading(true);

    try {
      const { data } = await axios.post("/auth/register", form);
      setAuth(data.user, data.token, data.refreshToken);
      toast.success("Welcome to Food Rescue Network!");
      router.push(DASHBOARD_PATHS[data.user.role] || "/");
    } catch (error: any) {
      toast.error(error?.response?.data?.error || "Registration failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex" style={{ background: "#0a0f1a" }}>
      <div className="hidden lg:flex lg:w-1/2 relative overflow-hidden items-center justify-center">
        <div
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(135deg, rgba(34,197,94,0.15) 0%, rgba(249,115,22,0.1) 100%)",
          }}
        />
        <div
          className="absolute top-1/4 left-1/4 w-64 h-64 rounded-full blur-3xl opacity-30"
          style={{ background: "radial-gradient(circle, #22c55e, transparent)" }}
        />
        <div
          className="absolute bottom-1/4 right-1/4 w-48 h-48 rounded-full blur-3xl opacity-20"
          style={{ background: "radial-gradient(circle, #f97316, transparent)" }}
        />
        <div className="relative z-10 p-12 max-w-md">
          <Link href="/" className="flex items-center gap-2 mb-12">
            <div className="w-10 h-10 rounded-xl gradient-brand flex items-center justify-center">
              <Leaf size={22} className="text-white" />
            </div>
            <span className="font-bold font-outfit text-xl gradient-text">
              Food Rescue Network
            </span>
          </Link>

          <motion.div
            animate={{ y: [0, -10, 0] }}
            transition={{ repeat: Infinity, duration: 4 }}
            className="mb-6 flex justify-start"
          >
            <div className="w-24 h-24 rounded-[1.75rem] gradient-brand flex items-center justify-center shadow-2xl shadow-green-500/20">
              <Leaf size={48} className="text-white" />
            </div>
          </motion.div>

          <h2 className="text-3xl font-bold font-outfit mb-4 gradient-text">
            Join the Movement
          </h2>
          <p className="text-white/60 mb-8 leading-relaxed">
            Over <strong className="text-green-400">125,000 meals</strong>{" "}
            rescued and counting. Be part of the solution.
          </p>

          <div className="space-y-3">
            {[
              "Real-time food tracking",
              "AI-powered NGO matching",
              "Instant notifications",
              "Impact analytics dashboard",
            ].map((feature) => (
              <div
                key={feature}
                className="flex items-center gap-3 text-sm text-white/70"
              >
                <div className="w-2 h-2 rounded-full bg-green-400 flex-shrink-0" />
                {feature}
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="w-full lg:w-1/2 flex items-center justify-center px-6 py-12">
        <div className="w-full max-w-md">
          <motion.div
            initial={{ opacity: 0, x: 30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5 }}
          >
            <div className="flex items-center gap-2 mb-8">
              {[1, 2].map((value) => (
                <div key={value} className="flex items-center gap-2">
                  <div
                    className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold transition-all duration-300 ${
                      step >= value
                        ? "gradient-brand text-white"
                        : "glass text-white/40"
                    }`}
                  >
                    {value}
                  </div>
                  {value < 2 && (
                    <div
                      className={`h-0.5 w-12 transition-all duration-500 ${
                        step > value ? "bg-green-500" : "bg-white/10"
                      }`}
                    />
                  )}
                </div>
              ))}
              <span className="text-white/40 text-xs ml-2">Step {step} of 2</span>
            </div>

            {step === 1 ? (
              <motion.div
                key="step1"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
              >
                <h1 className="text-3xl font-bold font-outfit mb-2">
                  Choose your role
                </h1>
                <p className="text-white/50 mb-8">
                  Select how you want to participate
                </p>
                <div className="space-y-3">
                  {ROLES.map((role) => {
                    const RoleIcon = role.Icon;

                    return (
                      <motion.button
                        key={role.id}
                        type="button"
                        suppressHydrationWarning
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        onClick={() => handleRoleSelect(role.id)}
                        className={`w-full flex items-center gap-4 p-4 rounded-xl border transition-all duration-200 text-left ${
                          form.role === role.id
                            ? "border-green-500/60 bg-green-500/10"
                            : "glass border-white/10 hover:border-white/20"
                        }`}
                      >
                        <div className="w-12 h-12 rounded-xl bg-white/5 flex items-center justify-center">
                          <RoleIcon size={24} className={role.iconClassName} />
                        </div>
                        <div>
                          <div className="font-semibold">{role.label}</div>
                          <div className="text-sm text-white/50">{role.desc}</div>
                        </div>
                        <ArrowRight size={18} className="ml-auto text-white/30" />
                      </motion.button>
                    );
                  })}
                </div>
                <p className="text-center text-white/40 text-sm mt-8">
                  Already have an account?{" "}
                  <Link
                    href="/login"
                    className="text-green-400 hover:text-green-300 font-medium"
                  >
                    Sign in
                  </Link>
                </p>
              </motion.div>
            ) : (
              <motion.div
                key="step2"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
              >
                <button
                  type="button"
                  suppressHydrationWarning
                  onClick={() => setStep(1)}
                  className="text-white/40 hover:text-white text-sm transition-colors mb-2"
                >
                  Back
                </button>
                <h1 className="text-3xl font-bold font-outfit mb-2">
                  Create Account
                </h1>
                <p className="text-white/50 mb-8">
                  Signing up as{" "}
                  <span className="text-green-400 font-medium capitalize">
                    {form.role}
                  </span>
                </p>

                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="relative">
                    <User
                      size={16}
                      className="absolute left-3 top-1/2 -translate-y-1/2 text-white/40"
                    />
                    <input
                      name="name"
                      autoComplete="name"
                      suppressHydrationWarning
                      className="input-field pl-9"
                      placeholder="Full name"
                      value={form.name}
                      onChange={(event) => update("name", event.target.value)}
                      required
                    />
                  </div>

                  {form.role === "ngo" && (
                    <div className="relative">
                      <Building2
                        size={16}
                        className="absolute left-3 top-1/2 -translate-y-1/2 text-white/40"
                      />
                      <input
                        name="organization"
                        autoComplete="organization"
                        suppressHydrationWarning
                        className="input-field pl-9"
                        placeholder="Organization name"
                        value={form.orgName}
                        onChange={(event) => update("orgName", event.target.value)}
                        required
                      />
                    </div>
                  )}

                  <div className="relative">
                    <Mail
                      size={16}
                      className="absolute left-3 top-1/2 -translate-y-1/2 text-white/40"
                    />
                    <input
                      type="email"
                      name="email"
                      autoComplete="email"
                      autoCapitalize="none"
                      autoCorrect="off"
                      inputMode="email"
                      suppressHydrationWarning
                      className="input-field pl-9"
                      placeholder="Email address"
                      value={form.email}
                      onChange={(event) => update("email", event.target.value)}
                      required
                    />
                  </div>

                  <div className="relative">
                    <Phone
                      size={16}
                      className="absolute left-3 top-1/2 -translate-y-1/2 text-white/40"
                    />
                    <input
                      name="tel"
                      autoComplete="tel"
                      inputMode="tel"
                      suppressHydrationWarning
                      className="input-field pl-9"
                      placeholder="Phone number"
                      value={form.phone}
                      onChange={(event) => update("phone", event.target.value)}
                    />
                  </div>

                  <div className="relative">
                    <Lock
                      size={16}
                      className="absolute left-3 top-1/2 -translate-y-1/2 text-white/40"
                    />
                    <input
                      type={showPassword ? "text" : "password"}
                      name="password"
                      autoComplete={showPassword ? "off" : "new-password"}
                      suppressHydrationWarning
                      className="input-field pl-9 pr-10"
                      placeholder="Password (min. 6 characters)"
                      value={form.password}
                      onChange={(event) => update("password", event.target.value)}
                      required
                      minLength={6}
                    />
                    <button
                      type="button"
                      suppressHydrationWarning
                      onClick={() => setShowPassword((current) => !current)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-white/40 hover:text-white/80"
                    >
                      {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </div>

                  <motion.button
                    type="submit"
                    disabled={loading}
                    suppressHydrationWarning
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    className="btn-primary w-full py-3 justify-center mt-2"
                  >
                    {loading ? (
                      <span className="flex items-center gap-2">
                        <motion.div
                          animate={{ rotate: 360 }}
                          transition={{
                            repeat: Infinity,
                            duration: 0.8,
                            ease: "linear",
                          }}
                          className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full"
                        />
                        Creating account...
                      </span>
                    ) : (
                      <>
                        Create Account <ArrowRight size={18} />
                      </>
                    )}
                  </motion.button>
                </form>

                <p className="text-center text-white/40 text-xs mt-6">
                  By signing up, you agree to our Terms of Service and Privacy
                  Policy
                </p>
              </motion.div>
            )}
          </motion.div>
        </div>
      </div>
    </div>
  );
}
