"use client";

import React, { useState, useCallback, useMemo } from "react";
import {
  Binary,
  Copy,
  Check,
  RotateCcw,
  Sparkles,
  Layers,
  FileCode2,
} from "lucide-react";

type ActiveBase = "dec" | "bin" | "hex" | "oct";

const PRESET_VALUES = [
  { label: "42 (Answer)", val: "42" },
  { label: "255 (8-Bit)", val: "255" },
  { label: "1,024 (1 KB)", val: "1024" },
  { label: "65,535 (16-Bit)", val: "65535" },
  { label: "4,294,967,295 (32-Bit)", val: "4294967295" },
];

export default function NumberConverterCard() {
  const [decInput, setDecInput] = useState<string>("255");
  const [binInput, setBinInput] = useState<string>("11111111");
  const [hexInput, setHexInput] = useState<string>("FF");
  const [octInput, setOctInput] = useState<string>("377");

  const [activeBase, setActiveBase] = useState<ActiveBase>("dec");
  const [groupBits, setGroupBits] = useState(true);
  const [copiedBase, setCopiedBase] = useState<string | null>(null);
  const [inputError, setInputError] = useState<string | null>(null);

  // Sync from Decimal
  const updateFromDecimal = useCallback((val: string) => {
    setDecInput(val);
    setActiveBase("dec");
    setInputError(null);

    const clean = val.replace(/,/g, "").trim();
    if (!clean) {
      setBinInput("");
      setHexInput("");
      setOctInput("");
      return;
    }

    try {
      const big = BigInt(clean);
      if (big < BigInt(0)) {
        setInputError("Negative numbers are not currently supported in basic multi-base view.");
        return;
      }
      setBinInput(big.toString(2));
      setHexInput(big.toString(16).toUpperCase());
      setOctInput(big.toString(8));
    } catch {
      setInputError("Invalid decimal number.");
    }
  }, []);

  // Sync from Binary
  const updateFromBinary = useCallback((val: string) => {
    setBinInput(val);
    setActiveBase("bin");
    setInputError(null);

    const clean = val.replace(/\s+/g, "").trim();
    if (!clean) {
      setDecInput("");
      setHexInput("");
      setOctInput("");
      return;
    }

    if (!/^[01]+$/.test(clean)) {
      setInputError("Binary only accepts 0 and 1.");
      return;
    }

    try {
      const big = BigInt("0b" + clean);
      setDecInput(big.toString(10));
      setHexInput(big.toString(16).toUpperCase());
      setOctInput(big.toString(8));
    } catch {
      setInputError("Invalid binary string.");
    }
  }, []);

  // Sync from Hexadecimal
  const updateFromHex = useCallback((val: string) => {
    setHexInput(val);
    setActiveBase("hex");
    setInputError(null);

    const clean = val.replace(/^0x/i, "").replace(/\s+/g, "").trim();
    if (!clean) {
      setDecInput("");
      setBinInput("");
      setOctInput("");
      return;
    }

    if (!/^[0-9a-fA-F]+$/.test(clean)) {
      setInputError("Hexadecimal only accepts digits 0-9 and letters A-F.");
      return;
    }

    try {
      const big = BigInt("0x" + clean);
      setDecInput(big.toString(10));
      setBinInput(big.toString(2));
      setOctInput(big.toString(8));
    } catch {
      setInputError("Invalid hexadecimal string.");
    }
  }, []);

  // Sync from Octal
  const updateFromOctal = useCallback((val: string) => {
    setOctInput(val);
    setActiveBase("oct");
    setInputError(null);

    const clean = val.replace(/^0o/i, "").replace(/\s+/g, "").trim();
    if (!clean) {
      setDecInput("");
      setBinInput("");
      setHexInput("");
      return;
    }

    if (!/^[0-7]+$/.test(clean)) {
      setInputError("Octal only accepts digits 0-7.");
      return;
    }

    try {
      const big = BigInt("0o" + clean);
      setDecInput(big.toString(10));
      setBinInput(big.toString(2));
      setHexInput(big.toString(16).toUpperCase());
    } catch {
      setInputError("Invalid octal string.");
    }
  }, []);

  // Format binary into 4-bit nibbles for readability
  const formattedBinary = useMemo(() => {
    const raw = binInput.replace(/\s+/g, "");
    if (!raw) return "";
    if (!groupBits) return raw;

    // Pad to multiple of 4 from the left
    const padLength = (4 - (raw.length % 4)) % 4;
    const padded = "0".repeat(padLength) + raw;
    return padded.match(/.{1,4}/g)?.join(" ") || raw;
  }, [binInput, groupBits]);

  // Bit statistics
  const bitLength = useMemo(() => {
    const raw = binInput.replace(/\s+/g, "");
    return raw.length;
  }, [binInput]);

  const byteLength = Math.ceil(bitLength / 8) || 1;

  // ASCII character interpretation
  const asciiCharacter = useMemo(() => {
    const clean = decInput.replace(/,/g, "").trim();
    if (!clean) return "";
    try {
      const num = Number(clean);
      if (num >= 32 && num <= 126) {
        return String.fromCharCode(num);
      }
      return "";
    } catch {
      return "";
    }
  }, [decInput]);

  const copyToClipboard = (text: string, base: string) => {
    navigator.clipboard.writeText(text);
    setCopiedBase(base);
    setTimeout(() => setCopiedBase(null), 1800);
  };

  const handleClear = () => {
    setDecInput("");
    setBinInput("");
    setHexInput("");
    setOctInput("");
    setInputError(null);
  };

  const handleRandom = () => {
    const rand = Math.floor(Math.random() * 65535);
    updateFromDecimal(rand.toString());
  };

  return (
    <div className="w-full max-w-lg bg-white/95 backdrop-blur-xl rounded-3xl p-5 sm:p-7 shadow-[0_20px_50px_rgba(37,99,235,0.12)] border border-white/80 transition-all">
      {/* Header */}
      <div className="flex items-center justify-between pb-3 border-b border-slate-100">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center shadow-2xs">
            <Binary className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-slate-800">Number System Converter</h3>
            <p className="text-[11px] text-slate-500">Binary, Decimal, Octal & Hexadecimal</p>
          </div>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={handleRandom}
            className="p-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-600 transition-colors cursor-pointer"
            title="Random Number"
          >
            <Sparkles className="w-4 h-4 text-blue-600" />
          </button>
          <button
            type="button"
            onClick={handleClear}
            className="p-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-600 transition-colors cursor-pointer"
            title="Clear All Fields"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Bit Stats & ASCII Preview Badge */}
      <div className="mt-4 flex items-center justify-between bg-slate-50 border border-slate-200/80 rounded-2xl p-3 text-xs">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5 font-semibold text-slate-600">
            <Layers className="w-3.5 h-3.5 text-blue-600" />
            <span>
              {bitLength} {bitLength === 1 ? "Bit" : "Bits"} ({byteLength}{" "}
              {byteLength === 1 ? "Byte" : "Bytes"})
            </span>
          </div>

          {asciiCharacter && (
            <div className="flex items-center gap-1 bg-white px-2 py-0.5 rounded-lg border border-slate-200 text-[11px] font-bold text-blue-600 shadow-2xs">
              <FileCode2 className="w-3 h-3" />
              <span>ASCII: &apos;{asciiCharacter}&apos;</span>
            </div>
          )}
        </div>

        <button
          type="button"
          onClick={() => setGroupBits(!groupBits)}
          className={`text-[10px] font-bold px-2.5 py-1 rounded-full transition-all cursor-pointer ${
            groupBits
              ? "bg-blue-100 text-blue-700"
              : "bg-slate-200 text-slate-600 hover:bg-slate-300"
          }`}
        >
          Nibble Spacing (4-bit)
        </button>
      </div>

      {/* Input Error Message */}
      {inputError && (
        <div className="mt-3 p-2.5 rounded-xl bg-amber-50 text-amber-800 text-xs border border-amber-200">
          <span>{inputError}</span>
        </div>
      )}

      {/* 4 Bases Converters List */}
      <div className="mt-4 space-y-3">
        {/* 1. DECIMAL (Base 10) */}
        <div
          className={`bg-slate-50 rounded-2xl p-3 border transition-all ${
            activeBase === "dec"
              ? "border-blue-500 ring-2 ring-blue-500/10 bg-blue-50/20"
              : "border-slate-200"
          }`}
        >
          <div className="flex items-center justify-between mb-1">
            <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-blue-500" />
              <span>Decimal (Base 10)</span>
            </label>
            <button
              type="button"
              onClick={() => copyToClipboard(decInput, "dec")}
              className="text-slate-400 hover:text-blue-600 p-1 cursor-pointer"
              title="Copy Decimal"
            >
              {copiedBase === "dec" ? (
                <Check className="w-3.5 h-3.5 text-emerald-600" />
              ) : (
                <Copy className="w-3.5 h-3.5" />
              )}
            </button>
          </div>
          <input
            type="text"
            inputMode="numeric"
            value={decInput}
            onChange={(e) => updateFromDecimal(e.target.value)}
            placeholder="e.g. 255"
            className="w-full text-sm sm:text-base font-bold font-mono text-slate-900 bg-transparent focus:outline-none"
          />
        </div>

        {/* 2. BINARY (Base 2) */}
        <div
          className={`bg-slate-50 rounded-2xl p-3 border transition-all ${
            activeBase === "bin"
              ? "border-blue-500 ring-2 ring-blue-500/10 bg-blue-50/20"
              : "border-slate-200"
          }`}
        >
          <div className="flex items-center justify-between mb-1">
            <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-500" />
              <span>Binary (Base 2)</span>
            </label>
            <button
              type="button"
              onClick={() => copyToClipboard(binInput, "bin")}
              className="text-slate-400 hover:text-blue-600 p-1 cursor-pointer"
              title="Copy Binary"
            >
              {copiedBase === "bin" ? (
                <Check className="w-3.5 h-3.5 text-emerald-600" />
              ) : (
                <Copy className="w-3.5 h-3.5" />
              )}
            </button>
          </div>
          <input
            type="text"
            value={groupBits && activeBase !== "bin" ? formattedBinary : binInput}
            onChange={(e) => updateFromBinary(e.target.value)}
            placeholder="e.g. 11111111"
            className="w-full text-sm sm:text-base font-bold font-mono text-slate-900 bg-transparent focus:outline-none"
          />
        </div>

        {/* 3. HEXADECIMAL (Base 16) */}
        <div
          className={`bg-slate-50 rounded-2xl p-3 border transition-all ${
            activeBase === "hex"
              ? "border-blue-500 ring-2 ring-blue-500/10 bg-blue-50/20"
              : "border-slate-200"
          }`}
        >
          <div className="flex items-center justify-between mb-1">
            <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-violet-500" />
              <span>Hexadecimal (Base 16)</span>
            </label>
            <button
              type="button"
              onClick={() => copyToClipboard(`0x${hexInput}`, "hex")}
              className="text-slate-400 hover:text-blue-600 p-1 cursor-pointer"
              title="Copy Hex (with 0x)"
            >
              {copiedBase === "hex" ? (
                <Check className="w-3.5 h-3.5 text-emerald-600" />
              ) : (
                <Copy className="w-3.5 h-3.5" />
              )}
            </button>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="text-slate-400 font-mono text-sm font-semibold select-none">0x</span>
            <input
              type="text"
              value={hexInput}
              onChange={(e) => updateFromHex(e.target.value.toUpperCase())}
              placeholder="e.g. FF"
              className="w-full text-sm sm:text-base font-bold font-mono text-slate-900 bg-transparent focus:outline-none uppercase"
            />
          </div>
        </div>

        {/* 4. OCTAL (Base 8) */}
        <div
          className={`bg-slate-50 rounded-2xl p-3 border transition-all ${
            activeBase === "oct"
              ? "border-blue-500 ring-2 ring-blue-500/10 bg-blue-50/20"
              : "border-slate-200"
          }`}
        >
          <div className="flex items-center justify-between mb-1">
            <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-amber-500" />
              <span>Octal (Base 8)</span>
            </label>
            <button
              type="button"
              onClick={() => copyToClipboard(octInput, "oct")}
              className="text-slate-400 hover:text-blue-600 p-1 cursor-pointer"
              title="Copy Octal"
            >
              {copiedBase === "oct" ? (
                <Check className="w-3.5 h-3.5 text-emerald-600" />
              ) : (
                <Copy className="w-3.5 h-3.5" />
              )}
            </button>
          </div>
          <input
            type="text"
            value={octInput}
            onChange={(e) => updateFromOctal(e.target.value)}
            placeholder="e.g. 377"
            className="w-full text-sm sm:text-base font-bold font-mono text-slate-900 bg-transparent focus:outline-none"
          />
        </div>
      </div>

      {/* Quick Presets */}
      <div className="mt-4 pt-3 border-t border-slate-100">
        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1.5">
          Quick Number Presets
        </span>
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1">
          {PRESET_VALUES.map((preset) => (
            <button
              key={preset.val}
              type="button"
              onClick={() => updateFromDecimal(preset.val)}
              className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-blue-50 hover:text-blue-600 text-[11px] font-semibold text-slate-600 border border-slate-200/60 transition-colors cursor-pointer shrink-0"
            >
              {preset.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
