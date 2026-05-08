"use client";
import { motion, AnimatePresence } from "framer-motion";
import { X, Bell, Check, CheckCheck, Zap, Package, Truck, AlertTriangle, Award } from "lucide-react";
import { useNotificationStore } from "@/store/notificationStore";
import { useEffect } from "react";
import axios from "@/lib/axios";
import { formatDistanceToNow } from "date-fns";
import Link from "next/link";

const ICON_MAP: Record<string, any> = {
  new_donation_nearby: Package,
  pickup_accepted: Truck,
  delivery_completed: CheckCheck,
  expiry_alert: AlertTriangle,
  badge_earned: Award,
  emergency_alert: Zap,
};

const COLOR_MAP: Record<string, string> = {
  new_donation_nearby: "#22c55e",
  pickup_accepted: "#3b82f6",
  delivery_completed: "#8b5cf6",
  expiry_alert: "#f97316",
  badge_earned: "#eab308",
  emergency_alert: "#ef4444",
};

export default function NotificationPanel() {
  const { notifications, unreadCount, isOpen, closePanel, markRead, markAllRead, setNotifications } = useNotificationStore();

  useEffect(() => {
    if (isOpen && notifications.length === 0) {
      axios.get("/notifications").then(({ data }) => {
        setNotifications(data.notifications || [], data.unreadCount || 0);
      }).catch(() => {});
    }
  }, [isOpen]);

  const handleMarkRead = async (id: string) => {
    markRead(id);
    await axios.put(`/notifications/${id}/read`).catch(() => {});
  };

  const handleMarkAllRead = async () => {
    markAllRead();
    await axios.put("/notifications/read-all").catch(() => {});
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={closePanel}
            className="fixed inset-0 bg-black/40 z-40"
          />

          {/* Panel */}
          <motion.div
            initial={{ x: "100%", opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: "100%", opacity: 0 }}
            transition={{ type: "spring", damping: 25, stiffness: 200 }}
            className="fixed right-0 top-0 bottom-0 w-full max-w-sm glass-strong border-l border-white/10 z-50 flex flex-col"
          >
            {/* Header */}
            <div className="flex items-center justify-between p-5 border-b border-white/10">
              <div className="flex items-center gap-2">
                <Bell size={18} className="text-green-400" />
                <h2 className="font-bold font-outfit">Notifications</h2>
                {unreadCount > 0 && (
                  <span className="bg-orange-500 text-white text-xs px-2 py-0.5 rounded-full font-bold">
                    {unreadCount}
                  </span>
                )}
              </div>
              <div className="flex items-center gap-2">
                {unreadCount > 0 && (
                  <button onClick={handleMarkAllRead} className="text-xs text-green-400 hover:text-green-300 flex items-center gap-1">
                    <Check size={12} /> Mark all read
                  </button>
                )}
                <button onClick={closePanel} className="w-8 h-8 glass rounded-full flex items-center justify-center hover:bg-white/10 transition-colors">
                  <X size={16} />
                </button>
              </div>
            </div>

            {/* Notifications list */}
            <div className="flex-1 overflow-y-auto p-4 space-y-2">
              {notifications.length === 0 ? (
                <div className="text-center py-16">
                  <Bell size={40} className="text-white/20 mx-auto mb-3" />
                  <p className="text-white/40">No notifications yet</p>
                </div>
              ) : (
                <AnimatePresence>
                  {notifications.map((n) => {
                    const Icon = ICON_MAP[n.type] || Bell;
                    const color = COLOR_MAP[n.type] || "#22c55e";
                    return (
                      <motion.div
                        key={n._id}
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        className={`p-4 rounded-xl cursor-pointer transition-all group ${!n.read ? "bg-white/5 border border-white/10" : "hover:bg-white/5"}`}
                        onClick={() => { if (!n.read) handleMarkRead(n._id); }}
                      >
                        <div className="flex gap-3">
                          <div className="w-9 h-9 rounded-full flex items-center justify-center flex-shrink-0"
                            style={{ background: `${color}22` }}>
                            <Icon size={16} style={{ color }} />
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-start justify-between gap-2">
                              <p className="font-semibold text-sm leading-tight">{n.title}</p>
                              {!n.read && <div className="w-2 h-2 rounded-full bg-orange-400 flex-shrink-0 mt-1" />}
                            </div>
                            <p className="text-xs text-white/60 mt-1 leading-relaxed">{n.message}</p>
                            <p className="text-xs text-white/30 mt-2">
                              {formatDistanceToNow(new Date(n.createdAt), { addSuffix: true })}
                            </p>
                          </div>
                        </div>
                        {n.actionUrl && (
                          <Link href={n.actionUrl} className="mt-2 text-xs text-green-400 hover:text-green-300 flex items-center gap-1" onClick={closePanel}>
                            View details →
                          </Link>
                        )}
                      </motion.div>
                    );
                  })}
                </AnimatePresence>
              )}
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
