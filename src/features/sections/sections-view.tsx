"use client";

import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Plus, Pencil, Trash2, Power, LayoutDashboard, X } from "lucide-react";
import { api } from "@/lib/api";
import { queryKeys } from "@/lib/query-keys";
import {
  Card, Badge, Spinner, EmptyState, Button,
  Modal, Field, Input, Select, Textarea, Toggle,
} from "@/components/ui";
import { PageLayout } from "@/components/page-layout";
import { cn } from "@/lib/utils";

const sectionSchema = z.object({
  page_id: z.string().uuid("Select a valid page"),
  section_type: z.string().min(1, "Section type is required"),
  title: z.string().min(2, "Title is required"),
  content: z.string().optional(),
  display_order: z.coerce.number().int().default(0),
  is_active: z.boolean().default(true),
  anchor: z.string().optional(),
  service_category_id: z.string().uuid().optional().nullable(),
  service_card_type_id: z.string().uuid().optional().nullable(),
  display_all_service_categories: z.boolean().default(false),
  service_display_mode: z.enum(["categorized", "flat"]).default("categorized"),
});
type SectionForm = z.infer<typeof sectionSchema>;

export function SectionsView() {
  const qc = useQueryClient();
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<any | null>(null);
  const [page, setPage] = useState(1);
  const LIMIT = 25;

  const sections = useQuery({
    queryKey: [...queryKeys.sections.all(), page],
    queryFn: () => api.listPaged("sections", { limit: LIMIT, offset: (page - 1) * LIMIT }),
  });

  const pages = useQuery({
    queryKey: queryKeys["website-pages"].all(),
    queryFn: () => api.list("website-pages"),
  });

  const sectionTypes = useQuery({
    queryKey: ["section-types"],
    queryFn: () => api.list("section_types"),
  });

  const serviceCategories = useQuery({
    queryKey: queryKeys["service_categories"].all(),
    queryFn: () => api.list("service-categories"),
  });

  const serviceCardTypes = useQuery({
    queryKey: queryKeys["service-card-types"].all(),
    queryFn: () => api.list("service-card-types"),
  });

  const invalidate = () => qc.invalidateQueries({ queryKey: queryKeys.sections.all() });

  const form = useForm<SectionForm>({
    resolver: zodResolver(sectionSchema) as any,
    defaultValues: {
      page_id: "", section_type: "", title: "", content: "",
      display_order: 0, is_active: true, anchor: "",
      service_category_id: "", service_card_type_id: "",
      display_all_service_categories: false, service_display_mode: "categorized",
    },
  });

  const save = useMutation({
    mutationFn: (v: SectionForm) => {
      const payload: any = {
        ...v,
        service_category_id: v.service_category_id || null,
        service_card_type_id: v.service_card_type_id || null,
      };
      return editing ? api.update("sections", editing.id, payload) : api.create("sections", payload);
    },
    onSuccess: () => { invalidate(); setOpen(false); setEditing(null); },
  });

  const toggle = useMutation({
    mutationFn: (s: any) => api.update("sections", s.id, { is_active: !s.is_active }),
    onSuccess: invalidate,
  });

  const remove = useMutation({
    mutationFn: (id: string) => api.remove("sections", id),
    onSuccess: invalidate,
  });

  function openForm(s?: any) {
    setEditing(s ?? null);
    form.reset(s
      ? {
          page_id: s.page_id ?? "",
          section_type: s.sectionType ?? s.section_type ?? "",
          title: s.title ?? "", content: s.content ?? "",
          display_order: s.displayOrder ?? s.display_order ?? 0,
          is_active: s.isActive ?? s.is_active ?? true,
          anchor: s.anchor ?? "",
          service_category_id: s.serviceCategoryId ?? s.service_category_id ?? "",
          service_card_type_id: s.serviceCardTypeId ?? s.service_card_type_id ?? "",
          display_all_service_categories: s.displayAllServiceCategories ?? s.display_all_service_categories ?? false,
          service_display_mode: s.serviceDisplayMode ?? s.service_display_mode ?? "categorized",
        }
      : {
          page_id: "", section_type: "", title: "", content: "",
          display_order: 0, is_active: true, anchor: "",
          service_category_id: "", service_card_type_id: "",
          display_all_service_categories: false, service_display_mode: "categorized",
        });
    setOpen(true);
  }

  if (sections.isLoading) return <Spinner label="Loading sections…" />;

  const sectionList = (sections.data?.data ?? []) as any[];
  const pageMap = new Map((pages.data ?? []).map((p: any) => [p.id, p.title || p.page_key]));
  const typeMap = new Map(
    (sectionTypes.data ?? []).map((t: any) => [t.key || t.id, t.label || t.key || t.id])
  );
  const categoryMap = new Map((serviceCategories.data ?? []).map((c: any) => [c.id, c.name]));
  const cardTypeMap = new Map((serviceCardTypes.data ?? []).map((c: any) => [c.id, c.name]));

  function sectionTypeLabel(s: any): string {
    const key = s.sectionType ?? s.section_type;
    return typeMap.get(key) || key || "Unknown";
  }

  return (
    <PageLayout
      title="Sections"
      subtitle="Manage page sections displayed on the public website."
      actions={<Button onClick={() => openForm()}>
        <Plus className="h-4 w-4" /> New Section
      </Button>}
    >

      {sectionList.length === 0 ? (
        <EmptyState
          title="No sections"
          description="Create your first section to add content to website pages."
          action={<Button onClick={() => openForm()}>
            <Plus className="h-4 w-4" /> New Section
          </Button>}
        />
      ) : (
        <div className="space-y-4">
          {sectionList.map((s: any) => {
            const isActive = s.isActive ?? s.is_active;
            const pageName = pageMap.get(s.pageId ?? s.page_id) || "Unknown page";
            const typeLabel = sectionTypeLabel(s);
            return (
              <Card key={s.id} className={cn("flex flex-col p-5", !isActive && "opacity-60")}>
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <div className="rounded-xl bg-gold/10 p-2">
                      <LayoutDashboard className="h-5 w-5 text-gold" />
                    </div>
                    <div>
                      <p className="font-semibold text-white">{s.title}</p>
                      <p className="text-xs text-muted">
                        Page: {pageName} · Type: {typeLabel}
                      </p>
                    </div>
                  </div>
                  <Badge status={isActive ? "default" : "secondary"}>
                    {isActive ? "Active" : "Inactive"}
                  </Badge>
                </div>
                {s.content && (
                  <p className="mt-3 text-sm text-muted line-clamp-2">{s.content}</p>
                )}
                <div className="mt-4 flex justify-end gap-1 border-t border-edge pt-3">
                  <button
                    title={isActive ? "Deactivate" : "Activate"}
                    onClick={() => toggle.mutate(s)}
                    className={cn("rounded-lg p-1.5 hover:bg-panel-2", isActive ? "text-emerald-400" : "text-stone-500")}
                  >
                    <Power className="h-4 w-4" />
                  </button>
                  <button
                    title="Edit"
                    onClick={() => openForm(s)}
                    className="rounded-lg p-1.5 text-stone-400 hover:bg-panel-2 hover:text-white"
                  >
                    <Pencil className="h-4 w-4" />
                  </button>
                  <button
                    title="Delete"
                    onClick={() => { if (confirm(`Delete "${s.title}"?`)) remove.mutate(s.id); }}
                    className="rounded-lg p-1.5 text-rose-400 hover:bg-rose-500/10"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      {sections.data?.pagination && (
        <div className="flex items-center justify-between pt-4 text-sm text-muted">
          <span>
            Page {sections.data.pagination.page ?? 1} of {sections.data.pagination.totalPages ?? 1}
          </span>
          <div className="flex gap-2">
            <button type="button" className="rounded-lg px-3 py-1.5 text-sm hover:bg-panel-2" disabled={!sections.data.pagination.hasPrev} onClick={() => setPage((p) => Math.max(1, p - 1))}>
              Previous
            </button>
            <button type="button" className="rounded-lg px-3 py-1.5 text-sm hover:bg-panel-2" disabled={!sections.data.pagination.hasNext} onClick={() => setPage((p) => p + 1)}>
              Next
            </button>
          </div>
        </div>
      )}

      <Modal open={open} onClose={() => setOpen(false)} title={editing ? "Edit Section" : "New Section"}>
        <form onSubmit={form.handleSubmit((v) => save.mutate(v))} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Field label="Website Page" error={form.formState.errors.page_id?.message}>
              <Select {...form.register("page_id")}>
                {(pages.data ?? []).map((p: any) => (<option key={p.id} value={p.id}>{p.title || p.page_key}</option>))}
              </Select>
            </Field>
            <Field label="Section Type" error={form.formState.errors.section_type?.message}>
              <Select {...form.register("section_type")}>
                {(sectionTypes.data ?? []).map((t: any) => (<option key={t.id || t.key} value={t.key || t.id}>{t.label || t.key || t.id}</option>))}
              </Select>
            </Field>
          </div>
          <Field label="Title" error={form.formState.errors.title?.message}>
            <Input placeholder="e.g. Hero Banner" {...form.register("title")} />
          </Field>
          <Field label="Content">
            <Textarea placeholder="Section content…" {...form.register("content")} />
          </Field>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Field label="Anchor (HTML id)">
              <Input placeholder="e.g. hero-banner" {...form.register("anchor")} />
              <p className="text-xs text-muted">Letters, digits, hyphens only. Unique per page.</p>
            </Field>
            <Field label="Display Order">
              <Input type="number" min={0} placeholder="0" {...form.register("display_order")} />
            </Field>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Field label="Service Category">
              <Select {...form.register("service_category_id")}>
                <option value="">None</option>
                {(serviceCategories.data ?? []).map((c: any) => (<option key={c.id} value={c.id}>{c.name}</option>))}
              </Select>
            </Field>
            <Field label="Service Card Type">
              <Select {...form.register("service_card_type_id")}>
                <option value="">None</option>
                {(serviceCardTypes.data ?? []).map((c: any) => (<option key={c.id} value={c.id}>{c.name}</option>))}
              </Select>
            </Field>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Field label="Show All Service Categories">
              <Toggle checked={form.getValues("display_all_service_categories")} onChange={(v) => form.setValue("display_all_service_categories", v)} />
            </Field>
            <Field label="Service Display Mode">
              <Select {...form.register("service_display_mode")}>
                <option value="categorized">Categorized</option>
                <option value="flat">Flat</option>
              </Select>
            </Field>
          </div>
          <Field label="Is Active">
            <Toggle checked={form.getValues("is_active")} onChange={(v) => form.setValue("is_active", v)} />
          </Field>
          {save.isError && <p className="text-sm text-rose-400">{String((save.error as Error)?.message)}</p>}
          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
            <Button type="submit" disabled={save.isPending}>{save.isPending ? "Saving…" : "Save Section"}</Button>
          </div>
        </form>
      </Modal>
    </PageLayout>
  );
}
