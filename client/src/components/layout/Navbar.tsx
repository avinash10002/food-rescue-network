"use client";
import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState, useEffect } from "react";
import { Bell, Leaf, Menu, X, User, LogOut, Settings, ChevronDown } from "lucide-react";
import { useAuthStore } from "@/store/authStore";
import { useNotificationStore } from "@/store/notificationStore";

const ROLE_DASHBOARD = {
  donor: "/dashboard/donor",
  ngo: "/dashboard/ngo",
  volunteer: "/dashboard/volunteer",
  admin: "/dashboard/admin",
};

interface NavbarProps { transparent?: boolean; }

export default function Navbar({ transparent }: NavbarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, logout } = useAuthStore();
  const { unreadCount, togglePanel } = useNotificationStore();
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const handleLogout = () => {
    logout();
    router.push("/");
  };

  const navBg = transparent && !scrolled
    ? "bg-transparent"
    : "bg-[rgba(10,15,26,0.9)] backdrop-blur-xl border-b border-white/10";

  return (
    <motion.nav
      initial={{ y: -80, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.5 }}
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${navBg}`}
    >
      <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-2 group">
          <motion.div
            whileHover={{ rotate: 15 }}
            className="w-8 h-8 rounded-lg gradient-brand flex items-center justify-center"
          >
            <Leaf size={18} className="text-white" />
          </motion.div>
          <span className="font-bold font-outfit text-lg gradient-text">Food Rescue</span>
        </Link>

        {/* Desktop Nav */}
        <div className="hidden md:flex items-center gap-1">
          {!user ? (
            <>
              <Link href="/" className={`nav-link ${pathname === "/" ? "active" : ""}`}>Home</Link>
              <Link href="/#how-it-works" className="nav-link">How It Works</Link>
              <Link href="/#impact" className="nav-link">Impact</Link>
            </>
          ) : (
            <>
              <Link href={ROLE_DASHBOARD[user.role as keyof typeof ROLE_DASHBOARD] || "/"} className="nav-link">
                Dashboard
              </Link>
              <Link href="/donations" className="nav-link">Browse Food</Link>
              {user.role !== "volunteer" && (
                <Link href="/leaderboard" className="nav-link">Leaderboard</Link>
              )}
            </>
          )}
        </div>

        {/* Right actions */}
        <div className="flex items-center gap-3">
          {user ? (
            <>
              {/* Notifications */}
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={togglePanel}
                className="relative w-10 h-10 glass rounded-full flex items-center justify-center"
              >
                <Bell size={18} className="text-white/80" />
                {unreadCount > 0 && (
                  <motion.span
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    className="absolute -top-1 -right-1 w-5 h-5 bg-orange-500 text-white text-xs rounded-full flex items-center justify-center font-bold"
                  >
                    {unreadCount > 9 ? "9+" : unreadCount}
                  </motion.span>
                )}
              </motion.button>

              {/* Profile Dropdown */}
              <div className="relative">
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  onClick={() => setProfileOpen(!profileOpen)}
                  className="flex items-center gap-2 glass px-3 py-2 rounded-full"
                >
                  {user.avatar ? (
                    <img src={user.avatar} alt={user.name} className="w-7 h-7 rounded-full object-cover" />
                  ) : (
                    <div className="w-7 h-7 rounded-full gradient-brand flex items-center justify-center text-white text-xs font-bold">
                      {user.name[0].toUpperCase()}
                    </div>
                  )}
                  <span className="text-sm font-medium hidden sm:block">{user.name.split(" ")[0]}</span>
                  <ChevronDown size={14} className="text-white/50" />
                </motion.button>

                <AnimatePresence>
                  {profileOpen && (
                    <motion.div
                      initial={{ opacity: 0, scale: 0.95, y: -10 }}
                      animate={{ opacity: 1, scale: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.95, y: -10 }}
                      className="absolute right-0 top-12 w-48 glass-strong rounded-xl overflow-hidden shadow-2xl z-50"
                    >
                      <div className="p-3 border-b border-white/10">
                        <div className="font-semibold text-sm">{user.name}</div>
                        <div className="text-xs text-white/40 capitalize">{user.role}</div>
                      </div>
                      <div className="p-2">
                        <Link href="/profile" className="flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-white/10 text-sm transition-colors" onClick={() => setProfileOpen(false)}>
                          <User size={14} /> Profile
                        </Link>
                        <Link href="/settings" className="flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-white/10 text-sm transition-colors" onClick={() => setProfileOpen(false)}>
                          <Settings size={14} /> Settings
                        </Link>
                        <button onClick={handleLogout} className="w-full flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-red-500/20 text-red-400 text-sm transition-colors">
                          <LogOut size={14} /> Sign Out
                        </button>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </>
          ) : (
            <>
              <Link href="/login" className="btn-secondary py-2 px-5 text-sm">Sign In</Link>
              <Link href="/signup" className="btn-primary py-2 px-5 text-sm">Get Started</Link>
            </>
          )}

          {/* Mobile menu toggle */}
          <button onClick={() => setMenuOpen(!menuOpen)} className="md:hidden w-10 h-10 glass rounded-full flex items-center justify-center">
            {menuOpen ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="md:hidden glass-strong border-t border-white/10 px-6 py-4 flex flex-col gap-2"
          >
            <Link href="/" className="nav-link" onClick={() => setMenuOpen(false)}>Home</Link>
            <Link href="/donations" className="nav-link" onClick={() => setMenuOpen(false)}>Browse Food</Link>
            {user && (
              <>
                <Link href={ROLE_DASHBOARD[user.role as keyof typeof ROLE_DASHBOARD] || "/"} className="nav-link" onClick={() => setMenuOpen(false)}>Dashboard</Link>
                <button onClick={handleLogout} className="nav-link text-left text-red-400">Sign Out</button>
              </>
            )}
            {!user && (
              <div className="flex gap-3 pt-2">
                <Link href="/login" className="btn-secondary flex-1 text-center text-sm py-2">Sign In</Link>
                <Link href="/signup" className="btn-primary flex-1 text-center text-sm py-2">Sign Up</Link>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </motion.nav>
  );
}
