"use client";

import Link from "next/link";
import { Bell, Lock, UserCircle2 } from "lucide-react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { useAuthStore } from "@/store/authStore";

export default function SettingsPage() {
  const { user } = useAuthStore();

  return (
    <DashboardLayout>
      <div className="max-w-4xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold font-outfit gradient-text mb-1">Settings</h1>
          <p className="text-white/50">A simple home for account and notification preferences.</p>
        </div>

        <div className="space-y-5">
          <section className="glass-strong rounded-3xl p-6">
            <h2 className="font-bold font-outfit text-xl mb-4 flex items-center gap-2">
              <UserCircle2 size={18} className="text-green-400" /> Account
            </h2>
            <p className="text-white/60 mb-4">
              Signed in as <span className="text-white">{user?.email || "Unknown user"}</span>.
            </p>
            <Link href="/profile" className="btn-secondary">
              Open profile
            </Link>
          </section>

          <section className="glass-strong rounded-3xl p-6">
            <h2 className="font-bold font-outfit text-xl mb-4 flex items-center gap-2">
              <Bell size={18} className="text-orange-400" /> Notifications
            </h2>
            <p className="text-white/60">
              Notification preferences are not fully wired into the frontend yet, but the panel and unread counts are already connected.
            </p>
          </section>

          <section className="glass-strong rounded-3xl p-6">
            <h2 className="font-bold font-outfit text-xl mb-4 flex items-center gap-2">
              <Lock size={18} className="text-blue-400" /> Security
            </h2>
            <p className="text-white/60">
              Password reset and profile editing flows still need dedicated API-backed forms. This page now exists so navigation no longer drops into a 404.
            </p>
          </section>
        </div>
      </div>
    </DashboardLayout>
  );
}
