import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { authService } from '@/server/services/authService';
import { ConsentType, DataRequestType } from '@prisma/client';

/**
 * Helper to identify authenticated user from request session.
 */
async function getAuthUserId(request: NextRequest): Promise<string | null> {
  const cookieToken = request.cookies.get('thozhil_session')?.value;
  const authHeader = request.headers.get('authorization');
  const headerToken = authHeader?.startsWith('Bearer ')
    ? authHeader.substring(7).trim()
    : undefined;

  const sessionToken = cookieToken || headerToken;
  if (!sessionToken) return null;

  const validation = await authService.validateSession(sessionToken);
  return validation.valid && validation.userId ? validation.userId : null;
}

/**
 * GET /api/consent - Returns legal document versions and the user's active consents/preferences
 */
export async function GET(request: NextRequest) {
  try {
    const userId = await getAuthUserId(request);

    // Fetch active legal document versions
    const legalDocuments = await prisma.legalDocumentVersion.findMany({
      orderBy: { effectiveAt: 'desc' },
    });

    if (!userId) {
      return NextResponse.json({
        success: true,
        legalDocuments,
        userConsent: null,
      });
    }

    const [consentRecords, cookiePreference, dataRequests] = await Promise.all([
      prisma.consentRecord.findMany({
        where: { userId },
        orderBy: { consentedAt: 'desc' },
        include: {
          document: {
            select: {
              title: true,
              version: true,
              slug: true,
            },
          },
        },
      }),
      prisma.cookiePreference.findUnique({
        where: { userId },
      }),
      prisma.dataRequest.findMany({
        where: { userId },
        orderBy: { createdAt: 'desc' },
      }),
    ]);

    return NextResponse.json({
      success: true,
      legalDocuments,
      userConsent: {
        consentRecords,
        cookiePreference,
        dataRequests,
      },
    });
  } catch (error) {
    console.error('Error in GET /api/consent:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to retrieve legal and consent details.' },
      { status: 500 }
    );
  }
}

/**
 * POST /api/consent - Records legal consent, cookie preferences, or GDPR data requests
 */
export async function POST(request: NextRequest) {
  try {
    let body: any;
    try {
      body = await request.json();
    } catch {
      return NextResponse.json(
        { success: false, error: 'Invalid JSON request body.' },
        { status: 400 }
      );
    }

    const userId = await getAuthUserId(request);
    const forwardedFor = request.headers.get('x-forwarded-for');
    const realIp = request.headers.get('x-real-ip');
    const ipAddress = forwardedFor
      ? forwardedFor.split(',')[0].trim()
      : realIp?.trim() || '127.0.0.1';
    const userAgent = request.headers.get('user-agent') || undefined;

    // 1. GDPR / DPDP Data Request (EXPORT, DELETION, CORRECTION, ACCESS)
    if (body.action === 'DATA_REQUEST' || body.dataRequest || body.requestType) {
      if (!userId) {
        return NextResponse.json(
          { success: false, error: 'Authentication required to submit data requests.' },
          { status: 401 }
        );
      }

      const reqType = (body.requestType || body.dataRequest?.type || body.type) as DataRequestType;
      const validTypes: DataRequestType[] = ['EXPORT', 'DELETION', 'CORRECTION', 'ACCESS'];

      if (!reqType || !validTypes.includes(reqType)) {
        return NextResponse.json(
          {
            success: false,
            error: `Invalid data request type. Must be one of: ${validTypes.join(', ')}`,
          },
          { status: 400 }
        );
      }

      const details = body.details || body.dataRequest?.details || null;

      const dataRequest = await prisma.dataRequest.create({
        data: {
          userId,
          type: reqType,
          details,
          status: 'PENDING',
        },
      });

      return NextResponse.json({
        success: true,
        message: 'GDPR / DPDP data request submitted successfully.',
        dataRequest,
      });
    }

    // 2. Cookie Preferences
    if (body.action === 'COOKIE_PREFERENCES' || body.cookiePreferences || body.preferences) {
      const prefs = body.cookiePreferences || body.preferences || body;

      const necessary = true; // Always strictly necessary
      const functional = Boolean(prefs.functional);
      const analytics = Boolean(prefs.analytics);
      const marketing = Boolean(prefs.marketing);

      if (userId) {
        const savedPreference = await prisma.cookiePreference.upsert({
          where: { userId },
          create: {
            userId,
            necessary,
            functional,
            analytics,
            marketing,
          },
          update: {
            functional,
            analytics,
            marketing,
          },
        });

        return NextResponse.json({
          success: true,
          message: 'Cookie preferences saved.',
          cookiePreference: savedPreference,
        });
      }

      // Anonymous visitor cookie preference
      return NextResponse.json({
        success: true,
        message: 'Cookie preferences acknowledged.',
        cookiePreference: {
          necessary,
          functional,
          analytics,
          marketing,
        },
      });
    }

    // 3. Legal Document Consent Recording
    if (body.consentType || body.action === 'RECORD_CONSENT') {
      if (!userId) {
        return NextResponse.json(
          { success: false, error: 'Authentication required to record legal consent.' },
          { status: 401 }
        );
      }

      const consentType = body.consentType as ConsentType;
      const validConsentTypes: ConsentType[] = [
        'TERMS_OF_SERVICE',
        'PRIVACY_POLICY',
        'COOKIE_POLICY',
        'MARKETING_COMMUNICATIONS',
      ];

      if (!consentType || !validConsentTypes.includes(consentType)) {
        return NextResponse.json(
          {
            success: false,
            error: `Invalid consentType. Must be one of: ${validConsentTypes.join(', ')}`,
          },
          { status: 400 }
        );
      }

      let documentId = body.documentId;
      if (!documentId) {
        const slug =
          body.slug ||
          consentType.toLowerCase().replace(/_/g, '-');

        const doc = await prisma.legalDocumentVersion.findFirst({
          where: { slug },
          orderBy: { effectiveAt: 'desc' },
        });

        if (doc) {
          documentId = doc.id;
        } else {
          const newDoc = await prisma.legalDocumentVersion.create({
            data: {
              title: consentType.replace(/_/g, ' '),
              slug,
              version: '1.0',
              content: `Official policy for ${consentType}.`,
            },
          });
          documentId = newDoc.id;
        }
      }

      const isConsented = body.isConsented !== undefined ? Boolean(body.isConsented) : true;

      const consentRecord = await prisma.consentRecord.create({
        data: {
          userId,
          documentId,
          consentType,
          isConsented,
          ipAddress,
          userAgent,
        },
      });

      return NextResponse.json({
        success: true,
        message: 'Consent recorded successfully.',
        consentRecord,
      });
    }

    return NextResponse.json(
      { success: false, error: 'Unrecognized consent operation or invalid payload.' },
      { status: 400 }
    );
  } catch (error) {
    console.error('Error in POST /api/consent:', error);
    return NextResponse.json(
      { success: false, error: 'An error occurred while processing consent.' },
      { status: 500 }
    );
  }
}
