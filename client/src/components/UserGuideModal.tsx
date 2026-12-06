"use client";

import React from "react";
import {
  ShieldCheck,
  Flame,
  Zap,
  Lock,
  X,
  FileCheck,
  CheckCircle2,
} from "lucide-react";

interface UserGuideModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function UserGuideModal({ isOpen, onClose }: UserGuideModalProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div
        className="relative w-full max-w-2xl bg-white rounded-3xl p-5 sm:p-8 shadow-2xl border border-slate-100 max-h-[90vh] overflow-y-auto no-scrollbar"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close Button */}
        <button
          type="button"
          onClick={onClose}
          className="absolute top-4 right-4 p-2 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-500 hover:text-slate-800 transition-colors cursor-pointer"
          aria-label="Close user guide"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Modal Header */}
        <div className="flex items-center gap-3 pb-4 border-b border-slate-100">
          <div className="w-11 h-11 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0 shadow-2xs">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <div>
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 text-[11px] font-bold border border-emerald-200/60 mb-1">
              <CheckCircle2 className="w-3 h-3" />
              <span>100% Private & Free</span>
            </div>
            <h2 className="text-lg sm:text-xl font-extrabold text-slate-900">
              How Your Files & Data Stay Safe
            </h2>
            <p className="text-xs text-slate-500">
              Everything explained in plain, simple English — zero technical jargon.
            </p>
          </div>
        </div>

        {/* Section 1: 3-Step Simple Guide */}
        <div className="mt-5 space-y-3">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
            How It Works in 3 Easy Steps
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs">
            <div className="p-3.5 rounded-2xl bg-blue-50/60 border border-blue-100 flex flex-col justify-between">
              <div>
                <span className="w-6 h-6 rounded-full bg-blue-600 text-white font-bold flex items-center justify-center text-xs mb-2">
                  1
                </span>
                <h4 className="font-bold text-slate-800 text-sm">Pick Your Files</h4>
                <p className="text-slate-600 text-[11px] mt-1 leading-relaxed">
                  Choose photos, documents, videos, or folders from your phone or computer.
                </p>
              </div>
            </div>

            <div className="p-3.5 rounded-2xl bg-indigo-50/60 border border-indigo-100 flex flex-col justify-between">
              <div>
                <span className="w-6 h-6 rounded-full bg-indigo-600 text-white font-bold flex items-center justify-center text-xs mb-2">
                  2
                </span>
                <h4 className="font-bold text-slate-800 text-sm">Get 6-Digit Key</h4>
                <p className="text-slate-600 text-[11px] mt-1 leading-relaxed">
                  You get an easy 6-digit code or QR code to share with your friend or colleague.
                </p>
              </div>
            </div>

            <div className="p-3.5 rounded-2xl bg-emerald-50/60 border border-emerald-100 flex flex-col justify-between">
              <div>
                <span className="w-6 h-6 rounded-full bg-emerald-600 text-white font-bold flex items-center justify-center text-xs mb-2">
                  3
                </span>
                <h4 className="font-bold text-slate-800 text-sm">Receive & Done!</h4>
                <p className="text-slate-600 text-[11px] mt-1 leading-relaxed">
                  They type the 6-digit key to download. Files vanish right after download!
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Section 2: 4 Simple Safety Guarantees */}
        <div className="mt-6 space-y-3">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
            Why Dropzy is 100% Safe For Your Privacy
          </h3>

          <div className="space-y-2.5">
            {/* Guarantee 1 */}
            <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/80 flex items-start gap-3">
              <div className="p-2 rounded-xl bg-blue-100 text-blue-600 shrink-0">
                <Lock className="w-4 h-4" />
              </div>
              <div>
                <h4 className="text-xs font-bold text-slate-800">
                  Locked Digital Safe (Bank-Grade Privacy)
                </h4>
                <p className="text-[11px] text-slate-600 mt-0.5 leading-relaxed">
                  Before your files leave your device, they are locked into an encrypted digital safe.
                  Nobody on the internet — not even our servers — can open or read what is inside without
                  your 6-digit secret key.
                </p>
              </div>
            </div>

            {/* Guarantee 2 */}
            <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/80 flex items-start gap-3">
              <div className="p-2 rounded-xl bg-amber-100 text-amber-600 shrink-0">
                <Flame className="w-4 h-4" />
              </div>
              <div>
                <h4 className="text-xs font-bold text-slate-800">
                  Automatic Self-Destruct (Leaves Zero Trace)
                </h4>
                <p className="text-[11px] text-slate-600 mt-0.5 leading-relaxed">
                  Files do not live on the internet permanently. Once your recipient downloads them,
                  or when your chosen timer (like 10 or 30 minutes) runs out, the files are permanently
                  wiped clean forever.
                </p>
              </div>
            </div>

            {/* Guarantee 3 */}
            <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/80 flex items-start gap-3">
              <div className="p-2 rounded-xl bg-emerald-100 text-emerald-600 shrink-0">
                <Zap className="w-4 h-4" />
              </div>
              <div>
                <h4 className="text-xs font-bold text-slate-800">
                  No Accounts, No Phone Numbers, No Email
                </h4>
                <p className="text-[11px] text-slate-600 mt-0.5 leading-relaxed">
                  You never have to sign up, create a password, or give away personal details.
                  There are zero tracking cookies, zero ads, and zero selling of your information.
                </p>
              </div>
            </div>

            {/* Guarantee 4 */}
            <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/80 flex items-start gap-3">
              <div className="p-2 rounded-xl bg-violet-100 text-violet-600 shrink-0">
                <FileCheck className="w-4 h-4" />
              </div>
              <div>
                <h4 className="text-xs font-bold text-slate-800">
                  Share Any File Format Up to 2 GB
                </h4>
                <p className="text-[11px] text-slate-600 mt-0.5 leading-relaxed">
                  Send work documents, family photo albums, videos, design graphics, or whole folders
                  with original, uncompressed quality.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Section 3: Simple FAQ */}
        <div className="mt-6 pt-4 border-t border-slate-100 space-y-2.5">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
            Frequently Asked Questions (FAQ)
          </h3>

          <div className="space-y-2 text-xs">
            <div className="bg-slate-50 p-3 rounded-xl border border-slate-200/60">
              <span className="font-bold text-slate-800 block">
                Can anyone else guess my 6-digit key?
              </span>
              <p className="text-[11px] text-slate-600 mt-0.5">
                Every code is randomly created and valid only for a short time. After 10 minutes or
                upon download, the code expires immediately.
              </p>
            </div>

            <div className="bg-slate-50 p-3 rounded-xl border border-slate-200/60">
              <span className="font-bold text-slate-800 block">
                Do I need to install an app?
              </span>
              <p className="text-[11px] text-slate-600 mt-0.5">
                No! Dropzy works directly inside any web browser on iPhone, Android, Mac, or Windows.
              </p>
            </div>
          </div>
        </div>

        {/* Bottom Close Button */}
        <div className="mt-6 pt-3 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs transition-colors cursor-pointer shadow-sm"
          >
            Got it, thanks!
          </button>
        </div>
      </div>
    </div>
  );
}
