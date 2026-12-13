import { cn } from "@/lib/utils";

export const Tabs = ({ className, defaultIndex = 0, value, onValueChange, children }: {
  className?: string;
  defaultIndex?: number;
  value?: string;
  onValueChange?: (v: string) => void;
  children: React.ReactNode;
}) => {
  return <div className="space-y-1">{children}</div>;
};

export const TabsList = ({ className, children }: {
  className?: string;
  children: React.ReactNode;
}) => {
  const classes = [
    "flex border-b bg-workspace-subtle",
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
    "data-[state=active]:bg-workspace-subtle data-[state=active]:text-accent-gold data-[state=active]:shadow-sm",
    "hover:bg-workspace-card hover:text-accent-gold",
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