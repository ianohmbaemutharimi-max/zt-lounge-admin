"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/contexts/AuthContext";

export default function RootPage() {
  const router = useRouter();
  const { user, isLoading } = useAuth();

  useEffect(() => {
    if (isLoading) return;

    if (user) {
      // Authenticated admin — redirect to dashboard
      router.push("/dashboard");
    } else {
      // Unauthenticated — redirect to login
      router.push("/login");
    }
  }, [user, isLoading, router]);

  return null;
}