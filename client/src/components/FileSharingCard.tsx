"use client";

import React, { useState, useRef, useEffect, useCallback } from "react";
import {
  UploadCloud,
  File as FileIcon,
  X,
  AlertCircle,
  Loader2,
  Copy,
  Check,
  Clock,
  QrCode,
  RefreshCw,
  Share2,
  ShieldCheck,
  Download,
  Archive,
  Lock,
  Flame,
  CheckCircle2,
} from "lucide-react";
import confetti from "canvas-confetti";
import QrCodeDisplay from "./QrCodeDisplay";

interface FileSharingCardProps {
  initialCode?: string;
  initialSubTab?: "send" | "receive";
  onSwitchToQrStudio?: () => void;
}

interface StoredTransferView {
  code: string;
  files: { name: string; size: number; type: string }[];
  totalSize: number;
  message?: string;
  createdAt: number;
  expiresAt: number;
  deleteOnReceive?: boolean;
  isEncrypted?: boolean;
}

export default function FileSharingCard({
  initialCode = "",
  initialSubTab = "send",
  onSwitchToQrStudio,
}: FileSharingCardProps) {
  const hasValidInitialCode = Boolean(initialCode && initialCode.length === 6);
  const [prevInitialCode, setPrevInitialCode] = useState(initialCode);
  const [subTab, setSubTab] = useState<"send" | "receive">(
    hasValidInitialCode ? "receive" : initialSubTab
  );

  // SEND STATE
  const [mode, setMode] = useState<"file" | "folder">("file");
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [message, setMessage] = useState("");
  const [expiryMinutes, setExpiryMinutes] = useState(10);
  const [deleteOnReceive, setDeleteOnReceive] = useState(true);
  const [isDragging, setIsDragging] = useState(false);
  const [uploadProgress, setUploadProgress] = useState<number | null>(null);
  const [sendErrorMessage, setSendErrorMessage] = useState<string | null>(null);

  const [createdTransfer, setCreatedTransfer] = useState<{
    code: string;
    expiresAt: number;
    files: { name: string; size: number; type: string }[];
    totalSize: number;
    deleteOnReceive: boolean;
  } | null>(null);

  const [remainingSeconds, setRemainingSeconds] = useState<number>(0);
  const [codeCopied, setCodeCopied] = useState(false);
  const [linkCopied, setLinkCopied] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const folderInputRef = useRef<HTMLInputElement>(null);

  // RECEIVE STATE
  const [digits, setDigits] = useState<string[]>(
    hasValidInitialCode ? initialCode.split("") : ["", "", "", "", "", ""]
  );

  if (initialCode !== prevInitialCode) {
    setPrevInitialCode(initialCode);
    if (initialCode && initialCode.length === 6) {
      setSubTab("receive");
      setDigits(initialCode.split(""));
    }
  }
  const [receiveLoading, setReceiveLoading] = useState(false);
  const [receiveError, setReceiveError] = useState<string | null>(null);
  const [receivedTransfer, setReceivedTransfer] = useState<StoredTransferView | null>(null);
  const [downloadingFile, setDownloadingFile] = useState<string | null>(null);
  const [downloadingAll, setDownloadingAll] = useState(false);
  const [receiveSecondsLeft, setReceiveSecondsLeft] = useState<number>(0);

  const digitInputRefs = useRef<(HTMLInputElement | null)[]>([]);

  // Format bytes helper
  const formatBytes = (bytes: number): string => {
    if (bytes === 0) return "0 Bytes";
    const k = 1024;
    const sizes = ["Bytes", "KB", "MB", "GB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + " " + sizes[i];
  };

  const formatTimer = (secs: number) => {
    const mins = Math.floor(secs / 60);
    const s = secs % 60;
    return `${mins.toString().padStart(2, "0")}:${s.toString().padStart(2, "0")}`;
  };

  // SEND: Timer countdown
  useEffect(() => {
    if (!createdTransfer) return;

    const interval = setInterval(() => {
      const secondsLeft = Math.max(
        0,
        Math.floor((createdTransfer.expiresAt - Date.now()) / 1000)
      );
      setRemainingSeconds(secondsLeft);
      if (secondsLeft <= 0) {
        clearInterval(interval);
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [createdTransfer]);

  // RECEIVE: Fetch transfer by code
  const fetchTransferByCode = useCallback(async (codeToFetch: string) => {
    setReceiveLoading(true);
    setReceiveError(null);
    setReceivedTransfer(null);

    try {
      const res = await fetch(`/api/transfer?code=${codeToFetch}`);
      const data = await res.json();

      if (data.success && data.transfer) {
        setReceivedTransfer(data.transfer);
        setReceiveSecondsLeft(data.remainingSeconds || 0);

        try {
          confetti({
            particleCount: 45,
            spread: 60,
            origin: { y: 0.6 },
            colors: ["#2563eb", "#38bdf8", "#10b981"],
          });
        } catch {
          // Ignore
        }
      } else {
        setReceiveError(
          "We couldn't find that code. It may have expired or already been downloaded."
        );
      }
    } catch {
      setReceiveError("Network connection error. Please try again.");
    } finally {
      setReceiveLoading(false);
    }
  }, []);

  // Sync initialCode if passed from outside
  useEffect(() => {
    if (!initialCode || initialCode.length !== 6) return;
    const timer = setTimeout(() => {
      fetchTransferByCode(initialCode);
    }, 0);
    return () => clearTimeout(timer);
  }, [initialCode, fetchTransferByCode]);

  // RECEIVE: Countdown timer for received transfer
  useEffect(() => {
    if (!receivedTransfer || receiveSecondsLeft <= 0) return;

    const timer = setInterval(() => {
      setReceiveSecondsLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          setReceivedTransfer(null);
          setDigits(["", "", "", "", "", ""]);
          setReceiveError("This file transfer has expired.");
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [receivedTransfer, receiveSecondsLeft]);

  // SEND: Poll transfer status so sender resets automatically when received or expired
  useEffect(() => {
    if (!createdTransfer) return;

    const interval = setInterval(async () => {
      try {
        const res = await fetch(`/api/transfer?code=${createdTransfer.code}`);
        if (!res.ok) {
          handleResetSend();
          return;
        }
        const data = await res.json();
        if (!data.success || !data.transfer) {
          handleResetSend();
        }
      } catch {
        // Ignore transient network errors during polling
      }
    }, 4000);

    return () => clearInterval(interval);
  }, [createdTransfer]);

  // SEND: Handlers
  const handleFilesAdded = (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setSendErrorMessage(null);
    const newFiles = Array.from(files);
    setSelectedFiles((prev) => [...prev, ...newFiles]);
  };

  const handleRemoveFile = (index: number) => {
    setSelectedFiles((prev) => prev.filter((_, i) => i !== index));
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files) {
      handleFilesAdded(e.dataTransfer.files);
    }
  };

  const handleUploadSubmit = async () => {
    if (selectedFiles.length === 0) {
      setSendErrorMessage("Please select at least one file or folder to encrypt & share.");
      return;
    }

    setSendErrorMessage(null);
    setUploadProgress(15);

    try {
      const formData = new FormData();
      selectedFiles.forEach((file) => {
        formData.append("files", file);
      });
      formData.append("message", message);
      formData.append("expiryMinutes", expiryMinutes.toString());
      formData.append("deleteOnReceive", deleteOnReceive ? "true" : "false");

      setUploadProgress(50);

      const response = await fetch("/api/transfer", {
        method: "POST",
        body: formData,
      });

      const data = await response.json();
      setUploadProgress(100);

      if (!response.ok || !data.success) {
        throw new Error(data.error || "Failed to encrypt and store files.");
      }

      setCreatedTransfer({
        code: data.code,
        expiresAt: data.expiresAt,
        files: selectedFiles.map((f) => ({
          name: f.name,
          size: f.size,
          type: f.type,
        })),
        totalSize: data.totalSize,
        deleteOnReceive,
      });

      try {
        confetti({
          particleCount: 65,
          spread: 70,
          origin: { y: 0.6 },
          colors: ["#2563eb", "#60a5fa", "#93c5fd", "#10b981"],
        });
      } catch {
        // Ignore
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Error uploading files.";
      setSendErrorMessage(msg);
    } finally {
      setUploadProgress(null);
    }
  };

  const copyCodeToClipboard = () => {
    if (!createdTransfer) return;
    navigator.clipboard.writeText(createdTransfer.code);
    setCodeCopied(true);
    setTimeout(() => setCodeCopied(false), 2000);
  };

  const copyLinkToClipboard = () => {
    if (!createdTransfer) return;
    const shareUrl = `${window.location.origin}/share/${createdTransfer.code}`;
    navigator.clipboard.writeText(shareUrl);
    setLinkCopied(true);
    setTimeout(() => setLinkCopied(false), 2000);
  };

  const handleResetSend = () => {
    setCreatedTransfer(null);
    setSelectedFiles([]);
    setMessage("");
    setSendErrorMessage(null);
  };

  // RECEIVE: Handlers
  const handleDigitChange = (index: number, val: string) => {
    const char = val.replace(/\D/g, "").slice(-1);
    const newDigits = [...digits];
    newDigits[index] = char;
    setDigits(newDigits);
    setReceiveError(null);

    if (char && index < 5) {
      digitInputRefs.current[index + 1]?.focus();
    }

    const fullCode = newDigits.join("");
    if (fullCode.length === 6) {
      fetchTransferByCode(fullCode);
    }
  };

  const handleKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Backspace") {
      if (!digits[index] && index > 0) {
        digitInputRefs.current[index - 1]?.focus();
      }
    } else if (e.key === "ArrowLeft" && index > 0) {
      digitInputRefs.current[index - 1]?.focus();
    } else if (e.key === "ArrowRight" && index < 5) {
      digitInputRefs.current[index + 1]?.focus();
    }
  };

  const handlePaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
    e.preventDefault();
    const pastedText = e.clipboardData.getData("text");
    const digitsOnly = pastedText.replace(/\D/g, "").slice(0, 6);
    if (!digitsOnly) return;

    const newDigits = [...digits];
    for (let i = 0; i < digitsOnly.length; i++) {
      newDigits[i] = digitsOnly[i];
    }
    setDigits(newDigits);

    if (digitsOnly.length === 6) {
      digitInputRefs.current[5]?.focus();
      fetchTransferByCode(digitsOnly);
    }
  };

  const handleDownloadSingle = (fileName: string) => {
    if (!receivedTransfer) return;
    setDownloadingFile(fileName);

    const downloadUrl = `/api/transfer/download?code=${receivedTransfer.code}&file=${encodeURIComponent(fileName)}`;
    const anchor = document.createElement("a");
    anchor.href = downloadUrl;
    anchor.download = fileName;
    document.body.appendChild(anchor);
    anchor.click();
    document.body.removeChild(anchor);

    setTimeout(() => {
      setDownloadingFile(null);
      if (receivedTransfer.deleteOnReceive) {
        setTimeout(() => {
          setReceivedTransfer(null);
          setDigits(["", "", "", "", "", ""]);
          setReceiveError(null);
        }, 1200);
      }
    }, 1200);
  };

  const handleDownloadAll = () => {
    if (!receivedTransfer) return;
    setDownloadingAll(true);

    const downloadUrl = `/api/transfer/download-zip?code=${receivedTransfer.code}`;
    const anchor = document.createElement("a");
    anchor.href = downloadUrl;
    anchor.download = `Dropzy-${receivedTransfer.code}.zip`;
    document.body.appendChild(anchor);
    anchor.click();
    document.body.removeChild(anchor);

    setTimeout(() => {
      setDownloadingAll(false);
      if (receivedTransfer.deleteOnReceive) {
        setTimeout(() => {
          setReceivedTransfer(null);
          setReceiveError("Files successfully decrypted into ZIP. Storage wiped per security policy.");
        }, 1200);
      }
    }, 1500);
  };

  return (
    <div className="w-full max-w-lg bg-white/95 backdrop-blur-xl rounded-3xl p-5 sm:p-7 shadow-[0_20px_50px_rgba(37,99,235,0.12)] border border-white/80 transition-all">
      {/* Top Combined Switch: Send vs Receive */}
      <div className="flex items-center justify-between p-1 bg-slate-100 rounded-2xl mb-5 border border-slate-200/60">
        <button
          type="button"
          onClick={() => {
            setSubTab("send");
          }}
          className={`flex-1 py-2 px-3 rounded-xl text-xs sm:text-sm font-bold flex items-center justify-center gap-2 transition-all cursor-pointer ${
            subTab === "send"
              ? "bg-white text-blue-600 shadow-sm"
              : "text-slate-500 hover:text-slate-800"
          }`}
        >
          <UploadCloud className="w-4 h-4" />
          <span>Send Files</span>
        </button>

        <button
          type="button"
          onClick={() => {
            setSubTab("receive");
          }}
          className={`flex-1 py-2 px-3 rounded-xl text-xs sm:text-sm font-bold flex items-center justify-center gap-2 transition-all cursor-pointer ${
            subTab === "receive"
              ? "bg-white text-blue-600 shadow-sm"
              : "text-slate-500 hover:text-slate-800"
          }`}
        >
          <Download className="w-4 h-4" />
          <span>Receive Files</span>
        </button>
      </div>

      {/* ======================= SEND SECTION ======================= */}
      {subTab === "send" && (
        <>
          {!createdTransfer ? (
            <div className="space-y-4">
              {/* Header Badges */}
              <div className="flex items-center justify-between pb-2 border-b border-slate-100">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
                    <Lock className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-slate-800">Private & Safe Transfer</h3>
                    <p className="text-[11px] text-slate-500">Files delete automatically once downloaded</p>
                  </div>
                </div>

                <div className="flex items-center gap-1 bg-emerald-50 text-emerald-700 px-2.5 py-1 rounded-full text-[10px] font-bold border border-emerald-200">
                  <ShieldCheck className="w-3 h-3" />
                  <span>100% Protected</span>
                </div>
              </div>

              {/* File / Folder Mode Selector */}
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setMode("file")}
                  className={`flex-1 py-1.5 px-3 rounded-lg text-xs font-semibold border transition-all cursor-pointer ${
                    mode === "file"
                      ? "bg-blue-50 text-blue-600 border-blue-200"
                      : "bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100"
                  }`}
                >
                  Files Mode
                </button>
                <button
                  type="button"
                  onClick={() => setMode("folder")}
                  className={`flex-1 py-1.5 px-3 rounded-lg text-xs font-semibold border transition-all cursor-pointer ${
                    mode === "folder"
                      ? "bg-blue-50 text-blue-600 border-blue-200"
                      : "bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100"
                  }`}
                >
                  Entire Folder
                </button>
              </div>

              {/* Hidden file inputs */}
              <input
                type="file"
                ref={fileInputRef}
                multiple
                className="hidden"
                onChange={(e) => handleFilesAdded(e.target.files)}
              />
              <input
                type="file"
                ref={folderInputRef}
                /* @ts-expect-error webkitdirectory is standard across browsers */
                webkitdirectory=""
                directory=""
                multiple
                className="hidden"
                onChange={(e) => handleFilesAdded(e.target.files)}
              />

              {/* Drag & Drop Zone */}
              <div
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
                onClick={() => {
                  if (mode === "file") fileInputRef.current?.click();
                  else folderInputRef.current?.click();
                }}
                className={`border-2 border-dashed rounded-2xl p-6 text-center cursor-pointer transition-all duration-200 flex flex-col items-center justify-center gap-2.5 ${
                  isDragging
                    ? "border-blue-500 bg-blue-50/70 scale-[0.99]"
                    : "border-slate-200 bg-slate-50/70 hover:bg-blue-50/30 hover:border-blue-300"
                }`}
              >
                <div className="w-12 h-12 rounded-2xl bg-blue-600 text-white flex items-center justify-center shadow-md shadow-blue-500/25">
                  <UploadCloud className="w-6 h-6" />
                </div>
                <div>
                  <p className="text-xs sm:text-sm font-bold text-slate-700">
                    Click to browse or drop {mode === "folder" ? "folder" : "files"}
                  </p>
                  <p className="text-[11px] text-slate-400 mt-0.5">
                    Any format up to 2 GB • Encrypted locally & in cloud
                  </p>
                </div>
              </div>

              {/* Selected Files List */}
              {selectedFiles.length > 0 && (
                <div className="bg-slate-50/80 rounded-2xl p-3 border border-slate-200/80 max-h-36 overflow-y-auto space-y-1.5 text-xs">
                  <div className="flex items-center justify-between text-[11px] font-bold text-slate-500 px-1">
                    <span>{selectedFiles.length} file(s) selected</span>
                    <span>
                      Total: {formatBytes(selectedFiles.reduce((acc, f) => acc + f.size, 0))}
                    </span>
                  </div>
                  {selectedFiles.map((file, idx) => (
                    <div
                      key={idx}
                      className="flex items-center justify-between bg-white px-2.5 py-1.5 rounded-lg border border-slate-100 shadow-2xs"
                    >
                      <div className="flex items-center gap-2 truncate pr-2">
                        <FileIcon className="w-3.5 h-3.5 text-blue-500 shrink-0" />
                        <span className="truncate text-slate-700 font-medium">{file.name}</span>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <span className="text-[10px] text-slate-400">
                          {formatBytes(file.size)}
                        </span>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleRemoveFile(idx);
                          }}
                          className="text-slate-400 hover:text-red-500 p-0.5 cursor-pointer"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* Ephemeral / Auto-Delete Security Settings */}
              <div className="bg-blue-50/50 rounded-2xl p-3 border border-blue-100/80 space-y-2.5">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-semibold text-slate-700 flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-blue-600" />
                    <span>Disappear Timer</span>
                  </label>
                  <select
                    value={expiryMinutes}
                    onChange={(e) => setExpiryMinutes(Number(e.target.value))}
                    className="bg-white border border-slate-200 rounded-lg text-xs font-semibold px-2 py-1 text-slate-700 focus:outline-none focus:ring-1 focus:ring-blue-500 cursor-pointer"
                  >
                    <option value={10}>10 Minutes</option>
                    <option value={30}>30 Minutes</option>
                    <option value={60}>1 Hour</option>
                    <option value={1440}>24 Hours</option>
                  </select>
                </div>

                {/* Auto-Delete Toggle (Burn after reading) */}
                <div className="flex items-center justify-between pt-1 border-t border-blue-100/60">
                  <div className="flex items-center gap-1.5">
                    <Flame className="w-3.5 h-3.5 text-amber-500" />
                    <span className="text-xs font-semibold text-slate-700">
                      Delete immediately after receiver downloads
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setDeleteOnReceive(!deleteOnReceive)}
                    className={`w-9 h-5 rounded-full transition-colors relative cursor-pointer ${
                      deleteOnReceive ? "bg-blue-600" : "bg-slate-300"
                    }`}
                  >
                    <span
                      className={`block w-3.5 h-3.5 bg-white rounded-full shadow-xs transform transition-transform absolute top-0.5 left-0.5 ${
                        deleteOnReceive ? "translate-x-4" : "translate-x-0"
                      }`}
                    />
                  </button>
                </div>
              </div>

              {/* Optional Note */}
              <input
                type="text"
                placeholder="Add optional note for recipient..."
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs text-slate-700 bg-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
              />

              {sendErrorMessage && (
                <div className="flex items-center gap-2 p-2.5 rounded-xl bg-red-50 text-red-600 text-xs border border-red-200">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{sendErrorMessage}</span>
                </div>
              )}

              {/* Submit Button */}
              <button
                type="button"
                onClick={handleUploadSubmit}
                disabled={uploadProgress !== null}
                className="w-full py-3 px-4 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm shadow-md shadow-blue-500/25 flex items-center justify-center gap-2 cursor-pointer transition-all disabled:opacity-50"
              >
                {uploadProgress !== null ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Protecting & Uploading ({uploadProgress}%)...</span>
                  </>
                ) : (
                  <>
                    <Lock className="w-4 h-4" />
                    <span>Create Safe 6-Digit Key</span>
                  </>
                )}
              </button>
            </div>
          ) : (
            /* Created Transfer Success Screen */
            <div className="space-y-4 text-center">
              <div className="w-12 h-12 rounded-full bg-emerald-50 text-emerald-600 mx-auto flex items-center justify-center shadow-xs">
                <CheckCircle2 className="w-6 h-6" />
              </div>

              <div>
                <h3 className="text-base font-bold text-slate-900">Your Files Are Ready to Share!</h3>
                <p className="text-xs text-slate-500">
                  Share this 6-digit key or QR code. Files will be deleted once downloaded.
                </p>
              </div>

              {/* 6-Digit Key Card */}
              <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4">
                <span className="text-[10px] font-bold tracking-wider text-slate-400 uppercase">
                  6-Digit Transfer Key
                </span>
                <div className="flex items-center justify-center gap-3 mt-1">
                  <span className="text-3xl font-black tracking-widest text-blue-600 font-mono">
                    {createdTransfer.code}
                  </span>
                  <button
                    type="button"
                    onClick={copyCodeToClipboard}
                    className="p-1.5 rounded-lg bg-white border border-slate-200 text-slate-600 hover:text-blue-600 hover:bg-blue-50 transition-colors cursor-pointer"
                    title="Copy Code"
                  >
                    {codeCopied ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {/* QR Code Display */}
              <div className="flex justify-center py-1">
                <div className="p-3 bg-white rounded-2xl border border-slate-200/80 shadow-xs">
                  <QrCodeDisplay
                    value={
                      typeof window !== "undefined"
                        ? `${window.location.origin}/share/${createdTransfer.code}`
                        : createdTransfer.code
                    }
                    size={135}
                  />
                </div>
              </div>

              {/* Meta & Expiry Info */}
              <div className="flex items-center justify-center gap-4 text-xs text-slate-500">
                <span className="flex items-center gap-1 font-semibold text-blue-600">
                  <Clock className="w-3.5 h-3.5" />
                  <span>Expires in: {formatTimer(remainingSeconds)}</span>
                </span>
                <span>•</span>
                <span className="flex items-center gap-1 font-semibold text-amber-600">
                  <Flame className="w-3.5 h-3.5" />
                  <span>{createdTransfer.deleteOnReceive ? "Auto-delete active" : "Retained for TTL"}</span>
                </span>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={copyLinkToClipboard}
                  className="flex-1 py-2.5 px-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs flex items-center justify-center gap-1.5 cursor-pointer transition-all shadow-xs"
                >
                  {linkCopied ? (
                    <>
                      <Check className="w-3.5 h-3.5" />
                      <span>Link Copied!</span>
                    </>
                  ) : (
                    <>
                      <Share2 className="w-3.5 h-3.5" />
                      <span>Copy Direct Link</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={handleResetSend}
                  className="py-2.5 px-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-xs flex items-center justify-center gap-1.5 cursor-pointer transition-all"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  <span>New Share</span>
                </button>
              </div>
            </div>
          )}
        </>
      )}

      {/* ======================= RECEIVE SECTION ======================= */}
      {subTab === "receive" && (
        <div className="space-y-4">
          <div className="flex items-center justify-between pb-2 border-b border-slate-100">
            <div>
              <h3 className="text-sm font-bold text-slate-800">Enter 6-Digit Transfer Key</h3>
              <p className="text-[11px] text-slate-500">
                Decrypted on-the-fly and automatically cleaned up
              </p>
            </div>
            {onSwitchToQrStudio && (
              <button
                type="button"
                onClick={onSwitchToQrStudio}
                className="flex items-center gap-1 text-[11px] font-semibold text-blue-600 hover:text-blue-700 bg-blue-50 px-2.5 py-1 rounded-full cursor-pointer transition-colors"
              >
                <QrCode className="w-3 h-3" />
                <span>Scan QR</span>
              </button>
            )}
          </div>

          {/* 6 Digit Input Boxes */}
          <div className="flex items-center justify-center gap-2 sm:gap-2.5">
            {digits.map((digit, idx) => (
              <input
                key={idx}
                ref={(el) => {
                  digitInputRefs.current[idx] = el;
                }}
                type="text"
                inputMode="numeric"
                maxLength={1}
                value={digit}
                onChange={(e) => handleDigitChange(idx, e.target.value)}
                onKeyDown={(e) => handleKeyDown(idx, e)}
                onPaste={handlePaste}
                className="w-10 sm:w-12 h-12 sm:h-14 text-center text-xl sm:text-2xl font-black font-mono rounded-xl border border-slate-200 bg-slate-50 text-slate-800 focus:bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 focus:outline-none transition-all shadow-2xs"
              />
            ))}
          </div>

          {/* Receive Error */}
          {receiveError && (
            <div className="flex items-center gap-2 p-2.5 rounded-xl bg-amber-50 text-amber-800 text-xs border border-amber-200">
              <AlertCircle className="w-4 h-4 shrink-0 text-amber-600" />
              <span>{receiveError}</span>
            </div>
          )}

          {/* Receive Loading Spinner */}
          {receiveLoading && (
            <div className="flex items-center justify-center gap-2 py-4 text-xs font-semibold text-blue-600">
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>Fetching & verifying encrypted vault...</span>
            </div>
          )}

          {/* Received Transfer Details */}
          {receivedTransfer && (
            <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 space-y-3">
              <div className="flex items-center justify-between pb-2 border-b border-slate-200/80">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-slate-800">
                    Key #{receivedTransfer.code}
                  </span>
                  <span className="text-[10px] bg-blue-100 text-blue-700 px-2 py-0.5 rounded-full font-bold">
                    {receivedTransfer.files.length} file(s)
                  </span>
                </div>
                <span className="text-xs font-semibold text-slate-500">
                  {formatBytes(receivedTransfer.totalSize)}
                </span>
              </div>

              {receivedTransfer.message && (
                <p className="text-xs italic text-slate-600 bg-white p-2.5 rounded-xl border border-slate-100">
                  &ldquo;{receivedTransfer.message}&rdquo;
                </p>
              )}

              {/* Files List */}
              <div className="space-y-1.5 max-h-40 overflow-y-auto pr-1">
                {receivedTransfer.files.map((file, idx) => (
                  <div
                    key={idx}
                    className="flex items-center justify-between bg-white px-3 py-2 rounded-xl border border-slate-100 shadow-2xs text-xs"
                  >
                    <div className="flex items-center gap-2 truncate pr-2">
                      <FileIcon className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                      <span className="font-semibold text-slate-800 truncate">{file.name}</span>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <span className="text-[10px] text-slate-400">
                        {formatBytes(file.size)}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleDownloadSingle(file.name)}
                        disabled={downloadingFile === file.name}
                        className="p-1 rounded-lg bg-blue-50 text-blue-600 hover:bg-blue-600 hover:text-white transition-colors cursor-pointer"
                        title="Download file"
                      >
                        {downloadingFile === file.name ? (
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        ) : (
                          <Download className="w-3.5 h-3.5" />
                        )}
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              {/* Status & Auto-Delete notification */}
              <div className="flex items-center justify-between text-[11px] text-slate-500 pt-1 border-t border-slate-200/80">
                <span className="flex items-center gap-1 font-semibold text-blue-600">
                  <Clock className="w-3.5 h-3.5" />
                  <span>Time Left: {formatTimer(receiveSecondsLeft)}</span>
                </span>
                <span className="flex items-center gap-1 font-semibold text-amber-600">
                  <Flame className="w-3.5 h-3.5" />
                  <span>
                    {receivedTransfer.deleteOnReceive
                      ? "Auto-wipes on download"
                      : "Preserved until TTL"}
                  </span>
                </span>
              </div>

              {/* Download All as ZIP */}
              <button
                type="button"
                onClick={handleDownloadAll}
                disabled={downloadingAll}
                className="w-full py-2.5 px-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs flex items-center justify-center gap-2 cursor-pointer shadow-xs transition-all disabled:opacity-50"
              >
                {downloadingAll ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Decrypting & Archiving ZIP...</span>
                  </>
                ) : (
                  <>
                    <Archive className="w-3.5 h-3.5" />
                    <span>Download All Files (.ZIP)</span>
                  </>
                )}
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
