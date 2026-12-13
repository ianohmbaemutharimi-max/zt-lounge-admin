import { cn } from "@/lib/utils";

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  className?: string;
  step?: number;
}

export function Input({ className, type = "text", step, ...props }: InputProps) {
  const classes = [
    "flex h-10 w-full rounded-md border border-input bg-background p-2 text-sm placeholder-stone-400 file:border-0 file:text-file bg-file bg-no-repeat file:cursor-pointer file:select:bg-gray-100",
    className,
  ]
    .filter(Boolean)
    .join(" ");

  return <input className={classes} type={type} step={step} {...props} />;
}