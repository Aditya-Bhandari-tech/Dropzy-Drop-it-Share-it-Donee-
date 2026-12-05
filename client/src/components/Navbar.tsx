"use client";

import React, { useState, useRef, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  Share2,
  Link2,
  QrCode,
  Sparkles,
  Palette,
  Binary,
  Menu,
  X,
  ShieldCheck,
  ChevronRight,
  ChevronDown,
  LayoutGrid,
  Check,
  Search,
} from "lucide-react";

export type FeatureTab =
  | "filesharing"
  | "shortener"
  | "qrcode"
  | "generator"
  | "color"
  | "number"
  | string; // Future-proof for any additional features!

export interface ToolItem {
  id: FeatureTab;
  label: string;
  desc: string;
  icon: React.ReactNode;
  category?: "Sharing" | "Utilities" | "Design" | "Math";
}

// Full master registry of tools — easy to add 10+ more features without touching layout!
export const ALL_TOOLS: ToolItem[] = [
  {
    id: "filesharing",
    label: "File Sharing",
    desc: "Send & receive files safely",
    icon: <Share2 className="w-3.5 h-3.5 text-blue-600" />,
    category: "Sharing",
  },
  {
    id: "shortener",
    label: "URL Shortener",
    desc: "Make links short & clean",
    icon: <Link2 className="w-3.5 h-3.5 text-emerald-600" />,
    category: "Utilities",
  },
  {
    id: "qrcode",
    label: "QR Studio",
    desc: "Create & scan QR codes",
    icon: <QrCode className="w-3.5 h-3.5 text-indigo-600" />,
    category: "Utilities",
  },
  {
    id: "generator",
    label: "String Generator",
    desc: "Create strong passwords",
    icon: <Sparkles className="w-3.5 h-3.5 text-violet-600" />,
    category: "Utilities",
  },
  {
    id: "color",
    label: "Color Converter",
    desc: "HEX, RGB & CMYK picker",
    icon: <Palette className="w-3.5 h-3.5 text-rose-600" />,
    category: "Design",
  },
  {
    id: "number",
    label: "Number Converter",
    desc: "Binary, Decimal & Hex",
    icon: <Binary className="w-3.5 h-3.5 text-amber-600" />,
    category: "Math",
  },
];

// Number of primary buttons shown directly on desktop navbar before collapsing into "More Tools"
const PRIMARY_LIMIT = 4;

interface NavbarProps {
  activeTab: FeatureTab;
  onTabChange: (tab: FeatureTab) => void;
  onOpenGuide?: () => void;
}

export default function Navbar({ activeTab, onTabChange, onOpenGuide }: NavbarProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [moreDropdownOpen, setMoreDropdownOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  const moreDropdownRef = useRef<HTMLDivElement>(null);

  // Split tools: Primary (always shown on desktop) and Overflow (in "More Tools ▾" dropdown)
  const primaryTools = ALL_TOOLS.slice(0, PRIMARY_LIMIT);
  const overflowTools = ALL_TOOLS.slice(PRIMARY_LIMIT);

  // Check if current active tab is located inside the "More Tools" overflow
  const activeInOverflow = overflowTools.find((t) => t.id === activeTab);

  // Close dropdown on click outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        moreDropdownRef.current &&
        !moreDropdownRef.current.contains(event.target as Node)
      ) {
        setMoreDropdownOpen(false);
      }
    }
    if (moreDropdownOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [moreDropdownOpen]);

  // Filter tools for mobile search
  const filteredTools = ALL_TOOLS.filter(
    (t) =>
      t.label.toLowerCase().includes(searchQuery.toLowerCase()) ||
      t.desc.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleSelectFeature = (id: FeatureTab) => {
    onTabChange(id);
    setMobileMenuOpen(false);
    setMoreDropdownOpen(false);
  };

  return (
    <header className="w-full pt-2 pb-2 px-2 sm:px-6 max-w-7xl mx-auto relative z-30">
      <nav className="flex items-center justify-between gap-3 py-2">
        {/* Brand Logo & Slogan */}
        <Link href="/" className="flex items-center gap-2.5 sm:gap-3 group shrink-0">
          <div className="relative w-9 h-9 sm:w-10 sm:h-10 rounded-xl overflow-hidden bg-white shadow-md shadow-blue-500/10 border border-slate-100 flex items-center justify-center p-1 group-hover:scale-105 transition-transform duration-200">
            <Image
              src="/logo.png"
              alt="Dropzy Logo"
              width={40}
              height={40}
              className="object-contain w-full h-full"
              priority
            />
          </div>
          <div className="flex flex-col">
            <span className="text-xl sm:text-2xl font-black tracking-tight text-slate-900 group-hover:text-blue-600 transition-colors">
              Dropzy
            </span>
            <span className="text-[10px] font-semibold text-blue-600 -mt-1 hidden sm:block">
              Drop it , Share it , Done !
            </span>
          </div>
        </Link>

        {/* =========================================================================
            DESKTOP NAVBAR: PRIMARY TOOLS + "MORE TOOLS ▾" DROPDOWN
            Guarantees that adding 10+ more features will never collapse or break!
           ========================================================================= */}
        <div className="hidden lg:flex items-center gap-1 p-1 bg-slate-100/90 rounded-full border border-slate-200/80 shadow-xs">
          {/* Primary Tool Buttons */}
          {primaryTools.map((feat) => {
            const isActive = activeTab === feat.id;
            return (
              <button
                key={feat.id}
                type="button"
                onClick={() => handleSelectFeature(feat.id)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all duration-150 flex items-center gap-1.5 shrink-0 cursor-pointer ${
                  isActive
                    ? "bg-blue-600 text-white shadow-xs"
                    : "text-slate-600 hover:text-slate-900 hover:bg-slate-200/50"
                }`}
              >
                <span>{feat.icon}</span>
                <span>{feat.label}</span>
              </button>
            );
          })}

          {/* "More Tools ▾" Scalable Dropdown Button */}
          {overflowTools.length > 0 && (
            <div className="relative" ref={moreDropdownRef}>
              <button
                type="button"
                onClick={() => setMoreDropdownOpen(!moreDropdownOpen)}
                className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-all duration-150 flex items-center gap-1.5 shrink-0 cursor-pointer ${
                  activeInOverflow
                    ? "bg-blue-600 text-white shadow-xs"
                    : moreDropdownOpen
                    ? "bg-slate-200 text-slate-900"
                    : "text-slate-600 hover:text-slate-900 hover:bg-slate-200/50"
                }`}
              >
                {activeInOverflow ? (
                  <>
                    <span>{activeInOverflow.icon}</span>
                    <span>{activeInOverflow.label}</span>
                  </>
                ) : (
                  <>
                    <LayoutGrid className="w-3.5 h-3.5" />
                    <span>More Tools</span>
                  </>
                )}
                <ChevronDown
                  className={`w-3.5 h-3.5 transition-transform duration-200 ${
                    moreDropdownOpen ? "rotate-180" : ""
                  }`}
                />
              </button>

              {/* More Tools Dropdown Menu */}
              {moreDropdownOpen && (
                <div className="absolute top-full right-0 mt-2 w-72 bg-white/95 backdrop-blur-xl border border-slate-200/90 rounded-2xl shadow-xl p-2 animate-in fade-in zoom-in-95 duration-150 z-50">
                  <div className="px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-slate-400 border-b border-slate-100 flex items-center justify-between">
                    <span>Additional Tools</span>
                    <span className="text-blue-600 font-normal">
                      {overflowTools.length} Available
                    </span>
                  </div>

                  <div className="mt-1 space-y-1">
                    {overflowTools.map((tool) => {
                      const isActive = activeTab === tool.id;
                      return (
                        <button
                          key={tool.id}
                          type="button"
                          onClick={() => handleSelectFeature(tool.id)}
                          className={`w-full p-2 rounded-xl flex items-center justify-between text-left transition-all cursor-pointer ${
                            isActive
                              ? "bg-blue-50 text-blue-700 font-bold"
                              : "hover:bg-slate-50 text-slate-700"
                          }`}
                        >
                          <div className="flex items-center gap-2.5">
                            <div className="w-7 h-7 rounded-lg bg-slate-100 flex items-center justify-center shrink-0">
                              {tool.icon}
                            </div>
                            <div>
                              <span className="text-xs font-bold block leading-tight">
                                {tool.label}
                              </span>
                              <span className="text-[10px] text-slate-400 block leading-tight">
                                {tool.desc}
                              </span>
                            </div>
                          </div>

                          {isActive && <Check className="w-4 h-4 text-blue-600 shrink-0" />}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Right Action: User Guide Button & Mobile Hamburger Toggle */}
        <div className="flex items-center gap-2">
          {/* User Guide Button (desktop & tablet) */}
          {onOpenGuide && (
            <button
              type="button"
              onClick={onOpenGuide}
              className="hidden sm:inline-flex items-center gap-1.5 text-xs font-semibold text-slate-700 bg-white/90 hover:bg-white hover:text-blue-600 px-3 py-1.5 rounded-full border border-slate-200 shadow-2xs transition-all cursor-pointer"
            >
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
              <span>How It Works & Safety Guide</span>
            </button>
          )}

          {/* Mobile Hamburger Button (screens < lg) */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="lg:hidden p-2 rounded-2xl bg-white border border-slate-200 text-slate-700 shadow-xs hover:bg-slate-50 transition-colors cursor-pointer flex items-center gap-1.5"
            aria-label="Toggle navigation menu"
          >
            {mobileMenuOpen ? (
              <X className="w-5 h-5 text-slate-800" />
            ) : (
              <>
                <Menu className="w-5 h-5 text-slate-800" />
                <span className="text-xs font-bold text-slate-700 pr-1">Tools</span>
              </>
            )}
          </button>
        </div>
      </nav>

      {/* =========================================================================
          MOBILE / TABLET HAMBURGER DRAWER MENU
          Categorized, searchable, and infinitely expandable
         ========================================================================= */}
      {mobileMenuOpen && (
        <div className="lg:hidden mt-2 p-3 bg-white/95 backdrop-blur-xl border border-slate-200 rounded-3xl shadow-xl space-y-2 animate-in fade-in slide-in-from-top-2 duration-150">
          {/* Search filter if tool list grows large */}
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              placeholder="Search all tools..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-8 pr-3 py-1.5 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-700 placeholder-slate-400 focus:outline-none focus:bg-white focus:ring-1 focus:ring-blue-500"
            />
          </div>

          <div className="flex items-center justify-between px-1 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
            <span>All Features ({filteredTools.length})</span>
            <span className="text-blue-600 font-normal">Tap to open</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 max-h-64 overflow-y-auto pr-0.5">
            {filteredTools.map((tool) => {
              const isActive = activeTab === tool.id;
              return (
                <button
                  key={tool.id}
                  type="button"
                  onClick={() => handleSelectFeature(tool.id)}
                  className={`w-full p-2.5 rounded-2xl flex items-center justify-between text-left transition-all cursor-pointer ${
                    isActive
                      ? "bg-blue-600 text-white shadow-xs"
                      : "bg-slate-50/70 hover:bg-slate-100 text-slate-700"
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <div
                      className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 ${
                        isActive ? "bg-white/20 text-white" : "bg-white shadow-2xs"
                      }`}
                    >
                      {tool.icon}
                    </div>
                    <div>
                      <span className="font-bold text-xs block leading-tight">
                        {tool.label}
                      </span>
                      <span
                        className={`text-[10px] block leading-tight ${
                          isActive ? "text-blue-100" : "text-slate-400"
                        }`}
                      >
                        {tool.desc}
                      </span>
                    </div>
                  </div>

                  <ChevronRight
                    className={`w-4 h-4 shrink-0 ${
                      isActive ? "text-white" : "text-slate-300"
                    }`}
                  />
                </button>
              );
            })}
          </div>

          {/* User Guide Button in Mobile Menu */}
          {onOpenGuide && (
            <div className="pt-2 border-t border-slate-100">
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  onOpenGuide();
                }}
                className="w-full py-2.5 px-3 rounded-xl bg-emerald-50 hover:bg-emerald-100 border border-emerald-200/80 text-emerald-800 text-xs font-bold flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                <ShieldCheck className="w-4 h-4 text-emerald-600" />
                <span>How It Works & How Your Data is Safe (Guide)</span>
              </button>
            </div>
          )}
        </div>
      )}
    </header>
  );
}
