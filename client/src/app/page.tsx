"use client";
import type { Variants } from "framer-motion";
import { motion, useScroll, useTransform, AnimatePresence } from "framer-motion";
import { useRef, useState, useEffect } from "react";
import Link from "next/link";
import CountUp from "react-countup";
import { useInView } from "react-intersection-observer";
import {
  Leaf, Zap, Users, MapPin, ArrowRight, ChevronDown,
  Star, Heart, Shield, Globe, Award, Truck
} from "lucide-react";
import Navbar from "@/components/layout/Navbar";

const STATS = [
  { label: "Meals Rescued", value: 125000, suffix: "+", icon: Heart, color: "#22c55e" },
  { label: "Active NGOs", value: 480, suffix: "+", icon: Users, color: "#f97316" },
  { label: "Cities Covered", value: 62, suffix: "", icon: Globe, color: "#3b82f6" },
  { label: "kg CO₂ Saved", value: 52000, suffix: "+", icon: Leaf, color: "#22c55e" },
];

const HOW_IT_WORKS = [
  {
    step: "01",
    title: "Post Your Surplus",
    desc: "Restaurants, hotels, and event organizers upload food details with photos, quantity, and expiry time in under 2 minutes.",
    icon: Zap,
    color: "#22c55e",
  },
  {
    step: "02",
    title: "Smart NGO Matching",
    desc: "Our AI instantly finds the closest NGOs based on distance, capacity, and food preference — and notifies them in real-time.",
    icon: MapPin,
    color: "#f97316",
  },
  {
    step: "03",
    title: "Live Tracked Pickup",
    desc: "Volunteers pick up and deliver food while donors and NGOs track everything live — like Uber, but for impact.",
    icon: Truck,
    color: "#3b82f6",
  },
];

const TESTIMONIALS = [
  {
    name: "Priya Sharma",
    role: "Restaurant Owner, Mumbai",
    avatar: "PS",
    text: "We used to throw away 40kg of food daily. Now it reaches 200+ people every evening. Food Rescue Network changed everything.",
    rating: 5,
    color: "#22c55e",
  },
  {
    name: "Arjun NGO Foundation",
    role: "NGO, Delhi",
    avatar: "AF",
    text: "The matching system is incredible. We get notified instantly when nearby food is available. Our reach has tripled in 3 months.",
    rating: 5,
    color: "#f97316",
  },
  {
    name: "Meera Iyer",
    role: "Volunteer, Bangalore",
    avatar: "MI",
    text: "Super easy to use. The live tracking lets donors see exactly where their food goes. The impact badges keep me motivated!",
    rating: 5,
    color: "#3b82f6",
  },
];

const PARTNERS = ["Akshaya Patra", "Robin Hood Army", "Feeding India", "No Food Waste", "Zomato Feeding India", "United Way"];

const fadeUp: Variants = {
  hidden: { opacity: 0, y: 40 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.6 } },
};

const stagger: Variants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.15 } },
};

function StatsSection() {
  const { ref, inView } = useInView({ triggerOnce: true, threshold: 0.3 });
  return (
    <section id="impact" ref={ref} className="py-20 relative">
      <div className="absolute inset-0 gradient-glow-green opacity-30" />
      <div className="max-w-6xl mx-auto px-6">
        <motion.div
          initial="hidden"
          animate={inView ? "visible" : "hidden"}
          variants={stagger}
          className="grid grid-cols-2 md:grid-cols-4 gap-6"
        >
          {STATS.map((stat) => (
            <motion.div key={stat.label} variants={fadeUp} className="glass-strong p-6 text-center rounded-2xl">
              <div className="flex justify-center mb-3">
                <div className="p-3 rounded-full" style={{ background: `${stat.color}22` }}>
                  <stat.icon size={24} style={{ color: stat.color }} />
                </div>
              </div>
              <div className="text-4xl font-bold font-outfit mb-1" style={{ color: stat.color }}>
                {inView ? <CountUp end={stat.value} duration={2.5} separator="," /> : "0"}
                {stat.suffix}
              </div>
              <div className="text-sm text-white/60 font-medium">{stat.label}</div>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}

export default function LandingPage() {
  const heroRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: heroRef, offset: ["start start", "end start"] });
  const heroY = useTransform(scrollYProgress, [0, 1], ["0%", "30%"]);
  const heroOpacity = useTransform(scrollYProgress, [0, 0.8], [1, 0]);
  const [activeTestimonial, setActiveTestimonial] = useState(0);
  const { ref: howRef, inView: howInView } = useInView({ triggerOnce: true, threshold: 0.1 });
  const { ref: testimonialRef, inView: testimonialInView } = useInView({ triggerOnce: true });

  useEffect(() => {
    const t = setInterval(() => setActiveTestimonial((p) => (p + 1) % TESTIMONIALS.length), 4000);
    return () => clearInterval(t);
  }, []);

  return (
    <div className="min-h-screen" style={{ background: "#0a0f1a" }}>
      <Navbar transparent />

      {/* ─── Hero ─────────────────────────────────────────────────── */}
      <section ref={heroRef} className="relative min-h-screen flex items-center overflow-hidden">
        {/* Background orbs */}
        <div className="absolute top-1/4 left-1/4 w-96 h-96 rounded-full blur-3xl opacity-20"
          style={{ background: "radial-gradient(circle, #22c55e, transparent)" }} />
        <div className="absolute bottom-1/4 right-1/4 w-80 h-80 rounded-full blur-3xl opacity-15"
          style={{ background: "radial-gradient(circle, #f97316, transparent)" }} />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] rounded-full blur-3xl opacity-5"
          style={{ background: "radial-gradient(circle, #22c55e, #f97316, transparent)" }} />

        {/* Grid lines overlay */}
        <div className="absolute inset-0 opacity-5"
          style={{
            backgroundImage: "linear-gradient(rgba(34,197,94,0.5) 1px, transparent 1px), linear-gradient(90deg, rgba(34,197,94,0.5) 1px, transparent 1px)",
            backgroundSize: "60px 60px",
          }}
        />

        <motion.div style={{ y: heroY, opacity: heroOpacity }} className="relative z-10 max-w-7xl mx-auto px-6 py-32">
          <div className="max-w-4xl">
            {/* Badge */}
            <motion.div
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.5 }}
              className="inline-flex items-center gap-2 glass px-4 py-2 rounded-full mb-8 border border-green-500/30"
            >
              <div className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
              <span className="text-green-400 text-sm font-semibold">Live: 47 donations rescued today</span>
            </motion.div>

            {/* Heading */}
            <motion.h1
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.1 }}
              className="text-6xl md:text-7xl lg:text-8xl font-bold font-outfit leading-tight mb-6"
            >
              Feed the <span className="gradient-text">Future.</span>
              <br />
              <span className="text-white/90">Waste Nothing.</span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.2 }}
              className="text-xl text-white/60 max-w-2xl mb-10 leading-relaxed"
            >
              Food Rescue Network connects restaurants, hotels, and event organizers with NGOs and volunteers
              to rescue surplus food before it expires — with real-time tracking, AI matching, and live impact analytics.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.3 }}
              className="flex flex-wrap gap-4 mb-16"
            >
              <Link href="/signup?role=donor" className="btn-primary text-lg px-8 py-4">
                Start Donating <ArrowRight size={20} />
              </Link>
              <Link href="/signup?role=ngo" className="btn-secondary text-lg px-8 py-4">
                Register as NGO
              </Link>
              <Link href="/signup?role=volunteer" className="btn-orange text-lg px-8 py-4">
                Become a Volunteer
              </Link>
            </motion.div>

            {/* Live ticker */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.8 }}
              className="flex items-center gap-6 text-sm text-white/50"
            >
              {["No sign-up fees", "Real-time tracking", "AI-powered matching", "500+ NGOs trust us"].map((item) => (
                <span key={item} className="flex items-center gap-2">
                  <Shield size={14} className="text-green-400" />
                  {item}
                </span>
              ))}
            </motion.div>
          </div>
        </motion.div>

        {/* Scroll cue */}
        <motion.div
          animate={{ y: [0, 8, 0] }}
          transition={{ repeat: Infinity, duration: 2 }}
          className="absolute bottom-8 left-1/2 -translate-x-1/2 text-white/30 flex flex-col items-center gap-2"
        >
          <span className="text-xs uppercase tracking-widest">Scroll</span>
          <ChevronDown size={20} />
        </motion.div>
      </section>

      {/* ─── Stats ──────────────────────────────────────────────── */}
      <StatsSection />

      {/* ─── How It Works ───────────────────────────────────────── */}
      <section id="how-it-works" ref={howRef} className="py-24 max-w-7xl mx-auto px-6">
        <motion.div
          initial="hidden"
          animate={howInView ? "visible" : "hidden"}
          variants={stagger}
        >
          <motion.div variants={fadeUp} className="text-center mb-16">
            <div className="inline-flex items-center gap-2 glass px-4 py-2 rounded-full mb-4 border border-orange-500/30">
              <Zap size={14} className="text-orange-400" />
              <span className="text-orange-400 text-sm font-semibold">Ridiculously Simple</span>
            </div>
            <h2 className="text-4xl md:text-5xl font-bold font-outfit gradient-text mb-4">How It Works</h2>
            <p className="text-white/50 text-lg max-w-xl mx-auto">
              From surplus to served in under 60 minutes. Three simple steps.
            </p>
          </motion.div>

          <div className="grid md:grid-cols-3 gap-8">
            {HOW_IT_WORKS.map((step, i) => (
              <motion.div
                key={step.step}
                variants={fadeUp}
                whileHover={{ y: -8, scale: 1.02 }}
                className="glass-strong p-8 rounded-2xl relative overflow-hidden group cursor-pointer"
              >
                <div className="absolute top-0 right-0 w-32 h-32 rounded-full blur-2xl opacity-0 group-hover:opacity-20 transition-opacity"
                  style={{ background: step.color, transform: "translate(50%, -50%)" }} />
                <div className="text-6xl font-bold font-outfit mb-4 opacity-20" style={{ color: step.color }}>
                  {step.step}
                </div>
                <div className="p-3 rounded-xl inline-flex mb-4" style={{ background: `${step.color}22` }}>
                  <step.icon size={24} style={{ color: step.color }} />
                </div>
                <h3 className="text-xl font-bold font-outfit mb-3">{step.title}</h3>
                <p className="text-white/60 leading-relaxed">{step.desc}</p>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </section>

      {/* ─── Testimonials ────────────────────────────────────────── */}
      <section ref={testimonialRef} className="py-24 relative">
        <div className="absolute inset-0 gradient-glow-orange opacity-20" />
        <div className="max-w-4xl mx-auto px-6 text-center relative">
          <motion.h2
            initial={{ opacity: 0, y: 30 }}
            animate={testimonialInView ? { opacity: 1, y: 0 } : {}}
            className="text-4xl font-bold font-outfit gradient-text mb-16"
          >
            Trusted by Change-Makers
          </motion.h2>

          <AnimatePresence mode="wait">
            <motion.div
              key={activeTestimonial}
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: -20 }}
              transition={{ duration: 0.4 }}
              className="glass-strong p-10 rounded-3xl"
            >
              <div className="flex justify-center mb-4">
                {[...Array(TESTIMONIALS[activeTestimonial].rating)].map((_, i) => (
                  <Star key={i} size={20} fill="#f97316" color="#f97316" />
                ))}
              </div>
              <p className="text-xl text-white/80 leading-relaxed mb-8 italic">
                &ldquo;{TESTIMONIALS[activeTestimonial].text}&rdquo;
              </p>
              <div className="flex items-center justify-center gap-4">
                <div className="w-12 h-12 rounded-full flex items-center justify-center text-white font-bold text-sm"
                  style={{ background: `linear-gradient(135deg, ${TESTIMONIALS[activeTestimonial].color}, #0a0f1a)` }}>
                  {TESTIMONIALS[activeTestimonial].avatar}
                </div>
                <div className="text-left">
                  <div className="font-semibold">{TESTIMONIALS[activeTestimonial].name}</div>
                  <div className="text-white/50 text-sm">{TESTIMONIALS[activeTestimonial].role}</div>
                </div>
              </div>
            </motion.div>
          </AnimatePresence>

          <div className="flex justify-center gap-2 mt-6">
            {TESTIMONIALS.map((_, i) => (
              <button
                key={i}
                onClick={() => setActiveTestimonial(i)}
                className="w-2 h-2 rounded-full transition-all duration-300"
                style={{ background: i === activeTestimonial ? "#22c55e" : "rgba(255,255,255,0.2)", width: i === activeTestimonial ? "24px" : "8px" }}
              />
            ))}
          </div>
        </div>
      </section>

      {/* ─── Partners ────────────────────────────────────────────── */}
      <section className="py-16 border-y border-white/5">
        <div className="max-w-6xl mx-auto px-6">
          <p className="text-center text-white/30 text-sm uppercase tracking-widest mb-8">Trusted Partners</p>
          <div className="flex flex-wrap justify-center gap-8">
            {PARTNERS.map((p) => (
              <span key={p} className="text-white/40 font-semibold text-sm hover:text-white/70 transition-colors cursor-default">
                {p}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* ─── CTA ──────────────────────────────────────────────────── */}
      <section className="py-32 max-w-4xl mx-auto px-6 text-center">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          className="glass-strong p-16 rounded-3xl relative overflow-hidden"
        >
          <div className="absolute inset-0 gradient-glow-green opacity-30" />
          <div className="relative">
            <Award size={48} className="text-green-400 mx-auto mb-6" />
            <h2 className="text-4xl md:text-5xl font-bold font-outfit gradient-text mb-4">
              Join the Movement
            </h2>
            <p className="text-white/60 text-lg mb-8 max-w-lg mx-auto">
              Every meal rescued is a life changed. Start your impact journey today — it takes 2 minutes to sign up.
            </p>
            <div className="flex flex-wrap gap-4 justify-center">
              <Link href="/signup" className="btn-primary text-lg px-10 py-4">
                Get Started Free <ArrowRight size={20} />
              </Link>
              <Link href="/login" className="btn-secondary text-lg px-10 py-4">
                Sign In
              </Link>
            </div>
          </div>
        </motion.div>
      </section>

      {/* ─── Footer ──────────────────────────────────────────────── */}
      <footer className="border-t border-white/5 py-12">
        <div className="max-w-6xl mx-auto px-6 flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg gradient-brand flex items-center justify-center">
              <Leaf size={18} className="text-white" />
            </div>
            <span className="font-bold font-outfit gradient-text">Food Rescue Network</span>
          </div>
          <p className="text-white/30 text-sm">
            © 2026 Food Rescue Network. Built for impact. 💚
          </p>
          <div className="flex gap-6 text-white/40 text-sm">
            <a href="#" className="hover:text-white/70 transition-colors">Privacy</a>
            <a href="#" className="hover:text-white/70 transition-colors">Terms</a>
            <a href="#" className="hover:text-white/70 transition-colors">Contact</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
