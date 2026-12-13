"use client";

import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import {
  CalendarCheck,
  Users,
  Sparkles,
  Inbox,
  Activity,
  Bell,
  Image,
  ArrowRight,
} from "lucide-react";
import { Card, Spinner, EmptyState, Badge, MetricCard } from "@/components/ui";
import { PageLayout } from "@/components/page-layout";
import { useDashboardStats } from "@/lib/api";
import { formatTime, formatDate, timeAgo } from "@/lib/utils";
import { NAV_ENTRIES, type NavEntry } from "@/lib/constants/nav";

interface RecentBooking {
  id: string;
  bookingNumber: string;
  customerName: string;
  serviceName: string;
  bookingDate: string;
  bookingTime: string;
  status: string;
}

interface ActivityItem {
  id: string;
  actor: string;
  action: string;
  details?: string;
  createdAt: string;
}

interface NotificationItem {
  id: string;
  title: string;
  body?: string;
  isRead: boolean;
  createdAt: string;
}

function MediaLibraryCard() {
  const { data, isLoading } = useQuery({
    queryKey: ["media", "summary"],
    queryFn: async () => {
      const res = await fetch("/api/media?summary=true");
      if (!res.ok) throw new Error("Failed to fetch media summary");
      return res.json();
    },
  });

  return (
    <Card className="p-5">
      <div className="flex items-start justify-between">
        <div>
          <div className="flex items-center gap-2 mb-2">
            {/* eslint-disable-next-line jsx-a11y/alt-text */}
            <Image className="h-5 w-5 text-accent-gold" />
            <h3 className="text-sm font-semibold text-primary">Media Library</h3>
          </div>
          <p className="text-xs text-secondary mb-4">
            Manage images and media used across your CMS
          </p>
        </div>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-3 gap-4 mb-4">
          <div className="text-center">
            <div className="h-8 w-16 bg-workspace-subtle animate-pulse rounded mx-auto mb-1" />
            <p className="text-xs text-secondary">Assets</p>
          </div>
          <div className="text-center">
            <div className="h-8 w-16 bg-workspace-subtle animate-pulse rounded mx-auto mb-1" />
            <p className="text-xs text-secondary">Usage</p>
          </div>
          <div className="text-center">
            <div className="h-8 w-16 bg-workspace-subtle animate-pulse rounded mx-auto mb-1" />
            <p className="text-xs text-secondary">Buckets</p>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-3 gap-4 mb-4">
          <div className="text-center">
            <p className="text-2xl font-bold text-accent-gold">{data?.totalAssets ?? 0}</p>
            <p className="text-xs text-secondary">Assets</p>
          </div>
          <div className="text-center">
            <p className="text-2xl font-bold text-accent-gold">{data?.totalUsage ?? 0}</p>
            <p className="text-xs text-secondary">Usage</p>
          </div>
          <div className="text-center">
            <p className="text-2xl font-bold text-accent-gold">{data?.uniqueBuckets ?? 0}</p>
            <p className="text-xs text-secondary">Buckets</p>
          </div>
        </div>
      )}

      <Link
        href="/dashboard/media"
        className="flex items-center justify-center gap-2 rounded-xl bg-accent-gold-light px-4 py-2.5 text-sm font-medium text-accent-gold transition-colors hover:bg-accent-gold-hover"
      >
        Open Media Library
        <ArrowRight className="h-4 w-4" />
      </Link>
    </Card>
  );
}

export function DashboardOverview() {
  const { data: rawData, isLoading, isError, refetch } = useDashboardStats();
const data = (rawData ?? {}) as any;

  if (isLoading) return <Spinner label="Loading today's overview…" />;
  if (isError || !rawData)
    return (
      <div className="flex flex-col items-center gap-2 px-4 py-10 text-center text-sm text-muted">
        <p>Couldn&apos;t load dashboard.</p>
        <button type="button" onClick={() => refetch()} className="text-gold hover:underline">
          Retry
        </button>
      </div>
    );

  const c = data.cards ?? {};

  return (
    <PageLayout
      title="Today's Overview"
      subtitle="Everything happening at ZT Lounge Meru, at a glance."
    >
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-3 xl:grid-cols-4">
        <MetricCard title="Today's Bookings" value={c.todays_bookings ?? 0} icon={CalendarCheck} hint={`${c.pending_bookings ?? 0} pending overall`} />
        <MetricCard title="Total Customers" value={c.total_customers ?? 0} icon={Users} />
        <MetricCard title="Active Services" value={c.active_services ?? 0} icon={Sparkles} />
        <MetricCard title="Pending Messages" value={c.pending_messages ?? 0} icon={Inbox} />
      </div>

      <MediaLibraryCard />



      <Card className="overflow-hidden">
        <div className="border-b border-workspace px-5 py-4">
          <h3 className="text-sm font-semibold text-primary">Recent Bookings</h3>
        </div>
        {(data.recentBookings ?? []).length === 0 ? (
          <EmptyState title="No bookings yet" description="New reservations will appear here." />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <caption className="sr-only">Recent bookings at ZT Lounge</caption>
              <thead>
                <tr className="border-b border-workspace bg-workspace-subtle/60 text-xs uppercase tracking-wider text-secondary">
                  <th className="px-5 py-3">Booking</th>
                  <th className="px-5 py-3">Customer</th>
                  <th className="px-5 py-3">Service</th>
                  <th className="px-5 py-3">Date</th>
                  <th className="px-5 py-3">Time</th>
                  
                  <th className="px-5 py-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-workspace/60">
                {(data.recentBookings ?? []).map((b: RecentBooking) => (
                  <tr key={b.id} className="hover:bg-workspace-subtle/40">
                    <td className="whitespace-nowrap px-5 py-3 font-medium text-accent-gold">{b.bookingNumber}</td>
                    <td className="whitespace-nowrap px-5 py-3">{b.customerName ?? "—"}</td>
                    <td className="whitespace-nowrap px-5 py-3 text-secondary">{b.serviceName ?? "—"}</td>
                    <td className="whitespace-nowrap px-5 py-3 text-secondary">{formatDate(b.bookingDate)}</td>
                    <td className="whitespace-nowrap px-5 py-3 text-secondary">{formatTime(b.bookingTime)}</td>
                    
                    <td className="whitespace-nowrap px-5 py-3"><Badge status={b.status}>{b.status}</Badge></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card className="p-5">
          <h3 className="mb-4 flex items-center gap-2 text-sm font-semibold text-primary">
            <Activity className="h-4 w-4 text-accent-gold" /> Recent Admin Activity
          </h3>
          {(data.activity ?? []).length === 0 ? (
            <p className="py-8 text-center text-sm text-secondary">No activity recorded yet.</p>
          ) : (
            <ul className="space-y-3">
              {(data.activity ?? []).map((a: ActivityItem) => (
                <li key={a.id} className="flex items-start gap-3 rounded-xl bg-workspace-subtle/50 px-3 py-2.5">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-accent-gold" />
                  <div className="min-w-0">
                    <p className="text-sm text-secondary">
                      <span className="font-medium text-primary">{a.actor}</span> {a.action}
                    </p>
                    {a.details && <p className="wrap-anywhere text-xs text-secondary">{a.details}</p>}
                  </div>
                  <span className="ml-auto shrink-0 text-xs text-secondary">{timeAgo(a.createdAt)}</span>
                </li>
              ))}
            </ul>
          )}
        </Card>

        <Card className="p-5">
          <h3 className="mb-4 flex items-center gap-2 text-sm font-semibold text-primary">
            <Bell className="h-4 w-4 text-accent-gold" /> Notifications
          </h3>
          {(data.notifications ?? []).length === 0 ? (
            <p className="py-8 text-center text-sm text-muted">You&#39;re all caught up.</p>
          ) : (
            <ul className="space-y-3">
              {(data.notifications ?? []).map((n: NotificationItem) => (
                <li key={n.id} className="flex items-start gap-3 rounded-xl bg-workspace-subtle/50 px-3 py-2.5">
                  <span className={`mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full ${n.isRead ? "bg-workspace" : "bg-accent-gold"}`} />
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-secondary">{n.title}</p>
                    {n.body && <p className="wrap-anywhere text-xs text-secondary">{n.body}</p>}
                  </div>
                  <span className="ml-auto shrink-0 text-xs text-secondary">{timeAgo(n.createdAt)}</span>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>
      <Card className="p-5">
        <h3 className="mb-4 flex items-center gap-2 text-sm font-semibold text-primary">
          <ArrowRight className="h-4 w-4 text-accent-gold" /> Quick Access
        </h3>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4">
          {NAV_ENTRIES.flatMap((e: NavEntry) => ("children" in e ? e.children : [e])).map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className="flex items-center gap-2 rounded-xl border border-workspace/50 bg-workspace-subtle/40 px-3 py-2.5 text-sm text-secondary transition hover:border-accent-gold/60 hover:text-accent-gold"
              >
                <Icon className="h-4 w-4 shrink-0 text-accent-gold" />
                <span className="truncate">{item.label}</span>
              </Link>
            );
          })}
        </div>
      </Card>
    </PageLayout>
  );
}
