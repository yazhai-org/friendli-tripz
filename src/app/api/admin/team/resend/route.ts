import { NextRequest, NextResponse } from 'next/server';
import { requirePermission, AuthorizationError } from '@/lib/rbac/authorize';
import { createServiceRoleClient } from '@/lib/supabase/service';
import { canManageTargetRole, AdminRole } from '@/lib/rbac/roles';
import { logActivity } from '@/lib/rbac/audit';

export async function POST(req: NextRequest) {
  try {
    const caller = await requirePermission('team.invite');

    const body = await req.json();
    const { invitationId, email } = body;

    if (!invitationId || typeof invitationId !== 'string' || !email || typeof email !== 'string') {
      return NextResponse.json(
        { success: false, error: 'Valid invitation ID and email are required.' },
        { status: 400 }
      );
    }

    const cleanEmail = email.trim().toLowerCase();
    const serviceClient = createServiceRoleClient();

    const { data: inv, error: invErr } = await serviceClient
      .from('admin_invitations')
      .select('id, email, role, status')
      .eq('id', invitationId)
      .maybeSingle();

    if (invErr || !inv) {
      return NextResponse.json(
        { success: false, error: 'Invitation record not found.' },
        { status: 404 }
      );
    }

    if (inv.email.toLowerCase().trim() !== cleanEmail) {
      return NextResponse.json(
        { success: false, error: 'Invitation email mismatch.' },
        { status: 400 }
      );
    }

    if (!['pending', 'expired'].includes(inv.status)) {
      return NextResponse.json(
        { success: false, error: `Cannot resend an invitation with status '${inv.status}'.` },
        { status: 400 }
      );
    }

    if (inv.role === 'owner' || !canManageTargetRole(caller.role, inv.role as AdminRole)) {
      return NextResponse.json(
        { success: false, error: 'You do not have permission to resend this invitation.' },
        { status: 403 }
      );
    }

    // Determine production/development App URL dynamically
    let baseAppUrl = process.env.NEXT_PUBLIC_APP_URL || '';
    if (!baseAppUrl) {
      const host = req.headers.get('x-forwarded-host') || req.headers.get('host');
      const proto = req.headers.get('x-forwarded-proto') || 'https';
      if (host) {
        baseAppUrl = `${proto}://${host}`;
      } else {
        baseAppUrl = 'http://localhost:3000';
      }
    }
    const appUrl = baseAppUrl.replace(/\/$/, '');
    const redirectTo = `${appUrl}/admin/set-password`;

    // Resend invitation via Supabase Auth Admin API
    const { error: inviteError } = await serviceClient.auth.admin.inviteUserByEmail(
      cleanEmail,
      { redirectTo }
    );

    if (inviteError) {
      return NextResponse.json(
        { success: false, error: 'Failed to resend invitation.' },
        { status: 400 }
      );
    }

    await serviceClient
      .from('admin_invitations')
      .update({
        status: 'pending',
        expires_at: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
      })
      .eq('id', invitationId);

    await logActivity({
      actorId: caller.userId,
      targetType: 'invitation',
      targetId: invitationId || null,
      action: 'resend',
      newData: { email },
      req,
    });

    return NextResponse.json({
      success: true,
      message: `Invitation email resent successfully to ${email}.`,
    });
  } catch (error: any) {
    if (error instanceof AuthorizationError) {
      return NextResponse.json({ success: false, error: error.message }, { status: error.status });
    }
    console.error('Resend invitation error:', error);
    return NextResponse.json(
      { success: false, error: 'An unexpected server error occurred.' },
      { status: 500 }
    );
  }
}
