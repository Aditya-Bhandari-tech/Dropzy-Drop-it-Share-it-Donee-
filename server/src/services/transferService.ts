import path from "path";
import { StoredTransfer, EncryptedFileInfo } from "../storage/types";
import { encryptBuffer, decryptBuffer } from "../storage/crypto";
import { getStorageProvider } from "../storage/storageProvider";
import { TransferRepository } from "../db/transferRepository";
import JSZip from "jszip";

export class TransferService {
  private static provider = getStorageProvider();

  /**
   * Generate a random collision-free 6-digit code
   */
  static async generateCode(): Promise<string> {
    let code = "";
    let exists = true;
    let attempts = 0;

    while (exists && attempts < 15) {
      code = Math.floor(100000 + Math.random() * 900000).toString();
      exists = await TransferRepository.codeExists(code);
      attempts++;
    }

    return code;
  }

  /**
   * Create encrypted transfer and save to Supabase Database + Storage
   */
  static async createTransfer(params: {
    files: { name: string; buffer: Buffer; type: string }[];
    message?: string;
    expiryMinutes?: number;
    deleteOnReceive?: boolean;
    maxDownloads?: number;
  }): Promise<{ code: string; expiresAt: number; totalSize: number; filesCount: number }> {
    // Purge any expired transfers first
    await this.purgeExpired();

    const code = await this.generateCode();
    const expiry = params.expiryMinutes || 10;
    const now = Date.now();
    const expiresAt = now + expiry * 60 * 1000;
    const deleteOnReceive = params.deleteOnReceive ?? true;

    const encryptedFiles: EncryptedFileInfo[] = [];
    let totalSize = 0;

    for (const f of params.files) {
      const safeName = path.basename(f.name).replace(/[\r\n]/g, "") || "file";
      totalSize += f.buffer.length;

      // 1. Encrypt buffer with AES-256-GCM
      const { ciphertext, ivHex, authTagHex } = encryptBuffer(f.buffer, code);
      const storageKey = `${code}/${safeName}.enc`;

      // 2. Save encrypted payload to Cloud / Disk Storage
      await this.provider.save(storageKey, ciphertext);

      encryptedFiles.push({
        name: safeName,
        originalSize: f.buffer.length,
        encryptedSize: ciphertext.length,
        type: f.type,
        storageKey,
        ivHex,
        authTagHex,
        downloaded: false,
      });
    }

    const transfer: StoredTransfer = {
      code,
      files: encryptedFiles,
      totalSize,
      message: params.message || undefined,
      createdAt: now,
      expiresAt,
      downloadCount: 0,
      maxDownloads: params.maxDownloads ?? (deleteOnReceive ? Math.max(1, encryptedFiles.length) : 10),
      deleteOnReceive,
      isEncrypted: true,
      storageProvider: this.provider.name as StoredTransfer["storageProvider"],
    };

    // 3. Save transfer record in Supabase Database
    await TransferRepository.saveTransfer(transfer);

    return {
      code,
      expiresAt,
      totalSize,
      filesCount: encryptedFiles.length,
    };
  }

  /**
   * Retrieve transfer by code
   */
  static async getTransfer(code: string): Promise<StoredTransfer | null> {
    const transfer = await TransferRepository.getTransfer(code);
    if (!transfer) return null;

    if (Date.now() > transfer.expiresAt) {
      await this.deleteTransfer(code);
      return null;
    }

    return transfer;
  }

  /**
   * Download and decrypt single file from Supabase Storage
   */
  static async getDecryptedFile(
    code: string,
    fileName: string
  ): Promise<{ buffer: Buffer; fileInfo: EncryptedFileInfo } | null> {
    const transfer = await this.getTransfer(code);
    if (!transfer) return null;

    const fileInfo = transfer.files.find((f) => f.name === fileName);
    if (!fileInfo) return null;

    // Read ciphertext from storage
    const ciphertext = await this.provider.read(fileInfo.storageKey);
    if (!ciphertext) return null;

    // Decrypt
    const plainBuffer = decryptBuffer(
      ciphertext,
      fileInfo.ivHex,
      fileInfo.authTagHex,
      code
    );

    // Update download count & mark this file as downloaded
    const { downloadCount, allFilesDownloaded } = await TransferRepository.incrementDownloadCount(
      code,
      fileInfo.name
    );

    // Wipe only after all files in the transfer are downloaded (when deleteOnReceive is enabled)
    // or once maxDownloads is reached.
    if ((transfer.deleteOnReceive && allFilesDownloaded) || downloadCount >= transfer.maxDownloads) {
      await this.deleteTransfer(code);
    }

    return { buffer: plainBuffer, fileInfo };
  }

  /**
   * Download all files as a Decrypted ZIP
   */
  static async getDecryptedZip(code: string): Promise<Buffer | null> {
    const transfer = await this.getTransfer(code);
    if (!transfer || transfer.files.length === 0) return null;

    const zip = new JSZip();

    for (const f of transfer.files) {
      const ciphertext = await this.provider.read(f.storageKey);
      if (ciphertext) {
        const plainBuffer = decryptBuffer(ciphertext, f.ivHex, f.authTagHex, code);
        zip.file(f.name, plainBuffer);
      }
    }

    const zipBuffer = await zip.generateAsync({
      type: "nodebuffer",
      compression: "DEFLATE",
      compressionOptions: { level: 6 },
    });

    const { downloadCount } = await TransferRepository.incrementDownloadCount(code);

    if (transfer.deleteOnReceive || downloadCount >= transfer.maxDownloads) {
      await this.deleteTransfer(code);
    }

    return zipBuffer;
  }

  /**
   * Seed demo transfer 123456 with real AES-256-GCM encrypted payload if not present
   */
  static async ensureDemoTransfer(): Promise<void> {
    const demoCode = "123456";
    const existing = await this.getTransfer(demoCode);
    if (existing) return;

    const sampleContent = Buffer.from(
      "Welcome to Dropzy encrypted temporary storage!\nThis file is encrypted with AES-256-GCM.\nDrop it, Share it, Done!\n",
      "utf-8"
    );
    const { ciphertext, ivHex, authTagHex } = encryptBuffer(sampleContent, demoCode);
    const storageKey = `${demoCode}/Dropzy_Demo_File.txt.enc`;
    await this.provider.save(storageKey, ciphertext);

    const now = Date.now();
    await TransferRepository.saveTransfer({
      code: demoCode,
      files: [
        {
          name: "Dropzy_Demo_File.txt",
          originalSize: sampleContent.length,
          encryptedSize: ciphertext.length,
          type: "text/plain",
          storageKey,
          ivHex,
          authTagHex,
          downloaded: false,
        },
      ],
      totalSize: sampleContent.length,
      message: "Welcome to Dropzy encrypted temporary storage!",
      createdAt: now,
      expiresAt: now + 60 * 60 * 1000,
      downloadCount: 0,
      maxDownloads: 100,
      deleteOnReceive: false,
      isEncrypted: true,
      storageProvider: this.provider.name as StoredTransfer["storageProvider"],
    });
  }

  /**
   * Completely purge transfer from Supabase DB and Storage Bucket
   */
  static async deleteTransfer(code: string): Promise<void> {
    await TransferRepository.deleteTransfer(code);
    await this.provider.deleteFolder(code);
  }

  /**
   * Cleanup all expired transfers from Supabase DB & Storage
   */
  static async purgeExpired(): Promise<number> {
    const expired = await TransferRepository.getAndPurgeExpiredTransfers();
    for (const item of expired) {
      await this.provider.deleteFolder(item.code);
    }
    return expired.length;
  }
}
