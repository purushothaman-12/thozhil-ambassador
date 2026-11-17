import { NextRequest, NextResponse } from 'next/server';
import { certificateService } from '@/server/services/certificateService';

export async function GET(
  _req: NextRequest,
  { params }: { params: { certificateId: string } }
) {
  try {
    const certificateId = params.certificateId;
    if (!certificateId || !certificateId.trim()) {
      return NextResponse.json(
        { success: false, valid: false, error: 'Certificate identifier is required' },
        { status: 400 }
      );
    }

    const result = await certificateService.getPublicCertificate(certificateId);

    if (!result.valid || !result.certificate) {
      return NextResponse.json(
        {
          success: false,
          valid: false,
          message: result.message || 'Certificate not found or invalid',
        },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      valid: true,
      message: result.message,
      certificate: {
        id: result.certificate.id,
        certificateNumber: result.certificate.certificateNumber,
        title: result.certificate.title,
        description: result.certificate.description,
        pdfUrl: result.certificate.pdfUrl,
        verificationHash: result.certificate.verificationHash,
        issuedAt: result.certificate.issuedAt,
        recipient: {
          name: result.certificate.user.name,
          college: result.certificate.user.college?.name ?? null,
          collegeCode: result.certificate.user.college?.code ?? null,
          department: result.certificate.user.department?.name ?? null,
        },
      },
    });
  } catch (error: any) {
    console.error(`[API /api/certificates/verify/${params.certificateId} GET] Error:`, error);
    return NextResponse.json(
      { success: false, valid: false, error: error.message || 'Failed to verify certificate' },
      { status: 500 }
    );
  }
}
