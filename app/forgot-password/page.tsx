
"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

export default function ForgotPasswordPage() {
  return (
    <Suspense fallback={<p style={{ textAlign: "center", padding: "40px" }}>Loading...</p>}>
      <ForgotPasswordForm />
    </Suspense>
  );
}

function ForgotPasswordForm() {
  const searchParams = useSearchParams();
  const isOwner = searchParams.get("role") === "owner";

  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setMessage("");
    setLoading(true);

    try {
      const supabase = createClient();

      const { error } = await supabase.auth.resetPasswordForEmail(
        email.trim(),
        {
          redirectTo: `${window.location.origin}/reset-password`,
        }
      );

      if (error) {
        setMessage(error.message);
      } else {
        setMessage(
          "If an account exists with this email, a password reset link has been sent. Please check your inbox."
        );
      }
    } catch {
      setMessage("Request failed. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main style={{
      minHeight: "100vh",
      display: "flex",
      justifyContent: "center",
      alignItems: "center",
      padding: "20px"
    }}>
      <form
        onSubmit={handleSubmit}
        style={{
          background: "white",
          padding: "32px",
          borderRadius: "12px",
          width: "100%",
          maxWidth: "420px",
          boxShadow: "0 4px 20px rgba(0,0,0,0.08)"
        }}
      >
        <h1 style={{ color: "#14213d", marginBottom: "10px" }}>
          Forgot Password
        </h1>

        <p style={{ color: "#64748b", marginBottom: "24px" }}>
          {isOwner ? "Owner" : "Customer"} account password recovery
        </p>

        <label>Email Address</label>

        <input
          required
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="Enter your registered email"
          style={{
            display: "block",
            width: "100%",
            padding: "12px",
            marginTop: "8px",
            marginBottom: "18px",
            border: "1px solid #cbd5e1",
            borderRadius: "7px"
          }}
        />

        <button
          type="submit"
          disabled={loading}
          style={{
            width: "100%",
            padding: "14px",
            background: "#14213d",
            color: "white",
            border: "none",
            borderRadius: "8px",
            cursor: loading ? "not-allowed" : "pointer",
            opacity: loading ? 0.6 : 1
          }}
        >
          {loading ? "Please wait..." : "Send Reset Link"}
        </button>

        {message && (
          <p style={{
            marginTop: "18px",
            color: "#14213d",
            lineHeight: "1.5"
          }}>
            {message}
          </p>
        )}

        <p style={{ marginTop: "20px", textAlign: "center" }}>
          <Link
            href={`/login${isOwner ? "?role=owner" : ""}`}
            style={{ color: "#2563eb", textDecoration: "none" }}
          >
            Back to Login
          </Link>
        </p>
      </form>
    </main>
  );
}
