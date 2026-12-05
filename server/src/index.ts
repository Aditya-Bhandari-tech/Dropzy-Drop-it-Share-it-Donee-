import express, { Request, Response, NextFunction } from "express";
import cors from "cors";
import { config } from "./config";
import transferRoutes from "./routes/transferRoutes";
import urlRoutes from "./routes/urlRoutes";
import { checkDatabaseHealth } from "./db/supabase";
import { TransferService } from "./services/transferService";

const app = express();

// Security Headers Middleware
app.use((_req: Request, res: Response, next: NextFunction) => {
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("X-Frame-Options", "DENY");
  res.setHeader("X-XSS-Protection", "1; mode=block");
  res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
  res.setHeader("Permissions-Policy", "camera=(), microphone=(), geolocation=()");
  next();
});

// Configure CORS for client access
app.use(
  cors({
    origin: [config.clientUrl, "http://localhost:3000", "http://127.0.0.1:3000"],
    credentials: true,
    methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization", "x-upsert"],
  })
);

app.use(express.json({ limit: "50mb" }));
app.use(express.urlencoded({ extended: true, limit: "50mb" }));

// Mount API routes
app.use("/api/transfer", transferRoutes);
app.use("/api", urlRoutes);
app.use("/", urlRoutes); // Handles /s/:slug redirect

// Health Check & Supabase Status
app.get("/api/health", async (_req: Request, res: Response) => {
  const dbHealth = await checkDatabaseHealth();
  res.json({
    status: "ok",
    service: "Dropzy Server",
    timestamp: new Date().toISOString(),
    database: {
      provider: "supabase",
      isConfigured: config.isSupabaseConfigured,
      ...dbHealth,
    },
    storage: {
      provider: config.isSupabaseConfigured ? "supabase" : "disk",
      bucket: config.supabaseStorageBucket,
    },
  });
});

// Periodic automated cleanup for expired temporary storage (Runs every 60 seconds)
const CLEANUP_INTERVAL_MS = 60 * 1000;
setInterval(async () => {
  try {
    const purgedCount = await TransferService.purgeExpired();
    if (purgedCount > 0) {
      console.log(`[Storage Cleanup] Purged ${purgedCount} expired temporary transfers.`);
    }
  } catch (err) {
    console.error("[Storage Cleanup Error]:", err);
  }
}, CLEANUP_INTERVAL_MS);

// Global Error Handling Middleware
app.use((err: any, _req: Request, res: Response, _next: NextFunction) => {
  console.error("[Dropzy Server Error Caught]:", err);
  const status = err.status || err.statusCode || 500;
  res.status(status).json({
    success: false,
    error: err.message || "An unexpected internal server error occurred.",
  });
});

// Start server
app.listen(config.port, () => {
  TransferService.ensureDemoTransfer().catch((err) => {
    console.warn("[Demo Seed Error]:", err);
  });
  console.log(`\n======================================================`);
  console.log(`🚀 DROPZY BACKEND SERVER RUNNING ON PORT ${config.port}`);
  console.log(`📡 URL: http://localhost:${config.port}`);
  console.log(`🔒 Supabase Configured: ${config.isSupabaseConfigured ? "YES" : "NO (Running in Memory/Disk Fallback)"}`);
  console.log(`📁 Supabase Bucket: ${config.supabaseStorageBucket}`);
  console.log(`======================================================\n`);
});

export default app;
