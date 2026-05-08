"use client";
import { motion } from "framer-motion";
import { useEffect, useState } from "react";
import { Users, Package, Truck, Leaf, TrendingUp, Shield, AlertTriangle, BarChart3 } from "lucide-react";
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, LineChart, Line, CartesianGrid, Legend
} from "recharts";
import axios from "@/lib/axios";
import DashboardLayout from "@/components/layout/DashboardLayout";

const COLORS = ["#22c55e", "#f97316", "#3b82f6", "#8b5cf6", "#eab308", "#ec4899"];

const fadeUp = { hidden: { opacity: 0, y: 20 }, visible: { opacity: 1, y: 0 } };
const stagger = { hidden: {}, visible: { transition: { staggerChildren: 0.1 } } };

const CustomTooltip = ({ active, payload, label }: any) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="glass-strong p-3 rounded-xl text-sm">
      <p className="text-white/60 mb-1">{label}</p>
      {payload.map((p: any) => (
        <p key={p.name} style={{ color: p.color }}>{p.name}: {p.value}</p>
      ))}
    </div>
  );
};

export default function AdminDashboard() {
  const [stats, setStats] = useState<any>(null);
  const [weekly, setWeekly] = useState<any[]>([]);
  const [byCategory, setByCategory] = useState<any[]>([]);
  const [users, setUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const DAY_NAMES = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

  useEffect(() => {
    Promise.all([
      axios.get("/admin/stats"),
      axios.get("/admin/users?limit=5"),
    ]).then(([statsRes, usersRes]) => {
      setStats(statsRes.data.stats);
      setWeekly((statsRes.data.weeklyDonations || []).map((d: any) => ({
        day: DAY_NAMES[(d._id - 1) % 7] || `Day ${d._id}`,
        donations: d.count,
      })));
      setByCategory((statsRes.data.byCategory || []).map((c: any) => ({
        name: c._id, value: c.count,
      })));
      setUsers(usersRes.data.users || []);
    }).finally(() => setLoading(false));
  }, []);

  const KPI_CARDS = [
    { icon: Users, label: "Total Users", value: stats?.totalUsers || 0, color: "#3b82f6", sub: "Active accounts" },
    { icon: Package, label: "Total Donations", value: stats?.totalDonations || 0, color: "#22c55e", sub: `${stats?.activeDonations || 0} active` },
    { icon: Truck, label: "Delivered", value: stats?.totalDeliveries || 0, color: "#8b5cf6", sub: "Successful pickups" },
    { icon: Leaf, label: "Meals Served", value: stats?.mealsDelivered || 0, color: "#f97316", sub: `${stats?.carbonSaved || 0}kg CO₂ saved` },
  ];

  return (
    <DashboardLayout>
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
          <div className="flex items-center gap-3 mb-1">
            <Shield size={24} className="text-green-400" />
            <h1 className="text-3xl font-bold font-outfit gradient-text">Admin Dashboard</h1>
          </div>
          <p className="text-white/50 ml-9">Platform health and analytics overview</p>
        </motion.div>

        {/* KPI Cards */}
        <motion.div initial="hidden" animate="visible" variants={stagger}
          className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {KPI_CARDS.map((card) => (
            <motion.div key={card.label} variants={fadeUp}
              className="glass-strong p-5 rounded-2xl relative overflow-hidden">
              <div className="absolute top-0 right-0 w-16 h-16 rounded-full blur-xl opacity-10"
                style={{ background: card.color, transform: "translate(30%, -30%)" }} />
              <div className="p-2.5 rounded-xl inline-flex mb-3" style={{ background: `${card.color}22` }}>
                <card.icon size={18} style={{ color: card.color }} />
              </div>
              {loading ? (
                <div className="skeleton h-8 w-20 mb-1 rounded" />
              ) : (
                <div className="text-3xl font-bold font-outfit mb-0.5">
                  {card.value.toLocaleString()}
                </div>
              )}
              <div className="text-sm text-white/60">{card.label}</div>
              <div className="text-xs text-green-400 mt-0.5">{card.sub}</div>
            </motion.div>
          ))}
        </motion.div>

        {/* Charts row */}
        <div className="grid lg:grid-cols-3 gap-6 mb-8">
          {/* Weekly Donations Bar Chart */}
          <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.2 }}
            className="lg:col-span-2 glass-strong p-6 rounded-2xl">
            <h3 className="font-bold font-outfit mb-5 flex items-center gap-2">
              <BarChart3 size={18} className="text-green-400" /> Weekly Donations
            </h3>
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={weekly}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                <XAxis dataKey="day" stroke="rgba(255,255,255,0.3)" fontSize={12} />
                <YAxis stroke="rgba(255,255,255,0.3)" fontSize={12} />
                <Tooltip content={<CustomTooltip />} />
                <Bar dataKey="donations" fill="#22c55e" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </motion.div>

          {/* Pie chart — by category */}
          <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.3 }}
            className="glass-strong p-6 rounded-2xl">
            <h3 className="font-bold font-outfit mb-5">Food Categories</h3>
            <ResponsiveContainer width="100%" height={160}>
              <PieChart>
                <Pie data={byCategory} cx="50%" cy="50%" innerRadius={50} outerRadius={75}
                  dataKey="value" nameKey="name" paddingAngle={3}>
                  {byCategory.map((_, i) => (
                    <Cell key={i} fill={COLORS[i % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip content={<CustomTooltip />} />
              </PieChart>
            </ResponsiveContainer>
            <div className="space-y-1 mt-2">
              {byCategory.slice(0, 4).map((c, i) => (
                <div key={c.name} className="flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2">
                    <div className="w-2 h-2 rounded-full" style={{ background: COLORS[i % COLORS.length] }} />
                    <span className="text-white/60 capitalize">{c.name}</span>
                  </div>
                  <span className="font-medium">{c.value}</span>
                </div>
              ))}
            </div>
          </motion.div>
        </div>

        {/* Recent users table */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}
          className="glass-strong p-6 rounded-2xl">
          <div className="flex items-center justify-between mb-5">
            <h3 className="font-bold font-outfit flex items-center gap-2">
              <Users size={18} className="text-blue-400" /> Recent Users
            </h3>
            <a href="/admin/users" className="text-sm text-green-400 hover:text-green-300">Manage all →</a>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-white/40 text-left border-b border-white/5">
                  <th className="pb-3 font-medium">User</th>
                  <th className="pb-3 font-medium">Role</th>
                  <th className="pb-3 font-medium">Impact Score</th>
                  <th className="pb-3 font-medium">Status</th>
                  <th className="pb-3 font-medium">Action</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  [...Array(5)].map((_, i) => (
                    <tr key={i}><td colSpan={5}><div className="skeleton h-10 rounded mb-2 mt-2" /></td></tr>
                  ))
                ) : users.map((u) => (
                  <tr key={u._id} className="border-b border-white/5 hover:bg-white/3 transition-colors">
                    <td className="py-3">
                      <div className="flex items-center gap-2">
                        <div className="w-8 h-8 rounded-full gradient-brand flex items-center justify-center text-white text-xs font-bold">
                          {u.name[0]}
                        </div>
                        <div>
                          <div className="font-medium">{u.name}</div>
                          <div className="text-white/40 text-xs">{u.email}</div>
                        </div>
                      </div>
                    </td>
                    <td className="py-3">
                      <span className={`px-2 py-0.5 rounded text-xs font-medium ${u.role === "donor" ? "badge-available" : u.role === "ngo" ? "badge-reserved" : "badge-picked_up"}`}>
                        {u.role}
                      </span>
                    </td>
                    <td className="py-3 font-mono">{u.impactScore || 0}</td>
                    <td className="py-3">
                      {u.isBanned ? (
                        <span className="badge-expired px-2 py-0.5 rounded text-xs">Banned</span>
                      ) : (
                        <span className="badge-available px-2 py-0.5 rounded text-xs">Active</span>
                      )}
                    </td>
                    <td className="py-3">
                      <button className="text-xs text-red-400 hover:text-red-300 glass px-2 py-1 rounded transition-colors flex items-center gap-1">
                        <AlertTriangle size={10} /> {u.isBanned ? "Unban" : "Ban"}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </motion.div>
      </div>
    </DashboardLayout>
  );
}
