/**
 * Accept Invitation API
 * POST /api/auth/accept-invitation
 *
 * Validates an invitation token server-side and marks it accepted,
 * linking it to the newly created auth user's profile.
 *
 * Body: { token: string, profileId: string }
 */

import { NextRequest, NextResponse } from "next/server";
import { getSupabaseAdmin } from "@/lib/supabase/server";
import { getInvitationByToken, acceptInvitation, logInvitationAccepted } from "@/lib/team/invitations";

export async function POST(req: NextRequest) {
  try {
    const { token, profileId } = await req.json();

    if (!token || !profileId) {
      return NextResponse.json(
        { error: "Token and profile ID are required" },
        { status: 400 }
      );
    }

    const admin = await getSupabaseAdmin();

    // Validate the invitation server-side using the token hash
    const invitation = await getInvitationByToken(admin, token);

    if (!invitation) {
      return NextResponse.json(
        { error: "Invalid invitation token" },
        { status: 404 }
      );
    }

    const validation = await (() => {
      // Reuse validateInvitationToken logic but we already have the record
      if (invitation.status === "accepted") {
        return { valid: false, error: "Invitation already used" };
      }
      if (invitation.status === "revoked") {
        return { valid: false, error: "Invitation was revoked" };
      }
      if (invitation.status === "expired") {
        return { valid: false, error: "Invitation has expired" };
      }
      const expiresAt = new Date(invitation.expires_at);
      if (new Date() > expiresAt) {
        return { valid: false, error: "Invitation has expired" };
      }
      return { valid: true };
    })();

    if (!validation.valid) {
      return NextResponse.json({ error: validation.error }, { status: 409 });
    }

    // Accept the invitation (links it to the new profile, status=pending guard)
    await acceptInvitation(admin, token, profileId);

    // Log acceptance
    await logInvitationAccepted(admin, invitation.id, profileId);

    return NextResponse.json({
      message: "Invitation accepted",
      roleId: invitation.role_id,
      email: invitation.email,
    });
  } catch (error: any) {
    console.error("[Accept Invitation] error:", error);
    return NextResponse.json(
      { error: error?.message ?? "Internal server error" },
      { status: 500 }
    );
  }
}
