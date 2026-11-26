import { Badge } from "@/components/ui/badge";

type ContentTable = 
  | "page_sections"
  | "pricing_packages" 
  | "room_layouts"
  | "trust_badges"
  | "cross_sell_items"
  | "business_info";

interface ItemDisplayProps {
  item: any;
  table: ContentTable;
}

export function ItemDisplay({ item, table }: ItemDisplayProps) {
  return (
    <div className="space-y-2 text-sm">
      {item.content && (
        <p className="text-muted-foreground">{item.content}</p>
      )}
      {item.description && (
        <p className="text-muted-foreground">{item.description}</p>
      )}
      {item.price_amount && (
        <p className="font-medium">
          {item.price_currency} {item.price_amount.toLocaleString()} {item.price_period}
        </p>
      )}
      {item.capacity_min && item.capacity_max && (
        <p className="text-muted-foreground">
          Capacity: {item.capacity_min}-{item.capacity_max}
        </p>
      )}
      {item.features && (
        <div className="flex flex-wrap gap-2 mt-2">
          {JSON.parse(item.features).map((feature: string, idx: number) => (
            <Badge key={idx} variant="secondary">
              {feature}
            </Badge>
          ))}
        </div>
      )}
      {item.metadata && (
        <pre className="text-xs bg-muted p-2 rounded">
          {JSON.stringify(JSON.parse(item.metadata), null, 2)}
        </pre>
      )}
      <div className="flex gap-4 text-xs text-muted-foreground mt-2">
        <span>Order: {item.display_order}</span>
        <span>Status: {item.is_active ? "Active" : "Inactive"}</span>
      </div>
    </div>
  );
}
