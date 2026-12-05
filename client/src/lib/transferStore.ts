export interface EncryptedFileInfo {
  name: string;
  originalSize: number;
  encryptedSize?: number;
  type: string;
  storageKey?: string;
  size?: number;
}

export interface StoredTransfer {
  code: string;
  files: {
    name: string;
    size: number;
    originalSize?: number;
    type: string;
  }[];
  totalSize: number;
  message?: string;
  createdAt: number;
  expiresAt: number;
  downloadCount?: number;
  maxDownloads?: number;
  deleteOnReceive?: boolean;
  isEncrypted?: boolean;
  storageProvider?: string;
}

export interface ShortenedUrl {
  slug: string;
  originalUrl: string;
  createdAt: number;
  clicks: number;
}
