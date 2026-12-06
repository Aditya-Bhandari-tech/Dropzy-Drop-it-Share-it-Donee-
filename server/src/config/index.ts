import dotenv from "dotenv";
import path from "path";

// Load .env from server directory or project root
dotenv.config();
dotenv.config({ path: path.resolve(process.cwd(), "..", ".env") });

export interface ServerConfig {
  port: number;
  clientUrl: string;
  supabaseUrl?: string;
  supabaseServiceRoleKey?: string;
  supabaseStorageBucket: string;
  encryptionSecret: string;
  isSupabaseConfigured: boolean;
}

const supabaseUrl = (
  process.env.SUPABASE_URL ||
  process.env.NEXT_PUBLIC_SUPABASE_URL ||
  ""
).replace(/\/$/, "");

const supabaseServiceRoleKey =
  process.env.SUPABASE_SERVICE_ROLE_KEY ||
  process.env.SUPABASE_ANON_KEY ||
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
  "";

const supabaseStorageBucket =
  process.env.SUPABASE_STORAGE_BUCKET ||
  process.env.SUPABASE_BUCKET ||
  "dropzy-vault";

const encryptionSecret =
  process.env.ENCRYPTION_SECRET ||
  "dropzy-default-super-secret-key-32b-length-must-be-kept-safe-!";

const isPlaceholder = (val: string) =>
  !val ||
  val.includes("your-project-id") ||
  val.includes("your-supabase-service-role") ||
  val.includes("placeholder");

const isSupabaseConfigured = Boolean(
  supabaseUrl &&
    supabaseUrl.startsWith("https://") &&
    !isPlaceholder(supabaseUrl) &&
    supabaseServiceRoleKey &&
    supabaseServiceRoleKey.length > 20 &&
    !isPlaceholder(supabaseServiceRoleKey)
);

export const config: ServerConfig = {
  port: parseInt(process.env.PORT || "5000", 10),
  clientUrl: process.env.CLIENT_URL || "https://dropzy-six.vercel.app/",
  supabaseUrl: supabaseUrl || undefined,
  supabaseServiceRoleKey: supabaseServiceRoleKey || undefined,
  supabaseStorageBucket,
  encryptionSecret,
  isSupabaseConfigured,
};
