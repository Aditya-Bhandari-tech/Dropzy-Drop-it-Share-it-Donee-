"use client";

import React, { useState, useMemo } from "react";
import {
  Palette,
  Copy,
  Check,
  Shuffle,
  Sliders,
  Code,
  Eye,
} from "lucide-react";

// Helper utilities for color conversions
function clamp(val: number, min: number, max: number): number {
  return Math.min(Math.max(val, min), max);
}

// Hex to RGB
function hexToRgb(hex: string): { r: number; g: number; b: number } | null {
  let clean = hex.replace(/^#/, "").trim();
  if (clean.length === 3) {
    clean = clean
      .split("")
      .map((c) => c + c)
      .join("");
  }
  if (clean.length !== 6 && clean.length !== 8) return null;

  const num = parseInt(clean.slice(0, 6), 16);
  if (isNaN(num)) return null;

  return {
    r: (num >> 16) & 255,
    g: (num >> 8) & 255,
    b: num & 255,
  };
}

// RGB to HEX
function rgbToHex(r: number, g: number, b: number): string {
  const toHex = (n: number) => clamp(Math.round(n), 0, 255).toString(16).padStart(2, "0");
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`.toUpperCase();
}

// RGB to HSL
function rgbToHsl(r: number, g: number, b: number): { h: number; s: number; l: number } {
  r /= 255;
  g /= 255;
  b /= 255;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  let h = 0;
  let s = 0;
  const l = (max + min) / 2;

  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case r:
        h = (g - b) / d + (g < b ? 6 : 0);
        break;
      case g:
        h = (b - r) / d + 2;
        break;
      case b:
        h = (r - g) / d + 4;
        break;
    }
    h /= 6;
  }

  return {
    h: Math.round(h * 360),
    s: Math.round(s * 100),
    l: Math.round(l * 100),
  };
}

// RGB to HSV
function rgbToHsv(r: number, g: number, b: number): { h: number; s: number; v: number } {
  r /= 255;
  g /= 255;
  b /= 255;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const d = max - min;
  let h = 0;
  const s = max === 0 ? 0 : d / max;
  const v = max;

  if (max !== min) {
    switch (max) {
      case r:
        h = (g - b) / d + (g < b ? 6 : 0);
        break;
      case g:
        h = (b - r) / d + 2;
        break;
      case b:
        h = (r - g) / d + 4;
        break;
    }
    h /= 6;
  }

  return {
    h: Math.round(h * 360),
    s: Math.round(s * 100),
    v: Math.round(v * 100),
  };
}

// RGB to CMYK
function rgbToCmyk(
  r: number,
  g: number,
  b: number
): { c: number; m: number; y: number; k: number } {
  const rNorm = r / 255;
  const gNorm = g / 255;
  const bNorm = b / 255;

  const k = 1 - Math.max(rNorm, gNorm, bNorm);
  if (k === 1) {
    return { c: 0, m: 0, y: 0, k: 100 };
  }

  const c = (1 - rNorm - k) / (1 - k);
  const m = (1 - gNorm - k) / (1 - k);
  const y = (1 - bNorm - k) / (1 - k);

  return {
    c: Math.round(c * 100),
    m: Math.round(m * 100),
    y: Math.round(y * 100),
    k: Math.round(k * 100),
  };
}

// Calculate relative luminance for WCAG contrast
function getLuminance(r: number, g: number, b: number): number {
  const a = [r, g, b].map((v) => {
    v /= 255;
    return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
  });
  return a[0] * 0.2126 + a[1] * 0.7152 + a[2] * 0.0722;
}

const PRESET_PALETTES = [
  { name: "Royal Blue", hex: "#2563EB" },
  { name: "Emerald", hex: "#10B981" },
  { name: "Violet", hex: "#8B5CF6" },
  { name: "Amber", hex: "#F59E0B" },
  { name: "Rose", hex: "#F43F5E" },
  { name: "Cyan", hex: "#06B6D4" },
  { name: "Dark Slate", hex: "#0F172A" },
  { name: "Soft Coral", hex: "#FB7185" },
];

export default function ColorConverterCard() {
  const [hexInput, setHexInput] = useState("#2563EB");
  const [alpha, setAlpha] = useState(1); // 0 to 1
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  // Parse color
  const rgb = useMemo(() => {
    return hexToRgb(hexInput) || { r: 37, g: 99, b: 235 };
  }, [hexInput]);

  const hsl = useMemo(() => rgbToHsl(rgb.r, rgb.g, rgb.b), [rgb]);
  const hsv = useMemo(() => rgbToHsv(rgb.r, rgb.g, rgb.b), [rgb]);
  const cmyk = useMemo(() => rgbToCmyk(rgb.r, rgb.g, rgb.b), [rgb]);

  // Formatted Strings
  const hexVal = useMemo(() => rgbToHex(rgb.r, rgb.g, rgb.b), [rgb]);
  const hex8Val = useMemo(() => {
    const aHex = Math.round(alpha * 255)
      .toString(16)
      .padStart(2, "0")
      .toUpperCase();
    return `${hexVal}${aHex}`;
  }, [hexVal, alpha]);

  const rgbVal = `rgb(${rgb.r}, ${rgb.g}, ${rgb.b})`;
  const rgbaVal = `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, ${alpha.toFixed(2)})`;
  const hslVal = `hsl(${hsl.h}, ${hsl.s}%, ${hsl.l}%)`;
  const hslaVal = `hsla(${hsl.h}, ${hsl.s}%, ${hsl.l}%, ${alpha.toFixed(2)})`;
  const cmykVal = `cmyk(${cmyk.c}%, ${cmyk.m}%, ${cmyk.y}%, ${cmyk.k}%)`;
  const hsvVal = `hsv(${hsv.h}, ${hsv.s}%, ${hsv.v}%)`;

  // Contrast & Luminance
  const luminance = getLuminance(rgb.r, rgb.g, rgb.b);
  const isLight = luminance > 0.45;
  const contrastRatioWhite = (1.05 / (luminance + 0.05)).toFixed(1);
  const contrastRatioBlack = ((luminance + 0.05) / 0.05).toFixed(1);

  const copyToClipboard = (text: string, key: string) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 1800);
  };

  const handleRandomColor = () => {
    const randomHex =
      "#" +
      Math.floor(Math.random() * 16777215)
        .toString(16)
        .padStart(6, "0")
        .toUpperCase();
    setHexInput(randomHex);
  };

  const formats = [
    { label: "HEX", value: hexVal, key: "hex" },
    { label: "HEXA", value: hex8Val, key: "hex8" },
    { label: "RGB", value: rgbVal, key: "rgb" },
    { label: "RGBA", value: rgbaVal, key: "rgba" },
    { label: "HSL", value: hslVal, key: "hsl" },
    { label: "HSLA", value: hslaVal, key: "hsla" },
    { label: "CMYK", value: cmykVal, key: "cmyk" },
    { label: "HSV", value: hsvVal, key: "hsv" },
  ];

  return (
    <div className="w-full max-w-lg bg-white/95 backdrop-blur-xl rounded-3xl p-5 sm:p-7 shadow-[0_20px_50px_rgba(37,99,235,0.12)] border border-white/80 transition-all">
      {/* Header */}
      <div className="flex items-center justify-between pb-3 border-b border-slate-100">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-violet-50 text-violet-600 flex items-center justify-center shadow-2xs">
            <Palette className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-slate-800">Color Code Converter</h3>
            <p className="text-[11px] text-slate-500">HEX, RGB, HSL, CMYK & HSV</p>
          </div>
        </div>

        <button
          type="button"
          onClick={handleRandomColor}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold bg-slate-100 hover:bg-slate-200 text-slate-700 transition-colors cursor-pointer"
          title="Generate Random Color"
        >
          <Shuffle className="w-3.5 h-3.5 text-violet-600" />
          <span>Random</span>
        </button>
      </div>

      {/* Main Interactive Swatch */}
      <div className="mt-4 relative rounded-2xl overflow-hidden border border-slate-200 shadow-sm">
        {/* Checkerboard background for alpha preview */}
        <div
          className="absolute inset-0"
          style={{
            backgroundImage:
              "linear-gradient(45deg, #f1f5f9 25%, transparent 25%), linear-gradient(-45deg, #f1f5f9 25%, transparent 25%), linear-gradient(45deg, transparent 75%, #f1f5f9 75%), linear-gradient(-45deg, transparent 75%, #f1f5f9 75%)",
            backgroundSize: "16px 16px",
            backgroundPosition: "0 0, 0 8px, 8px -8px, -8px 0px",
          }}
        />

        {/* Color fill layer */}
        <div
          className="relative h-28 sm:h-32 flex flex-col justify-between p-3.5 transition-colors duration-200"
          style={{ backgroundColor: rgbaVal }}
        >
          {/* Top Info inside Swatch */}
          <div className="flex items-center justify-between">
            <span
              className="text-xs font-bold px-2 py-0.5 rounded-md backdrop-blur-md shadow-2xs"
              style={{
                backgroundColor: isLight ? "rgba(0,0,0,0.15)" : "rgba(255,255,255,0.2)",
                color: isLight ? "#0f172a" : "#ffffff",
              }}
            >
              {hexVal}
            </span>

            {/* Contrast indicators */}
            <div
              className="flex items-center gap-2 text-[10px] font-bold px-2 py-0.5 rounded-md backdrop-blur-md"
              style={{
                backgroundColor: isLight ? "rgba(0,0,0,0.12)" : "rgba(255,255,255,0.2)",
                color: isLight ? "#0f172a" : "#ffffff",
              }}
            >
              <Eye className="w-3 h-3" />
              <span>White {contrastRatioWhite}:1</span>
              <span>•</span>
              <span>Black {contrastRatioBlack}:1</span>
            </div>
          </div>

          {/* Bottom Sample text preview */}
          <div className="flex items-center justify-between text-xs font-bold">
            <span style={{ color: isLight ? "#0f172a" : "#ffffff" }}>
              Sample Typography Preview (Aa)
            </span>
            <span
              className="text-[10px] uppercase tracking-wider px-1.5 py-0.5 rounded"
              style={{
                backgroundColor: isLight ? "rgba(0,0,0,0.1)" : "rgba(255,255,255,0.15)",
                color: isLight ? "#0f172a" : "#ffffff",
              }}
            >
              {isLight ? "Light Tone" : "Dark Tone"}
            </span>
          </div>
        </div>
      </div>

      {/* Input Controls */}
      <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
        {/* Color Picker + Hex Input */}
        <div className="flex items-center gap-2 bg-slate-50 border border-slate-200 rounded-xl p-2">
          <input
            type="color"
            value={hexVal}
            onChange={(e) => setHexInput(e.target.value.toUpperCase())}
            className="w-8 h-8 rounded-lg cursor-pointer border-0 bg-transparent p-0 shrink-0"
          />
          <div className="flex-1">
            <span className="text-[10px] font-bold text-slate-400 block uppercase">
              Hex Code
            </span>
            <input
              type="text"
              value={hexInput}
              onChange={(e) => setHexInput(e.target.value)}
              placeholder="#2563EB"
              className="w-full text-xs font-bold font-mono text-slate-800 bg-transparent focus:outline-none"
            />
          </div>
        </div>

        {/* Alpha / Opacity Slider */}
        <div className="bg-slate-50 border border-slate-200 rounded-xl p-2 flex flex-col justify-center">
          <div className="flex items-center justify-between text-[10px] font-bold text-slate-500 mb-1">
            <span className="flex items-center gap-1">
              <Sliders className="w-3 h-3 text-violet-600" />
              <span>Opacity / Alpha</span>
            </span>
            <span className="font-mono text-slate-800">{Math.round(alpha * 100)}%</span>
          </div>
          <input
            type="range"
            min={0}
            max={1}
            step={0.01}
            value={alpha}
            onChange={(e) => setAlpha(parseFloat(e.target.value))}
            className="w-full accent-violet-600 cursor-pointer h-1.5 bg-slate-200 rounded-lg"
          />
        </div>
      </div>

      {/* Quick Swatches / Presets */}
      <div className="mt-3.5">
        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1.5">
          Curated Palettes
        </span>
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1">
          {PRESET_PALETTES.map((preset) => (
            <button
              key={preset.hex}
              type="button"
              onClick={() => setHexInput(preset.hex)}
              className="w-7 h-7 rounded-xl border border-white shadow-2xs hover:scale-110 transition-transform cursor-pointer shrink-0"
              style={{ backgroundColor: preset.hex }}
              title={preset.name}
            />
          ))}
        </div>
      </div>

      {/* Conversion Formats List */}
      <div className="mt-4 space-y-2 max-h-56 overflow-y-auto pr-1">
        {formats.map((fmt) => (
          <div
            key={fmt.key}
            className="flex items-center justify-between bg-slate-50/80 hover:bg-slate-50 border border-slate-200/80 rounded-xl px-3 py-2 transition-colors text-xs"
          >
            <div className="flex items-center gap-3 min-w-0 pr-2">
              <span className="font-bold text-[11px] text-slate-500 min-w-[52px] sm:min-w-[60px] shrink-0 whitespace-nowrap font-mono">
                {fmt.label}
              </span>
              <span className="font-mono font-medium text-slate-800 truncate">
                {fmt.value}
              </span>
            </div>

            <button
              type="button"
              onClick={() => copyToClipboard(fmt.value, fmt.key)}
              className="p-1.5 rounded-lg bg-white border border-slate-200 text-slate-600 hover:text-violet-600 hover:border-violet-300 transition-colors cursor-pointer shrink-0"
              title={`Copy ${fmt.label}`}
            >
              {copiedKey === fmt.key ? (
                <Check className="w-3.5 h-3.5 text-emerald-600" />
              ) : (
                <Copy className="w-3.5 h-3.5" />
              )}
            </button>
          </div>
        ))}
      </div>

      {/* CSS Code Snippet Helper */}
      <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
        <span className="flex items-center gap-1.5 font-medium">
          <Code className="w-3.5 h-3.5 text-violet-600" />
          <span>CSS Snippet:</span>
        </span>
        <button
          type="button"
          onClick={() => copyToClipboard(`background-color: ${rgbaVal};`, "css")}
          className="text-violet-600 font-bold hover:underline cursor-pointer flex items-center gap-1"
        >
          {copiedKey === "css" ? <Check className="w-3 h-3 text-emerald-600" /> : <Copy className="w-3 h-3" />}
          <span>Copy background-color</span>
        </button>
      </div>
    </div>
  );
}
