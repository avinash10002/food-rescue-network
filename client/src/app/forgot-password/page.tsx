"use client";

import Link from "next/link";
import { ArrowLeft, Mail } from "lucide-react";

export default function ForgotPasswordPage() {
  return (
    <div className="min-h-screen flex items-center justify-center px-6" style={{ background: "#0a0f1a" }}>
      <div className="w-full max-w-md glass-strong rounded-3xl p-8">
        <div className="w-14 h-14 rounded-2xl gradient-brand flex items-center justify-center mb-5">
          <Mail size={24} className="text-white" />
        </div>

        <h1 className="text-3xl font-bold font-outfit mb-3">Forgot Password</h1>
        <p className="text-white/55 mb-6">
          This screen is now in place, but the password-reset API flow is not implemented yet in the backend.
        </p>

        <div className="glass rounded-2xl p-4 text-sm text-white/60 mb-6">
          Next step for this feature: add reset-token endpoints in the server and wire this page to submit the user email.
        </div>

        <Link href="/login" className="btn-secondary w-full justify-center">
          <ArrowLeft size={16} /> Back to login
        </Link>
      </div>
    </div>
  );
}
