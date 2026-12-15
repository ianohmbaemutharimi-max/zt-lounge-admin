import { redirect } from "next/navigation";

export default function AuthCallbackPage({
  searchParams,
}: {
  searchParams: { code?: string; error?: string; error_description?: string };
}) {
  if (searchParams.error) {
    redirect("/login?error=confirmation_failed");
  }
  if (searchParams.code) {
    redirect("/login?confirmation_success=1");
  }
  redirect("/login");
}
