"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronRight, Search, Menu } from "lucide-react";
import { useSidebar } from "@/components/sidebar";
import { Input } from "@/components/ui";
import { cn } from "@/lib/utils";

interface BreadcrumbItem {
  label: string;
  href?: string;
}

export function Header() {
  const pathname = usePathname();
  const { toggle } = useSidebar();
  const [today, setToday] = useState<string>("");
  const [searchQuery, setSearchQuery] = useState("");

  // Generate breadcrumbs based on current path
  const generateBreadcrumbs = (): BreadcrumbItem[] => {
    const segments = pathname.split("/").filter(Boolean);
    const breadcrumbs: BreadcrumbItem[] = [
      { label: "Dashboard", href: "/dashboard" }
    ];

    segments.forEach((segment, index) => {
      const href = `/${segments.slice(0, index + 1).join("/")}`;
      const label = segment.charAt(0).toUpperCase() + segment.slice(1);
      breadcrumbs.push({ label, href });
    });

    return breadcrumbs;
  };

  // Format date safely after mount
  const [isClient, setIsClient] = useState(
    typeof window !== "undefined"
  );
  

  
  if (isClient) {
    setToday(
      new Date().toLocaleDateString("en-KE", {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric",
      })
    );
  }

  const breadcrumbs = generateBreadcrumbs();

  return (
    <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-workspace bg-workspace/90 px-4 backdrop-blur sm:px-6">
      <div className="flex items-center gap-4">
        {/* Mobile menu button */}
        <button
          onClick={toggle}
          className="rounded-lg p-2 text-secondary hover:bg-workspace-subtle lg:hidden"
          aria-label="Open menu"
        >
          <Menu className="h-5 w-5" />
        </button>

        {/* Breadcrumbs */}
        <nav className="hidden md:flex items-center gap-1 text-sm" aria-label="Breadcrumb">
          <Link
            href="/dashboard"
            className="flex items-center gap-1 text-secondary hover:text-primary"
            aria-label="Go to dashboard"
          >
            <span className="h-4 w-4 flex items-center justify-center">🏠</span>
          </Link>
          {breadcrumbs.slice(1).map((item, index) => (
            <div key={index} className="flex items-center gap-1">
              <ChevronRight className="h-3 w-3 text-secondary" />
              {item.href ? (
                <Link
                  href={item.href}
                  className="text-secondary hover:text-primary transition-colors"
                  aria-current={pathname === item.href ? "page" : undefined}
                >
                  {item.label}
                </Link>
              ) : (
                <span className="text-primary" aria-current="page">
                  {item.label}
                </span>
              )}
            </div>
          ))}
        </nav>

        {/* Date display */}
        <p className="hidden text-sm text-secondary sm:block" aria-live="polite">
          {today}
        </p>
      </div>

      <div className="flex items-center gap-3">
        {/* Search input */}
        <div className="hidden md:block">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-secondary" />
            <Input
              type="search"
              placeholder="Search…"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9 w-64"
              aria-label="Search"
            />
          </div>
        </div>

        {/* User controls */}
        <div className="flex items-center gap-3">
          <button className="rounded-lg p-2 text-secondary hover:bg-workspace-subtle" aria-label="Search">
            <Search className="h-5 w-5" />
          </button>
          {/* User identity + log out control will be added here */}
        </div>
      </div>
    </header>
  );
}