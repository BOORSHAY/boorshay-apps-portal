
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

export default function ResetPasswordPage() {
  const router = useRouter();

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [recoveryReady, setRecoveryReady] = useState(false);

 
useEffect(() => {
  const supabase = createClient();
  let active = true;

  const {
    data: { subscription },
  } = supabase.auth.onAuthStateChange((event, session) => {
    if (event === "PASSWORD_RECOVERY" && session) {
      setRecoveryReady(true);
    }
  });

  async function checkRecoverySession() {
    try {
      const url = new URL(window.location.href);

      const hashParams = new URLSearchParams(
        url.hash.replace(/^#/, "")
      );

      const isRecoveryUrl =
        url.searchParams.has("code") ||
        url.searchParams.get("type") === "recovery" ||
        hashParams.get("type") === "recovery";

      if (!isRecoveryUrl) return;

      const { data, error } = await supabase.auth.getSession();

      if (active && !error && data.session) {
        setRecoveryReady(true);
      }
    } catch (error) {
      console.error("Recovery session check failed:", error);
    }
  }

  checkRecoverySession();

  return () => {
    active = false;
    subscription.unsubscribe();
  };
}, []);


  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setMessage("");

    if (!recoveryReady) {
      setMessage(
        "Please open the latest password reset link from your email."
      );
      return;
    }

    if (password.length < 8) {
      setMessage("Password must be at least 8 characters long.");
      return;
    }

    if (password !== confirmPassword) {
      setMessage("Passwords do not match.");
      return;
    }

    setLoading(true);

    try {
      const supabase = createClient();

      const { error } = await supabase.auth.updateUser({
        password,
      });

      if (error) {
        setMessage(error.message);
      } else {
        setMessage(
          "Password updated successfully! Please login again."
        );

        await supabase.auth.signOut();

        setTimeout(() => {
          router.replace("/login");
          router.refresh();
        }, 2000);
      }
    } catch {
      setMessage("Password update failed. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main
      style={{
        minHeight: "100vh",
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        padding: "20px",
      }}
    >
      <form
        onSubmit={handleSubmit}
        style={{
          background: "white",
          padding: "32px",
          borderRadius: "12px",
          width: "100%",
          maxWidth: "420px",
          boxShadow: "0 4px 20px rgba(0,0,0,0.08)",
        }}
      >
        <h1 style={{ color: "#14213d", marginBottom: "10px" }}>
          Reset Password
        </h1>

        <p style={{ color: "#64748b", marginBottom: "24px" }}>
          Enter your new password below.
        </p>

        <label>New Password</label>

        <input
          required
          type="password"
          minLength={8}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="Enter new password"
          style={inputStyle}
        />

        <label>Confirm New Password</label>

        <input
          required
          type="password"
          minLength={8}
          value={confirmPassword}
          onChange={(e) => setConfirmPassword(e.target.value)}
          placeholder="Confirm new password"
          style={inputStyle}
        />

        <button
          type="submit"
          disabled={loading || !recoveryReady}
          style={{
            width: "100%",
            padding: "14px",
            background: "#14213d",
            color: "white",
            border: "none",
            borderRadius: "8px",
            cursor:
              loading || !recoveryReady ? "not-allowed" : "pointer",
            opacity: loading || !recoveryReady ? 0.6 : 1,
          }}
        >
          {loading ? "Please wait..." : "Update Password"}
        </button>

        {!recoveryReady && (
          <p style={{ marginTop: "15px", color: "#b45309" }}>
            Please open the password reset link from your email.
          </p>
        )}

        {message && (
          <p style={{ marginTop: "18px", color: "#14213d", lineHeight: "1.5" }}>
            {message}
          </p>
        )}

        <p style={{ marginTop: "20px", textAlign: "center" }}>
          <Link href="/login" style={{ color: "#2563eb" }}>
            Back to Login
          </Link>
        </p>
      </form>
    </main>
  );
}

const inputStyle: React.CSSProperties = {
  display: "block",
  width: "100%",
  padding: "12px",
  marginTop: "8px",
  marginBottom: "18px",
  border: "1px solid #cbd5e1",
  borderRadius: "7px",
};
