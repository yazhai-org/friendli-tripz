import { NextRequest, NextResponse } from 'next/server';
import { requirePermission, AuthorizationError } from '@/lib/rbac/authorize';
import { createServiceRoleClient } from '@/lib/supabase/service';
import { isValidRole, AdminRole, canManageTargetRole } from '@/lib/rbac/roles';
import { logActivity } from '@/lib/rbac/audit';
import { createAdminNotification } from '@/lib/rbac/notifications';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { fullName, email, role, departmentId, phone } = body;

    // Validate input fields
    if (!fullName || typeof fullName !== 'string' || fullName.trim().length === 0) {
      return NextResponse.json(
        { success: false, error: 'Full Name is required.' },
        { status: 400 }
      );
    }

    if (!email || typeof email !== 'string' || !email.includes('@')) {
      return NextResponse.json(
        { success: false, error: 'Valid email address is required.' },
        { status: 400 }
      );
    }

    if (!role || !isValidRole(role)) {
      return NextResponse.json(
        { success: false, error: 'Invalid role selection.' },
        { status: 400 }
      );
    }

    if (role === 'owner') {
      return NextResponse.json(
        { success: false, error: 'Owner role cannot be assigned via invitation. Use Transfer Ownership.' },
        { status: 400 }
      );
    }

    // 1. Authorize caller has 'team.invite' permission and can manage target role
    const caller = await requirePermission('team.invite', role as AdminRole);

    if (!canManageTargetRole(caller.role, role as AdminRole)) {
      return NextResponse.json(
        { success: false, error: `You do not have authority to invite a user with the '${role}' role.` },
        { status: 403 }
      );
    }

    const trimmedEmail = email.trim().toLowerCase();
    const trimmedName = fullName.trim();
    const trimmedPhone = phone ? String(phone).trim() : null;

    const serviceClient = createServiceRoleClient();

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

    // 2. Check existing user/profile state before issuing invitation
    const { data: usersPage } = await serviceClient.auth.admin.listUsers({
      page: 1,
      perPage: 1000,
    });
    const matchedAuthUser = usersPage?.users?.find(
      (u) => u.email?.toLowerCase().trim() === trimmedEmail
    );

    if (matchedAuthUser) {
      const { data: existingProfile } = await serviceClient
        .from('admin_profiles')
        .select('id, role, is_active, status')
        .eq('id', matchedAuthUser.id)
        .maybeSingle();

      if (existingProfile) {
        if (existingProfile.is_active && existingProfile.status === 'active') {
          return NextResponse.json(
            { success: false, error: 'User already has an active admin profile.' },
            { status: 409 }
          );
        }

        if (
          (!existingProfile.is_active && existingProfile.status !== 'invited') ||
          ['inactive', 'suspended', 'deactivated'].includes(existingProfile.status || '')
        ) {
          return NextResponse.json(
            {
              success: false,
              error: 'Inactive or suspended admin accounts cannot be reactivated via invite. Use team status activation.',
            },
            { status: 403 }
          );
        }
      }
    }

    // 3. Send Invitation via Supabase Auth Admin API
    const { data: inviteData, error: inviteError } = await serviceClient.auth.admin.inviteUserByEmail(
      trimmedEmail,
      {
        redirectTo,
        data: {
          full_name: trimmedName,
          phone: trimmedPhone,
        },
      }
    );

    if (inviteError || !inviteData.user) {
      console.error('Supabase Auth invite error:', inviteError);
      return NextResponse.json(
        { success: false, error: 'Failed to send invitation email.' },
        { status: 400 }
      );
    }

    const invitedUserId = inviteData.user.id;

    // 4. Create or update pending invited profile (remains is_active=false until invite acceptance)
    const { error: profileError } = await serviceClient
      .from('admin_profiles')
      .upsert({
        id: invitedUserId,
        full_name: trimmedName,
        phone: trimmedPhone,
        role: role,
        department_id: departmentId || null,
        is_active: false,
        status: 'invited',
        created_by: caller.userId,
        updated_at: new Date().toISOString(),
      });

    if (profileError) {
      console.error('Admin profile upsert error:', profileError);
    }

    // Expire any stale pending invitations for this email before creating a fresh one
    await serviceClient
      .from('admin_invitations')
      .update({ status: 'expired' })
      .eq('email', trimmedEmail)
      .eq('status', 'pending');

    // 5. Record invitation record in admin_invitations table
    await serviceClient.from('admin_invitations').insert({
      email: trimmedEmail,
      full_name: trimmedName,
      phone: trimmedPhone,
      role,
      department_id: departmentId || null,
      invited_by: caller.userId,
      status: 'pending',
    });

    // 5. Write activity audit log & notification
    await logActivity({
      actorId: caller.userId,
      targetType: 'invitation',
      targetId: invitedUserId,
      action: 'invite',
      newData: {
        email: trimmedEmail,
        name: trimmedName,
        role,
        department_id: departmentId,
      },
      req,
    });

    await createAdminNotification({
      title: 'Team Invitation Sent',
      body: `${caller.fullName} invited ${trimmedName} (${role.toUpperCase()}) to Friendli Admin.`,
      type: 'team_joined',
      link: '/admin/team?tab=invitations',
    });

    return NextResponse.json({
      success: true,
      message: `Invitation email sent successfully to ${trimmedEmail}.`,
      user: {
        id: invitedUserId,
        email: trimmedEmail,
        fullName: trimmedName,
        role,
      },
    });
  } catch (error: any) {
    if (error instanceof AuthorizationError) {
      return NextResponse.json({ success: false, error: error.message }, { status: error.status });
    }
    console.error('Invite API error:', error);
    return NextResponse.json(
      { success: false, error: 'An unexpected server error occurred.' },
      { status: 500 }
    );
  }
}
