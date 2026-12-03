import { NextRequest, NextResponse } from 'next/server';
import { createServiceRoleClient } from '@/lib/supabase/service';
import { logActivity } from '@/lib/rbac/audit';
import { createAdminNotification } from '@/lib/rbac/notifications';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { userId, email } = body;

    if (!userId || !email) {
      return NextResponse.json(
        { success: false, error: 'User ID and email are required.' },
        { status: 400 }
      );
    }

    const { createServerSupabaseClient } = await import('@/lib/supabase/server');
    const authSupabase = await createServerSupabaseClient();
    const {
      data: { user },
      error: authErr,
    } = await authSupabase.auth.getUser();

    if (authErr || !user || user.id !== userId) {
      return NextResponse.json(
        { success: false, error: 'Authentication required.' },
        { status: 401 }
      );
    }

    const cleanEmail = (email || '').toLowerCase().trim();
    const authenticatedEmail = (user.email || '').toLowerCase().trim();

    if (!authenticatedEmail || authenticatedEmail !== cleanEmail || !user.email_confirmed_at) {
      return NextResponse.json(
        { success: false, error: 'Authenticated email verification failed.' },
        { status: 403 }
      );
    }

    const serviceClient = createServiceRoleClient();
    const nowIso = new Date().toISOString();

    // 1. Check existing admin profile first to prevent reactivating inactive admins
    //    or overwriting/downgrading existing active admins.
    const { data: existingProfile } = await serviceClient
      .from('admin_profiles')
      .select('id, role, is_active, status')
      .eq('id', user.id)
      .maybeSingle();

    if (existingProfile) {
      const isInactiveOrSuspended =
        (!existingProfile.is_active && existingProfile.status !== 'invited') ||
        ['inactive', 'suspended', 'deactivated'].includes(existingProfile.status || '');

      if (isInactiveOrSuspended) {
        return NextResponse.json(
          {
            success: false,
            error: 'Deactivated or suspended admin accounts cannot be reactivated via invitation acceptance.',
          },
          { status: 403 }
        );
      }

      if (existingProfile.is_active && existingProfile.status === 'active') {
        // Still mark matching pending invitation accepted cleanly without altering active admin's role
        await serviceClient
          .from('admin_invitations')
          .update({ status: 'accepted', accepted_at: nowIso })
          .eq('email', authenticatedEmail)
          .eq('status', 'pending')
          .gt('expires_at', nowIso);

        return NextResponse.json({ success: true, preserved: true });
      }
    }

    // 2. Find latest pending, non-expired invitation strictly matching authenticated user email
    const { data: inv } = await serviceClient
      .from('admin_invitations')
      .select('id, email, phone, role, department_id, invited_by, full_name, status, expires_at')
      .eq('email', authenticatedEmail)
      .eq('status', 'pending')
      .gt('expires_at', nowIso)
      .order('created_at', { ascending: false })
      .limit(1)
      .maybeSingle();

    if (!inv) {
      return NextResponse.json(
        { success: false, error: 'No valid pending invitation found for this email.' },
        { status: 403 }
      );
    }

    const allowedProvisionRoles = ['admin', 'operations', 'support'] as const;
    if (!allowedProvisionRoles.includes(inv.role as (typeof allowedProvisionRoles)[number])) {
      return NextResponse.json(
        { success: false, error: 'Invitation role is invalid for provisioning.' },
        { status: 403 }
      );
    }

    // 3. Atomically mark invitation accepted only if still pending
    const { data: acceptedRows, error: invUpdateErr } = await serviceClient
      .from('admin_invitations')
      .update({
        status: 'accepted',
        accepted_at: nowIso,
      })
      .eq('id', inv.id)
      .eq('status', 'pending')
      .select('id');

    if (invUpdateErr || !acceptedRows || acceptedRows.length === 0) {
      return NextResponse.json(
        { success: false, error: 'Invitation has already been used or cancelled.' },
        { status: 409 }
      );
    }

    // 4. Provision or activate invited admin_profiles row
    let profileErr;
    if (existingProfile && existingProfile.status === 'invited') {
      const { error } = await serviceClient
        .from('admin_profiles')
        .update({
          full_name: inv.full_name || authenticatedEmail.split('@')[0],
          role: inv.role,
          department_id: inv.department_id || null,
          phone: inv.phone || null,
          status: 'active',
          is_active: true,
          updated_at: nowIso,
        })
        .eq('id', user.id)
        .eq('status', 'invited');
      profileErr = error;
    } else {
      const { error } = await serviceClient.from('admin_profiles').insert({
        id: user.id,
        full_name: inv.full_name || authenticatedEmail.split('@')[0],
        role: inv.role,
        department_id: inv.department_id || null,
        phone: inv.phone || null,
        status: 'active',
        is_active: true,
        updated_at: nowIso,
      });
      profileErr = error;
    }

    if (profileErr) {
      console.error('[invitation-accepted Profile Upsert Error]', profileErr);
    }

    // 4. Audit Log
    try {
      await logActivity({
        actorId: userId,
        targetType: 'invitation',
        targetId: inv?.id || userId,
        action: 'accept',
        newData: { email: cleanEmail, accepted_at: new Date().toISOString() },
        req,
      });
    } catch {
      // Fallback ignore
    }

    // 5. Notify owner
    try {
      if (inv?.invited_by) {
        await createAdminNotification({
          recipientId: inv.invited_by,
          title: 'Invitation Accepted',
          body: `${cleanEmail} has accepted their invitation and set up their password.`,
          type: 'invitation_accepted',
          link: '/admin/team',
        });
      }
    } catch {
      // Fallback ignore
    }

    return NextResponse.json({
      success: true,
      message: 'Invitation lifecycle completed successfully.',
    });
  } catch (error: any) {
    console.error('Invitation accepted API error:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to finalize invitation acceptance.' },
      { status: 500 }
    );
  }
}
