"use client";

import React from "react";
import { Cloud, ShieldCheck, Zap, ExternalLink, Heart } from "lucide-react";

export default function Footer() {
  /**
   * =========================================================================
   * DEVELOPER PORTFOLIO LINK PLACEHOLDER
   * Update the URL below with your actual portfolio website URL when ready!
   * Example: "https://yourname.dev" or "https://portfolio.yourdomain.com"
   * =========================================================================
   */
  const DEVELOPER_PORTFOLIO_URL = "https://portfolio-gxbc.vercel.app//"; // <-- PLACEHOLDER: Update manually with your portfolio link

  return (
    <footer className="w-full border-t border-slate-200/60 bg-white/40 backdrop-blur-md py-6 mt-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-8 flex flex-col md:flex-row items-center justify-between gap-4 text-xs text-slate-500">
        {/* Brand & Copyright */}
        <div className="flex flex-wrap items-center justify-center md:justify-start gap-2 text-center md:text-left">
          <div className="w-6 h-6 rounded-lg bg-blue-600 flex items-center justify-center text-white shrink-0">
            <Cloud className="w-3.5 h-3.5" />
          </div>
          <span className="font-bold text-slate-800 text-sm">Dropzy</span>
          <span>© 2026 Dropzy Inc. Fast, frictionless & encrypted file sharing.</span>
        </div>

        {/* Developer Credit & Portfolio Link */}
        <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/80 border border-slate-200/80 shadow-2xs">
          <span className="text-slate-500">Crafted with</span>
          <Heart className="w-3 h-3 text-rose-500 fill-rose-500" />
          <span className="text-slate-500">by</span>
          <a
            href={DEVELOPER_PORTFOLIO_URL}
            target="_blank"
            rel="noopener noreferrer"
            title="Visit Developer Portfolio (Update placeholder link in Footer.tsx)"
            className="inline-flex items-center gap-1 font-semibold text-blue-600 hover:text-blue-800 transition-colors underline decoration-blue-400/40 underline-offset-2 hover:decoration-blue-600"
          >
            <span>Developer Portfolio</span>
            <ExternalLink className="w-3 h-3 text-blue-500" />
          </a>
        </div>

        {/* Security & Architecture Highlights */}
        <div className="flex items-center gap-4 text-slate-400">
          <span className="flex items-center gap-1">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
            <span>AES-256 Encrypted</span>
          </span>
          <span>•</span>
          <span className="flex items-center gap-1">
            <Zap className="w-3.5 h-3.5 text-blue-500" />
            <span>Auto-Wipe Storage</span>
          </span>
        </div>
      </div>
    </footer>
  );
}
