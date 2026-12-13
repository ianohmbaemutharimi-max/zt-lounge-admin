"use client";

import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { queryKeys } from "@/lib/query-keys";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Plus, Edit, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { ItemEditor } from "./item-editor";
import { ItemDisplay } from "./item-display";

type ContentTable = "sections";

const CONTENT_TABS = [
  { id: "sections", label: "Page Sections", count: 6 },
];

export function ContentManager({ title, subtitle }: { title: string; subtitle: string }) {
  const [activeTab, setActiveTab] = useState<ContentTable>("sections");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [isCreating, setIsCreating] = useState(false);
  const queryClient = useQueryClient();

  const { data: items, isLoading } = useQuery({
    queryKey: ["content", activeTab],
    queryFn: async () => {
      const items = await api.list("sections");
      return items;
    },
  });

  const updateMutation = useMutation({
    mutationFn: async ({ id, updates }: { id: string; updates: any }) => {
      const result = await api.update("sections", id, updates);
      // Treat write that returns no row as a failure
      if (!result) throw new Error("Update failed: no row updated");
      return result;
    },
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ["content", activeTab] }); setEditingId(null); toast.success("Content updated"); },
    onError: () => toast.error("Update failed"),
  });

  const createMutation = useMutation({
    mutationFn: async (newItem: any) => {
      const result = await api.create("sections", newItem);
      // Treat write that returns no row as a failure
      if (!result) throw new Error("Create failed: no row created");
      return result;
    },
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ["content", activeTab] }); setIsCreating(false); toast.success("Content created"); },
    onError: () => toast.error("Create failed"),
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      const result = await api.remove("sections", id);
      // Treat write that returns no row as a failure
      if (!result) throw new Error("Delete failed: no row deleted");
      return result;
    },
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ["content", activeTab] }); toast.success("Content deleted"); },
    onError: () => toast.error("Delete failed"),
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">{title}</h1>
        <p className="text-muted-foreground">{subtitle}</p>
      </div>

      <Tabs value={activeTab} onValueChange={(v: string) => setActiveTab(v as any)}>
        <TabsList className="grid w-full grid-cols-6">
          {CONTENT_TABS.map((tab) => (
            <TabsTrigger key={tab.id} value={tab.id}>
              {tab.label}
              <Badge variant="secondary" className="ml-2">{items?.length ?? tab.count}</Badge>
            </TabsTrigger>
          ))}
        </TabsList>

        {CONTENT_TABS.map((tab) => (
          <TabsContent key={tab.id} value={tab.id} className="space-y-4">
            <div className="flex justify-between items-center">
              <p className="text-sm text-muted-foreground">Manage {tab.label.toLowerCase()} content</p>
              <Button onClick={() => setIsCreating(true)} size="sm"><Plus className="h-4 w-4 mr-2" />Add New</Button>
            </div>

            {isLoading ? <div className="text-center py-8">Loading...</div> : (
              <div className="grid gap-4">
                {items?.map((item: any) => (
                  <Card key={item.id}>
                    <CardHeader>
                      <div className="flex items-start justify-between">
                        <div className="space-y-1">
                          <CardTitle className="text-lg">{item.title}</CardTitle>
                          {item.page_id && <Badge variant="outline">{item.page_id}</Badge>}
                        </div>
                        <div className="flex gap-2">
                          <Button variant="ghost" size="sm" onClick={() => setEditingId(item.id)}><Edit className="h-4 w-4" /></Button>
                          <Button variant="ghost" size="sm" onClick={() => { if (confirm("Delete item?")) deleteMutation.mutate(item.id); }}><Trash2 className="h-4 w-4" /></Button>
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent>
                      {editingId === item.id ? (
                        <ItemEditor item={item} table={activeTab} onSave={(u) => updateMutation.mutate({ id: item.id, updates: u })} onCancel={() => setEditingId(null)} />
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
                <CardContent><ItemEditor item={null} table={activeTab} onSave={(newItem) => createMutation.mutate(newItem)} onCancel={() => setIsCreating(false)} /></CardContent>
              </Card>
            )}
          </TabsContent>
        ))}
      </Tabs>
    </div>
  );
}
