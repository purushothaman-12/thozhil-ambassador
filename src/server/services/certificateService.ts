import crypto from 'node:crypto';
import { sha256 } from '@/lib/crypto';
import { certificateRepo, CertificateWithUser } from '../repositories/certificateRepo';
import { notificationService } from './notificationService';
import { NotificationType, UserCertificate } from '@prisma/client';

export interface IssueCertificateParams {
  userId: string;
  title: string;
  type?: string;
  description?: string | null;
  metadata?: Record<string, unknown> | string | null;
  pdfUrl?: string | null;
}

export interface VerifyCertificateResult {
  valid: boolean;
  certificate: CertificateWithUser | null;
  message: string;
}

export interface ICertificateService {
  issueCertificate(params: IssueCertificateParams): Promise<UserCertificate>;
  getPublicCertificate(certificateId: string): Promise<VerifyCertificateResult>;
  verifyCertificate(certificateId: string): Promise<VerifyCertificateResult>;
  getUserCertificates(userId: string): Promise<UserCertificate[]>;
}

export class CertificateService implements ICertificateService {
  /**
   * Generates a unique certificate number and cryptographic verification hash,
   * stores the record, and notifies the student.
   */
  async issueCertificate(params: IssueCertificateParams): Promise<UserCertificate> {
    const year = new Date().getFullYear();
    const randomHex = crypto.randomBytes(4).toString('hex').toUpperCase();
    const certificateNumber = `THZ-${year}-${randomHex}`;

    // Cryptographic hash for tamper-proof verification
    const verificationHash = sha256(
      `${certificateNumber}:${params.userId}:${Date.now()}:${crypto.randomBytes(8).toString('hex')}`
    );

    const serializedMetadata =
      typeof params.metadata === 'object' && params.metadata !== null
        ? JSON.stringify({ ...params.metadata, type: params.type || 'COMPLETION' })
        : typeof params.metadata === 'string'
        ? params.metadata
        : params.type
        ? JSON.stringify({ type: params.type })
        : null;

    const certificate = await certificateRepo.createCertificate({
      userId: params.userId,
      certificateNumber,
      title: params.title,
      description: params.description,
      pdfUrl: params.pdfUrl,
      verificationHash,
      metadata: serializedMetadata,
      issuedAt: new Date(),
    });

    // Notify the user about their newly issued certificate
    try {
      await notificationService.createNotification(
        params.userId,
        'Certificate Issued!',
        `Congratulations! You have been awarded the certificate: "${params.title}". Number: ${certificateNumber}.`,
        NotificationType.CERTIFICATE_ISSUED,
        `/verify/certificate/${certificateNumber}`
      );
    } catch (err) {
      console.warn(`[certificateService] Failed to dispatch certificate notification:`, err);
    }

    return certificate;
  }

  /**
   * Resolves a public certificate by certificate number, ID, or hash.
   */
  async getPublicCertificate(certificateId: string): Promise<VerifyCertificateResult> {
    if (!certificateId || !certificateId.trim()) {
      return {
        valid: false,
        certificate: null,
        message: 'Invalid certificate identifier provided.',
      };
    }

    const cert = await certificateRepo.findByCertificateId(certificateId.trim());

    if (!cert) {
      return {
        valid: false,
        certificate: null,
        message: 'No certificate found with the provided identifier.',
      };
    }

    return {
      valid: true,
      certificate: cert,
      message: 'Certificate successfully verified and authentic.',
    };
  }

  /**
   * Alias for getPublicCertificate to satisfy interface compatibility.
   */
  async verifyCertificate(certificateId: string): Promise<VerifyCertificateResult> {
    return this.getPublicCertificate(certificateId);
  }

  async getUserCertificates(userId: string): Promise<UserCertificate[]> {
    return certificateRepo.listUserCertificates(userId);
  }
}

export const certificateService = new CertificateService();
