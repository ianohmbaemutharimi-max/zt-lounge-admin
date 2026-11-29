"use client";

import { useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useAuth } from "@/contexts/AuthContext";

export default function AuthCallbackPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { isLoading } = useAuth();

  useEffect(() => {
    if (isLoading) return;

    const code = searchParams.get("code");
    const error = searchParams.get("error");
    const errorDescription = searchParams.get("error_description");

    if (error) {
      console.error("[Auth Callback] error:", error, errorDescription);
      router.push("/login?error=confirmation_failed");
      return;
    }

    if (code) {
      // Exchange the confirmation code for a session by hitting the session
      // endpoint; AuthProvider will pick up the refreshed session on next load.
      router.push("/login?confirmation_success=1");
    } else {
      router.push("/login");
    }
  }, [searchParams, router, isLoading]);

  return null;
}
