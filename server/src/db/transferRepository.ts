import { getSupabase } from "./supabase";
import { StoredTransfer } from "../storage/types";

// In-memory fallback for local dev when Supabase DB is offline or table not yet migrated
const memoryStore = new Map<string, StoredTransfer>();

export class TransferRepository {
  /**
   * Save temporary transfer record to Supabase database
   */
  static async saveTransfer(transfer: StoredTransfer): Promise<void> {
    // Always keep in local memory cache as well for ultra-fast fallback
    memoryStore.set(transfer.code, transfer);

    const supabase = getSupabase();
    if (!supabase) return;

    try {
      const { error } = await supabase.from("transfers").upsert({
        code: transfer.code,
        total_size: transfer.totalSize,
        message: transfer.message || null,
        created_at: new Date(transfer.createdAt).toISOString(),
        expires_at: new Date(transfer.expiresAt).toISOString(),
        download_count: transfer.downloadCount,
        max_downloads: transfer.maxDownloads,
        delete_on_receive: transfer.deleteOnReceive,
        is_encrypted: transfer.isEncrypted,
        storage_provider: transfer.storageProvider,
        files: transfer.files,
      });

      if (error) {
        console.warn(`[Supabase DB] Notice inserting transfer ${transfer.code}:`, error.message);
      }
    } catch (err) {
      console.warn(`[Supabase DB] Network error saving transfer:`, err);
    }
  }

  /**
   * Fetch transfer record by 6-digit code from Supabase database
   */
  static async getTransfer(code: string): Promise<StoredTransfer | null> {
    const supabase = getSupabase();

    if (supabase) {
      try {
        const { data, error } = await supabase
          .from("transfers")
          .select("*")
          .eq("code", code)
          .single();

        if (error) {
          if (error.code !== "PGRST116") {
            console.warn(`[Supabase DB] Error getting transfer ${code}:`, error.message);
          }
        } else if (data) {
          const expiresAt = new Date(data.expires_at).getTime();
          // Check if expired
          if (Date.now() > expiresAt) {
            // Expired in database, cleanup
            await this.deleteTransfer(code);
            return null;
          }

          const transfer: StoredTransfer = {
            code: data.code,
            files: data.files || [],
            totalSize: Number(data.total_size) || 0,
            message: data.message || undefined,
            createdAt: new Date(data.created_at).getTime(),
            expiresAt,
            downloadCount: data.download_count || 0,
            maxDownloads: data.max_downloads || 1,
            deleteOnReceive: Boolean(data.delete_on_receive),
            isEncrypted: Boolean(data.is_encrypted),
            storageProvider: data.storage_provider || "supabase",
          };

          // Sync to memory cache
          memoryStore.set(code, transfer);
          return transfer;
        }
      } catch (err) {
        console.warn(`[Supabase DB] Exception fetching transfer ${code}:`, err);
      }
    }

    // Memory cache fallback
    const local = memoryStore.get(code);
    if (local) {
      if (Date.now() > local.expiresAt) {
        memoryStore.delete(code);
        return null;
      }
      return local;
    }

    return null;
  }

  /**
   * Increment download count and optionally mark a single file as downloaded
   */
  static async incrementDownloadCount(
    code: string,
    downloadedFileName?: string
  ): Promise<{ downloadCount: number; allFilesDownloaded: boolean }> {
    const transfer = await this.getTransfer(code);
    const newCount = (transfer?.downloadCount || 0) + 1;
    let allFilesDownloaded = false;

    if (transfer) {
      transfer.downloadCount = newCount;
      if (downloadedFileName) {
        transfer.files = transfer.files.map((f) =>
          f.name === downloadedFileName ? { ...f, downloaded: true } : f
        );
      }
      allFilesDownloaded =
        transfer.files.length > 0 && transfer.files.every((f) => Boolean(f.downloaded));
      memoryStore.set(code, transfer);
    }

    const supabase = getSupabase();
    if (supabase) {
      try {
        const updatePayload: { download_count: number; files?: StoredTransfer["files"] } = {
          download_count: newCount,
        };
        if (transfer && downloadedFileName) {
          updatePayload.files = transfer.files;
        }
        await supabase
          .from("transfers")
          .update(updatePayload)
          .eq("code", code);
      } catch (err) {
        console.warn(`[Supabase DB] Failed to update download count for ${code}:`, err);
      }
    }

    return { downloadCount: newCount, allFilesDownloaded };
  }

  /**
   * Delete transfer from database
   */
  static async deleteTransfer(code: string): Promise<void> {
    memoryStore.delete(code);

    const supabase = getSupabase();
    if (supabase) {
      try {
        await supabase.from("transfers").delete().eq("code", code);
      } catch (err) {
        console.warn(`[Supabase DB] Failed to delete transfer ${code}:`, err);
      }
    }
  }

  /**
   * Delete all expired transfers from Supabase database
   * Returns the list of expired transfers so their files can be removed from storage
   */
  static async getAndPurgeExpiredTransfers(): Promise<StoredTransfer[]> {
    const now = Date.now();
    const expiredList: StoredTransfer[] = [];

    // 1. Purge from memory
    for (const [code, item] of memoryStore.entries()) {
      if (now > item.expiresAt) {
        expiredList.push(item);
        memoryStore.delete(code);
      }
    }

    // 2. Purge from Supabase DB
    const supabase = getSupabase();
    if (supabase) {
      try {
        const isoNow = new Date(now).toISOString();

        // Fetch expired records
        const { data: expiredRecords } = await supabase
          .from("transfers")
          .select("*")
          .lte("expires_at", isoNow);

        if (expiredRecords && expiredRecords.length > 0) {
          for (const row of expiredRecords) {
            if (!expiredList.some((e) => e.code === row.code)) {
              expiredList.push({
                code: row.code,
                files: row.files || [],
                totalSize: Number(row.total_size) || 0,
                message: row.message,
                createdAt: new Date(row.created_at).getTime(),
                expiresAt: new Date(row.expires_at).getTime(),
                downloadCount: row.download_count || 0,
                maxDownloads: row.max_downloads || 1,
                deleteOnReceive: Boolean(row.delete_on_receive),
                isEncrypted: Boolean(row.is_encrypted),
                storageProvider: row.storage_provider,
              });
            }
          }

          // Delete expired records in batch
          await supabase.from("transfers").delete().lte("expires_at", isoNow);
        }
      } catch (err) {
        console.warn("[Supabase DB] Error during expired transfers purge:", err);
      }
    }

    return expiredList;
  }

  /**
   * Check if transfer exists by code
   */
  static async codeExists(code: string): Promise<boolean> {
    if (memoryStore.has(code)) return true;

    const supabase = getSupabase();
    if (supabase) {
      try {
        const { count } = await supabase
          .from("transfers")
          .select("code", { count: "exact", head: true })
          .eq("code", code);
        return Boolean(count && count > 0);
      } catch {
        return false;
      }
    }
    return false;
  }
}
