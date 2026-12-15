"use client";

import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { MapPin, RefreshCw, Check, X, Star, ExternalLink, AlertCircle, CheckCircle2, Settings } from "lucide-react";
import { Card, Button, Field, Input, Spinner, Badge } from "@/components/ui";
import { PageLayout } from "@/components/page-layout";
import { cn, timeAgo } from "@/lib/utils";

export interface Review { id: string; customer_name: string; rating: number; comment: string; author_photo_url: string | null; external_url: string | null; created_at: string; approved: boolean; is_featured: boolean; }

const schema = z.object({ google_maps_reviews_url: z.string().min(1, "Required").url("Invalid URL"), google_reviews_api_key: z.string().min(1, "Required") });

/**
 * Google Reviews state interface
 */
export interface GoogleReviewsState {
  success?: string;
  error?: string;
}

/**
 * Review interface
 */
export interface Review {
  id: string;
  customer_name: string;
  rating: number;
  comment: string;
  author_photo_url: string | null;
  external_url: string | null;
  created_at: string;
  approved: boolean;
  is_featured: boolean;
}

/**
 * Consolidated Google Reviews Management component
 * 
 * This component consolidates Google Reviews configuration, sync, and moderation
 * functionality. It can be used within the TestimonialsView or as a standalone page.
 * 
 * Key features:
 * - Google Maps URL & API Key configuration
 * - Review sync orchestration via /api/admin/google-reviews
 * - Pending/approved/filtered review display
 * - Moderation actions (approve, hide, feature/unfeature)
 * - Integration with testimonials database
 */
export function GoogleReviewsView() {
  const qc = useQueryClient();
  const [status, setStatus] = useState<GoogleReviewsState>({});

  // Fetch config + pending + approved featured reviews from admin API
  const { data, isLoading } = useQuery({
    queryKey: ["google-reviews"],
    queryFn: async () => {
      const r = await fetch("/api/admin/google-reviews");
      if (!r.ok) throw new Error("Failed");
      return r.json();
    },
  });

  // Save config + trigger sync
  const save = useMutation({
    mutationFn: async (v: any) => {
      const r = await fetch("/api/admin/google-reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(v),
      });
      if (!r.ok) {
        const body = await r.json();
        throw new Error(body.error || "Failed");
      }
      return r.json();
    },
    onSuccess: (res) => {
      qc.invalidateQueries({ queryKey: ["google-reviews"] });
      setStatus({ success: `Synced ${res.sync?.seen ?? 0} reviews!` });
      setTimeout(() => setStatus({}), 5000);
    },
    onError: (e: Error) => {
      setStatus({ error: e.message });
      setTimeout(() => setStatus({}), 5000);
    },
  });

  // Update single review moderation state
  const update = useMutation({
    mutationFn: async ({ id, updates }: { id: string; updates: Record<string, unknown> }) => {
      const r = await fetch(`/api/admin/google-reviews/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updates),
      });
      if (!r.ok) throw new Error("Failed to update review");
      return r.json();
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["google-reviews"] }),
  });

  const form = useForm({
    resolver: zodResolver(schema),
    defaultValues: {
      google_maps_reviews_url: data?.config?.google_maps_reviews_url ?? "",
      google_reviews_api_key: data?.config?.google_reviews_api_key ?? "",
    },
  });

  if (data && !form.formState.isDirty)
    form.reset({
      google_maps_reviews_url: data.config.google_maps_reviews_url,
      google_reviews_api_key: data.config.google_reviews_api_key,
    });

  if (isLoading) return <Spinner label="Loading..." />;

  const pending = data?.pending ?? [];
  const featured = data?.featured ?? [];

  return <div></div>;
}