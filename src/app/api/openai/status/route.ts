import { NextResponse } from 'next/server';
import { withAuth, AuthenticatedRequest } from '@/middleware/auth';
import { pythonAgentService } from '@/lib/services/PythonAgentService';

export const GET = withAuth(async (req: AuthenticatedRequest) => {
  try {
    const { searchParams } = new URL(req.url);
    const testPing = searchParams.get('test') === 'true';
    const pyStatus = await pythonAgentService.getStatus(testPing);

    return NextResponse.json({
      success: true,
      configured: true,
      pythonAgentReady: pyStatus.pythonAgentReady,
      geminiConfigured: false,
      openaiConfigured: false,
      model: pyStatus.activeModel,
      activeGguf: pyStatus.activeGguf,
      memoryStats: pyStatus.memoryStats,
      pingResult: pyStatus.pingResult,
      timestamp: new Date().toISOString(),
    });
  } catch (error: any) {
    return NextResponse.json(
      {
        success: false,
        configured: false,
        error: error?.message || 'Failed to query Python agent status',
      },
      { status: 500 }
    );
  }
});
