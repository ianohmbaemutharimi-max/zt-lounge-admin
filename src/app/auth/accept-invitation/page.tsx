"use client";

import { useState, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { BrandLogo } from "@/components/BrandLogo";

function AcceptInvitationForm() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const token = searchParams.get("token") ?? "";
  const invitedEmail = searchParams.get("email") ?? "";

  const [email, setEmail] = useState(invitedEmail);
  const [fullName, setFullName] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);



  const handleSubmit = async (e: React.FormEvent) => {
      e.preventDefault();
      setError(null);
      setLoading(true);

      try {
        if (!token) {
          setError("Invalid invitation link — no token provided.");
          setLoading(false);
          return;
        }
        if (!email || !password || !fullName) {
          setError("Please fill in all fields.");
          setLoading(false);
          return;
        }

        // Accept invitation via the server-only endpoint. This creates the auth
        // account via the service-role admin API and activates the profile —
        // NO public signUp path is exposed.
        const acceptRes = await fetch("/api/invitations/accept", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ token, email, password, fullName }),
        });

        const acceptData = await acceptRes.json().catch(() => ({}));
        if (!acceptRes.ok) {
          setError(acceptData.error || "Failed to accept invitation.");
          setLoading(false);
          return;
        }

        if (acceptData.error) {
          setError(acceptData.error);
          setLoading(false);
          return;
        }

        // Invitation accepted successfully — redirect to login.
        router.push("/login?message=Account+created.+Please+sign+in.");
      } catch (err: any) {
        setError(err?.message ?? "Something went wrong.");
        setLoading(false);
      }
  };

  if (!token) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-ink px-4">
        <div className="w-full max-w-md">
          <div className="mb-8 text-center">
            <BrandLogo imgClassName="mx-auto mb-4 h-16 w-16 rounded ring-2 ring-gold/40" />
            <h1 className="text-3xl font-bold text-white">Invitation Invalid</h1>
          </div>
          <div className="rounded-2xl border border-edge bg-panel p-8 text-center">
            <p className="text-stone-300 mb-6">
              This invitation link is missing or invalid. Please ask your
              administrator to send you a new invitation.
            </p>
            <Link href="/login" className="text-gold hover:underline">
              ← Back to sign in
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-ink px-4">
      <div className="w-full max-w-md">
        <div className="mb-8 text-center">
          <BrandLogo imgClassName="mx-auto mb-4 h-16 w-16 rounded ring-2 ring-gold/40" />
          <h1 className="text-3xl font-bold text-white">Accept Invitation</h1>
          <p className="mt-2 text-sm text-muted">
            Set up your ZT Lounge team account
          </p>
        </div>

        <form onSubmit={handleSubmit} className="rounded-2xl border border-edge bg-panel p-8">
          {error && (
            <div className="mb-4 rounded-xl border border-rose-500/40 bg-rose-500/10 p-3 text-sm text-rose-400" role="alert">
              {error}
            </div>
          )}

          <div className="space-y-4">
            <div>
              <label htmlFor="email" className="mb-1.5 block text-sm font-medium text-stone-200">
                Email
              </label>
              <input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                readOnly
                className="w-full rounded-xl border border-edge bg-ink px-4 py-2.5 text-white placeholder:text-stone-500 focus:border-gold focus:outline-none"
                placeholder="you@ztlounge.com"
                autoComplete="email"
              />
            </div>

            <div>
              <label htmlFor="full_name" className="mb-1.5 block text-sm font-medium text-stone-200">
                Full Name
              </label>
              <input
                id="full_name"
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                required
                className="w-full rounded-xl border border-edge bg-ink px-4 py-2.5 text-white placeholder:text-stone-500 focus:border-gold focus:outline-none"
                placeholder="Jane Doe"
                autoComplete="name"
              />
            </div>

            <div>
              <label htmlFor="password" className="mb-1.5 block text-sm font-medium text-stone-200">
                Password
              </label>
              <input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                minLength={8}
                className="w-full rounded-xl border border-edge bg-ink px-4 py-2.5 text-white placeholder:text-stone-500 focus:border-gold focus:outline-none"
                placeholder="••••••••"
                autoComplete="new-password"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-xl bg-gold py-2.5 font-semibold text-black hover:bg-gold/90 disabled:opacity-50"
              aria-busy={loading}
            >
              {loading ? "Creating account…" : "Accept Invitation"}
            </button>
          </div>
        </form>

        <p className="mt-6 text-center text-xs text-muted">
          Already have an account?{" "}
          <Link href="/login" className="text-gold hover:underline">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}

export default function AcceptInvitationPage() {
  return (
    <Suspense fallback={<div className="p-4 text-center text-muted">Loading...</div>}>
      <AcceptInvitationForm />
    </Suspense>
  );
}
