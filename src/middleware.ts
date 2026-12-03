import { NextRequest, NextResponse } from 'next/server';
import { createServerClient } from '@supabase/ssr';
import { sanitizeSupabaseUrl } from '@/lib/supabase/client';

export async function middleware(request: NextRequest) {
  let response = NextResponse.next({
    request: {
      headers: request.headers,
    },
  });

  const url = request.nextUrl;
  const hostname = request.headers.get('host') || '';

  // Admin Subdomain Preparation for production (admin.friendlitripz.com)
  const isAdminSubdomain = hostname.startsWith('admin.');
  const isAdminPath = url.pathname.startsWith('/admin') || isAdminSubdomain;

  // Partner portal paths that require authentication
  const isPartnerPortal =
    url.pathname.startsWith('/driver') ||
    url.pathname.startsWith('/hotel-portal') ||
    url.pathname.startsWith('/vendor-portal') ||
    url.pathname.startsWith('/tour-leader');

  // Skip middleware for static assets, public API, etc.
  if (
    url.pathname.startsWith('/_next') ||
    url.pathname.startsWith('/api/enquiries') ||
    url.pathname.includes('.')
  ) {
    return response;
  }

  // Hide customer-facing tour package routes while preserving future architecture
  if (url.pathname === '/packages' || url.pathname.startsWith('/packages/') || url.pathname === '/search') {
    return NextResponse.redirect(new URL('/travel-assistance', request.url));
  }

  // Public admin pages that do not require an active admin profile
  const publicAdminPaths = ['/admin/login', '/admin/set-password', '/admin/access-denied'];
  if (publicAdminPaths.includes(url.pathname)) {
    return response;
  }

  // Helper: create Supabase client for session verification
  const createSupabaseMiddlewareClient = () => {
    const supabaseUrl = sanitizeSupabaseUrl(process.env.NEXT_PUBLIC_SUPABASE_URL);
    const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';

    return createServerClient(supabaseUrl, supabaseAnonKey, {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
          response = NextResponse.next({
            request,
          });
          cookiesToSet.forEach(({ name, value, options }) =>
            response.cookies.set(name, value, options)
          );
        },
      },
    });
  };

  // Partner portal route protection (driver, hotel, vendor, tour-leader)
  if (isPartnerPortal) {
    const supabase = createSupabaseMiddlewareClient();

    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      const loginUrl = new URL('/admin/login', request.url);
      loginUrl.searchParams.set('returnTo', url.pathname);
      return NextResponse.redirect(loginUrl);
    }

    const { data: profile } = await supabase
      .from('admin_profiles')
      .select('role, is_active, status')
      .eq('id', user.id)
      .maybeSingle();

    const isActiveStaff =
      Boolean(profile) &&
      profile!.is_active === true &&
      (!profile!.status || profile!.status === 'active') &&
      ['owner', 'admin', 'operations'].includes(profile!.role);

    const hasPartnerPortalClaim =
      typeof user.app_metadata?.portal_role === 'string' &&
      ['driver', 'hotel', 'vendor', 'tour_leader'].includes(user.app_metadata.portal_role);

    if (!isActiveStaff && !hasPartnerPortalClaim) {
      const accessDeniedUrl = new URL('/admin/access-denied?reason=forbidden', request.url);
      return NextResponse.redirect(accessDeniedUrl);
    }

    return response;
  }

  // Admin route protection
  if (isAdminPath) {
    const supabase = createSupabaseMiddlewareClient();

    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      const loginUrl = new URL('/admin/login', request.url);
      return NextResponse.redirect(loginUrl);
    }

    // Verify active admin profile strictly in database — never auto-provision from middleware
    const { data: profile, error: profileError } = await supabase
      .from('admin_profiles')
      .select('role, is_active, status')
      .eq('id', user.id)
      .maybeSingle();

    if (profileError || !profile) {
      const accessDeniedUrl = new URL('/admin/access-denied?reason=unauthorized', request.url);
      return NextResponse.redirect(accessDeniedUrl);
    }

    if (!profile.is_active || (profile.status && profile.status !== 'active')) {
      const accessDeniedUrl = new URL('/admin/access-denied?reason=inactive', request.url);
      return NextResponse.redirect(accessDeniedUrl);
    }

    const { isValidRole } = await import('@/lib/rbac/roles');
    const { hasModuleAccess } = await import('@/lib/rbac/permissions');

    if (!isValidRole(profile.role) || !hasModuleAccess(profile.role, url.pathname)) {
      const forbiddenUrl = new URL('/admin/access-denied?reason=forbidden', request.url);
      return NextResponse.redirect(forbiddenUrl);
    }
  }

  return response;
}

export const config = {
  matcher: [
    '/admin/:path*',
    '/driver/:path*',
    '/hotel-portal/:path*',
    '/vendor-portal/:path*',
    '/tour-leader/:path*',
    '/packages',
    '/packages/:path*',
    '/search',
  ],
};
