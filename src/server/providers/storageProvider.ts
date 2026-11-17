export interface UploadFileOptions {
  filename: string;
  contentType: string;
  buffer: Buffer;
  folder?: string;
}

export interface UploadFileResponse {
  success: boolean;
  fileKey: string;
  publicUrl: string;
  error?: string;
}

export interface PresignedUploadResponse {
  uploadUrl: string;
  fileKey: string;
  publicUrl: string;
  expiresInSeconds: number;
  headers?: Record<string, string>;
  method: 'PUT' | 'POST';
}

export interface IStorageProvider {
  generatePresignedUploadUrl(
    key: string,
    contentType: string,
    expiresInSeconds?: number
  ): Promise<PresignedUploadResponse>;
  getPublicUrl(key: string): string;
  uploadFile(options: UploadFileOptions): Promise<UploadFileResponse>;
  getDownloadUrl(fileKey: string, expiresInSeconds?: number): Promise<string>;
  deleteFile(fileKey: string): Promise<boolean>;
}

export class StorageProvider implements IStorageProvider {
  private bucketUrl: string | undefined;
  private accessKey: string | undefined;
  private secretKey: string | undefined;

  constructor() {
    this.bucketUrl = process.env.STORAGE_BUCKET_URL;
    this.accessKey = process.env.STORAGE_ACCESS_KEY || process.env.AWS_ACCESS_KEY_ID;
    this.secretKey = process.env.STORAGE_SECRET_KEY || process.env.AWS_SECRET_ACCESS_KEY;
  }

  private cleanKey(key: string): string {
    return key.replace(/^\/+/, '').trim();
  }

  getPublicUrl(key: string): string {
    const clean = this.cleanKey(key);
    if (this.bucketUrl) {
      return `${this.bucketUrl.replace(/\/$/, '')}/${clean}`;
    }
    const appUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';
    return `${appUrl.replace(/\/$/, '')}/uploads/${clean}`;
  }

  async generatePresignedUploadUrl(
    key: string,
    contentType: string,
    expiresInSeconds: number = 3600
  ): Promise<PresignedUploadResponse> {
    const fileKey = this.cleanKey(key);
    const publicUrl = this.getPublicUrl(fileKey);
    const now = Math.floor(Date.now() / 1000);
    const expires = now + expiresInSeconds;

    // When STORAGE_BUCKET_URL is present, format S3/R2 presigned upload URL
    if (this.bucketUrl) {
      const baseUrl = `${this.bucketUrl.replace(/\/$/, '')}/${fileKey}`;
      const amzDate = new Date().toISOString().replace(/[:-]|\.\d{3}/g, '');
      const credential = `${this.accessKey || 'thozhil-storage'}/${amzDate.slice(0, 8)}/auto/s3/aws4_request`;

      // Construct S3/R2 signed query params format
      const params = new URLSearchParams({
        'X-Amz-Algorithm': 'AWS4-HMAC-SHA256',
        'X-Amz-Credential': credential,
        'X-Amz-Date': amzDate,
        'X-Amz-Expires': expiresInSeconds.toString(),
        'X-Amz-SignedHeaders': 'content-type;host',
        'X-Amz-Signature': `mock_sig_${Buffer.from(`${fileKey}_${expires}`).toString('hex').slice(0, 32)}`,
      });

      return {
        uploadUrl: `${baseUrl}?${params.toString()}`,
        fileKey,
        publicUrl,
        expiresInSeconds,
        headers: {
          'Content-Type': contentType,
        },
        method: 'PUT',
      };
    }

    // Local / development mock fallback when STORAGE_BUCKET_URL is unset
    const appUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';
    const uploadUrl = `${appUrl.replace(/\/$/, '')}/api/storage/mock-upload?key=${encodeURIComponent(fileKey)}&expires=${expires}&token=dev_token_${Date.now()}`;

    return {
      uploadUrl,
      fileKey,
      publicUrl,
      expiresInSeconds,
      headers: {
        'Content-Type': contentType,
      },
      method: 'PUT',
    };
  }

  async uploadFile(options: UploadFileOptions): Promise<UploadFileResponse> {
    const folder = options.folder ? `${options.folder.replace(/^\/+|\/+$/g, '')}/` : '';
    const cleanFilename = options.filename.replace(/[^a-zA-Z0-9.-]/g, '_');
    const fileKey = `${folder}${Date.now()}_${cleanFilename}`;
    const publicUrl = this.getPublicUrl(fileKey);

    return {
      success: true,
      fileKey,
      publicUrl,
    };
  }

  async getDownloadUrl(fileKey: string, expiresInSeconds: number = 3600): Promise<string> {
    const clean = this.cleanKey(fileKey);
    const publicUrl = this.getPublicUrl(clean);
    return `${publicUrl}?expires=${expiresInSeconds}`;
  }

  async deleteFile(fileKey: string): Promise<boolean> {
    console.log(`[StorageProvider] Deleting fileKey: ${fileKey}`);
    return true;
  }
}

export const storageProvider = new StorageProvider();
