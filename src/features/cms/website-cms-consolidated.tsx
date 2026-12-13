"use client";

import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { getSupabaseBrowser } from "@/lib/supabase/client";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { PageLayout } from "@/components/page-layout";
import { Plus, Edit, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { ItemEditor } from "../content/item-editor";
import { ItemDisplay } from "../content/item-display";
import { WebsiteCms as LegacyWebsiteCms } from "./website-cms";

// Updated content types for normalized database structure
type ContentTable = "page_sections" | "service_categories" | "service_card_types" | "services" | "website_pages";

const CONTENT_TABS = [
  { id: "website_pages", label: "Website Pages", icon: "🌐" },
  { id: "page_sections", label: "Page Sections", icon: "📄" },
  { id: "service_categories", label: "Service Categories", icon: "📁" },
  { id: "service_card_types", label: "Card Types", icon: "🎴" },
  { id: "services", label: "Services", icon: "🔧" },
];

// Service categories and card types for dropdowns
const SERVICE_CATEGORIES_QUERY_KEY = ["service_categories"];
const SERVICE_CARD_TYPES_QUERY_KEY = ["service_card_types"];

export function WebsiteCms() {
  const [activeTab, setActiveTab] = useState<ContentTable>("page_sections");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [isCreating, setIsCreating] = useState(false);
  const queryClient = useQueryClient();

  // Query for main content items
  const { data: items, isLoading } = useQuery({
    queryKey: ["content", activeTab],
    queryFn: async () => {
      const supabase = getSupabaseBrowser();
      switch (activeTab) {
        case "website_pages": {
          const { data, error } = await supabase
            .from("website_pages")
            .select("*")
            .eq("is_active", true)
            .order("display_order");
          if (error) throw error;
          return data;
        }
        case "page_sections": {
          const { data, error } = await supabase
            .from("page_sections")
            .select(`
              *,
              content_selection_category: service_categories (id, name),
              content_selection_card_type: service_card_types (id, name)
            `)
            .eq("is_active", true)
            .order("display_order");
          if (error) throw error;
          return data;
        }
        case "service_categories": {
          const { data, error } = await supabase
            .from("service_categories")
            .select("*")
            .eq("is_active", true)
            .order("display_order");
          if (error) throw error;
          return data;
        }
        case "service_card_types": {
          const { data, error } = await supabase
            .from("service_card_types")
            .select("*")
            .eq("is_active", true)
            .order("display_order");
          if (error) throw error;
          return data;
        }
        case "services": {
          const { data, error } = await supabase
            .from("services")
            .select(`
              *,
              category: service_categories (id, name),
              service_card_type: service_card_types (id, name),
              media: media_assets (id, file_name, alt_text)
            `)
            .eq("is_active", true)
            .order("display_order");
          if (error) throw error;
          return data;
        }
        default: {
          const { data, error } = await supabase
            .from(activeTab)
            .select("*")
            .order("display_order");
          if (error) throw error;
          return data;
        }
      }
    },
  });

  // Query for service categories (for dropdowns)
  const { data: serviceCategories } = useQuery({
    queryKey: SERVICE_CATEGORIES_QUERY_KEY,
    queryFn: async () => {
      const { data, error } = await getSupabaseBrowser()
        .from("service_categories")
        .select("*")
        .eq("is_active", true)
        .order("display_order");
      if (error) throw error;
      return data;
    },
  });

  // Query for service card types (for dropdowns)
  const { data: serviceCardTypes } = useQuery({
    queryKey: SERVICE_CARD_TYPES_QUERY_KEY,
    queryFn: async () => {
      const { data, error } = await getSupabaseBrowser()
        .from("service_card_types")
        .select("*")
        .eq("is_active", true)
        .order("display_order");
      if (error) throw error;
      return data;
    },
  });

  const updateMutation = useMutation({
    mutationFn: async ({ id, updates }: { id: string; updates: any }) => {
      const supabase = getSupabaseBrowser();
      return supabase.from(activeTab).update(updates).eq("id", id);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["content", activeTab] });
      if (activeTab === "service_categories") {
        queryClient.invalidateQueries({ queryKey: SERVICE_CATEGORIES_QUERY_KEY });
      }
      if (activeTab === "service_card_types") {
        queryClient.invalidateQueries({ queryKey: SERVICE_CARD_TYPES_QUERY_KEY });
      }
      setEditingId(null);
      toast.success("Content updated successfully");
    },
    onError: () => toast.error("Could not update content"),
  });

  const createMutation = useMutation({
    mutationFn: async (newItem: any) => {
      const supabase = getSupabaseBrowser();
      return supabase.from(activeTab).insert(newItem);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["content", activeTab] });
      if (activeTab === "service_categories") {
        queryClient.invalidateQueries({ queryKey: SERVICE_CATEGORIES_QUERY_KEY });
      }
      if (activeTab === "service_card_types") {
        queryClient.invalidateQueries({ queryKey: SERVICE_CARD_TYPES_QUERY_KEY });
      }
      setIsCreating(false);
      toast.success("Content created successfully");
    },
    onError: () => toast.error("Could not create content"),
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      const supabase = getSupabaseBrowser();
      return supabase.from(activeTab).delete().eq("id", id);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["content", activeTab] });
      if (activeTab === "service_categories") {
        queryClient.invalidateQueries({ queryKey: SERVICE_CATEGORIES_QUERY_KEY });
      }
      if (activeTab === "service_card_types") {
        queryClient.invalidateQueries({ queryKey: SERVICE_CARD_TYPES_QUERY_KEY });
      }
      toast.success("Content deleted");
    },
    onError: () => toast.error("Could not delete content"),
  });

    // Get title for different content types
  const getItemTitle = (item: any) => {
    switch (activeTab) {
      case "website_pages":
        return item.name;
      case "page_sections":
        return item.title || `${item.section_type} Section`;
      case "service_categories":
        return item.name;
      case "service_card_types":
        return item.name;
      case "services":
        return item.name;
      default:
        return item.title || item.name || "Unknown";
    }
  };

  // Get subtitle for different content types
  const getItemSubtitle = (item: any) => {
    switch (activeTab) {
      case "website_pages":
        return item.slug;
      case "page_sections":
        return `${item.section_type} • Order: ${item.display_order || 0}`;
      case "service_categories":
        return `Order: ${item.display_order}`;
      case "service_card_types":
        return `Order: ${item.display_order}`;
      case "services":
        return `${item.category?.name || "No Category"} • ${item.service_card_type?.name || "No Card Type"}`;
      default:
        return "";
    }
  };

  return (
    <PageLayout
      title="Website CMS"
      subtitle="Manage all website content components using the normalized database structure."
      actions={
        <Button onClick={() => setIsCreating(true)} size="sm">
          <Plus className="h-4 w-4 mr-2" />
          Add New
        </Button>
      }
    >
      <LegacyWebsiteCms />
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="text-xl">Content Management</CardTitle>
              <p className="text-sm text-muted-foreground">
                Manage all website content components using the normalized database structure.
              </p>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <Tabs value={activeTab} onValueChange={(v: string) => setActiveTab(v as any)}>
            <TabsList className="grid w-full grid-cols-2 md:grid-cols-3 lg:grid-cols-5">
              {CONTENT_TABS.map((tab) => (
                <TabsTrigger key={tab.id} value={tab.id}>
                  <span className="mr-2">{tab.icon}</span>
                  {tab.label}
                </TabsTrigger>
              ))}
            </TabsList>

            {CONTENT_TABS.map((tab) => (
              <TabsContent key={tab.id} value={tab.id} className="space-y-4 mt-4">
                <div className="flex justify-between items-center">
                  <p className="text-sm text-muted-foreground">
                    Manage {tab.label.toLowerCase()} content
                  </p>
                  {!isCreating && (
                    <Button variant="ghost" size="sm" onClick={() => setIsCreating(true)}>
                      <Plus className="h-4 w-4 mr-2" />
                      Add New
                    </Button>
                  )}
                </div>

                {isLoading ? (
                  <div className="text-center py-8 text-muted-foreground">Loading...</div>
                ) : (
                  <div className="grid gap-4">
                    {items?.map((item: any) => (
                      <Card key={item.id}>
                        <CardHeader>
                          <div className="flex items-start justify-between">
                            <div className="space-y-1">
                              <CardTitle className="text-lg">
                                {getItemTitle(item)}
                              </CardTitle>
                              <p className="text-sm text-muted-foreground">
                                {getItemSubtitle(item)}
                              </p>
                              {tab.id === "page_sections" && (
                                <div className="flex gap-2 mt-2">
                                  {item.content_selection_category_id && (
                                    <Badge variant="secondary">
                                      Category: {item.content_selection_category?.name}
                                    </Badge>
                                  )}
                                  {item.content_selection_card_type_id && (
                                    <Badge variant="secondary">
                                      Card Type: {item.content_selection_card_type?.name}
                                    </Badge>
                                  )}
                                </div>
                              )}
                              {tab.id === "services" && (
                                <div className="flex gap-2 mt-2">
                                  {item.category?.name && (
                                    <Badge variant="outline">
                                      {item.category.name}
                                    </Badge>
                                  )}
                                  <Badge variant="outline">
                                    {item.service_card_type?.name}
                                  </Badge>
                                  {item.featured && <Badge variant="default">Featured</Badge>}
                                </div>
                              )}
                            </div>
                            <div className="flex gap-2">
                              <Button variant="ghost" size="sm" onClick={() => setEditingId(item.id)}>
                                <Edit className="h-4 w-4" />
                              </Button>
                              <Button variant="ghost" size="sm" onClick={() => {
                                if (confirm("Delete this item?")) deleteMutation.mutate(item.id);
                              }}>
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            </div>
                          </div>
                        </CardHeader>
                        <CardContent>
                          {editingId === item.id ? (
                            <ItemEditor
                              item={item}
                              table={activeTab}
                              onSave={(u) => updateMutation.mutate({ id: item.id, updates: u })}
                              onCancel={() => setEditingId(null)}
                              serviceCategories={serviceCategories}
                              serviceCardTypes={serviceCardTypes}
                            />
                          ) : (
                            <ItemDisplay item={item} table={activeTab} />
                          )}
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                )}

                {isCreating && (
                  <Card>
                    <CardHeader><CardTitle>Create New {tab.label}</CardTitle></CardHeader>
                    <CardContent>
                      <ItemEditor
                        item={null}
                        table={activeTab}
                        onSave={(newItem) => createMutation.mutate(newItem)}
                        onCancel={() => setIsCreating(false)}
                        serviceCategories={serviceCategories}
                        serviceCardTypes={serviceCardTypes}
                      />
                    </CardContent>
                  </Card>
                )}
              </TabsContent>
            ))}
          </Tabs>
        </CardContent>
      </Card>
    </PageLayout>
  );
}

