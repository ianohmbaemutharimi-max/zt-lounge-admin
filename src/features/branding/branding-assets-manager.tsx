"use client";

import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Image as ImageIcon, CheckCircle2 } from "lucide-react";
import { api } from "@/lib/api";
import { queryKeys } from "@/lib/query-keys";
import { Card, Button, Spinner } from "@/components/ui";
import { ImageChangeDialog } from "@/features/media/image-change-dialog";
import { getSelectableMedia } from "@/lib/media/selection";

interface BrandingAsset {
  assignment_id: string | null;
  branding_id: string | null;
  asset_type_id: string;
  slug: string;
  asset_type_name: string;
  category: string;
  display_order: number;
  media_id: string | null;
  is_active: boolean | null;
}

const CATEGORY_LABELS: Record<string, string> = {
  logo: "Logos",
  favicon: "Favicons & Icons",
  social: "Social Media",
  document: "Documents & Templates",
};

const CATEGORY_DESCRIPTIONS: Record<string, string> = {
  logo: "Your brand logos in different variants for various use cases",
  favicon: "Browser icons and app icons for different devices",
  social: "Optimized images for social media platforms",
  document: "Branded templates for business documents",
};

export function BrandingAssetsManager() {
  const qc = useQueryClient();
  const [editingSlug, setEditingSlug] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);

  // Fetch branding data
  const branding = useQuery({
    queryKey: ["branding"],
    queryFn: () => api.list("branding"),
  });

  // Fetch all asset types with assignments
  const assets = useQuery<BrandingAsset[]>({
    queryKey: ["branding-assets-all"],
    queryFn: async () => {
      const response = await fetch("/api/admin/branding-assets-view");
      if (!response.ok) throw new Error("Failed to load branding assets");
      const data = await response.json();
      return data.data || [];
    },
  });

  // Fetch media for resolving URLs
  const media = useQuery({
    queryKey: queryKeys["media"].all(),
    queryFn: async () => (await getSelectableMedia({ limit: 999 })).data,
  });

  const brandingId = branding.data?.[0]?.id;

  const saveBrandingAsset = useMutation({
    mutationFn: async ({
      assetTypeId,
      mediaId,
      assignmentId,
      slug,
    }: {
      assetTypeId: string;
      mediaId: string | null;
      assignmentId: string | null;
      slug: string;
    }) => {
      if (!brandingId) throw new Error("No branding record found");

      if (assignmentId) {
        return api.update("branding-assets", assignmentId, {
          media_id: mediaId,
          is_active: mediaId !== null,
        });
      } else if (mediaId) {
        return api.create("branding-assets", {
          branding_id: brandingId,
          asset_type_id: assetTypeId,
          media_id: mediaId,
          name: slug.replace(/-/g, " ").replace(/\b\w/g, (l) => l.toUpperCase()),
          is_active: true,
        });
      }
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["branding-assets-all"] });
      qc.invalidateQueries({ queryKey: queryKeys["media"].all() });
      setSaved(true);
      setTimeout(() => setSaved(false), 2500);
      setEditingSlug(null);
    },
  });

  const handleAssetSave = async (asset: BrandingAsset, mediaId: string | null) => {
    await saveBrandingAsset.mutateAsync({
      assetTypeId: asset.asset_type_id,
      mediaId,
      assignmentId: asset.assignment_id,
      slug: asset.slug,
    });
  };

  if (assets.isLoading || media.isLoading || branding.isLoading) {
    return <Spinner label="Loading branding assets..." />;
  }

  if (!brandingId) {
    return (
      <Card className="p-6">
        <p className="text-sm text-muted">No branding record found. Please create one first.</p>
      </Card>
    );
  }

  const assetsByCategory = assets.data?.reduce((acc, asset) => {
    if (!acc[asset.category]) acc[asset.category] = [];
    acc[asset.category].push(asset);
    return acc;
  }, {} as Record<string, BrandingAsset[]>) || {};

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-semibold text-white">Brand Assets</h2>
          <p className="text-sm text-muted">
            Manage all your brand assets in one place. Upload logos, favicons, social media images, and more.
          </p>
        </div>
        {saved && (
          <span className="flex items-center gap-1.5 rounded-xl bg-emerald-500/10 px-3 py-2 text-sm text-emerald-400">
            <CheckCircle2 className="h-4 w-4" /> Saved
          </span>
        )}
      </div>

      {Object.entries(assetsByCategory).map(([category, categoryAssets]) => (
        <Card key={category} className="p-6">
          <div className="mb-4">
            <h3 className="text-sm font-semibold text-white">{CATEGORY_LABELS[category] || category}</h3>
            <p className="text-xs text-muted">{CATEGORY_DESCRIPTIONS[category]}</p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {categoryAssets.map((asset) => {
              const mediaAsset = media.data?.find((m: any) => m.id === asset.media_id);
              const isAssigned = asset.media_id !== null;

              return (
                <div key={asset.slug} className="space-y-2">
                  <label className="text-sm font-medium text-white">{asset.asset_type_name}</label>
                  
                  {isAssigned && mediaAsset ? (
                    <div className="group relative aspect-video overflow-hidden rounded-lg border border-stone-700">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={mediaAsset.public_url}
                        alt={asset.asset_type_name}
                        className="h-full w-full object-contain bg-stone-900"
                      />
                      <div className="absolute inset-0 flex items-center justify-center bg-black/60 opacity-0 transition-opacity group-hover:opacity-100">
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => setEditingSlug(asset.slug)}
                        >
                          Change
                        </Button>
                      </div>
                      {asset.is_active && (
                        <div className="absolute top-2 right-2">
                          <span className="rounded-full bg-emerald-500 px-2 py-0.5 text-xs text-white">Active</span>
                        </div>
                      )}
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setEditingSlug(asset.slug)}
                      className="flex aspect-video w-full flex-col items-center justify-center gap-2 rounded-lg border-2 border-dashed border-stone-700 bg-stone-900/50 text-stone-500 transition-colors hover:border-stone-600 hover:text-stone-400"
                    >
                      <ImageIcon className="h-8 w-8" />
                      <span className="text-xs">Upload {asset.asset_type_name}</span>
                    </button>
                  )}
                  
                  {isAssigned && mediaAsset && (
                    <div className="flex items-center justify-between text-xs text-muted">
                      <span className="truncate">{mediaAsset.title || "Untitled"}</span>
                      {asset.is_active && (
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          className="h-6 text-xs text-rose-400 hover:text-rose-300"
                          onClick={() => handleAssetSave(asset, null)}
                        >
                          Remove
                        </Button>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </Card>
      ))}

      {assets.data?.map((asset) => (
        <ImageChangeDialog
          key={asset.slug}
          open={editingSlug === asset.slug}
          onClose={() => setEditingSlug(null)}
          currentMediaId={asset.media_id}
          currentImageUrl={media.data?.find((m: any) => m.id === asset.media_id)?.public_url ?? null}
          onSave={async ({ media_id }) => handleAssetSave(asset, media_id)}
          title={`Edit ${asset.asset_type_name}`}
          uploadCategory="branding"
          allowRemove={asset.media_id !== null}
        />
      ))}
    </div>
  );
}
