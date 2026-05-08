"use client";
import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { ReactNode, useEffect } from "react";
import { Home, Package, Truck, Settings, LogOut, User, Map, BarChart3, Users, Leaf, ChevronRight } from "lucide-react";
import { useAuthStore } from "@/store/authStore";
import NotificationPanel from "@/components/notifications/NotificationPanel";

const ROLE_NAV = {
  donor: [
    { icon: Home, label: "Dashboard", href: "/dashboard/donor" },
    { icon: Package, label: "My Donations", href: "/donations/my" },
    { icon: Package, label: "Post Donation", href: "/donate" },
    { icon: Map, label: "Browse Food", href: "/donations" },
    { icon: BarChart3, label: "Impact", href: "/impact" },
  ],
  ngo: [
    { icon: Home, label: "Dashboard", href: "/dashboard/ngo" },
    { icon: Package, label: "Available Food", href: "/donations" },
    { icon: Truck, label: "Active Deliveries", href: "/deliveries" },
    { icon: Map, label: "Live Map", href: "/map" },
    { icon: Users, label: "Volunteers", href: "/volunteers" },
  ],
  volunteer: [
    { icon: Home, label: "Dashboard", href: "/dashboard/volunteer" },
    { icon: Package, label: "Available Pickups", href: "/pickups" },
    { icon: Truck, label: "My Deliveries", href: "/deliveries/my" },
    { icon: Map, label: "Live Map", href: "/map" },
    { icon: BarChart3, label: "Leaderboard", href: "/leaderboard" },
  ],
  admin: [
    { icon: Home, label: "Dashboard", href: "/dashboard/admin" },
    { icon: Users, label: "Users", href: "/admin/users" },
    { icon: Package, label: "Donations", href: "/admin/donations" },
    { icon: Truck, label: "Deliveries", href: "/admin/deliveries" },
    { icon: BarChart3, label: "Analytics", href: "/admin/analytics" },
  ],
};

export default function DashboardLayout({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, logout, hasHydrated } = useAuthStore();

  useEffect(() => {
    if (hasHydrated && !user) {
      router.replace("/login");
    }
  }, [hasHydrated, router, user]);

  if (!hasHydrated) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ background: "#0a0f1a" }}>
        <div className="glass-strong px-6 py-4 rounded-2xl text-white/60">
          Loading dashboard...
        </div>
      </div>
    );
  }

  if (!user) {
    return null;
  }

  const navItems = ROLE_NAV[user.role as keyof typeof ROLE_NAV] || [];

  return (
    <div className="flex h-screen overflow-hidden" style={{ background: "#0a0f1a" }}>
      {/* Sidebar */}
      <motion.aside
        initial={{ x: -80, opacity: 0 }}
        animate={{ x: 0, opacity: 1 }}
        className="hidden md:flex flex-col w-64 glass-strong border-r border-white/5 p-4 flex-shrink-0"
      >
        {/* Logo */}
        <Link href="/" className="flex items-center gap-2 px-2 mb-8">
          <div className="w-8 h-8 rounded-lg gradient-brand flex items-center justify-center">
            <Leaf size={16} className="text-white" />
          </div>
          <span className="font-bold font-outfit gradient-text">Food Rescue</span>
        </Link>

        {/* User info */}
        <div className="glass p-3 rounded-xl mb-6 flex items-center gap-3">
          {user.avatar ? (
            <img src={user.avatar} alt={user.name} className="w-10 h-10 rounded-full object-cover" />
          ) : (
            <div className="w-10 h-10 rounded-full gradient-brand flex items-center justify-center text-white font-bold text-sm">
              {user.name[0]}
            </div>
          )}
          <div className="flex-1 min-w-0">
            <div className="font-semibold text-sm truncate">{user.name}</div>
            <div className="text-xs text-white/40 capitalize">{user.role}</div>
          </div>
        </div>

        {/* Nav */}
        <nav className="flex-1 space-y-1">
          {navItems.map(({ icon: Icon, label, href }) => {
            const active = pathname === href;
            return (
              <Link key={href} href={href}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-200 text-sm font-medium group ${active ? "bg-green-500/15 text-green-400 border border-green-500/20" : "text-white/60 hover:text-white hover:bg-white/5"}`}>
                <Icon size={18} className={active ? "text-green-400" : "text-white/40 group-hover:text-white/70"} />
                {label}
                {active && <ChevronRight size={14} className="ml-auto text-green-400" />}
              </Link>
            );
          })}
        </nav>

        {/* Bottom nav */}
        <div className="space-y-1 border-t border-white/5 pt-4 mt-4">
          <Link href="/profile" className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-white/60 hover:text-white hover:bg-white/5 transition-all text-sm">
            <User size={18} /> Profile
          </Link>
          <Link href="/settings" className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-white/60 hover:text-white hover:bg-white/5 transition-all text-sm">
            <Settings size={18} /> Settings
          </Link>
          <button onClick={() => { logout(); router.push("/"); }}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-red-400/70 hover:text-red-400 hover:bg-red-500/10 transition-all text-sm">
            <LogOut size={18} /> Sign Out
          </button>
        </div>
      </motion.aside>

      {/* Main content */}
      <div className="flex-1 overflow-y-auto">
        <main className="p-6 min-h-screen">
          <AnimatePresence mode="wait">
            <motion.div
              key={pathname}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.3 }}
            >
              {children}
            </motion.div>
          </AnimatePresence>
        </main>
      </div>

      {/* Mobile bottom nav */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 glass-strong border-t border-white/10 flex items-center justify-around px-2 py-3 z-40">
        {navItems.slice(0, 5).map(({ icon: Icon, href }) => {
          const active = pathname === href;
          return (
            <Link key={href} href={href}
              className={`flex flex-col items-center p-2 rounded-xl transition-all ${active ? "text-green-400" : "text-white/40"}`}>
              <Icon size={22} />
            </Link>
          );
        })}
      </nav>

      {/* Notification panel */}
      <NotificationPanel />
    </div>
  );
}
