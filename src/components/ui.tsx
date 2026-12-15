"use client";

import { useEffect, useRef, useId } from "react";
import { X, Inbox, LoaderCircle } from "lucide-react";
import { cn, STATUS_STYLES } from "@/lib/utils";
import type { ReactNode, ButtonHTMLAttributes, InputHTMLAttributes, SelectHTMLAttributes, TextareaHTMLAttributes, ComponentType, SVGProps, KeyboardEvent as ReactKeyboardEvent } from "react";

/* ── Layout primitives ─────────────────────────────────────────── */

export function Card({ className, children }: { className?: string; children: ReactNode }) {
  return (
    <div className={cn("rounded-2xl border border-workspace bg-workspace-card", className)}>{children}</div>
  );
}

export function CardHeader({ className, children }: { className?: string; children: ReactNode }) {
  return (
    <div className={cn("flex flex-col space-y-1.5 p-6", className)}>
      {children}
    </div>
  );
}

export function CardTitle({ className, children }: { className?: string; children: ReactNode }) {
  return (
    <h3 className={cn("text-lg font-semibold leading-none tracking-tight", className)}>
      {children}
    </h3>
  );
}

export function CardContent({ className, children }: { className?: string; children: ReactNode }) {
  return (
    <div className={cn("p-6 pt-0", className)}>
      {children}
    </div>
  );
}

/* ── Buttons ───────────────────────────────────────────────────── */

type BtnVariant = "gold" | "ghost" | "danger" | "outline";

export function Button({
  variant = "gold",
  className,
  disabled,
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: BtnVariant }) {
  const styles: Record<BtnVariant, string> = {
    gold: "bg-accent-gold text-primary hover:bg-accent-gold-hover font-semibold",
    ghost: "text-secondary hover:bg-workspace-subtle hover:text-primary",
    outline: "border border-workspace text-primary hover:border-accent-gold hover:text-accent-gold",
    danger: "bg-rose-600/15 text-rose-400 border border-rose-600/30 hover:bg-rose-600/25",
    };
  
  // Ensure proper disabled state handling
  const isDisabled = disabled || (props as any).disabled;
  
  return (
    <button
      className={cn(
        "inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2 text-sm transition-colors focus:outline-none focus:ring-2 focus:ring-accent-gold/40 focus:ring-offset-2",
        isDisabled ? "disabled:cursor-not-allowed disabled:opacity-50" : "",
        styles[variant],
        className
      )}
      disabled={isDisabled}
      aria-disabled={isDisabled}
      {...props}
    >
      {props.children}
    </button>
  );
}

/* ── Form controls ─────────────────────────────────────────────── */

const fieldCls =
  "w-full rounded-xl border border-workspace bg-workspace-subtle px-3 py-2 text-sm text-primary placeholder:text-secondary outline-none focus:border-accent-gold focus:ring-1 focus:ring-accent-gold/40 transition-colors";

export function Input({ 
  className, 
  required, 
  disabled, 
  id,
  ...props 
}: InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      className={cn(fieldCls, className)}
      required={required}
      disabled={disabled}
      id={id}
      aria-required={required}
      aria-disabled={disabled}
      {...props}
    />
  );
}

export function Select({ 
  className, 
  required, 
  disabled, 
  id,
  children, 
  ...props 
}: SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <select
      className={cn(fieldCls, "appearance-none", className)}
      required={required}
      disabled={disabled}
      id={id}
      aria-required={required}
      aria-disabled={disabled}
      {...props}
    >
      {children}
    </select>
  );
}

export function Textarea({ 
  className, 
  required, 
  disabled, 
  id,
  ...props 
}: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <textarea
      className={cn(fieldCls, "min-h-24", className)}
      required={required}
      disabled={disabled}
      id={id}
      aria-required={required}
      aria-disabled={disabled}
      {...props}
    />
  );
}

export function Field({
  label,
  error,
  children,
  className,
  required,
}: {
  label: string;
  error?: string;
  children: ReactNode;
  className?: string;
  required?: boolean;
}) {
  const id = useId();
  const errorId = error ? id : undefined;
  
  return (
    <label className={cn("block", className)} htmlFor={errorId ? undefined : undefined}>
      <span className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-muted">
        {label}
        {required && <span className="text-rose-400 ml-1" aria-label="required">*</span>}
      </span>
      {children}
      {error && (
        <span 
          id={errorId}
          className="mt-1 block text-xs text-rose-400"
          role="alert"
          aria-live="polite"
        >
          {error}
        </span>
      )}
    </label>
  );
}

export function Toggle({
  checked,
  onChange,
  label,
  id,
  disabled,
  hideLabel,
}: {
  checked: boolean;
  onChange: (v: boolean) => void;
  label?: string;
  id?: string;
  disabled?: boolean;
  // When true the label is used only as the accessible name (aria-label);
  // nothing is rendered visually. For dense table rows that need a compact
  // switch. Existing form usages leave this off and keep their visible label.
  hideLabel?: boolean;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      aria-labelledby={label && id && !hideLabel ? id : undefined}
      tabIndex={disabled ? -1 : 0}
      onClick={() => !disabled && onChange(!checked)}
      onKeyDown={(e: ReactKeyboardEvent<HTMLButtonElement>) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          if (!disabled) {
            onChange(!checked);
          }
        }
      }}
      disabled={disabled}
      className="flex items-center gap-2 text-sm text-secondary"
    >
      <span
        className={cn(
          "relative h-5 w-9 rounded-full transition-colors",
          checked ? "bg-accent-gold" : "bg-workspace-subtle"
        )}
      >
        <span
          className={cn(
            "absolute top-0.5 h-4 w-4 rounded-full bg-primary transition-all",
            checked ? "left-4.5" : "left-0.5"
          )}
        />
      </span>
      {label && !hideLabel && <span id={id}>{label}</span>}
    </button>
  );
}

/* ── Feedback ──────────────────────────────────────────────────── */

export function LoadingSkeleton({ className }: { className?: string }) {
  return (
    <div className={cn("animate-pulse rounded-2xl bg-panel-2/60", className)} />
  );
}

export function MetricCard({
  title,
  value,
  icon: Icon,
  hint,
  trend,
}: {
  title: string;
  value: string | number;
  icon: ComponentType<SVGProps<SVGSVGElement>>;
  hint?: string;
  trend?: { value: number; label: string };
}) {
  return (
    <Card className="p-5 bg-workspace-card border border-workspace">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs font-medium uppercase tracking-wider text-secondary">{title}</p>
          <p className="mt-2 text-2xl font-semibold text-primary">{value}</p>
          {hint && <p className="mt-1 text-xs text-secondary">{hint}</p>}
          {trend && (
            <p className={cn("mt-1 text-xs font-medium", trend.value >= 0 ? "text-success" : "text-destructive")}>
              {trend.value >= 0 ? "↑" : "↓"} {Math.abs(trend.value)}% {trend.label}
            </p>
          )}
        </div>
        <div className="rounded-xl bg-accent-gold-light p-2.5">
          <Icon className="h-5 w-5 text-accent-gold" />
        </div>
      </div>
    </Card>
  );
}

export function Badge({ status, children }: { status?: string; children: ReactNode }) {
  const style = (status && STATUS_STYLES[status]) || "bg-workspace-subtle text-secondary border border-workspace/50";
  return (
    <span className={cn("inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium capitalize", style)}>
      {children}
    </span>
  );
}

export function Spinner({ label = "Loading…" }: { label?: string }) {
  return (
    <div role="status" aria-live="polite" className="flex flex-col items-center justify-center gap-3 py-20 text-secondary">
      <LoaderCircle className="h-8 w-8 animate-spin text-accent-gold" />
      <p className="text-sm">{label}</p>
    </div>
  );
}

export function EmptyState({
  title,
  description,
  action,
}: {
  title: string;
  description?: string;
  action?: ReactNode;
}) {
  return (
    <div className="flex flex-col items-center justify-center gap-2 rounded-2xl border border-dashed border-workspace py-16 text-center">
      <div className="mb-1 flex h-12 w-12 items-center justify-center rounded-full bg-workspace-subtle">
        <Inbox className="h-6 w-6 text-accent-gold" />
      </div>
      <p className="font-medium text-primary">{title}</p>
      {description && <p className="max-w-sm text-sm text-secondary">{description}</p>}
      {action && <div className="mt-3">{action}</div>}
    </div>
  );
}

/* ── ActionMenu ─────────────────────────────────────────────────── */

export function ActionMenu({
  items,
  trigger,
}: {
  items: { label: string; destructive?: boolean; onClick: () => void }[];
  trigger: ReactNode;
}) {
  return (
    <div className="relative inline-flex">
      <details className="group">
        <summary className="list-none cursor-pointer rounded-lg p-2 text-muted hover:bg-panel-2 hover:text-white">
          {trigger ?? <span className="text-xs">Actions</span>}
        </summary>
        <div className="absolute right-0 z-20 mt-2 w-40 overflow-hidden rounded-xl border border-edge bg-panel shadow-xl">
          {items.map((item, i) => (
            <button
              key={i}
              onClick={item.onClick}
              className={cn(
                "block w-full text-left px-4 py-2 text-sm transition-colors hover:bg-panel-2",
                item.destructive ? "text-rose-400" : "text-stone-200"
              )}
            >
              {item.label}
            </button>
          ))}
        </div>
      </details>
    </div>
  );
}

/* ── Toast / Toaster ──────────────────────────────────────────── */

type Toast = { id: number; title: string; description?: string; status?: "success" | "error" | "info" };

const toastColors: Record<string, string> = {
  success: "border-emerald-500/40 text-emerald-300",
  error: "border-rose-500/40 text-rose-300",
  info: "border-blue-500/40 text-blue-300",
};

export function Toaster({ toasts }: { toasts: Toast[] }) {
  return (
    <div aria-live="polite" aria-atomic="true" className="fixed bottom-4 right-4 z-50 flex flex-col gap-2">
      {toasts.map((t) => (
        <div
          key={t.id}
          role="alert"
          className={cn(
            "rounded-xl border bg-workspace-card px-4 py-3 shadow-2xl backdrop-blur",
            toastColors[t.status || ""] || "border-workspace text-secondary"
          )}
        >
          <p className="text-sm font-medium">{t.title}</p>
          {t.description && <p className="text-xs text-secondary">{t.description}</p>}
        </div>
      ))}
    </div>
  );
}

/* ── Modal ─────────────────────────────────────────────────────── */

export function Modal({
  open,
  onClose,
  title,
  children,
  wide,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
  wide?: boolean;
}) {
  const panelRef = useRef<HTMLDivElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);

  // Close on Escape + trap focus inside the dialog while open
  useEffect(() => {
    if (!open) return;
    const controller = new AbortController();

    const previouslyFocused = document.activeElement as HTMLElement | null;
    const panel = panelRef.current;
    titleRef.current?.focus();

    const focusableSelector =
      'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        onClose();
        return;
      }
      if (e.key === "Tab" && panel) {
        const focusable = Array.from(
          panel.querySelectorAll<HTMLElement>(focusableSelector)
        ).filter((el) => !el.hasAttribute("disabled"));
        if (focusable.length === 0) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    document.addEventListener("keydown", onKeyDown, { signal: controller.signal });

    return () => {
      controller.abort();
      previouslyFocused?.focus?.();
    };
  }, [open, onClose]);

  if (!open) return null;
  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/70 p-0 backdrop-blur-sm sm:items-center sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby={title}
      onClick={onClose}
    >
      <div
        ref={panelRef}
        tabIndex={-1}
        className={cn(
          "max-h-[92vh] w-full overflow-y-auto rounded-t-2xl border border-workspace bg-workspace-card p-6 shadow-2xl outline-none sm:rounded-2xl",
          wide ? "sm:max-w-3xl" : "sm:max-w-lg"
        )}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-5 flex items-center justify-between">
          <h2 
            ref={titleRef}
            id="modal-title"
            className="text-lg font-semibold text-primary"
          >
            {title}
          </h2>
          <button 
            onClick={onClose} 
            aria-label="Close dialog" 
            className="rounded-lg p-1.5 text-secondary hover:bg-workspace-subtle hover:text-primary focus:outline-none focus:ring-2 focus:ring-accent-gold/40 focus:ring-offset-2"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}
