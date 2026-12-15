"use client";

import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Plus, Edit, Trash2, Power } from "lucide-react";
import { api } from "@/lib/api";
import { queryKeys } from "@/lib/query-keys";
import { Card, CardContent, CardHeader, CardTitle, Button, Input, Modal, Field, Badge, EmptyState, Toggle } from "@/components/ui";
import { PageLayout } from "@/components/page-layout";

const pageSchema = z.object({
  name: z.string().min(1, "Page name is required"),
  slug: z.string().min(1, "Slug is required"),
  nav_label: z.string().optional(),
  description: z.string().optional(),
  is_active: z.boolean().default(true),
  service_cards_enabled: z.boolean().default(true),
  service_packages_enabled: z.boolean().default(true),
  display_order: z.coerce.number().int().min(0).default(0),
});

type PageForm = z.infer<typeof pageSchema>;
type PageFormInput = z.input<typeof pageSchema>;
type PageFormOutput = z.output<typeof pageSchema>;

// DB write-safe payload: only fields that exist in website_pages table
const toDbPayload = (v: PageFormInput): Record<string, any> => ({
  name: v.name,
  slug: v.slug,
  ...(v.nav_label !== undefined && v.nav_label !== "" ? { nav_label: v.nav_label } : {}),
  is_active: v.is_active,
  service_cards_enabled: v.service_cards_enabled,
  service_packages_enabled: v.service_packages_enabled,
});

export function PageManagement() {
  const qc = useQueryClient();
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<any | null>(null);

  const { data: pages, isLoading } = useQuery({
    queryKey: queryKeys["website-pages"].all(),
    queryFn: () => api.list("website-pages"),
  });

  const savePage = useMutation({
    mutationFn: (values: PageFormInput) => {
      const payload = toDbPayload(values);
      if (editing) {
        return api.update("website-pages", editing.id, payload);
      } else {
        return api.create("website-pages", payload);
      }
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys["website-pages"].all() });
      setOpen(false);
      setEditing(null);
    }
  });

  const pageForm = useForm<PageFormInput, unknown, PageFormOutput>({
    resolver: zodResolver(pageSchema),
    defaultValues: {
      name: "",
      slug: "",
      nav_label: "",
      description: "",
      is_active: true,
      service_cards_enabled: true,
      service_packages_enabled: true,
      display_order: 0,
    }
  });

  const openForm = (page?: any) => {
    setEditing(page ?? null);
    pageForm.reset(page ?? {
      name: "",
      slug: "",
      nav_label: "",
      is_active: true,
      service_cards_enabled: true,
      service_packages_enabled: true,
    });
    setOpen(true);
  };

  if (isLoading) return <p>Loading pages...</p>;

  return (
    <PageLayout
      title="Website Pages"
      subtitle="Manage the pages that make up your public website"
      actions={<Button onClick={() => openForm()}><Plus className="h-4 w-4 mr-2" />New Page</Button>}
    >
      <Card>
        <CardHeader>
          <CardTitle>Pages ({pages?.length || 0})</CardTitle>
        </CardHeader>
        <CardContent>
          {(!pages || pages.length === 0) ? (
            <EmptyState
              title="No pages found"
              description="Create your first website page to get started."
              action={<Button onClick={() => openForm()}>Create Page</Button>}
            />
          ) : (
            <div className="space-y-3">
              {pages.map((page: any) => (
                <div key={page.id} className="border rounded-lg p-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <span className="h-5 w-5 text-muted-foreground" />
                      <div>
                        <div className="flex items-center gap-2">
                          <h3 className="font-medium">{page.name}</h3>
                          <Badge status={page.is_active ? "active" : "inactive"}>
                            {page.is_active ? "Active" : "Inactive"}
                          </Badge>
                        </div>
                        <p className="text-sm text-muted-foreground">
                          {page.slug} • Order: {page.display_order}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Button
                        variant="ghost"
                        onClick={() => {
                          api.update("website-pages", page.id, { 
                            is_active: !page.is_active 
                          });
                        }}
                      >
                        <Power />
                      </Button>
                      <Button
                        variant="ghost"
                        onClick={() => openForm(page)}
                      >
                        <Edit />
                      </Button>
                      <Button
                        variant="ghost"
                        onClick={() => {
                          if (confirm(`Delete "${page.name}"?`)) {
                            api.remove("website-pages", page.id);
                          }
                        }}
                      >
                        <Trash2 />
                      </Button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      <Modal open={open} onClose={() => setOpen(false)} title={editing ? "Edit Page" : "New Page"}>
        <form 
          onSubmit={pageForm.handleSubmit((values) => savePage.mutate(values))} 
          className="space-y-4"
        >
          <Field label="Page Name" error={pageForm.formState.errors.name?.message}>
            <Input {...pageForm.register("name")} placeholder="e.g. Home, About, Services" />
          </Field>
          
          <Field label="Slug" error={pageForm.formState.errors.slug?.message}>
            <Input {...pageForm.register("slug")} placeholder="e.g., home, about, services" />
          </Field>
          
          <Field label="Description" error={pageForm.formState.errors.description?.message}>
            <Input {...pageForm.register("description")} placeholder="Brief description" />
          </Field>
          
          <Field label="Display Order">
            <Input type="number" min={0} {...pageForm.register("display_order")} />
          </Field>
          
          <Field label="Status">
            <Toggle checked={pageForm.watch("is_active") ?? false} onChange={(checked: boolean) => pageForm.setValue("is_active", checked)} />
          </Field>
          
          <div className="flex justify-end gap-2 pt-4">
            <Button type="button" variant="outline" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={savePage.isPending}>
              {savePage.isPending ? "Saving..." : (editing ? "Update" : "Create")}
            </Button>
          </div>
        </form>
      </Modal>
    </PageLayout>
  );
}