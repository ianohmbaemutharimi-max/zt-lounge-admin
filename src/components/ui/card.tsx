import { cn } from "@/lib/utils";

export const Card = ({ className, children }: { className?: string; children: React.ReactNode }) => {
  const classes = [
    "rounded-lg border bg-workspace-card",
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
    "border-b bg-workspace-subtle",
    className,
  ]
    .filter(Boolean)
    .join(" ");

  return <div className={classes}>{children}</div>;
};

export const CardTitle = ({ className, children }: { className?: string; children: React.ReactNode }) => {
  const classes = [
    "text-lg font-medium text-primary",
    className,
  ]
    .filter(Boolean)
    .join(" ");

  return <div className={classes}>{children}</div>;
};