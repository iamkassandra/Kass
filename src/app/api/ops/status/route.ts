import { NextResponse } from 'next/server';
import { withAuth, AuthenticatedRequest } from '@/middleware/auth';
import { pythonAgentService } from '@/lib/services/PythonAgentService';

export const GET = withAuth(async (req: AuthenticatedRequest) => {
  try {
    const { searchParams } = new URL(req.url);
    const testPing = searchParams.get('test') === 'true';

    const pyStatus = await pythonAgentService.getStatus(testPing);
    const stripeConfigured = Boolean(process.env.STRIPE_SECRET_KEY?.trim());
    const githubConfigured = Boolean(process.env.GITHUB_TOKEN?.trim());
    const emailConfigured = Boolean(
      process.env.RESEND_API_KEY?.trim() && process.env.RESEND_FROM_EMAIL?.trim()
    );

    return NextResponse.json({
      success: true,
      aiConfigured: true,
      pythonAgentReady: pyStatus.pythonAgentReady,
      pythonVersion: pyStatus.pythonVersion,
      geminiConfigured: false,
      openaiConfigured: false,
      stripeConfigured,
      githubConfigured,
      emailConfigured,
      activeModel: pyStatus.activeModel,
      activeGguf: pyStatus.activeGguf,
      ggufModels: pyStatus.ggufModels,
      modelsDir: pyStatus.modelsDir,
      runtimeCapabilities: pyStatus.runtimeCapabilities,
      memoryStats: pyStatus.memoryStats,
      configuredGithubRepo: process.env.GITHUB_REPO?.trim() || null,
      pingResult: pyStatus.pingResult,
      timestamp: new Date().toISOString(),
    });
  } catch (error: any) {
    return NextResponse.json(
      {
        success: false,
        error: error?.message || 'Failed to query Python agent capabilities',
      },
      { status: 500 }
    );
  }
});
