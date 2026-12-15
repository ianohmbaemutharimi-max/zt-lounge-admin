import { cn } from "@/lib/utils";

export const Button = ({ className, variant, size, ...props }: React.ButtonHTMLAttributes<HTMLButtonElement> & { className?: string; variant?: "outline" | "ghost"; size?: "sm" | "lg" }) => {
  const variantClass = variant === "outline" ? "border border-accent-gold text-accent-gold hover:bg-accent-gold-light" :
    variant === "ghost" ? "hover:bg-workspace-subtle hover:text-primary" :
    "bg-accent-gold text-primary hover:bg-accent-gold-hover";

  const sizeClass = size === "sm" ? "h-9 py-1 px-3 text-sm" :
    size === "lg" ? "h-14 py-3 px-8" :
    "h-10 py-2 px-4";

  const classes = [
    "inline-flex items-center justify-center rounded-md text-center align-middle transition-colors focus-visible-outline focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:opacity-50 disabled:pointer-events-none",
    variantClass,
    sizeClass,
    className,
  ]
    .filter(Boolean)
    .join(" ");

  return <button className={classes} {...props}>{props.children}</button>;
};