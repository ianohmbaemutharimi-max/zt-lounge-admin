import { cn } from "@/lib/utils";

export const Card = ({ className, children }: { className?: string; children: React.ReactNode }) => {
  const classes = [
    "rounded-lg border bg-panel-2",
    "overflow-hidden",
    className,
  ]
    .filter(Boolean)
    .join(" ");

  return <div className={classes}>{children}</div>;
};

export const CardContent = ({ className, children }: { className?: string; children: React.ReactNode }) => {
  const classes = [
    "p-4",
    className,
  ]
    .filter(Boolean)
    .join(" ");

  return <div className={classes}>{children}</div>;
};

export const CardHeader = ({ className, children }: { className?: string; children: React.ReactNode }) => {
  const classes = [
    "p-4",
    "border-b bg-panel-1",
    className,
  ]
    .filter(Boolean)
    .join(" ");

  return <div className={classes}>{children}</div>;
};

export const CardTitle = ({ className, children }: { className?: string; children: React.ReactNode }) => {
  const classes = [
    "text-lg font-medium",
    className,
  ]
    .filter(Boolean)
    .join(" ");

  return <div className={classes}>{children}</div>;
};