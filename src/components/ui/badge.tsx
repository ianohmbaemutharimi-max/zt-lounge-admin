import { cn } from "@/lib/utils";

export const Badge = ({ className, variant, children }: {
  className?: string;
  variant?: "default" | "secondary" | "destructive" | "outline" | "ghost";
  children: React.ReactNode;
}) => {
  const variantClass = variant === "destructive" ? "bg-rose-500 text-white" :
    variant === "outline" ? "border border-gold text-gold-dark" :
    variant === "ghost" ? "bg-transparent text-gold hover:bg-gold/10" :
    "bg-gold text-gold-dark";

  const classes = [
    "inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium",
    variantClass,
    className,
  ]
    .filter(Boolean)
    .join(" ");

  return <span className={classes}>{children}</span>;
};