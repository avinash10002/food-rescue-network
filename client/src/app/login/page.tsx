"use client";

import { motion } from "framer-motion";
import {
  ArrowRight,
  Eye,
  EyeOff,
  Leaf,
  Lock,
  Mail,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import toast from "react-hot-toast";

import axios from "@/lib/axios";
import { useAuthStore } from "@/store/authStore";

const DASH: Record<string, string> = {
  donor: "/dashboard/donor",
  ngo: "/dashboard/ngo",
  volunteer: "/dashboard/volunteer",
  admin: "/dashboard/admin",
};

const IMPACT_STATS = [
  { number: "125K+", label: "Meals Rescued" },
  { number: "480+", label: "Active NGOs" },
  { number: "62", label: "Cities" },
  { number: "52K", label: "kg CO2 Saved" },
];

const DEMO_ACCOUNTS = [
  { role: "Donor", email: "donor@demo.com", password: "demo123" },
  { role: "NGO", email: "ngo@demo.com", password: "demo123" },
  { role: "Volunteer", email: "volunteer@demo.com", password: "demo123" },
  { role: "Admin", email: "admin@demo.com", password: "demo123" },
];

export default function LoginPage() {
  const router = useRouter();
  const { setAuth } = useAuthStore();
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [form, setForm] = useState({ email: "", password: "" });

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setLoading(true);

    try {
      const { data } = await axios.post("/auth/login", form);
      setAuth(data.user, data.token, data.refreshToken);
      toast.success(`Welcome back, ${data.user.name.split(" ")[0]}!`);
      router.push(DASH[data.user.role as keyof typeof DASH] || "/");
    } catch (error: any) {
      toast.error(error?.response?.data?.error || "Login failed");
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
              "linear-gradient(135deg, rgba(34,197,94,0.1) 0%, rgba(249,115,22,0.08) 100%)",
          }}
        />
        <div
          className="absolute top-1/3 left-1/3 w-72 h-72 rounded-full blur-3xl opacity-25"
          style={{ background: "radial-gradient(circle, #22c55e, transparent)" }}
        />
        <div className="relative z-10 p-12 max-w-md">
          <Link href="/" className="flex items-center gap-2 mb-16">
            <div className="w-10 h-10 rounded-xl gradient-brand flex items-center justify-center">
              <Leaf size={22} className="text-white" />
            </div>
            <span className="font-bold font-outfit text-xl gradient-text">
              Food Rescue Network
            </span>
          </Link>

          <motion.div
            animate={{ scale: [1, 1.05, 1], rotate: [0, 3, -3, 0] }}
            transition={{ repeat: Infinity, duration: 5 }}
            className="flex justify-center mb-6"
          >
            <div className="w-28 h-28 rounded-[2rem] gradient-brand flex items-center justify-center shadow-2xl shadow-green-500/20">
              <Leaf size={56} className="text-white" />
            </div>
          </motion.div>

          <h2 className="text-3xl font-bold font-outfit mb-3 gradient-text text-center">
            Good to see you back
          </h2>
          <p className="text-white/50 text-center">
            Your impact continues. Let&apos;s rescue more food today.
          </p>

          <div className="grid grid-cols-2 gap-4 mt-10">
            {IMPACT_STATS.map((stat) => (
              <div key={stat.label} className="glass p-4 rounded-xl text-center">
                <div className="text-xl font-bold gradient-text">{stat.number}</div>
                <div className="text-xs text-white/40">{stat.label}</div>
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
            <div className="lg:hidden flex justify-center mb-8">
              <Link href="/" className="flex items-center gap-2">
                <div className="w-10 h-10 rounded-xl gradient-brand flex items-center justify-center">
                  <Leaf size={22} className="text-white" />
                </div>
                <span className="font-bold font-outfit text-xl gradient-text">
                  Food Rescue Network
                </span>
              </Link>
            </div>

            <h1 className="text-3xl font-bold font-outfit mb-2">Welcome back</h1>
            <p className="text-white/50 mb-8">
              Sign in to continue your impact journey
            </p>

            <form onSubmit={handleSubmit} className="space-y-4">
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
                  onChange={(event) =>
                    setForm({ ...form, email: event.target.value })
                  }
                  required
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
                  autoComplete={showPassword ? "off" : "current-password"}
                  suppressHydrationWarning
                  className="input-field pl-9 pr-10"
                  placeholder="Password"
                  value={form.password}
                  onChange={(event) =>
                    setForm({ ...form, password: event.target.value })
                  }
                  required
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

              <div className="flex justify-end">
                <Link
                  href="/forgot-password"
                  className="text-sm text-green-400 hover:text-green-300"
                >
                  Forgot password?
                </Link>
              </div>

              <motion.button
                type="submit"
                disabled={loading}
                suppressHydrationWarning
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                className="btn-primary w-full py-3 justify-center"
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
                    Signing in...
                  </span>
                ) : (
                  <>
                    Sign In <ArrowRight size={18} />
                  </>
                )}
              </motion.button>
            </form>

            <div className="mt-6 p-4 glass rounded-xl">
              <p className="text-xs text-white/40 mb-3 text-center">
                Demo accounts (click to autofill)
              </p>
              <div className="grid grid-cols-2 gap-2">
                {DEMO_ACCOUNTS.map((account) => (
                  <button
                    key={account.role}
                    type="button"
                    suppressHydrationWarning
                    onClick={() =>
                      setForm({
                        email: account.email,
                        password: account.password,
                      })
                    }
                    className="text-xs glass px-3 py-2 rounded-lg hover:bg-white/10 transition-colors text-left"
                  >
                    <div className="font-medium text-green-400">{account.role}</div>
                    <div className="text-white/40">{account.email}</div>
                  </button>
                ))}
              </div>
            </div>

            <p className="text-center text-white/40 text-sm mt-6">
              Don&apos;t have an account?{" "}
              <Link
                href="/signup"
                className="text-green-400 hover:text-green-300 font-medium"
              >
                Sign up free
              </Link>
            </p>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
