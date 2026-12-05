import { Router, Request, Response } from "express";
import multer from "multer";
import { TransferService } from "../services/transferService";

const router = Router();
const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 100 * 1024 * 1024, // 100MB per file
  },
});

// GET /api/transfer?code=123456
router.get("/", async (req: Request, res: Response) => {
  const code = (req.query.code as string)?.trim();

  if (!code || code.length !== 6) {
    return res.status(400).json({
      success: false,
      error: "Please enter a valid 6-digit transfer code.",
    });
  }

  try {
    const transfer = await TransferService.getTransfer(code);

    if (!transfer) {
      return res.status(404).json({
        success: false,
        error: "Code not found, expired, or already wiped after retrieval.",
      });
    }

    const remainingSeconds = Math.max(
      0,
      Math.floor((transfer.expiresAt - Date.now()) / 1000)
    );

    return res.json({
      success: true,
      transfer: {
        code: transfer.code,
        files: transfer.files.map((f) => ({
          name: f.name,
          size: f.originalSize,
          type: f.type,
        })),
        totalSize: transfer.totalSize,
        message: transfer.message,
        createdAt: transfer.createdAt,
        expiresAt: transfer.expiresAt,
        deleteOnReceive: transfer.deleteOnReceive,
        isEncrypted: transfer.isEncrypted,
        storageProvider: transfer.storageProvider,
      },
      remainingSeconds,
    });
  } catch (err: any) {
    return res.status(500).json({
      success: false,
      error: err.message || "Failed to retrieve transfer.",
    });
  }
});

// POST /api/transfer (Encrypted file upload with Supabase Temporary Storage)
router.post(
  "/",
  upload.array("files"),
  async (req: Request, res: Response) => {
    try {
      const message = (req.body.message as string) || "";
      const expiryMinutes = parseInt(req.body.expiryMinutes as string, 10) || 10;
      const deleteOnReceive =
        req.body.deleteOnReceive === "true" ||
        req.body.deleteOnReceive === true ||
        req.body.deleteOnReceive === "1";

      const files: { name: string; buffer: Buffer; type: string }[] = [];

      // Check uploaded files from multer
      const multerFiles = req.files as Express.Multer.File[] | undefined;
      if (multerFiles && multerFiles.length > 0) {
        for (const f of multerFiles) {
          files.push({
            name: f.originalname,
            buffer: f.buffer,
            type: f.mimetype || "application/octet-stream",
          });
        }
      }

      if (files.length === 0) {
        return res.status(400).json({
          success: false,
          error: "No files provided for upload.",
        });
      }

      const result = await TransferService.createTransfer({
        files,
        message,
        expiryMinutes,
        deleteOnReceive,
      });

      return res.json({
        success: true,
        code: result.code,
        expiresAt: result.expiresAt,
        totalSize: result.totalSize,
        filesCount: result.filesCount,
        deleteOnReceive,
        storageProvider: "supabase",
      });
    } catch (err: any) {
      console.error("[Transfer Upload Error]:", err);
      return res.status(500).json({
        success: false,
        error: err.message || "Internal server error during encrypted upload.",
      });
    }
  }
);

// GET /api/transfer/download?code=123456&file=specs.txt
router.get("/download", async (req: Request, res: Response) => {
  const code = (req.query.code as string)?.trim();
  const fileName = (req.query.file as string)?.trim();

  if (!code || !fileName) {
    return res.status(400).json({
      success: false,
      error: "Missing transfer code or filename parameter.",
    });
  }

  try {
    const fileResult = await TransferService.getDecryptedFile(code, fileName);

    if (!fileResult) {
      return res.status(404).json({
        success: false,
        error: "File not found or transfer expired/wiped.",
      });
    }

    res.setHeader("Content-Type", fileResult.fileInfo.type || "application/octet-stream");
    res.setHeader(
      "Content-Disposition",
      `attachment; filename="${encodeURIComponent(fileResult.fileInfo.name)}"`
    );
    res.setHeader("Content-Length", fileResult.buffer.length);

    return res.end(fileResult.buffer);
  } catch (err: any) {
    console.error("[Download File Error]:", err);
    return res.status(500).json({
      success: false,
      error: err.message || "Decryption or download failed.",
    });
  }
});

// GET /api/transfer/download-zip?code=123456
router.get("/download-zip", async (req: Request, res: Response) => {
  const code = (req.query.code as string)?.trim();

  if (!code) {
    return res.status(400).json({
      success: false,
      error: "Missing transfer code parameter.",
    });
  }

  try {
    const zipBuffer = await TransferService.getDecryptedZip(code);

    if (!zipBuffer) {
      return res.status(404).json({
        success: false,
        error: "Transfer not found or expired.",
      });
    }

    res.setHeader("Content-Type", "application/zip");
    res.setHeader(
      "Content-Disposition",
      `attachment; filename="Dropzy-${code}.zip"`
    );
    res.setHeader("Content-Length", zipBuffer.length);

    return res.end(zipBuffer);
  } catch (err: any) {
    console.error("[Download ZIP Error]:", err);
    return res.status(500).json({
      success: false,
      error: err.message || "ZIP compression or decryption failed.",
    });
  }
});

// DELETE /api/transfer?code=123456
router.delete("/", async (req: Request, res: Response) => {
  const code = (req.query.code as string)?.trim();
  if (!code) {
    return res.status(400).json({ success: false, error: "Missing transfer code." });
  }

  await TransferService.deleteTransfer(code);
  return res.json({ success: true, message: `Transfer #${code} wiped completely.` });
});

export default router;
