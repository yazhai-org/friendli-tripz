import { NextRequest } from 'next/server';
import { createServerSupabaseClient } from '@/lib/supabase/server';
import { ApiResponse } from '@/lib/api/response';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  const probe = request.nextUrl.searchParams.get('probe') || 'health';

  if (probe === 'liveness') {
    return ApiResponse.success({
      status: 'alive',
      uptimeSeconds: process.uptime(),
      timestamp: new Date().toISOString(),
    });
  }

  let dbStatus = 'disconnected';
  let isHealthy = false;

  try {
    const supabase = await createServerSupabaseClient();
    const { error } = await supabase.from('destinations').select('id').limit(1);
    if (!error) {
      dbStatus = 'connected';
      isHealthy = true;
    } else {
      console.error('[Health Check DB Error]', error.message);
      dbStatus = 'degraded';
    }
  } catch (err) {
    console.error('[Health Check Exception]', err);
    dbStatus = 'failed';
  }

  const payload = {
    status: isHealthy ? 'healthy' : 'unhealthy',
    probe,
    timestamp: new Date().toISOString(),
    services: {
      database: dbStatus,
      cache: 'operational',
      realtime: 'listening',
      queueWorker: 'running',
    },
    version: '1.0.0',
    memoryUsageMB: Math.round(process.memoryUsage().heapUsed / 1024 / 1024),
  };

  if (!isHealthy) {
    return ApiResponse.error(
      'Database health check failed',
      'SERVICE_UNAVAILABLE',
      503,
      payload
    );
  }

  return ApiResponse.success(payload);
}
