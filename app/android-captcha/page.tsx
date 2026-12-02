
"use client";

import { useState } from "react";
import { Turnstile } from "@marsidev/react-turnstile";

declare global {
  interface Window {
    AndroidCaptcha?: {
      postMessage: (token: string) => void;
    };
  }
}

export default function AndroidCaptchaPage() {
  const [message, setMessage] = useState(
    "Please complete CAPTCHA."
  );

  const siteKey =
    process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;

  if (!siteKey) {
    return <p>CAPTCHA site key is not configured.</p>;
  }

  return (
    <main
      style={{
        padding: "24px",
        fontFamily: "Arial",
        textAlign: "center",
      }}
    >
      <h2>BOORSHAY APPS</h2>

      <p>Device Login Verification</p>

      <Turnstile
        siteKey={siteKey}
        onSuccess={(token) => {
          setMessage("CAPTCHA completed.");

          window.AndroidCaptcha?.postMessage(token);
        }}
        onError={() => {
          setMessage("CAPTCHA error. Please try again.");
        }}
        onExpire={() => {
          setMessage("CAPTCHA expired. Please verify again.");
        }}
      />

      <p>{message}</p>
    </main>
  );
}
