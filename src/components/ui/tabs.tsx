import { cn } from "@/lib/utils";

export const Tabs = ({ className, defaultIndex = 0, value, onValueChange, children }: {
  className?: string;
  defaultIndex?: number;
  value?: ContentTable;
  onValueChange?: (v: ContentTable) => void;
  children: React.ReactNode;
}) => {
  return <div className="space-y-1">{children}</div>;
};

export const TabsList = ({ className, children }: {
  className?: string;
  children: React.ReactNode;
}) => {
  const classes = [
    "flex border-b bg-panel-2",
    "overflow-x-auto scrollbar-thin scrollbar-track-border",
    "select-none",
    className,
  ]
    .filter(Boolean)
    .join(" ");

  return <div className={classes}>{children}</div>;
};

export const TabsTrigger = ({ className, children, value }: {
  className?: string;
  children: React.ReactNode;
  value?: string;
}) => {
  const classes = [
    "flex-1 rounded-md px-2 py-1.5 text-sm font-medium transition-colors focus-visible-outline",
    "data-[state=active]:bg-panel-2 data-[state=active]:text-gold data-[state=active]:shadow-sm",
    "hover:bg-panel-3 hover:text-gold",
    className,
  ]
    .filter(Boolean)
    .join(" ");

  return <button className={classes}>{children}</button>;
};

export const TabsContent = ({ className, children, value }: {
  className?: string;
  children: React.ReactNode;
  value?: string;
}) => {
  const classes = [
    "p-4",
    "transition-opacity",
    "data-[state=open]:visible data-[state=open]:fade-in-0 data-[state=closed]:fade-out-0 data-[state=closed]:duration-300",
    "data-[state=open]:z-10 data-[state=closed]:z-0",
    className,
  ]
    .filter(Boolean)
    .join(" ");

  return <div className={classes}>{children}</div>;
};

type ContentTable = "page_sections" | "pricing_packages" | "room_layouts" | "trust_badges" | "cross_sell_items";