import { NextResponse } from 'next/server';
import { withAuth, AuthenticatedRequest } from '@/middleware/auth';
import { readWorkspaceState } from '@/lib/storage/WorkspaceStore';
import { buildPortableHtmlDocument } from '@/lib/ops/portableHtmlBuilder';

function inferOrigin(req: Request): string | undefined {
  try {
    const forwardedProto = req.headers.get('x-forwarded-proto');
    const forwardedHost = req.headers.get('x-forwarded-host') || req.headers.get('host');
    if (forwardedHost) {
      const proto = forwardedProto || (forwardedHost.includes('localhost') || forwardedHost.startsWith('127.') ? 'http' : 'https');
      return `${proto}://${forwardedHost}`;
    }
    const url = new URL(req.url);
    return url.origin;
  } catch {
    return undefined;
  }
}

function buildHtmlResponse(req: Request, payload?: any): NextResponse {
  const saved = readWorkspaceState() || {};
  const merged = payload && typeof payload === 'object' ? { ...saved, ...payload } : saved;

  const html = buildPortableHtmlDocument({
    serverOrigin: inferOrigin(req),
    exportEmail: merged?.settings?.exportEmail || merged?.exportEmail || 'theaucklandassistant@gmail.com',
    empires: Array.isArray(merged.empires) ? merged.empires : undefined,
    projects: Array.isArray(merged.projects) ? merged.projects : undefined,
    agents: Array.isArray(merged.agents) ? merged.agents : undefined,
    tasks: Array.isArray(merged.tasks) ? merged.tasks : undefined,
    workstationTasks: Array.isArray(merged.workstationTasks) ? merged.workstationTasks : undefined,
    notes: Array.isArray(merged.notes) ? merged.notes : undefined,
    alerts: Array.isArray(merged.alerts) ? merged.alerts : undefined,
    settings: merged.settings || undefined,
  });

  const filename = `kommandara-portal-${new Date().toISOString().slice(0, 10)}.html`;

  return new NextResponse(html, {
    status: 200,
    headers: {
      'Content-Type': 'text/html; charset=utf-8',
      'Content-Disposition': `attachment; filename="${filename}"`,
      'Cache-Control': 'no-store',
    },
  });
}

export const GET = withAuth(async (req: AuthenticatedRequest) => {
  try {
    return buildHtmlResponse(req);
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error?.message || 'Failed to generate portable HTML file' },
      { status: 500 }
    );
  }
});

export const POST = withAuth(async (req: AuthenticatedRequest) => {
  try {
    const body = await req.json().catch(() => ({}));
    return buildHtmlResponse(req, body);
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error?.message || 'Failed to generate portable HTML file' },
      { status: 500 }
    );
  }
});
