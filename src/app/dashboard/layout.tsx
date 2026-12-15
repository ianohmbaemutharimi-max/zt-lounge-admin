import type { ReactNode } from "react";
import { Sidebar } from "@/components/sidebar";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/auth/server";
import { BrandLogo } from "@/components/BrandLogo";
import { Header } from "@/components/header";
import { PageLayout } from "@/components/page-layout";

export default async function DashboardLayout({ children }: { children: ReactNode }) {
  const auth = await requireAdmin();

  if (!auth.ok) {
    redirect("/login");
  }

  // NOTE: The root layout (src/app/layout.tsx) already mounts <Providers>
  // (a single QueryClientProvider + AuthProvider). Nesting another <Providers>
  // here would create a second, isolated QueryClient — causing cache
  // divergence and the "No QueryClient set" runtime exception in hooks
  // mounted under a different client instance.
  return (
    <div className="min-h-screen bg-workspace">
      <Sidebar />
      <div className="lg:pl-64">
        <Header />
        <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
          <PageLayout title="Dashboard Overview">
            {children}
          </PageLayout>
        </main>
      </div>
      <footer className="border-t border-workspace bg-workspace-subtle py-4">
        <div className="max-w-7xl mx-auto px-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <BrandLogo imgClassName="h-8 w-8" />
            <span className="text-sm text-secondary">ZT Lounge Control Studio</span>
          </div>
          <div className="text-sm text-secondary">
            &copy; {new Date().getFullYear()} ZT Lounge Meru
          </div>
        </div>
      </footer>
    </div>
  );
}
