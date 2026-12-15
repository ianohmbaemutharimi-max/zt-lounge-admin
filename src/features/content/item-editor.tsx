import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Save, X } from "lucide-react";

type ContentTable = "page_sections" | "room_layouts" | "trust_badges" | "cross_sell_items";

interface ItemEditorProps {
  item: any;
  table: string;
  onSave: (data: any) => void;
  onCancel: () => void;
  serviceCategories?: any[];
  serviceCardTypes?: any[];
}

export function ItemEditor({ item, table, onSave, onCancel }: ItemEditorProps) {
  const [formData, setFormData] = useState(item || {});
  const update = (k: string, v: any) => setFormData((p: any) => ({ ...p, [k]: v }));

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(formData);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {getFields(table).map((field, idx) => (
        <div key={idx} className="space-y-2">
          <Label>{field.label}</Label>
          {renderFieldInput(field, formData[field.key], update, formData)}
        </div>
      ))}
      <div className="flex gap-2 justify-end pt-4 border-t">
        <Button type="button" variant="outline" onClick={onCancel}>
          <X className="h-4 w-4 mr-2" />
          Cancel
        </Button>
        <Button type="submit">
          <Save className="h-4 w-4 mr-2" />
          Save Changes
        </Button>
      </div>
    </form>
  );
}

function getFields(table: string): { key: string; label: string; type: string; placeholder?: string; rows?: number; step?: number; options?: string[] }[] {
  const common = [
    { key: "display_order", label: "Display Order", type: "number", placeholder: 0 },
    { key: "is_active", label: "Status", type: "select", options: ["true", "false"], placeholder: "true" }
  ];
  const tableFields: Record<string, any[]> = {
    "page_sections": [
      { key: "page_id", label: "Page ID", placeholder: "home, restaurant, vip" },
      { key: "section_type", label: "Section Type", placeholder: "about, hero, features" },
      { key: "title", label: "Title" },
      { key: "content", label: "Content", type: "textarea", rows: 4 }
    ],
    "room_layouts": [
      { key: "page_id", label: "Page ID", placeholder: "conference" },
      { key: "layout_name", label: "Layout Name" },
      { key: "capacity_min", label: "Min Capacity", type: "number" },
      { key: "capacity_max", label: "Max Capacity", type: "number" }
    ],
    "trust_badges": [
      { key: "badge_name", label: "Badge Name" },
      { key: "badge_value", label: "Badge Value" },
      { key: "icon_class", label: "Icon Class", placeholder: "fas fa-check" },
      { key: "appears_on_pages", label: "Appears on Pages", type: "comma", placeholder: "home, restaurant, vip" }
    ],
    "cross_sell_items": [
      { key: "source_page_id", label: "Source Page ID" },
      { key: "target_page_id", label: "Target Page ID" },
      { key: "title", label: "Title" },
      { key: "description", label: "Description" },
      { key: "cta_text", label: "CTA Text" },
      { key: "target_url", label: "Target URL" }
    ],
    
  };
  return [...common, ...tableFields[table] || []];
}

function renderFieldInput(field: { key: string; label: string; type: string; placeholder?: string | undefined; step?: number | undefined; options?: string[] | undefined; rows?: number | undefined }, value: any, update: (k: string, v: any) => void, formData: any) {
  const val = value ?? field.placeholder;
  switch (field.type) {
    case "textarea":
      return (
        <Textarea value={typeof val === "string" ? val : JSON.stringify(val || "")} onChange={(e) => update(field.key, e.target.value)} rows={Math.min(field.rows || 2, 6)} />
      );
    case "number":
      return (
        <Input type="number" step={field.step || ""} value={val} onChange={(e) => update(field.key, parseFloat(e.target.value) || 0)} />
      );
    case "select":
      return (
        <select className="w-full rounded-md border border-input bg-background px-3 py-2" value={val} onChange={(e) => update(field.key, e.target.value)}>
          {field.options?.map((opt: string) => <option key={opt} value={opt}>{opt}</option>)}
        </select>
      );
    case "checkbox":
      return (
        <div className="flex items-center space-x-2">
          <input type="checkbox" checked={formData[field.key] || false} onChange={(e) => update(field.key, e.target.checked)} className="rounded border-gray-300" />
          <Label>{field.label}</Label>
        </div>
      );
    case "comma":
      return (
        <Input value={Array.isArray(value) ? value.join(", ") : value || ""} onChange={(e) => update(field.key, e.target.value.split(",").map((s: string) => s.trim()))} placeholder={field.placeholder} />
      );
    default:
      return (
        <Input value={value || ""} onChange={(e) => update(field.key, e.target.value)} placeholder={field.placeholder} />
      );
  }
}
