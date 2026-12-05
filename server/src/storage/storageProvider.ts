import fs from "fs/promises";
import path from "path";
import { StorageProvider } from "./types";
import { config } from "../config";
import { getSupabase } from "../db/supabase";

/**
 * 1. Encrypted Local Disk Storage Provider
 * Fallback provider when Supabase credentials are not provided or network is unreachable.
 * Saves encrypted ciphertext to local uploads/ directory.
 */
export class EncryptedDiskStorageProvider implements StorageProvider {
  name = "disk";
  private baseDir: string;

  constructor(baseDir?: string) {
    this.baseDir = path.resolve(baseDir || path.join(process.cwd(), "uploads"));
  }

  private resolveSafePath(storageKey: string): string {
    const resolved = path.resolve(this.baseDir, storageKey);
    if (resolved !== this.baseDir && !resolved.startsWith(this.baseDir + path.sep)) {
      throw new Error("Invalid storage key path.");
    }
    return resolved;
  }

  async save(storageKey: string, buffer: Buffer): Promise<void> {
    const fullPath = this.resolveSafePath(storageKey);
    const dir = path.dirname(fullPath);
    await fs.mkdir(dir, { recursive: true });
    await fs.writeFile(fullPath, buffer);
  }

  async read(storageKey: string): Promise<Buffer | null> {
    try {
      const fullPath = this.resolveSafePath(storageKey);
      return await fs.readFile(fullPath);
    } catch {
      return null;
    }
  }

  async delete(storageKey: string): Promise<boolean> {
    try {
      const fullPath = this.resolveSafePath(storageKey);
      await fs.unlink(fullPath);
      return true;
    } catch {
      return false;
    }
  }

  async deleteFolder(folderKey: string): Promise<void> {
    try {
      const folderPath = this.resolveSafePath(folderKey);
      await fs.rm(folderPath, { recursive: true, force: true });
    } catch {
      // Ignore if folder doesn't exist
    }
  }
}

/**
 * 2. Dedicated Supabase Cloud Storage Provider
 * Stores encrypted files directly inside the Supabase Storage Bucket using official Supabase client.
 * Automatically deletes files when download completes or TTL expires.
 */
export class SupabaseStorageProvider implements StorageProvider {
  name = "supabase";
  private bucket: string;

  constructor() {
    this.bucket = config.supabaseStorageBucket;
  }

  /**
   * Upload encrypted file to Supabase Storage Bucket
   */
  async save(storageKey: string, buffer: Buffer): Promise<void> {
    const supabase = getSupabase();
    if (!supabase) {
      const disk = new EncryptedDiskStorageProvider();
      await disk.save(storageKey, buffer);
      return;
    }

    try {
      const { error } = await supabase.storage.from(this.bucket).upload(storageKey, buffer, {
        contentType: "application/octet-stream",
        upsert: true,
      });

      if (error) {
        console.warn(`[Supabase Storage] Upload notice: ${error.message}`);
        const disk = new EncryptedDiskStorageProvider();
        await disk.save(storageKey, buffer);
      } else {
        console.log(`[Supabase Storage] Successfully uploaded encrypted file to ${this.bucket}/${storageKey}`);
      }
    } catch (err) {
      console.warn("[Supabase Storage] Exception saving file, saving to disk backup:", err);
      const disk = new EncryptedDiskStorageProvider();
      await disk.save(storageKey, buffer);
    }
  }

  /**
   * Download and read encrypted file from Supabase Storage
   */
  async read(storageKey: string): Promise<Buffer | null> {
    const supabase = getSupabase();
    if (supabase) {
      try {
        const { data, error } = await supabase.storage.from(this.bucket).download(storageKey);
        if (!error && data) {
          const arrayBuffer = await data.arrayBuffer();
          return Buffer.from(arrayBuffer);
        }
      } catch (err) {
        console.warn("[Supabase Storage] Exception reading file:", err);
      }
    }

    const disk = new EncryptedDiskStorageProvider();
    return disk.read(storageKey);
  }

  /**
   * Permanently delete file from Supabase Storage
   */
  async delete(storageKey: string): Promise<boolean> {
    const supabase = getSupabase();
    if (supabase) {
      try {
        await supabase.storage.from(this.bucket).remove([storageKey]);
      } catch (err) {
        console.warn("[Supabase Storage] Exception removing file:", err);
      }
    }

    const disk = new EncryptedDiskStorageProvider();
    return disk.delete(storageKey);
  }

  /**
   * Delete entire transfer folder prefix from Supabase Storage
   */
  async deleteFolder(folderKey: string): Promise<void> {
    const supabase = getSupabase();
    if (supabase) {
      try {
        const { data: files } = await supabase.storage.from(this.bucket).list(folderKey);
        if (files && files.length > 0) {
          const fileKeys = files.map((f) => `${folderKey}/${f.name}`);
          await supabase.storage.from(this.bucket).remove(fileKeys);
        }
      } catch (err) {
        console.warn("[Supabase Storage] Exception removing folder:", err);
      }
    }

    const disk = new EncryptedDiskStorageProvider();
    await disk.deleteFolder(folderKey);
  }
}

export function getStorageProvider(): StorageProvider {
  if (config.isSupabaseConfigured) {
    return new SupabaseStorageProvider();
  }
  return new EncryptedDiskStorageProvider();
}
