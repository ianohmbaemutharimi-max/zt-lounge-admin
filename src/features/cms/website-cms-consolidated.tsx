"use client";

import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { getSupabaseBrowser } from "@/lib/supabase/client";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Plus, Edit2, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { ItemEditor } from "../content/item-editor";
import { ItemDisplay } from "../content/item-display";
import { WebsiteCms as LegacyWebsiteCms } from "./website-cms";

type ContentTable = "page_sections" | "pricing_packages" | "room_layouts" | "trust_badges" | "cross_sell_items";

const CONTENT_TABS = [
  { id: "page_sections", label: "Page Sections", icon: "📄" },
  { id: "pricing_packages", label: "Pricing", icon: "💰" },
  { id: "room_layouts", label: "Room Layouts", icon: "🚪" },
  { id: "trust_badges", label: "Trust Badges", icon: "⭐" },
  { id: "cross_sell_items", label: "Cross-Sell", icon: "🔗" },
  
];

export function WebsiteCms() {
  const [activeTab, setActiveTab] = useState<ContentTable>("page_sections");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [isCreating, setIsCreating] = useState(false);
  const queryClient = useQueryClient();

  const { data: items, isLoading } = useQuery({
    queryKey: ["content", activeTab],
    queryFn: async () => {
      const { data, error } = await getSupabaseBrowser()
        .from(activeTab)
        .select("*")
        .order("display_order", { ascending: true });
      if (error) throw error;
      return data;
    },
  });

  const updateMutation = useMutation({
    mutationFn: async ({ id, updates }: { id: string; updates: any }) =>
      getSupabaseBrowser().from(activeTab).update(updates).eq("id", id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["content", activeTab] });
      setEditingId(null);
      toast.success("Content updated successfully");
    },
    onError: () => toast.error("Could not update content"),
  });

  const createMutation = useMutation({
    mutationFn: async (newItem: any) => getSupabaseBrowser().from(activeTab).insert(newItem),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["content", activeTab] });
      setIsCreating(false);
      toast.success("Content created successfully");
    },
    onError: () => toast.error("Could not create content"),
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => getSupabaseBrowser().from(activeTab).delete().eq("id", id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["content", activeTab] });
      toast.success("Content deleted");
    },
    onError: () => toast.error("Could not delete content"),
  });

  return (
    <div className="space-y-6">
      <LegacyWebsiteCms />
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="text-xl">Content Management</CardTitle>
              <p className="text-sm text-muted-foreground">
                Manage all website content components in one place.
              </p>
            </div>
            <Button onClick={() => setIsCreating(true)} size="sm">
              <Plus className="h-4 w-4 mr-2" />
              Add New
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <Tabs value={activeTab} onValueChange={(v: ContentTable) => setActiveTab(v)}>
            <TabsList className="grid w-full grid-cols-2 md:grid-cols-3 lg:grid-cols-6">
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
                                {item.title || item.package_name || item.layout_name || item.badge_name || item.info_type}
                              </CardTitle>
                              {item.page_id && <Badge variant="outline">Page: {item.page_id}</Badge>}
                            </div>
                            <div className="flex gap-2">
                              <Button variant="ghost" size="sm" onClick={() => setEditingId(item.id)}>
                                <Edit2 className="h-4 w-4" />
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
                      />
                    </CardContent>
                  </Card>
                )}
              </TabsContent>
            ))}
          </Tabs>
        </CardContent>
      </Card>
    </div>
  );
}

