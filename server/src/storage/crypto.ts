import crypto from "crypto";
import { config } from "../config";

const ALGORITHM = "aes-256-gcm";
const IV_LENGTH = 12;

function deriveKey(secretOrCode?: string): Buffer {
  const masterKey = config.encryptionSecret;
  const input = `${masterKey}:${secretOrCode || "dropzy"}`;
  return crypto.createHash("sha256").update(input).digest();
}

export function encryptBuffer(
  plainBuffer: Buffer,
  transferCode?: string
): {
  ciphertext: Buffer;
  ivHex: string;
  authTagHex: string;
} {
  const key = deriveKey(transferCode);
  const iv = crypto.randomBytes(IV_LENGTH);

  const cipher = crypto.createCipheriv(ALGORITHM, key, iv);
  const encrypted = Buffer.concat([cipher.update(plainBuffer), cipher.final()]);
  const authTag = cipher.getAuthTag();

  return {
    ciphertext: encrypted,
    ivHex: iv.toString("hex"),
    authTagHex: authTag.toString("hex"),
  };
}

export function decryptBuffer(
  ciphertext: Buffer,
  ivHex: string,
  authTagHex: string,
  transferCode?: string
): Buffer {
  const key = deriveKey(transferCode);
  const iv = Buffer.from(ivHex, "hex");
  const authTag = Buffer.from(authTagHex, "hex");

  const decipher = crypto.createDecipheriv(ALGORITHM, key, iv);
  decipher.setAuthTag(authTag);

  return Buffer.concat([decipher.update(ciphertext), decipher.final()]);
}
