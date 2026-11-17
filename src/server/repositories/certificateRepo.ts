import { prisma } from '@/lib/prisma';
import { UserCertificate } from '@prisma/client';

export type CertificateWithUser = UserCertificate & {
  user: {
    id: string;
    name: string | null;
    email: string | null;
    avatarUrl: string | null;
    college: {
      id: string;
      name: string;
      code: string | null;
      district: string | null;
      state: string | null;
    } | null;
    department: {
      id: string;
      name: string;
      code: string | null;
    } | null;
  };
};

export interface CreateCertificateInput {
  userId: string;
  certificateNumber: string;
  title: string;
  description?: string | null;
  pdfUrl?: string | null;
  verificationHash: string;
  metadata?: string | null;
  issuedAt?: Date;
}

export interface ICertificateRepository {
  createCertificate(data: CreateCertificateInput): Promise<UserCertificate>;
  findByCertificateId(certificateId: string): Promise<CertificateWithUser | null>;
  findById(id: string): Promise<UserCertificate | null>;
  findByNumber(certificateNumber: string): Promise<CertificateWithUser | null>;
  findByHash(hash: string): Promise<CertificateWithUser | null>;
  listUserCertificates(userId: string): Promise<UserCertificate[]>;
  countCertificates(): Promise<number>;
}

export class CertificateRepository implements ICertificateRepository {
  async createCertificate(data: CreateCertificateInput): Promise<UserCertificate> {
    return prisma.userCertificate.create({
      data: {
        userId: data.userId,
        certificateNumber: data.certificateNumber,
        title: data.title,
        description: data.description,
        pdfUrl: data.pdfUrl,
        verificationHash: data.verificationHash,
        metadata: data.metadata,
        issuedAt: data.issuedAt ?? new Date(),
      },
    });
  }

  async findByCertificateId(certificateId: string): Promise<CertificateWithUser | null> {
    return prisma.userCertificate.findFirst({
      where: {
        OR: [
          { certificateNumber: certificateId },
          { id: certificateId },
          { verificationHash: certificateId },
        ],
      },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            avatarUrl: true,
            college: {
              select: {
                id: true,
                name: true,
                code: true,
                district: true,
                state: true,
              },
            },
            department: {
              select: {
                id: true,
                name: true,
                code: true,
              },
            },
          },
        },
      },
    });
  }

  async findById(id: string): Promise<UserCertificate | null> {
    return prisma.userCertificate.findUnique({
      where: { id },
    });
  }

  async findByNumber(certificateNumber: string): Promise<CertificateWithUser | null> {
    return this.findByCertificateId(certificateNumber);
  }

  async findByHash(hash: string): Promise<CertificateWithUser | null> {
    return this.findByCertificateId(hash);
  }

  async listUserCertificates(userId: string): Promise<UserCertificate[]> {
    return prisma.userCertificate.findMany({
      where: { userId },
      orderBy: { issuedAt: 'desc' },
    });
  }

  async countCertificates(): Promise<number> {
    return prisma.userCertificate.count();
  }
}

export const certificateRepo = new CertificateRepository();
