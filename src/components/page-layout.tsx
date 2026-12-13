"use client";

import { ReactNode } from "react";
import { Card } from "@/components/ui";

interface PageLayoutProps {
  title: string;
  subtitle?: string;
  actions?: ReactNode;
  children: ReactNode;
  className?: string;
}

export function PageLayout({ title, subtitle, actions, children, className }: PageLayoutProps) {
  return (
    <div className={className}>
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-primary" id="page-title">{title}</h1>
          {subtitle && <p className="mt-1 text-sm text-secondary" id="page-subtitle">{subtitle}</p>}
        </div>
        {actions && <div className="flex flex-wrap items-center gap-2" aria-labelledby="page-title">{actions}</div>}
      </div>
      
      <Card className="p-6">
        {children}
      </Card>
    </div>
  );
}