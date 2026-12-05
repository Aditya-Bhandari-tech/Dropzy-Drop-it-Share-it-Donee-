"use client";

import React from "react";
import {
  Share2,
  Link2,
  QrCode,
  Sparkles,
  Palette,
  Binary,
  Lock,
  Flame,
  Zap,
  ShieldCheck,
  CheckCircle2,
  Sliders,
  Eye,
  FileCheck,
  Clock,
  ArrowRight,
} from "lucide-react";
import { FeatureTab } from "@/components/Navbar";

interface HeroSectionProps {
  activeTab: FeatureTab;
  onTabChange: (tab: FeatureTab) => void;
  onOpenGuide?: () => void;
}

interface FeatureDetail {
  id: FeatureTab;
  label: string;
  badge: string;
  badgeIcon: React.ReactNode;
  headline: string;
  headlineHighlight: string;
  subtitle: string;
  highlights: {
    title: string;
    description: string;
    icon: React.ReactNode;
    colorClass: string;
  }[];
}

const FEATURE_DATA: Record<FeatureTab, FeatureDetail> = {
  filesharing: {
    id: "filesharing",
    label: "File Sharing",
    badge: "100% Private • Disappears After Download",
    badgeIcon: <Lock className="w-3.5 h-3.5 text-blue-600" />,
    headline: "Send Any File Safely.",
    headlineHighlight: "Zero Apps. Zero Sign-ups.",
    subtitle:
      "Share photos, videos, documents, or whole folders with anyone using a simple 6-digit key. Your files are locked tight and automatically deleted once received or when the timer expires.",
    highlights: [
      {
        title: "Locked & Private",
        description: "Your files are stored in a secure digital vault that only your 6-digit key can unlock.",
        icon: <ShieldCheck className="w-4 h-4 text-emerald-600" />,
        colorClass: "bg-emerald-50 text-emerald-700 border-emerald-200/80",
      },
      {
        title: "Disappears When Done",
        description: "Files are automatically erased the moment the receiver downloads them.",
        icon: <Flame className="w-4 h-4 text-amber-600" />,
        colorClass: "bg-amber-50 text-amber-700 border-amber-200/80",
      },
      {
        title: "Simple 6-Digit Key & QR",
        description: "No email, phone number, or passwords required. Just enter the code and done!",
        icon: <Zap className="w-4 h-4 text-blue-600" />,
        colorClass: "bg-blue-50 text-blue-700 border-blue-200/80",
      },
      {
        title: "You Choose the Timer",
        description: "Set files to expire in 10 minutes, 1 hour, or up to 24 hours.",
        icon: <Clock className="w-4 h-4 text-indigo-600" />,
        colorClass: "bg-indigo-50 text-indigo-700 border-indigo-200/80",
      },
    ],
  },
  shortener: {
    id: "shortener",
    label: "URL Shortener",
    badge: "Clean Web Links • Instant Forwarding",
    badgeIcon: <Link2 className="w-3.5 h-3.5 text-emerald-600" />,
    headline: "Make Long Web Links",
    headlineHighlight: "Short, Clean & Easy to Share.",
    subtitle:
      "Turn long, messy website links into neat short URLs that are easy to text, WhatsApp, or post. Always ad-free with zero waiting screens.",
    highlights: [
      {
        title: "Instant Forwarding",
        description: "Anyone who clicks your link opens your website immediately without delay.",
        icon: <Zap className="w-4 h-4 text-emerald-600" />,
        colorClass: "bg-emerald-50 text-emerald-700 border-emerald-200/80",
      },
      {
        title: "100% Ad-Free & Spam-Free",
        description: "No annoying countdowns, popup ads, or tracking software.",
        icon: <ShieldCheck className="w-4 h-4 text-blue-600" />,
        colorClass: "bg-blue-50 text-blue-700 border-blue-200/80",
      },
      {
        title: "Free QR Code Included",
        description: "Every short link comes with its own printable QR code automatically.",
        icon: <QrCode className="w-4 h-4 text-violet-600" />,
        colorClass: "bg-violet-50 text-violet-700 border-violet-200/80",
      },
      {
        title: "One-Tap Copy",
        description: "Copy your shortened link with one click and share it anywhere.",
        icon: <CheckCircle2 className="w-4 h-4 text-amber-600" />,
        colorClass: "bg-amber-50 text-amber-700 border-amber-200/80",
      },
    ],
  },
  qrcode: {
    id: "qrcode",
    label: "QR Studio",
    badge: "Visual QR Studio • Scanner & Generator",
    badgeIcon: <QrCode className="w-3.5 h-3.5 text-blue-600" />,
    headline: "Create & Scan QR Codes",
    headlineHighlight: "Right in Your Browser.",
    subtitle:
      "Create clear, high-quality QR codes for websites, text, and file transfers, or use your phone or laptop camera to scan any QR code instantly.",
    highlights: [
      {
        title: "Camera Scanner",
        description: "Scan QR codes directly from your camera without installing any apps.",
        icon: <Eye className="w-4 h-4 text-blue-600" />,
        colorClass: "bg-blue-50 text-blue-700 border-blue-200/80",
      },
      {
        title: "Instant File Sync",
        description: "Scanning a Dropzy QR code opens your files on your device automatically.",
        icon: <Zap className="w-4 h-4 text-emerald-600" />,
        colorClass: "bg-emerald-50 text-emerald-700 border-emerald-200/80",
      },
      {
        title: "Custom Sizes & Colors",
        description: "Style your QR code for flyers, menus, social media, or business cards.",
        icon: <Sliders className="w-4 h-4 text-indigo-600" />,
        colorClass: "bg-indigo-50 text-indigo-700 border-indigo-200/80",
      },
      {
        title: "One-Tap Image Download",
        description: "Save high-resolution QR pictures ready to print or message.",
        icon: <CheckCircle2 className="w-4 h-4 text-amber-600" />,
        colorClass: "bg-amber-50 text-amber-700 border-amber-200/80",
      },
    ],
  },
  generator: {
    id: "generator",
    label: "String Generator",
    badge: "Password Studio • Keep Your Accounts Safe",
    badgeIcon: <Sparkles className="w-3.5 h-3.5 text-violet-600" />,
    headline: "Create Strong Passwords",
    headlineHighlight: "That Hackers Can't Guess.",
    subtitle:
      "Generate super-secure passwords, secret codes, and unique IDs directly on your screen. Your passwords are never saved or sent to any server.",
    highlights: [
      {
        title: "Bank-Level Password Security",
        description: "Created inside your own device using strong cryptographic randomness.",
        icon: <ShieldCheck className="w-4 h-4 text-violet-600" />,
        colorClass: "bg-violet-50 text-violet-700 border-violet-200/80",
      },
      {
        title: "Customize Your Requirements",
        description: "Easily choose length and include numbers, letters, or special symbols.",
        icon: <Sliders className="w-4 h-4 text-emerald-600" />,
        colorClass: "bg-emerald-50 text-emerald-700 border-emerald-200/80",
      },
      {
        title: "Unique ID Codes (UUID)",
        description: "Create standard unique ID numbers for business projects or school tasks.",
        icon: <FileCheck className="w-4 h-4 text-blue-600" />,
        colorClass: "bg-blue-50 text-blue-700 border-blue-200/80",
      },
      {
        title: "Fast Copy to Clipboard",
        description: "One tap copies your new strong password so you can paste it anywhere.",
        icon: <CheckCircle2 className="w-4 h-4 text-amber-600" />,
        colorClass: "bg-amber-50 text-amber-700 border-amber-200/80",
      },
    ],
  },
  color: {
    id: "color",
    label: "Color Converter",
    badge: "Color Studio • For Design, Web & Print",
    badgeIcon: <Palette className="w-3.5 h-3.5 text-rose-600" />,
    headline: "Find & Convert Colors",
    headlineHighlight: "For Web, Canva & Print.",
    subtitle:
      "Pick any color visually and convert it instantly across HEX, RGB, HSL, and CMYK formats. Test text readability, adjust transparency, and copy what you need in seconds.",
    highlights: [
      {
        title: "All Popular Color Formats",
        description: "Easily switch codes for web design, Canva, Photoshop, or printing.",
        icon: <Palette className="w-4 h-4 text-rose-600" />,
        colorClass: "bg-rose-50 text-rose-700 border-rose-200/80",
      },
      {
        title: "Visual Color Picker",
        description: "Click any color on screen to see live shade variations instantly.",
        icon: <Eye className="w-4 h-4 text-violet-600" />,
        colorClass: "bg-violet-50 text-violet-700 border-violet-200/80",
      },
      {
        title: "Transparency Slider",
        description: "Adjust how see-through or solid your color is with an easy slider.",
        icon: <Sliders className="w-4 h-4 text-emerald-600" />,
        colorClass: "bg-emerald-50 text-emerald-700 border-emerald-200/80",
      },
      {
        title: "Readability Check",
        description: "Instantly checks whether dark or light text looks clear on your color.",
        icon: <CheckCircle2 className="w-4 h-4 text-blue-600" />,
        colorClass: "bg-blue-50 text-blue-700 border-blue-200/80",
      },
    ],
  },
  number: {
    id: "number",
    label: "Number Converter",
    badge: "Number Studio • Simple Multi-Base Converter",
    badgeIcon: <Binary className="w-3.5 h-3.5 text-blue-600" />,
    headline: "Convert Numbers Easily",
    headlineHighlight: "Decimal, Binary & Hex.",
    subtitle:
      "Type a number into any field and watch it convert automatically into normal decimal, computer binary, or hex. Helpful for students, developers, and homework.",
    highlights: [
      {
        title: "Instant 4-Way Sync",
        description: "Type in any box and the other three boxes update automatically in real-time.",
        icon: <Zap className="w-4 h-4 text-blue-600" />,
        colorClass: "bg-blue-50 text-blue-700 border-blue-200/80",
      },
      {
        title: "Easy 4-Digit Binary Spacing",
        description: "Groups 1s and 0s cleanly (like 1100 1010) so it's super easy to read.",
        icon: <Sliders className="w-4 h-4 text-emerald-600" />,
        colorClass: "bg-emerald-50 text-emerald-700 border-emerald-200/80",
      },
      {
        title: "Text & Letter Preview",
        description: "Shows what English letter or keyboard character your number represents.",
        icon: <FileCheck className="w-4 h-4 text-indigo-600" />,
        colorClass: "bg-indigo-50 text-indigo-700 border-indigo-200/80",
      },
      {
        title: "Handles Huge Numbers",
        description: "Works accurately with small numbers and giant numbers with zero glitches.",
        icon: <CheckCircle2 className="w-4 h-4 text-amber-600" />,
        colorClass: "bg-amber-50 text-amber-700 border-amber-200/80",
      },
    ],
  },
};

const ALL_FEATURES: { id: FeatureTab; label: string; icon: React.ReactNode }[] = [
  { id: "filesharing", label: "File Sharing", icon: <Share2 className="w-3.5 h-3.5" /> },
  { id: "shortener", label: "URL Shortener", icon: <Link2 className="w-3.5 h-3.5" /> },
  { id: "qrcode", label: "QR Studio", icon: <QrCode className="w-3.5 h-3.5" /> },
  { id: "generator", label: "String Generator", icon: <Sparkles className="w-3.5 h-3.5" /> },
  { id: "color", label: "Color Converter", icon: <Palette className="w-3.5 h-3.5" /> },
  { id: "number", label: "Number Converter", icon: <Binary className="w-3.5 h-3.5" /> },
];

export default function HeroSection({ activeTab, onTabChange, onOpenGuide }: HeroSectionProps) {
  const current = FEATURE_DATA[activeTab] || FEATURE_DATA.filesharing;

  return (
    <div className="flex flex-col justify-center max-w-xl py-3 lg:py-6">
      {/* Category Pill */}
      <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-blue-50/90 border border-blue-200/80 text-blue-700 text-xs font-bold shadow-xs w-fit mb-3">
        {current.badgeIcon}
        <span className="tracking-wide">{current.badge}</span>
      </div>

      {/* Headline */}
      <h1 className="text-3xl sm:text-4xl lg:text-[44px] font-extrabold text-slate-900 tracking-tight leading-[1.15]">
        {current.headline} <br />
        <span className="text-blue-600">{current.headlineHighlight}</span>
      </h1>

      {/* Subtitle */}
      <p className="mt-3.5 text-sm sm:text-base text-slate-600 font-normal leading-relaxed max-w-lg">
        {current.subtitle}
      </p>

      {/* 4 Feature Highlights Grid (Side Info Card) */}
      <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
        {current.highlights.map((item, index) => (
          <div
            key={index}
            className="p-3 rounded-2xl bg-white/75 backdrop-blur-sm border border-slate-200/70 shadow-2xs hover:shadow-xs transition-shadow flex items-start gap-2.5"
          >
            <div className={`p-2 rounded-xl shrink-0 border ${item.colorClass}`}>
              {item.icon}
            </div>
            <div>
              <h4 className="text-xs font-bold text-slate-800 leading-snug">{item.title}</h4>
              <p className="text-[11px] text-slate-500 mt-0.5 leading-tight">
                {item.description}
              </p>
            </div>
          </div>
        ))}
      </div>

      {/* Switch Tool Chips */}
      <div className="mt-6">
        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-2">
          Switch Tool
        </span>
        <div className="flex flex-wrap items-center gap-2">
          {ALL_FEATURES.map((feat) => {
            const isActive = activeTab === feat.id;
            return (
              <button
                key={feat.id}
                type="button"
                onClick={() => onTabChange(feat.id)}
                className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-all duration-150 flex items-center gap-1.5 cursor-pointer ${
                  isActive
                    ? "bg-slate-950 text-white shadow-md shadow-slate-950/20"
                    : "bg-white/80 hover:bg-white text-slate-700 border border-slate-200/80 shadow-2xs"
                }`}
              >
                <span>{feat.icon}</span>
                <span>{feat.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* User Guide Card Banner */}
      {onOpenGuide && (
        <div className="mt-6 p-3.5 rounded-2xl bg-gradient-to-r from-blue-50/90 to-emerald-50/90 border border-blue-200/60 flex items-center justify-between gap-3 shadow-2xs">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-blue-600 text-white flex items-center justify-center shrink-0 shadow-xs">
              <ShieldCheck className="w-4 h-4" />
            </div>
            <div>
              <span className="text-xs font-bold text-slate-800 block">
                Curious how your data stays safe?
              </span>
              <span className="text-[11px] text-slate-500 block">
                Learn how files auto-delete with zero tracking.
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={onOpenGuide}
            className="px-3 py-1.5 rounded-xl bg-white hover:bg-slate-50 border border-slate-200 text-xs font-bold text-blue-600 flex items-center gap-1 shrink-0 shadow-2xs transition-colors cursor-pointer"
          >
            <span>Read Guide</span>
            <ArrowRight className="w-3 h-3" />
          </button>
        </div>
      )}

      {/* Trust Badges */}
      <div className="mt-6 pt-3 border-t border-slate-200/60 flex flex-wrap items-center gap-3 text-xs font-medium text-slate-500">
        <div className="flex items-center gap-1.5">
          <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
          <span>Locked & Private</span>
        </div>
        <span>•</span>
        <div className="flex items-center gap-1.5">
          <Flame className="w-3.5 h-3.5 text-amber-500" />
          <span>Erased After Download</span>
        </div>
        <span>•</span>
        <div className="flex items-center gap-1.5">
          <Zap className="w-3.5 h-3.5 text-blue-500" />
          <span>100% Free & No Sign-up</span>
        </div>
      </div>
    </div>
  );
}
