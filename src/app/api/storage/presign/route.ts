import { getSessionUser } from '@/lib/authSession';
import { storageProvider } from '@/server/providers/storageProvider';
import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';

const presignRequestSchema = z.object({
  filename: z
    .string()
    .trim()
    .min(1, 'Filename is required')
    .max(255, 'Filename is too long'),
  contentType: z
    .string()
    .trim()
    .min(1, 'Content type is required'),
  folder: z
    .string()
    .trim()
    .regex(/^[a-zA-Z0-9_\-/]+$/, 'Invalid folder path')
    .optional()
    .default('submissions'),
  expiresInSeconds: z
    .coerce
    .number()
    .int()
    .min(60)
    .max(86400)
    .optional()
    .default(3600),
});

export async function POST(request: NextRequest) {
  try {
    const user = await getSessionUser(request);
    if (!user) {
      return NextResponse.json(
        { success: false, error: 'Unauthorized. Sign in to generate upload URLs.' },
        { status: 401 }
      );
    }

    let body: any;
    try {
      body = await request.json();
    } catch {
      return NextResponse.json(
        { success: false, error: 'Invalid JSON body' },
        { status: 400 }
      );
    }

    const parsed = presignRequestSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          success: false,
          error: 'Validation failed',
          details: parsed.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    const { filename, contentType, folder, expiresInSeconds } = parsed.data;

    // Sanitize filename and construct collision-resistant key
    const sanitizedFilename = filename.replace(/[^a-zA-Z0-9.-]/g, '_');
    const key = `${folder}/${user.id}_${Date.now()}_${sanitizedFilename}`;

    const presignedData = await storageProvider.generatePresignedUploadUrl(
      key,
      contentType,
      expiresInSeconds
    );

    return NextResponse.json(
      {
        success: true,
        uploadUrl: presignedData.uploadUrl,
        fileKey: presignedData.fileKey,
        publicUrl: presignedData.publicUrl,
        headers: presignedData.headers,
        method: presignedData.method,
        expiresInSeconds: presignedData.expiresInSeconds,
      },
      { status: 200 }
    );
  } catch (error: any) {
    console.error('[POST /api/storage/presign] Error:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to generate presigned upload URL' },
      { status: 500 }
    );
  }
}
