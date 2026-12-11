import { NextResponse } from 'next/server';
import { withAuth, AuthenticatedRequest } from '@/middleware/auth';
import { pythonAgentService } from '@/lib/services/PythonAgentService';

export const GET = withAuth(async (req: AuthenticatedRequest) => {
  try {
    const { searchParams } = new URL(req.url);
    const search = searchParams.get('search') || '';
    const limit = Number(searchParams.get('limit') || 60);
    const data = await pythonAgentService.listMemories(search, limit);
    return NextResponse.json(data);
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error?.message || 'Failed to read Python agent memory' },
      { status: 500 }
    );
  }
});

export const POST = withAuth(async (req: AuthenticatedRequest) => {
  try {
    const body = await req.json();
    const title = String(body?.title || '').trim();
    const content = String(body?.content || '').trim();
    if (!content) {
      return NextResponse.json(
        { success: false, error: 'Memory content is required.' },
        { status: 400 }
      );
    }

    const res = await pythonAgentService.addMemory({
      title: title || content.slice(0, 64),
      content,
      memoryType: body?.memoryType || 'fact',
      agentScope: body?.agentScope || 'global',
      keywords: body?.keywords || '',
      importance: Number(body?.importance ?? 0.85),
      pinned: Boolean(body?.pinned ?? true),
    });

    return NextResponse.json(res, { status: 201 });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error?.message || 'Failed to store memory' },
      { status: 500 }
    );
  }
});

export const DELETE = withAuth(async (req: AuthenticatedRequest) => {
  try {
    const { searchParams } = new URL(req.url);
    const clearEpisodes = searchParams.get('clearEpisodes') === 'true';
    if (clearEpisodes) {
      const res = await pythonAgentService.clearEpisodes();
      return NextResponse.json(res);
    }

    const id = searchParams.get('id') || '';
    if (!id) {
      return NextResponse.json(
        { success: false, error: 'Memory id is required.' },
        { status: 400 }
      );
    }

    const res = await pythonAgentService.deleteMemory(id);
    return NextResponse.json(res);
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error?.message || 'Failed to delete memory' },
      { status: 500 }
    );
  }
});
