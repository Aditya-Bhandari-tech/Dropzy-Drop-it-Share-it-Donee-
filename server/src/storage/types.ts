export interface EncryptedFileInfo {
  name: string;
  originalSize: number;
  encryptedSize: number;
  type: string;
  storageKey: string;
  ivHex: string;
  authTagHex: string;
  downloaded?: boolean;
}

export interface StoredTransfer {
  code: string;
  files: EncryptedFileInfo[];
  totalSize: number;
  message?: string;
  createdAt: number;
  expiresAt: number;
  downloadCount: number;
  maxDownloads: number;
  deleteOnReceive: boolean;
  isEncrypted: boolean;
  storageProvider: "supabase" | "disk";
}

export interface StorageProvider {
  name: string;
  save(storageKey: string, buffer: Buffer): Promise<void>;
  read(storageKey: string): Promise<Buffer | null>;
  delete(storageKey: string): Promise<boolean>;
  deleteFolder(folderKey: string): Promise<void>;
}
