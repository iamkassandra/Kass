import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';
import { withAuth, AuthenticatedRequest } from '@/middleware/auth';
import { pythonAgentService } from '@/lib/services/PythonAgentService';

const MODELS_DIR = path.resolve(process.cwd(), 'models');

function resolveSafeGgufDestination(rawFilename: string): string {
  const cleanName = path.basename(String(rawFilename || '').trim()).replace(/[^a-zA-Z0-9._-]/g, '-');
  if (!cleanName || !cleanName.toLowerCase().endsWith('.gguf')) {
    throw new Error('Uploaded file must have a .gguf extension.');
  }
  if (!fs.existsSync(MODELS_DIR)) {
    fs.mkdirSync(MODELS_DIR, { recursive: true, mode: 0o755 });
  }
  const resolved = path.resolve(MODELS_DIR, cleanName);
  if (!resolved.startsWith(MODELS_DIR + path.sep)) {
    throw new Error('Invalid destination path outside models directory.');
  }
  return resolved;
}

export const GET = withAuth(async () => {
  try {
    const data = await pythonAgentService.listGgufModels();
    return NextResponse.json(data);
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error?.message || 'Failed to inspect GGUF models' },
      { status: 500 }
    );
  }
});

export const POST = withAuth(async (req: AuthenticatedRequest) => {
  try {
    const contentType = req.headers.get('content-type') || '';

    if (contentType.includes('multipart/form-data')) {
      const formData = await req.formData();
      const file = formData.get('file');
      if (!(file instanceof File)) {
        return NextResponse.json(
          { success: false, error: 'A .gguf file field named "file" is required.' },
          { status: 400 }
        );
      }
      if (file.size < 16) {
        return NextResponse.json(
          { success: false, error: 'Uploaded file is too small to be a valid GGUF binary.' },
          { status: 400 }
        );
      }
      const buffer = Buffer.from(await file.arrayBuffer());
      if (buffer.subarray(0, 4).toString('ascii') !== 'GGUF') {
        return NextResponse.json(
          { success: false, error: 'Invalid binary header: file does not begin with GGUF magic bytes.' },
          { status: 400 }
        );
      }

      const destPath = resolveSafeGgufDestination(file.name);
      const tmpPath = `${destPath}.tmp`;
      fs.writeFileSync(tmpPath, buffer);
      fs.renameSync(tmpPath, destPath);

      const selected = await pythonAgentService.selectGgufModel(path.basename(destPath));
      const listing = await pythonAgentService.listGgufModels();
      return NextResponse.json({
        success: true,
        activeGguf: selected.activeGguf,
        models: listing.models,
      });
    }

    const body = await req.json();
    const action = String(body?.action || 'select').trim();

    if (action === 'create_starter') {
      const res = await pythonAgentService.createStarterGguf(
        String(body?.filename || 'kommandara-memory-core.gguf'),
        body?.modelName ? String(body.modelName) : undefined
      );
      return NextResponse.json({
        success: true,
        activeGguf: res.model,
        models: res.models,
      });
    }

    const filename = String(body?.filename || '').trim();
    if (!filename) {
      return NextResponse.json(
        { success: false, error: 'GGUF filename is required.' },
        { status: 400 }
      );
    }

    const selected = await pythonAgentService.selectGgufModel(filename);
    const listing = await pythonAgentService.listGgufModels();
    return NextResponse.json({
      success: true,
      activeGguf: selected.activeGguf,
      models: listing.models,
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error?.message || 'GGUF operation failed' },
      { status: 400 }
    );
  }
});
