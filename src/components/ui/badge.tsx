import { cn } from "@/lib/utils";

export const Badge = ({ className, variant, children }: {
  className?: string;
  variant?: "default" | "secondary" | "destructive" | "outline" | "ghost";
  children: React.ReactNode;
}) => {
  const variantClass = variant === "destructive" ? "bg-rose-500 text-white" :
    variant === "outline" ? "border border-accent-gold text-accent-gold" :
    variant === "ghost" ? "bg-transparent text-accent-gold hover:bg-accent-gold-light" :
    "bg-accent-gold text-primary";

  const classes = [
    "inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium",
    variantClass,
    className,
  ]
    .filter(Boolean)
    .join(" ");

  return <span className={classes}>{children}</span>;
};