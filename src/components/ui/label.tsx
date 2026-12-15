import { cn } from "@/lib/utils";

export interface LabelProps extends React.LabelHTMLAttributes<HTMLLabelElement> {
  className?: string;
}

export function Label({ className, ...props }: LabelProps) {
  const classes = [
    "block text-sm font-medium mb-1 text-primary",
    className,
  ]
    .filter(Boolean)
    .join(" ");

  return <label className={classes} {...props} />;
}